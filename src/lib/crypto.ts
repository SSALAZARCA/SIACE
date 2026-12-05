import crypto from "crypto";

const PREFIX = "enc:v1:";

function getEncryptionKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ENCRYPTION_KEY o NEXTAUTH_SECRET debe estar definido para cifrar secretos.");
    }
    // Solo en entornos locales de desarrollo/pruebas sin secret configurado
    return crypto.createHash("sha256").update("siace-dev-only-key").digest();
  }
  return crypto.createHash("sha256").update(secret).digest();
}

/**
 * Cifra un texto plano usando AES-256-GCM autenticado.
 * Formato resultante: enc:v1:<iv_base64url>:<tag_base64url>:<ciphertext_base64url>
 */
export function encryptSecret(plaintext: string): string {
  if (!plaintext) return "";
  if (plaintext.startsWith(PREFIX)) return plaintext;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString("base64url")}:${authTag.toString("base64url")}:${encrypted.toString("base64url")}`;
}

/**
 * Descifra un valor previamente cifrado con `encryptSecret`.
 * Si el valor no tiene el prefijo `enc:v1:`, lo retorna tal cual (compatibilidad con registros heredados).
 */
export function decryptSecret(stored: string): string {
  if (!stored) return "";
  if (!stored.startsWith(PREFIX)) return stored;

  const payload = stored.slice(PREFIX.length);
  const parts = payload.split(":");
  if (parts.length !== 3) {
    throw new Error("Formato de secreto cifrado inválido.");
  }

  const [ivB64, tagB64, dataB64] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivB64, "base64url");
  const authTag = Buffer.from(tagB64, "base64url");
  const encrypted = Buffer.from(dataB64, "base64url");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString("utf8");
}

export function isEncryptedSecret(value: string | null | undefined): boolean {
  return Boolean(value && value.startsWith(PREFIX));
}
