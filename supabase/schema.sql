-- Juragan Kos v1.0 Release — Supabase PostgreSQL Schema & Row Level Security
-- Jalankan di Supabase SQL Editor (Authentication -> Providers -> Email aktifkan)

create extension if not exists "pgcrypto";

-- 1. Profil Pemain (Terikat 1-ke-1 dengan auth.users Email & Password)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  juragan_code text unique not null,
  display_name text not null check (char_length(display_name) between 2 and 32),
  kos_name text not null default 'Kos Nusantara',
  district text not null default 'kampus' check (district in ('kampus', 'cbd', 'industri', 'heritage')),
  avatar_json jsonb not null default '{}'::jsonb,
  style text not null default 'kekeluargaan' check (style in ('tegas', 'santai', 'kekeluargaan')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_juragan_code on public.profiles(juragan_code);

-- 2. Cloud Save Penuh (Progres Cerita, Tata Kota, Ekonomi, Penghuni)
create table if not exists public.saves (
  player_id uuid primary key references public.profiles(id) on delete cascade,
  schema_version int not null default 4,
  save_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Snapshot Ringkas Pulau Tetangga (<= 16 KB, dibaca oleh teman meski offline)
create table if not exists public.islands (
  player_id uuid primary key references public.profiles(id) on delete cascade,
  schema_version int not null default 4,
  district text not null default 'kampus',
  snapshot_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Pertemanan & 6 Slot Dermaga Kepulauan
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'accepted' check (status in ('pending', 'accepted', 'blocked')),
  slot_order int check (slot_order between 1 and 6),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

create index if not exists idx_friendships_requester on public.friendships(requester_id);
create index if not exists idx_friendships_addressee on public.friendships(addressee_id);

-- 5. Kotak Pos & Hadiah Harian (Dilindungi Idempotency Key)
create table if not exists public.mailbox_gifts (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text unique not null,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  gift_type text not null check (gift_type in ('cash', 'help_care', 'applicant', 'coop_reward')),
  amount int not null default 0 check (amount >= 0 and amount <= 250000),
  payload_json jsonb not null default '{}'::jsonb,
  status text not null default 'unread' check (status in ('unread', 'claimed', 'expired')),
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);

create index if not exists idx_mailbox_receiver_status on public.mailbox_gifts(receiver_id, status);
create index if not exists idx_mailbox_sender_day on public.mailbox_gifts(sender_id, created_at);

-- 6. Festival Kepulauan Co-op Mingguan
create table if not exists public.coop_events (
  id uuid primary key default gen_random_uuid(),
  week_key text not null,
  player_id uuid not null references public.profiles(id) on delete cascade,
  contribution_count int not null default 0 check (contribution_count >= 0),
  reward_claimed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (week_key, player_id)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.islands enable row level security;
alter table public.friendships enable row level security;
alter table public.mailbox_gifts enable row level security;
alter table public.coop_events enable row level security;

create policy "profiles_select_all_auth" on public.profiles
  for select to authenticated using (true);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id);

create policy "saves_own_only" on public.saves
  for all to authenticated using (auth.uid() = player_id) with check (auth.uid() = player_id);

create policy "islands_select_auth" on public.islands
  for select to authenticated using (true);
create policy "islands_upsert_own" on public.islands
  for all to authenticated using (auth.uid() = player_id) with check (auth.uid() = player_id);

create policy "friendships_own_parties" on public.friendships
  for all to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id)
  with check (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "mailbox_select_own" on public.mailbox_gifts
  for select to authenticated
  using (auth.uid() = receiver_id or auth.uid() = sender_id);

create policy "coop_select_all" on public.coop_events
  for select to authenticated using (true);
create policy "coop_upsert_own" on public.coop_events
  for all to authenticated using (auth.uid() = player_id) with check (auth.uid() = player_id);
