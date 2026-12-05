#!/bin/sh
set -eu

echo "[SIACE Entrypoint] Iniciando contenedor de SIACE..."

if [ -z "${DATABASE_URL:-}" ]; then
  echo "[SIACE Entrypoint] ERROR: DATABASE_URL no está configurado." >&2
  exit 1
fi

# 1. Aplicar migraciones de Prisma con reintentos (espera arranque en frío de PostgreSQL)
MAX_RETRIES=15
RETRY_COUNT=0
until /opt/siace-tools/node_modules/.bin/prisma migrate deploy --config /opt/siace-tools/prisma.config.mjs; do
  RETRY_COUNT=$((RETRY_COUNT + 1))
  if [ "$RETRY_COUNT" -ge "$MAX_RETRIES" ]; then
    echo "[SIACE Entrypoint] ERROR: No se pudieron aplicar las migraciones tras ${MAX_RETRIES} intentos." >&2
    exit 1
  fi
  echo "[SIACE Entrypoint] Esperando a PostgreSQL para migrar (${RETRY_COUNT}/${MAX_RETRIES})..."
  sleep 2
done

echo "[SIACE Entrypoint] Migraciones de base de datos al día."

# 2. Bootstrap idempotente (bucket MinIO + SuperAdmin inicial)
node /app/scripts/docker-bootstrap.mjs

# 3. Arrancar servidor Next.js standalone
echo "[SIACE Entrypoint] Levantando servidor Next.js en ${HOSTNAME:-0.0.0.0}:${PORT:-3000}..."
exec node /app/server.js
