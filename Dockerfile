FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl
ENV NEXT_TELEMETRY_DISABLED=1
ENV HUSKY=0

# 1. Dependencias de la aplicación (build)
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# 2. Herramientas livianas de arranque (Prisma CLI + bootstrap MinIO/SuperAdmin)
FROM base AS bootstrap-tools
WORKDIR /opt/siace-tools
RUN npm init -y >/dev/null 2>&1 \
  && npm install --omit=dev --no-audit --no-fund \
     prisma@7.8.0 \
     pg@8.22.0 \
     bcryptjs@3.0.3 \
     @aws-sdk/client-s3@3.1079.0 \
  && cat <<'EOF' > /opt/siace-tools/prisma.config.mjs
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "/app/prisma/schema.prisma",
  migrations: {
    path: "/app/prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
EOF

# 3. Compilación de Next.js standalone + Prisma Client
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Placeholders seguros SOLO para compilación (nunca se copian a la imagen final)
ENV DATABASE_URL="postgresql://postgres:postgres@localhost:5432/siace_build?schema=public"
ENV NEXTAUTH_SECRET="build-time-placeholder-secret-32-chars-min"
ENV NEXTAUTH_URL="http://localhost:3000"

RUN npx prisma generate && npm run build

# 4. Imagen final de producción (zero-touch)
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV CHECKPOINT_DISABLE=1
ENV PRISMA_HIDE_UPDATE_MESSAGE=1

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=bootstrap-tools --chown=nextjs:nodejs /opt/siace-tools /opt/siace-tools
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/scripts/docker-bootstrap.mjs ./scripts/docker-bootstrap.mjs
COPY --from=builder --chown=nextjs:nodejs /app/scripts/docker-entrypoint.sh ./scripts/docker-entrypoint.sh

RUN chmod +x /app/scripts/docker-entrypoint.sh

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

ENTRYPOINT ["/app/scripts/docker-entrypoint.sh"]
