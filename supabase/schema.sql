-- Schéma Supabase de « Vies Ordinaires ».
-- À coller une fois dans Supabase > SQL Editor > New query, puis « Run ».
-- Le code de partie (6 caractères aléatoires) sert de clé d'accès : quiconque a le lien peut jouer.

create table if not exists parties (
  code text primary key check (code ~ '^[a-z0-9]{6}$'),
  name text not null check (char_length(name) <= 80),
  mj_id text not null,
  longueur text not null default 'normale' check (longueur in ('courte', 'normale', 'longue')),
  scene text not null default '' check (char_length(scene) <= 2000),
  dd int not null default 10 check (dd between 1 and 40),
  annee int check (annee between 1900 and 2100),
  solo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Pour une base créée avant la v0.7 :
alter table parties add column if not exists annee int check (annee between 1900 and 2100);
alter table parties add column if not exists solo boolean not null default false;

create table if not exists characters (
  party_code text not null references parties(code) on delete cascade,
  uid text not null check (char_length(uid) <= 64),
  data jsonb not null check (pg_column_size(data) < 32000),
  updated_at timestamptz not null default now(),
  primary key (party_code, uid)
);

create table if not exists rolls (
  id uuid primary key default gen_random_uuid(),
  party_code text not null references parties(code) on delete cascade,
  created_at timestamptz not null default now(),
  entry jsonb not null check (pg_column_size(entry) < 8000)
);
create index if not exists rolls_party_time on rolls (party_code, created_at desc);

alter table parties enable row level security;
alter table characters enable row level security;
alter table rolls enable row level security;

-- Jeu entre amis : lecture et écriture ouvertes à qui connaît le code, pas de suppression.
create policy "lire parties" on parties for select using (true);
create policy "creer parties" on parties for insert with check (true);
create policy "modifier parties" on parties for update using (true) with check (true);
create policy "lire persos" on characters for select using (true);
create policy "creer persos" on characters for insert with check (true);
create policy "modifier persos" on characters for update using (true) with check (true);
create policy "lire jets" on rolls for select using (true);
create policy "ajouter jets" on rolls for insert with check (true);

-- Diffusion en temps réel des changements.
alter publication supabase_realtime add table parties, characters, rolls;
