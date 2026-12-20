import crypto from "node:crypto";
import { LoggingService } from "../helpers/logging-service.ts";
import { ToolkitGenericError } from "../helpers/errors.ts";

interface IHybridPayload {
  encryptedKey: string;
  iv: string;
  ciphertext: string;
}

export class RsaEncryptionServiceBase {
  private readonly ENCODE_SEPERATOR = `~s~|~a~`;

  private async base64ToBuffer(base64: string) {
    if (typeof Uint8Array.fromBase64 === "function") {
      return Uint8Array.fromBase64(base64);
    }
    // Fallback
    return Promise.resolve(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
  }

  private bufferToBase64(buffer: Uint8Array<ArrayBuffer> | ArrayBuffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    if ("toBase64" in bytes && typeof bytes.toBase64 === "function") {
      return bytes.toBase64();
    }
    // Fallback
    return btoa(String.fromCharCode(...new Uint8Array(buffer)));
  }

  private plainTextToBase64(data: string) {
    const bytes = new TextEncoder().encode(data);
    if ("toBase64" in bytes && typeof bytes.toBase64 === "function") {
      return bytes.toBase64();
    }
    // Fallback
    const binaryString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
    return btoa(binaryString);
  }

  private base64ToPlainText(base64: string) {
    if (typeof Uint8Array.fromBase64 === "function") {
      return new TextDecoder().decode(Uint8Array.fromBase64(base64));
    }
    // Fallback
    const binaryString = atob(base64);
    const bytes = Uint8Array.from(binaryString, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  private async exportKeyToPem({ key, keyType }: { key: any; keyType: "PRIVATE" | "PUBLIC" }) {
    const exportFormat = keyType === "PUBLIC" ? "spki" : "pkcs8";
    const binaryDer = await crypto.subtle.exportKey(exportFormat, key);
    return this.bufferToBase64(binaryDer);
  }

  async createRsaPair() {
    const { publicKey, privateKey } = await crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength: 4096,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["encrypt", "decrypt"],
    );

    const publicKey01 = await this.exportKeyToPem({ key: publicKey, keyType: "PUBLIC" });
    const privateKey01 = await this.exportKeyToPem({ key: privateKey, keyType: "PRIVATE" });

    return Promise.resolve({
      publicKey: publicKey01,
      privateKey: privateKey01,
    });
  }

  private toEncryptedString(out: IHybridPayload) {
    const data01 = [
      //
      out.encryptedKey,
      out.iv,
      out.ciphertext,
    ].join(this.ENCODE_SEPERATOR);
    return this.plainTextToBase64(data01);
  }

  private fromEncryptedStringToPayload(encryptedInput: string) {
    const encAData = this.base64ToPlainText(encryptedInput);
    const [encryptedKey, iv, ciphertext] = encAData.split(this.ENCODE_SEPERATOR);
    const payload: IHybridPayload = {
      iv,
      ciphertext,
      encryptedKey,
    };
    return payload;
  }

  async encrypt({
    inputData,
    publicKey,
  }: {
    inputData: Record<string, any> | string;
    publicKey: string;
  }) {
    const keysData = await this.base64ToBuffer(publicKey);
    const rsaPublicKey = await crypto.subtle.importKey(
      "spki",
      keysData,
      {
        name: "RSA-OAEP",
        hash: "SHA-256",
      },
      false,
      ["encrypt"],
    );

    const aesKey = await crypto.subtle.generateKey(
      {
        name: "AES-GCM",
        length: 256,
      },
      true,
      ["encrypt"],
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));

    // 3. Encrypt the payload with AES-GCM
    const inputData01 = typeof inputData === "string" ? inputData : JSON.stringify(inputData);
    const encodedData = new TextEncoder().encode(inputData01);
    const ciphertext = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv,
      },
      aesKey,
      encodedData,
    );

    // 4. Export the raw AES key (32 bytes) and encrypt it with RSA-OAEP
    const rawAesKey = await crypto.subtle.exportKey("raw", aesKey);
    const encryptedKey = await crypto.subtle.encrypt(
      {
        name: "RSA-OAEP",
      },
      rsaPublicKey,
      rawAesKey,
    );

    return this.toEncryptedString({
      encryptedKey: this.bufferToBase64(encryptedKey),
      iv: this.bufferToBase64(iv),
      ciphertext: this.bufferToBase64(ciphertext),
    });
  }

  async decrypt<T = any>({
    encryptedInput,
    privateKey,
  }: {
    encryptedInput: string;
    privateKey: string;
  }) {
    const payload = this.fromEncryptedStringToPayload(encryptedInput);

    const keysData = await this.base64ToBuffer(privateKey);
    const rsaPrivateKey = await crypto.subtle.importKey(
      "pkcs8",
      keysData,
      {
        name: "RSA-OAEP",
        hash: "SHA-256",
      },
      false,
      ["decrypt"],
    );

    // 2. Decrypt the AES key using RSA-OAEP
    const encryptedKey01 = await this.base64ToBuffer(payload.encryptedKey);
    const rawAesKey = await crypto.subtle.decrypt(
      {
        name: "RSA-OAEP",
      },
      rsaPrivateKey,
      encryptedKey01,
    );

    // 3. Import the recovered raw AES key
    const aesKey = await crypto.subtle.importKey(
      "raw",
      rawAesKey,
      {
        name: "AES-GCM",
      },
      false,
      ["decrypt"],
    );

    // 4. Decrypt the ciphertext (Web Crypto automatically verifies the GCM auth tag)
    const ivData = await this.base64ToBuffer(payload.iv);
    const ciphertextData = await this.base64ToBuffer(payload.ciphertext);
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: ivData,
      },
      aesKey,
      ciphertextData,
    );

    try {
      const result = new TextDecoder().decode(decryptedBuffer);
      return JSON.parse(result) as T;
    } catch (error) {
      LoggingService.error(error);
      throw new ToolkitGenericError("Invalid encode result");
    }
  }
}
