import bcrypt from "bcryptjs";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { prisma } from "@/lib/prisma";
import { getRedisClient } from "@/lib/redis";

// Rate limiter with Redis backend (falls back to in-memory for dev)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const WINDOW_SECONDS = 300; // 5 minutes

async function isRateLimited(email: string): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const normalizedEmail = email.toLowerCase();

  try {
    const redis = await getRedisClient();
    if (redis) {
      const key = `ratelimit:login:${normalizedEmail}`;
      const current = await redis.get(key);
      const count = current ? parseInt(current, 10) : 0;

      if (count >= MAX_LOGIN_ATTEMPTS) {
        const ttl = await redis.ttl(key);
        return { allowed: false, retryAfterSeconds: ttl > 0 ? ttl : WINDOW_SECONDS };
      }
      return { allowed: true };
    }
  } catch (error) {
    console.warn("Redis rate limiter unavailable, falling back to in-memory:", error);
  }

  const now = Date.now();
  const entry = loginAttempts.get(normalizedEmail);
  if (entry && now <= entry.resetAt && entry.count >= MAX_LOGIN_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true };
}

async function recordFailedAttempt(email: string): Promise<void> {
  const normalizedEmail = email.toLowerCase();

  try {
    const redis = await getRedisClient();
    if (redis) {
      const key = `ratelimit:login:${normalizedEmail}`;
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.expire(key, WINDOW_SECONDS);
      }
      return;
    }
  } catch {
    // fallback to in-memory
  }

  const now = Date.now();
  const entry = loginAttempts.get(normalizedEmail);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(normalizedEmail, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
  } else {
    entry.count++;
  }
}

async function clearFailedAttempts(email: string): Promise<void> {
  const normalizedEmail = email.toLowerCase();

  try {
    const redis = await getRedisClient();
    if (redis) {
      await redis.del(`ratelimit:login:${normalizedEmail}`);
    }
  } catch {
    // ignore
  }
  loginAttempts.delete(normalizedEmail);
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 horas
  },
  providers: [
    CredentialsProvider({
      name: "Credenciales",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@siace.edu.co" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials: Record<string, string> | undefined) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const normalizedEmail = credentials.email.trim().toLowerCase();

        // Rate limit: máximo 5 intentos fallidos por email en 5 minutos
        const rateCheck = await isRateLimited(normalizedEmail);
        if (!rateCheck.allowed) {
          throw new Error(`Demasiados intentos. Intenta de nuevo en ${rateCheck.retryAfterSeconds} segundos.`);
        }

        const user = await prisma.user.findFirst({
          where: {
            email: { equals: normalizedEmail, mode: "insensitive" },
          },
        });

        if (!user || !user.password) {
          await recordFailedAttempt(normalizedEmail);
          return null;
        }

        if (user.activo === false) {
          throw new Error("Tu cuenta está suspendida. Contacta al administrador de tu institución.");
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {
          await recordFailedAttempt(normalizedEmail);
          return null;
        }

        // Login exitoso: limpiar contador de intentos fallidos
        await clearFailedAttempts(normalizedEmail);

        // Fallback institution binding for legacy users without institucionId (unless role is SuperAdmin)
        let institucionId = user.institucionId;
        if (!institucionId && user.role !== "SuperAdmin") {
          let activeInst = await prisma.institucion.findFirst({
            where: { estado: "Activo" },
            orderBy: { createdAt: "asc" },
          });

          if (!activeInst) {
            activeInst = await prisma.institucion.create({
              data: {
                nombre: "Institución Principal SIACE",
                nit: "900000000-1",
                estado: "Activo",
              },
            });
          }

          await prisma.user.update({
            where: { id: user.id },
            data: { institucionId: activeInst.id },
          });

          institucionId = activeInst.id;
        }

        return {
          id: user.id,
          email: user.email ?? "",
          name: user.name ?? "",
          role: user.role ?? "Invitado",
          institucionId: institucionId ?? undefined,
          unidadId: user.unidadId ?? undefined,
          programaId: user.programaId ?? undefined,
          debeCambiarPassword: Boolean(user.debeCambiarPassword),
        };
      },
    }),
  ],
  callbacks: {
    session: ({ session, token }) => {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = token.role as string;
        session.user.institucionId = token.institucionId as string | undefined;
        session.user.unidadId = token.unidadId as string | undefined;
        session.user.programaId = token.programaId as string | undefined;
        session.user.debeCambiarPassword = Boolean(token.debeCambiarPassword);
      }
      return session;
    },
    jwt: ({ token, user }) => {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.institucionId = user.institucionId;
        token.unidadId = user.unidadId;
        token.programaId = user.programaId;
        token.debeCambiarPassword = user.debeCambiarPassword;
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
  },
};
