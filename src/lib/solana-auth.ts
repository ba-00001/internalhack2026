import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";

export type SiwsChallenge = {
  domain: string;
  statement: string;
  nonce: string;
  issuedAt: string;
  expirationTime: string;
  version: string;
  chainId: string;
};

export async function createSiwsChallenge(domain: string): Promise<SiwsChallenge> {
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = new Date().toISOString();
  const expirationTime = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const challenge: SiwsChallenge = {
    domain,
    statement: "Sign in to Seasonal OHQ Pilot to bind your hackathon submission identity.",
    nonce,
    issuedAt,
    expirationTime,
    version: "1",
    chainId: "mainnet",
  };

  await sql(
    `insert into auth_nonces (nonce, purpose, payload, expires_at)
     values ($1, 'siws', $2, $3)`,
    [nonce, JSON.stringify(challenge), expirationTime],
  );

  return challenge;
}

export async function consumeSiwsNonce(nonce: string): Promise<SiwsChallenge | null> {
  const rows = await sql<{
    payload: SiwsChallenge | string;
    expires_at: string;
    consumed: boolean;
  }>(
    `select payload, expires_at, consumed from auth_nonces where nonce = $1 and purpose = 'siws'`,
    [nonce],
  );
  const row = rows[0];
  if (!row || row.consumed) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;

  await sql(`update auth_nonces set consumed = true where nonce = $1`, [nonce]);
  const payload =
    typeof row.payload === "string" ? (JSON.parse(row.payload) as SiwsChallenge) : row.payload;
  return payload;
}

/**
 * Local/hybrid verification:
 * - Cloud with a real wallet signature should use @solana/web3.js ed25519 verify.
 * - Until wallets are wired in the browser, accept a demo signature envelope that
 *   includes the nonce + address so organizers can still demo the flow.
 */
export function verifyDemoSiws(params: {
  address: string;
  signature: string;
  nonce: string;
}): boolean {
  if (!params.address || params.address.length < 32) return false;
  if (!params.signature.includes(params.nonce)) return false;
  if (!params.signature.toLowerCase().includes("siws")) return false;
  return true;
}

export function buildDemoSignature(address: string, nonce: string): string {
  return `siws-demo:${address}:${nonce}`;
}
