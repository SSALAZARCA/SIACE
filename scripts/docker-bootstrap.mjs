import crypto from "crypto";
import { existsSync } from "fs";
import { createRequire } from "module";

/**
 * Bootstrap automático al arrancar el contenedor de SIACE.
 * Es 100% idempotente y se ejecuta en cada despliegue antes de iniciar Next.js:
 *  1. Crea automáticamente el bucket de MinIO/S3 si aún no existe.
 *  2. Crea el usuario SuperAdmin inicial si todavía no existe ninguno en la BD
 *     (usando ADMIN_EMAIL y ADMIN_PASSWORD, auto-generada por Coolify).
 */

const TOOLS_PKG = "/opt/siace-tools/package.json";
const require = createRequire(existsSync(TOOLS_PKG) ? TOOLS_PKG : import.meta.url);

const { Client } = require("pg");
const bcrypt = require("bcryptjs");
const { S3Client, HeadBucketCommand, CreateBucketCommand } = require("@aws-sdk/client-s3");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureMinioBucket() {
  const endpoint = process.env.MINIO_ENDPOINT?.trim();
  const accessKeyId = process.env.MINIO_ACCESS_KEY?.trim();
  const secretAccessKey = process.env.MINIO_SECRET_KEY?.trim();
  const bucket = process.env.MINIO_BUCKET?.trim() || "siace-evidencias";
  const region = process.env.MINIO_REGION?.trim() || "us-east-1";

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    console.log("[SIACE Bootstrap] Almacenamiento S3 no configurado; se omite creación automática de bucket.");
    return;
  }

  const s3 = new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  const maxAttempts = 6;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await s3.send(new HeadBucketCommand({ Bucket: bucket }));
      console.log(`[SIACE Bootstrap] Bucket S3 '${bucket}' verificado.`);
      return;
    } catch (err) {
      const status = err?.$metadata?.httpStatusCode;
      const code = err?.name || err?.Code || "";

      if (status === 404 || code === "NotFound" || code === "NoSuchBucket") {
        try {
          await s3.send(new CreateBucketCommand({ Bucket: bucket }));
          console.log(`[SIACE Bootstrap] Bucket S3 '${bucket}' creado automáticamente.`);
          return;
        } catch (createErr) {
          const createCode = createErr?.name || createErr?.Code || "";
          if (createCode === "BucketAlreadyOwnedByYou" || createCode === "BucketAlreadyExists") {
            console.log(`[SIACE Bootstrap] Bucket S3 '${bucket}' ya existía.`);
            return;
          }
          console.warn(
            `[SIACE Bootstrap] Intento ${attempt}/${maxAttempts} fallido al crear bucket '${bucket}':`,
            createErr?.message || createErr
          );
        }
      } else {
        console.warn(
          `[SIACE Bootstrap] Esperando al servicio S3 (intento ${attempt}/${maxAttempts}):`,
          err?.message || err
        );
      }

      if (attempt < maxAttempts) {
        await sleep(2000);
      }
    }
  }

  console.warn(
    `[SIACE Bootstrap] No se pudo verificar/crear el bucket '${bucket}'. La app iniciará normalmente; verifica el servicio S3 si necesitas adjuntar archivos.`
  );
}

async function ensureInitialSuperAdmin() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@siace.edu.co").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const forceReset = process.env.ADMIN_FORCE_RESET === "true";

  if (!databaseUrl) {
    console.warn("[SIACE Bootstrap] DATABASE_URL no definido; se omite creación de SuperAdmin.");
    return;
  }

  if (!adminPassword || adminPassword.length < 8) {
    console.log(
      "[SIACE Bootstrap] ADMIN_PASSWORD no configurado (o < 8 caracteres); se omite creación automática de SuperAdmin."
    );
    return;
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    const existingSuperAdmin = await client.query(
      'SELECT id, email FROM "User" WHERE role = $1 LIMIT 1',
      ["SuperAdmin"]
    );

    if (existingSuperAdmin.rows.length > 0 && !forceReset) {
      console.log(
        `[SIACE Bootstrap] SuperAdmin ya existe (${existingSuperAdmin.rows[0].email}); sin cambios.`
      );
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    const existingByEmail = await client.query(
      'SELECT id FROM "User" WHERE LOWER(email) = $1 LIMIT 1',
      [adminEmail]
    );

    if (existingByEmail.rows.length > 0) {
      await client.query(
        'UPDATE "User" SET password = $1, role = $2, activo = true, "debeCambiarPassword" = false WHERE id = $3',
        [hashedPassword, "SuperAdmin", existingByEmail.rows[0].id]
      );
      console.log(`[SIACE Bootstrap] SuperAdmin actualizado: ${adminEmail}`);
    } else {
      const id = `c${crypto.randomBytes(12).toString("hex")}`;
      await client.query(
        'INSERT INTO "User" (id, name, email, password, role, activo, "debeCambiarPassword") VALUES ($1, $2, $3, $4, $5, true, false)',
        [id, "SuperAdmin", adminEmail, hashedPassword, "SuperAdmin"]
      );
      console.log(
        `[SIACE Bootstrap] SuperAdmin inicial creado: ${adminEmail} (consulta la clave generada en Coolify -> Environment Variables -> SERVICE_PASSWORD_ADMIN).`
      );
    }
  } finally {
    await client.end();
  }
}

async function main() {
  console.log("[SIACE Bootstrap] Iniciando tareas automáticas de arranque...");
  await ensureMinioBucket();
  await ensureInitialSuperAdmin();
  console.log("[SIACE Bootstrap] Arranque listo.");
}

main().catch((err) => {
  console.error("[SIACE Bootstrap] Error durante bootstrap:", err);
  process.exit(1);
});
