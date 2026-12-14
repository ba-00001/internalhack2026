import { randomBytes } from "node:crypto";
import * as ed25519 from "@noble/ed25519";
import bs58 from "bs58";
import { sql } from "@/lib/db";

export type SiwsChallenge = {
  domain: string;
  statement: string;
  uri: string;
  nonce: string;
  issuedAt: string;
  expirationTime: string;
  version: string;
  chainId: string;
};

export function buildSiwsMessage(challenge: SiwsChallenge, address: string): string {
  return [
    `${challenge.domain} wants you to sign in with your Solana account:`,
    address,
    "",
    challenge.statement,
    "",
    `URI: ${challenge.uri}`,
    `Version: ${challenge.version}`,
    `Chain ID: ${challenge.chainId}`,
    `Nonce: ${challenge.nonce}`,
    `Issued At: ${challenge.issuedAt}`,
    `Expiration Time: ${challenge.expirationTime}`,
  ].join("\n");
}

export async function createSiwsChallenge(
  domain: string,
  uri: string,
): Promise<SiwsChallenge> {
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = new Date().toISOString();
  const expirationTime = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const challenge: SiwsChallenge = {
    domain,
    statement:
      "Sign in to Seasonal OHQ Pilot to bind your hackathon submission identity.",
    uri,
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

export async function consumeSiwsNonce(
  nonce: string,
): Promise<SiwsChallenge | null> {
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
  return typeof row.payload === "string"
    ? (JSON.parse(row.payload) as SiwsChallenge)
    : row.payload;
}

/** Verify an ed25519 signature over the SIWS message text (base58-encoded). */
export async function verifySiwsSignature(params: {
  address: string;
  message: string;
  signature: string;
}): Promise<boolean> {
  try {
    const publicKey = bs58.decode(params.address);
    const signature = bs58.decode(params.signature);
    if (publicKey.length !== 32 || signature.length !== 64) return false;
    const message = new TextEncoder().encode(params.message);
    return ed25519.verify(signature, message, publicKey);
  } catch {
    return false;
  }
}
