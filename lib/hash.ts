import { createHash, createHmac } from "crypto";

export const HASH_AWAL = "0".repeat(64);
export const sha256 = (s: string | Buffer) => createHash("sha256").update(s).digest("hex");
export const hmac = (kunci: string, s: string) => createHmac("sha256", kunci).update(s).digest("hex");
/** Hash rantai: SHA-256 dari (hash sebelumnya + hash isi), keduanya teks hex. */
export const hashRantai = (sebelumnya: string, hashIsi: string) => sha256(sebelumnya + hashIsi);
