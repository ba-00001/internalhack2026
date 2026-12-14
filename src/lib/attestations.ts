import { sql } from "@/lib/db";
import { ensureSeed } from "@/lib/seed";

export type LivenessAttestation = {
  score: number;
  provider: string;
  expires_at: string;
};

export type SolanaAttestation = {
  wallet_address: string;
  provider: string;
  expires_at: string;
};

export async function setLivenessAttestation(
  ownerSub: string,
  score: number,
  provider: string,
  detail: string,
): Promise<void> {
  await ensureSeed();
  const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  await sql(
    `insert into viewer_attestations (owner_sub, kind, score, provider, detail, expires_at)
     values ($1, 'liveness', $2, $3, $4, $5)
     on conflict (owner_sub, kind) do update set
       score = excluded.score,
       provider = excluded.provider,
       detail = excluded.detail,
       expires_at = excluded.expires_at,
       created_at = now()`,
    [ownerSub, score, provider, detail, expires],
  );
}

export async function setSolanaAttestation(
  ownerSub: string,
  walletAddress: string,
  provider: string,
  detail: string,
): Promise<void> {
  await ensureSeed();
  const expires = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
  await sql(
    `insert into viewer_attestations
       (owner_sub, kind, wallet_address, provider, detail, expires_at)
     values ($1, 'solana', $2, $3, $4, $5)
     on conflict (owner_sub, kind) do update set
       wallet_address = excluded.wallet_address,
       provider = excluded.provider,
       detail = excluded.detail,
       expires_at = excluded.expires_at,
       created_at = now()`,
    [ownerSub, walletAddress, provider, detail, expires],
  );
}

export async function getValidLiveness(
  ownerSub: string,
): Promise<LivenessAttestation | null> {
  await ensureSeed();
  const rows = await sql<{
    score: number;
    provider: string;
    expires_at: string;
  }>(
    `select score, provider, expires_at from viewer_attestations
     where owner_sub = $1 and kind = 'liveness' and expires_at > now()`,
    [ownerSub],
  );
  const row = rows[0];
  if (!row || row.score == null) return null;
  return row;
}

export async function getValidSolana(
  ownerSub: string,
): Promise<SolanaAttestation | null> {
  await ensureSeed();
  const rows = await sql<{
    wallet_address: string;
    provider: string;
    expires_at: string;
  }>(
    `select wallet_address, provider, expires_at from viewer_attestations
     where owner_sub = $1 and kind = 'solana' and expires_at > now()`,
    [ownerSub],
  );
  const row = rows[0];
  if (!row?.wallet_address) return null;
  return row;
}
