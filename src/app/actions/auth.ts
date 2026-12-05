"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const RegisterSchema = z.object({
  name: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres").max(120),
  email: z.string().trim().email("Correo electrónico inválido").max(255),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(128),
  codigoInvitacion: z.string().trim().max(64).optional().or(z.literal("")),
});

export async function registerUser(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const validatedData = RegisterSchema.parse(data);
    const normalizedEmail = validatedData.email.toLowerCase();
    const emailDomain = normalizedEmail.split("@")[1] || "";
    const inviteCode = validatedData.codigoInvitacion?.trim() || "";

    // Verificar si el usuario ya existe (normalizado a minúsculas)
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return { success: false, error: "El correo electrónico ya está registrado." };
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    const createRecords = async (tx: typeof prisma) => {
      let targetInstitucion = null;

      // 1. Si el usuario ingresó código de invitación institucional, exigir coincidencia exacta
      if (inviteCode) {
        targetInstitucion = await tx.institucion.findFirst({
          where: {
            codigoInvitacion: inviteCode,
            estado: "Activo",
          },
        });
        if (!targetInstitucion) {
          throw new Error("Código de invitación institucional inválido o inactivo.");
        }
      }

      // 2. Si no hubo código, intentar vincular automáticamente por dominio de correo institucional
      if (!targetInstitucion && emailDomain) {
        targetInstitucion = await tx.institucion.findFirst({
          where: {
            dominioCorreo: { equals: emailDomain, mode: "insensitive" },
            estado: "Activo",
          },
        });
      }

      // 3. Fallback: institución activa por defecto (o crear institución principal si el sistema está vacío)
      if (!targetInstitucion) {
        targetInstitucion = await tx.institucion.findFirst({
          where: { estado: "Activo" },
          orderBy: { createdAt: "asc" },
        });
      }

      if (!targetInstitucion) {
        targetInstitucion = await tx.institucion.create({
          data: {
            nombre: "Institución Principal SIACE",
            nit: "900000000-1",
            tipologia: "Universidad",
            contacto: normalizedEmail,
            estado: "Activo",
          },
        });
      }

      const usersCount = await tx.user.count();
      const role = usersCount === 0 ? "Administrador General" : "Invitado";

      return await tx.user.create({
        data: {
          name: validatedData.name,
          email: normalizedEmail,
          password: hashedPassword,
          role,
          institucionId: targetInstitucion.id,
        },
      });
    };

    const user =
      typeof prisma.$transaction === "function"
        ? await prisma.$transaction((tx) => createRecords(tx as typeof prisma))
        : await createRecords(prisma);

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        institucionId: user.institucionId,
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    if (error instanceof Error && error.message.includes("invitación")) {
      return { success: false, error: error.message };
    }
    console.error("Error registering user:", error);
    return { success: false, error: "Error interno del servidor al crear usuario." };
  }
}
