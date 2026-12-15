create table if not exists events (
  id text primary key,
  slug text not null unique,
  name text not null,
  format text not null default 'seasonal',
  submissions_open timestamptz not null,
  submissions_close timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists challenges (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  slug text not null,
  name text not null,
  prize text,
  sponsor text,
  kind text not null default 'partner',
  short_description text not null,
  long_description text not null,
  unique (event_id, slug)
);

create table if not exists roster (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  email text not null,
  display_name text not null,
  registered boolean not null default true,
  checked_in boolean not null default false,
  unique (event_id, email)
);

create table if not exists projects (
  owner_sub text,
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  status text not null check (status in ('draft', 'submitted')),
  name text not null,
  short_description text not null default '',
  description text not null default '',
  technologies text[] not null default '{}',
  github_url text,
  demo_url text,
  video_url text,
  submitter_email text not null,
  submitter_name text not null,
  team_members text[] not null default '{}',
  auth_method text not null default 'demo',
  wallet_address text,
  human_verified boolean not null default false,
  human_score double precision,
  registration_score double precision,
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists project_challenges (
  project_id text not null references projects(id) on delete cascade,
  challenge_id text not null references challenges(id) on delete cascade,
  eligibility_score double precision,
  eligibility_label text,
  primary key (project_id, challenge_id)
);

create table if not exists auth_nonces (
  nonce text primary key,
  purpose text not null,
  payload jsonb not null default '{}',
  expires_at timestamptz not null,
  consumed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists submission_events (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  project_id text references projects(id) on delete set null,
  kind text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
