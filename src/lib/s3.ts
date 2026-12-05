import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "text/plain",
  "application/xml",
  "text/xml",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

let cachedS3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (cachedS3Client) return cachedS3Client;

  const accessKeyId = process.env.MINIO_ACCESS_KEY;
  const secretAccessKey = process.env.MINIO_SECRET_KEY;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error("MINIO_ACCESS_KEY y MINIO_SECRET_KEY deben estar configurados para usar S3/MinIO");
  }

  cachedS3Client = new S3Client({
    region: process.env.MINIO_REGION || "us-east-1",
    endpoint: process.env.MINIO_ENDPOINT || "http://localhost:9000",
    forcePathStyle: true,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return cachedS3Client;
}

/**
 * Construye una clave S3 estrictamente aislada por institución (`tenants/<institucionId>/<folder>/<file>`),
 * eliminando caracteres peligrosos e impidiendo path traversal (`..`).
 */
export function buildTenantS3Key(institucionId: string, folder: string, fileName: string): string {
  const safeTenant = institucionId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeTenant) {
    throw new Error("institucionId inválido para almacenamiento S3");
  }
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const baseName = fileName.split(/[\\/]/).pop() || "archivo";
  const safeFile = baseName.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (!safeFile || safeFile === "." || safeFile === "..") {
    throw new Error("Nombre de archivo inválido");
  }
  return `tenants/${safeTenant}/${safeFolder}/${Date.now()}-${safeFile}`;
}

export function validateUploadFile(body: Buffer | string, contentType: string): { valid: boolean; error?: string } {
  const normalizedType = contentType.split(";")[0].trim().toLowerCase();
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(normalizedType)) {
    return { valid: false, error: `Tipo de archivo no permitido: ${normalizedType}` };
  }
  const size = typeof body === "string" ? Buffer.byteLength(body, "utf8") : body.byteLength;
  if (size <= 0) {
    return { valid: false, error: "El archivo está vacío" };
  }
  if (size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: `El archivo excede el tamaño máximo permitido (${MAX_UPLOAD_BYTES / (1024 * 1024)} MB)` };
  }
  return { valid: true };
}

export async function uploadToS3(
  bucketName: string,
  key: string,
  body: Buffer | string,
  contentType: string
) {
  try {
    const check = validateUploadFile(body, contentType);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const client = getS3Client();
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    });

    await client.send(command);
    return true;
  } catch (error) {
    console.error("Error uploading to S3:", error);
    return false;
  }
}

export async function uploadTenantFileToS3(params: {
  bucketName: string;
  institucionId: string;
  folder: string;
  fileName: string;
  body: Buffer | string;
  contentType: string;
}): Promise<{ success: boolean; key?: string; error?: string }> {
  const check = validateUploadFile(params.body, params.contentType);
  if (!check.valid) {
    return { success: false, error: check.error };
  }

  try {
    const key = buildTenantS3Key(params.institucionId, params.folder, params.fileName);
    const ok = await uploadToS3(params.bucketName, key, params.body, params.contentType);
    return ok ? { success: true, key } : { success: false, error: "No se pudo subir el archivo a S3/MinIO" };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Error de almacenamiento" };
  }
}

export async function deleteFromS3(bucketName: string, key: string, institucionId: string): Promise<boolean> {
  const expectedPrefix = `tenants/${institucionId.replace(/[^a-zA-Z0-9_-]/g, "")}/`;
  if (!key.startsWith(expectedPrefix)) {
    throw new Error("No autorizado: el objeto no pertenece a la institución activa");
  }
  try {
    const client = getS3Client();
    await client.send(new DeleteObjectCommand({ Bucket: bucketName, Key: key }));
    return true;
  } catch (error) {
    console.error("Error deleting from S3:", error);
    return false;
  }
}
