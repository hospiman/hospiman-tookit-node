import { Buffer } from "node:buffer";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

const ALGO = "aes-256-gcm";
const IV_LENGTH = 12; // 96-bit nonce recommended for GCM
const KEY_LENGTH = 32; // 256-bit key

export class AesEncryptionServiceBase {
  private deriveKey({ secret, salt }: { secret: string; salt: Buffer }) {
    return scryptSync(secret, salt, KEY_LENGTH);
  }

  async encode({ input, secret }: { input: string; secret: string }): Promise<string> {
    const salt = randomBytes(16);
    const key = this.deriveKey({ secret, salt });
    const iv = randomBytes(IV_LENGTH);

    const cipher = createCipheriv(ALGO, key, iv);
    const ciphertext = Buffer.concat([cipher.update(input, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const result01 = Buffer.concat([salt, iv, authTag, ciphertext]).toString("base64");

    return await Promise.resolve(result01);
  }

  async decode({ encInput, secret }: { encInput: string; secret: string }): Promise<string> {
    const data = Buffer.from(encInput, "base64");

    const salt = data.subarray(0, 16);

    const iv = data.subarray(16, 16 + IV_LENGTH);
    const authTag = data.subarray(16 + IV_LENGTH, 16 + IV_LENGTH + 16);
    const ciphertext = data.subarray(16 + IV_LENGTH + 16);

    const key = this.deriveKey({ secret, salt });

    const decipher = createDecipheriv(ALGO, key, iv);
    decipher.setAuthTag(authTag);

    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

    const result01 = plaintext.toString("utf8");
    return await Promise.resolve(result01);
  }
}
