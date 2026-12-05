# Despliegue Zero-Touch de SIACE en VPS con Coolify

El repositorio incluye un [`docker-compose.yml`](../docker-compose.yml) completo optimizado para **Coolify v4+**. Al desplegarlo, levanta automáticamente **SIACE (Next.js) + PostgreSQL 15 + Redis 7 + RustFS (almacenamiento S3)** sin configuración manual de secretos, migraciones ni buckets.

---

## Despliegue en 3 clics (Coolify)

1. En Coolify, abre tu proyecto y haz clic en **+ New Resource → Git Repository** (selecciona `SSALAZARCA/SIACE` y la rama deseada).
2. En **Build Pack**, selecciona **Docker Compose** (Coolify detectará `/docker-compose.yml` automáticamente).
3. Haz clic en **Deploy**.

> **Opcional (dominio propio):** En la pestaña **Configuration → General → Domains** del servicio `siace`, cambia el dominio generado por Coolify por tu dominio (ej. `https://siace.tu-institucion.edu.co`). Coolify gestiona el certificado SSL/TLS con Traefik y actualiza `NEXTAUTH_URL` automáticamente.

---

## ¿Qué ocurre automáticamente en el despliegue?

| Paso | Qué hace el stack sin intervención manual |
| :--- | :--- |
| **1. Secretos criptográficos** | Coolify auto-genera contraseñas únicas y persistentes para PostgreSQL (`SERVICE_PASSWORD_POSTGRES`), Redis (`SERVICE_PASSWORD_REDIS`), almacenamiento S3/RustFS (`SERVICE_PASSWORD_S3`), sesiones JWT (`SERVICE_PASSWORD_64_NEXTAUTH`), cifrado AES-256-GCM (`SERVICE_PASSWORD_64_ENCRYPTION`) y el SuperAdmin inicial (`SERVICE_PASSWORD_ADMIN`). |
| **2. Red privada aislada** | PostgreSQL, Redis y RustFS (S3) no exponen puertos en el host del VPS; solo se comunican en la red privada interna de Docker. Únicamente `siace:3000` se publica mediante el proxy HTTPS de Coolify. |
| **3. Migraciones Prisma** | Antes de levantar Next.js, [`scripts/docker-entrypoint.sh`](../scripts/docker-entrypoint.sh) espera a PostgreSQL y ejecuta `prisma migrate deploy` de forma idempotente, creando las 50 tablas en el primer arranque. |
| **4. Bucket S3 automático** | [`scripts/docker-bootstrap.mjs`](../scripts/docker-bootstrap.mjs) verifica y crea automáticamente el bucket `siace-evidencias` en RustFS (compatible 100% con el protocolo S3). |
| **5. SuperAdmin inicial** | Si aún no existe ningún `SuperAdmin` en la base de datos, crea automáticamente `admin@siace.edu.co` con la contraseña generada en `SERVICE_PASSWORD_ADMIN`. En despliegues posteriores respeta cualquier cambio de contraseña hecho desde `/perfil`. |

---

## Primer ingreso tras el despliegue

1. En Coolify, ve a **Environment Variables** del recurso desplegado y copia el valor de **`SERVICE_PASSWORD_ADMIN`**.
2. Abre la URL HTTPS de SIACE e inicia sesión en `/login` con:
   - **Correo:** `admin@siace.edu.co` (o el valor que hayas puesto en `ADMIN_EMAIL`)
   - **Contraseña:** el valor de `SERVICE_PASSWORD_ADMIN`
3. (Recomendado) Cambia la contraseña desde `/perfil` y crea tu primera IES/IU en `/superadmin/instituciones`.

---

## Variables opcionales que puedes personalizar en Coolify

- `ADMIN_EMAIL`: correo del SuperAdmin inicial (por defecto `admin@siace.edu.co`).
- `GOOGLE_GENAI_API_KEY`: clave de Google Gemini si deseas habilitar el asistente de diligenciamiento con IA (`/api/ai-fill`).
- `ADMIN_FORCE_RESET`: ponlo temporalmente en `true` solo si necesitas restablecer la contraseña del SuperAdmin al valor de `SERVICE_PASSWORD_ADMIN` en el siguiente reinicio (luego vuelve a `false`).

---

## Prueba local (fuera de Coolify)

Si deseas probar el mismo `docker-compose.yml` en tu equipo local:

```bash
cp .env.example .env
# Rellena las contraseñas en .env
docker compose up -d --build
```
