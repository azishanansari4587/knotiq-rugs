import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96-bit IV recommended for AES-GCM

function getEncryptionKey(): Buffer {
    const rawSecret =
        process.env.ENCRYPTION_SECRET ||
        process.env.SESSION_SECRET ||
        "knotiq_rugs_fallback_32_byte_secret_key_prod!";
    return crypto.createHash("sha256").update(rawSecret).digest();
}

/**
 * Encrypts a sensitive string using AES-256-GCM.
 * Output format: [iv_hex]:[auth_tag_hex]:[ciphertext_hex]
 */
export function encryptString(plaintext: string): string {
    if (!plaintext) return "";
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(plaintext, "utf8", "hex");
    encrypted += cipher.final("hex");
    const authTag = cipher.getAuthTag();

    return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

/**
 * Decrypts an AES-256-GCM encrypted string.
 * Gracefully returns original string if it is an unmigrated legacy plaintext credential.
 */
export function decryptString(ciphertext: string): string {
    if (!ciphertext) return "";
    const parts = ciphertext.split(":");
    if (parts.length !== 3) {
        // Likely legacy plaintext credential before encryption was applied
        return ciphertext;
    }

    try {
        const [ivHex, authTagHex, encryptedHex] = parts;
        const key = getEncryptionKey();
        const iv = Buffer.from(ivHex, "hex");
        const authTag = Buffer.from(authTagHex, "hex");

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);

        let decrypted = decipher.update(encryptedHex, "hex", "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
    } catch {
        return ciphertext;
    }
}

/**
 * Masks a secret string showing only the last 4 characters.
 */
export function maskSecret(secret?: string | null): string {
    if (!secret) return "";
    const clean = decryptString(secret);
    if (!clean) return "";
    if (clean.length <= 6) return "••••••••";
    const prefix = clean.startsWith("pk_")
        ? "pk_"
        : clean.startsWith("sk_")
        ? "sk_"
        : clean.startsWith("rzp_")
        ? "rzp_"
        : "";
    return `${prefix}••••••••${clean.slice(-4)}`;
}

/**
 * Encrypts all string values within a credentials object.
 */
export function encryptCredentials<T extends Record<string, unknown>>(creds: T): Record<string, string> {
    const encrypted: Record<string, string> = {};
    for (const [key, value] of Object.entries(creds)) {
        if (typeof value === "string" && value.trim().length > 0) {
            // Only encrypt if not already encrypted
            encrypted[key] = value.includes(":") ? value : encryptString(value.trim());
        }
    }
    return encrypted;
}

/**
 * Decrypts all string values within a credentials object.
 */
export function decryptCredentials<T extends Record<string, unknown>>(creds: T): Record<string, string> {
    const decrypted: Record<string, string> = {};
    for (const [key, value] of Object.entries(creds)) {
        if (typeof value === "string") {
            decrypted[key] = decryptString(value);
        }
    }
    return decrypted;
}
