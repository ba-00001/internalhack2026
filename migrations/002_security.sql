alter table projects add column if not exists owner_sub text;
create index if not exists projects_owner_sub_idx on projects (owner_sub);

create table if not exists viewer_attestations (
  owner_sub text not null,
  kind text not null check (kind in ('liveness', 'solana')),
  score double precision,
  wallet_address text,
  provider text not null default '',
  detail text not null default '',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (owner_sub, kind)
);
