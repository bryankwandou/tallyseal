// Klien Solana minimal tanpa pustaka tambahan: menyusun transaksi legacy, menandatangani dengan Ed25519 bawaan Node,
// dan memanggil JSON-RPC. Hanya untuk devnet; genesis mainnet ditolak.
import "server-only";
import { createPrivateKey, sign as tandatangan } from "crypto";

const ABJAD = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const GENESIS_MAINNET = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
export const GENESIS_DEVNET = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";

export function b58enc(b: Uint8Array): string {
  let n = 0n;
  for (const x of b) n = n * 256n + BigInt(x);
  let s = "";
  while (n > 0n) { s = ABJAD[Number(n % 58n)] + s; n /= 58n; }
  for (const x of b) { if (x === 0) s = "1" + s; else break; }
  return s;
}
export function b58dec(s: string): Uint8Array {
  let n = 0n;
  for (const c of s) { const i = ABJAD.indexOf(c); if (i < 0) throw new Error("base58 tidak sah"); n = n * 58n + BigInt(i); }
  const out: number[] = [];
  while (n > 0n) { out.unshift(Number(n % 256n)); n /= 256n; }
  for (const c of s) { if (c === "1") out.unshift(0); else break; }
  return Uint8Array.from(out);
}

export const rpcUrl = () => process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com";
export const programId = () => process.env.SOLANA_PROGRAM_ID || "";

export async function rpc<T = unknown>(method: string, params: unknown[] = [], waktuMs = 8000): Promise<T> {
  if (/mainnet/i.test(rpcUrl())) throw new Error("RPC mainnet ditolak");
  const r = await fetch(rpcUrl(), {
    method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: AbortSignal.timeout(waktuMs),
  });
  const j = await r.json();
  if (j.error) throw new Error(`${method}: ${j.error.message || JSON.stringify(j.error)}`);
  return j.result as T;
}

let genesisOk: Promise<boolean> | null = null;
export function pastikanDevnet(): Promise<boolean> {
  if (!genesisOk) genesisOk = rpc<string>("getGenesisHash").then((g) => {
    if (g === GENESIS_MAINNET) throw new Error("cluster mainnet ditolak");
    return g === GENESIS_DEVNET;
  }).catch((e) => { genesisOk = null; throw e; });
  return genesisOk;
}

function kunciOtoritas(): { seed: Uint8Array; pub: Uint8Array } | null {
  const raw = process.env.SOLANA_AUTHORITY_SECRET;
  if (!raw) return null;
  const arr = raw.trim().startsWith("[") ? Uint8Array.from(JSON.parse(raw)) : b58dec(raw.trim());
  if (arr.length !== 64) return null;
  return { seed: arr.slice(0, 32), pub: arr.slice(32) };
}
export const pubOtoritas = () => { const k = kunciOtoritas(); return k ? b58enc(k.pub) : ""; };
export const jangkarAktif = () => !!(programId() && kunciOtoritas());

const pendek = (n: number) => { const o: number[] = []; let v = n; for (;;) { const b = v & 0x7f; v >>= 7; if (!v) { o.push(b); return o; } o.push(b | 0x80); } };

export function dataJangkar(urut: number, rantai: "nyata" | "uji", hashIsi: string, hashRantai: string, hashSkema: string): Uint8Array {
  const d = new Uint8Array(106);
  d[0] = 0;
  new DataView(d.buffer).setBigUint64(1, BigInt(urut), true);
  d[9] = rantai === "uji" ? 1 : 0;
  d.set(Buffer.from(hashIsi, "hex"), 10);
  d.set(Buffer.from(hashRantai, "hex"), 42);
  d.set(Buffer.from(hashSkema, "hex"), 74);
  return d;
}

export function bacaDataJangkar(d: Uint8Array) {
  if (d.length !== 106 || d[0] !== 0) return null;
  const hex = (a: number, b: number) => Buffer.from(d.slice(a, b)).toString("hex");
  return {
    urut: Number(new DataView(d.buffer, d.byteOffset).getBigUint64(1, true)),
    rantai: d[9] === 1 ? "uji" : "nyata",
    hash_isi: hex(10, 42), hash_rantai: hex(42, 74), hash_skema: hex(74, 106),
  };
}

/** Mengirim instruksi anchor ke program. Mengembalikan signature (base58). */
export async function kirimInstruksi(data: Uint8Array): Promise<string> {
  const k = kunciOtoritas();
  if (!k || !programId()) throw new Error("jangkar belum dikonfigurasi");
  await pastikanDevnet();
  const program = b58dec(programId());
  const { value } = await rpc<{ value: { blockhash: string } }>("getLatestBlockhash", [{ commitment: "confirmed" }]);
  const pesan = Uint8Array.from([
    1, 0, 1, // 1 penanda tangan, 0 baca-saja bertanda tangan, 1 baca-saja tanpa tanda tangan (program)
    ...pendek(2), ...k.pub, ...program,
    ...b58dec(value.blockhash),
    ...pendek(1), 1, ...pendek(1), 0, ...pendek(data.length), ...data,
  ]);
  const pkcs8 = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), Buffer.from(k.seed)]);
  const sig = tandatangan(null, Buffer.from(pesan), createPrivateKey({ key: pkcs8, format: "der", type: "pkcs8" }));
  const tx = Buffer.concat([Buffer.from(pendek(1)), sig, Buffer.from(pesan)]);
  await rpc<string>("sendTransaction", [tx.toString("base64"), { encoding: "base64", preflightCommitment: "confirmed" }]);
  return b58enc(sig);
}

interface TxJson {
  meta: { err: unknown } | null;
  transaction: { message: { accountKeys: string[]; instructions: { programIdIndex: number; accounts: number[]; data: string }[] }; signatures: string[] };
}

/** Membaca transaksi jangkar dari devnet dan mengurai datanya. */
export async function bacaTransaksi(signature: string) {
  const tx = await rpc<TxJson | null>("getTransaction", [signature, { encoding: "json", commitment: "confirmed", maxSupportedTransactionVersion: 0 }]);
  if (!tx) return { ada: false as const };
  const m = tx.transaction.message;
  const ins = m.instructions.find((i) => m.accountKeys[i.programIdIndex] === programId());
  const data = ins ? bacaDataJangkar(b58dec(ins.data)) : null;
  const penandatangan = ins ? m.accountKeys[ins.accounts[0]] : "";
  return { ada: true as const, gagal: tx.meta?.err != null, data, penandatangan, program: ins ? programId() : "" };
}

export async function saldo(alamat: string): Promise<number> {
  const r = await rpc<{ value: number }>("getBalance", [alamat, { commitment: "confirmed" }]);
  return r.value / 1e9;
}
