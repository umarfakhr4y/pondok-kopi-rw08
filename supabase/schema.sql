-- =============================================================================
-- Schema Database Portal RW 08 Pondok Kopi (Supabase PostgreSQL + RLS)
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Helper Functions & Updated-At Trigger
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Tabel Profiles (Sinkron dengan auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  rt_number text,
  house_address text,
  role text not null default 'warga' check (role in ('warga', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Mencegah eskalasi role oleh user non-admin (kecuali eksekusi langsung dari SQL editor/service role)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Tidak diizinkan mengubah role akun.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Trigger otomatis membuat baris profile saat user baru mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, rt_number, house_address, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'rt_number'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'house_address'), ''),
    'warga'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 3. Pengaturan & Profil RW (Singleton Row)
-- -----------------------------------------------------------------------------
create table if not exists public.rw_settings (
  id integer primary key default 1 check (id = 1),
  rw_name text not null default 'RW 08 Pondok Kopi',
  kelurahan text not null default 'Pondok Kopi',
  kecamatan text not null default 'Duren Sawit',
  kota text not null default 'Jakarta Timur',
  tagline text not null default 'Guyub, Transparan, Aman, dan Melayani Warga',
  vision text not null default '',
  mission text not null default '',
  history text not null default '',
  rules_summary text not null default '',
  rules_pdf_url text,
  secretariat_address text not null default '',
  map_embed_url text,
  official_whatsapp text,
  official_email text,
  logo_url text,
  rt_list text[] not null default array['01','02','03','04','05','06','07','08','09','10','11','12'],
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_rw_settings_updated_at on public.rw_settings;
create trigger trg_rw_settings_updated_at
  before update on public.rw_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Struktur Kepengurusan & Lembaga RW
-- -----------------------------------------------------------------------------
create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in ('rw', 'rt', 'karang_taruna', 'pkk', 'posyandu', 'dkm', 'security')
  ),
  name text not null,
  position text not null,
  rt_scope text,
  period text,
  phone text,
  photo_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_org_members_updated_at on public.organization_members;
create trigger trg_org_members_updated_at
  before update on public.organization_members
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Kontak Darurat
-- -----------------------------------------------------------------------------
create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  phone text not null,
  whatsapp text,
  description text,
  is_24h boolean not null default false,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_emergency_contacts_updated_at on public.emergency_contacts;
create trigger trg_emergency_contacts_updated_at
  before update on public.emergency_contacts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Berita, Pengumuman & Agenda Kegiatan
-- -----------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('berita', 'pengumuman', 'agenda')),
  category text not null default 'Umum',
  title text not null,
  slug text not null unique,
  content text not null,
  cover_url text,
  event_date timestamptz,
  event_location text,
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Layanan Surat Pengantar Mandiri
-- -----------------------------------------------------------------------------
create table if not exists public.letter_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  requirements text[] not null default '{}',
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_letter_types_updated_at on public.letter_types;
create trigger trg_letter_types_updated_at
  before update on public.letter_types
  for each row execute function public.set_updated_at();

create table if not exists public.letter_requests (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  letter_type_id uuid not null references public.letter_types(id) on delete restrict,
  applicant_name text not null,
  applicant_phone text not null,
  rt_number text not null,
  address text not null,
  purpose text not null,
  attachment_paths text[] not null default '{}',
  status text not null default 'pending' check (
    status in ('pending', 'processing', 'ready', 'completed', 'rejected')
  ),
  admin_note text,
  result_file_path text,
  processed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_letter_requests_updated_at on public.letter_requests;
create trigger trg_letter_requests_updated_at
  before update on public.letter_requests
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. Kanal Aspirasi & Pengaduan Warga
-- -----------------------------------------------------------------------------
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  title text not null,
  description text not null,
  location text not null,
  rt_number text,
  photo_url text,
  is_anonymous boolean not null default false,
  is_public boolean not null default true,
  status text not null default 'open' check (
    status in ('open', 'in_progress', 'resolved', 'rejected')
  ),
  admin_response text,
  resolution_photo_url text,
  processed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_complaints_updated_at on public.complaints;
create trigger trg_complaints_updated_at
  before update on public.complaints
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. Transparansi Keuangan RW
-- -----------------------------------------------------------------------------
create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  category text not null,
  amount bigint not null check (amount > 0),
  transaction_date date not null default current_date,
  description text not null,
  receipt_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_finance_transactions_updated_at on public.finance_transactions;
create trigger trg_finance_transactions_updated_at
  before update on public.finance_transactions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. Direktori UMKM & Jasa Warga
-- -----------------------------------------------------------------------------
create table if not exists public.umkm_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  business_name text not null,
  category text not null,
  description text not null,
  price_range text,
  owner_name text not null,
  whatsapp text not null,
  rt_number text not null,
  address text,
  photo_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_umkm_listings_updated_at on public.umkm_listings;
create trigger trg_umkm_listings_updated_at
  before update on public.umkm_listings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. Audit Logs Admin
-- -----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.rw_settings enable row level security;
alter table public.organization_members enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.posts enable row level security;
alter table public.letter_types enable row level security;
alter table public.letter_requests enable row level security;
alter table public.complaints enable row level security;
alter table public.finance_transactions enable row level security;
alter table public.umkm_listings enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- RW Settings
drop policy if exists "rw_settings_public_read" on public.rw_settings;
create policy "rw_settings_public_read" on public.rw_settings
  for select using (true);

drop policy if exists "rw_settings_admin_all" on public.rw_settings;
create policy "rw_settings_admin_all" on public.rw_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Organization Members
drop policy if exists "org_members_public_read" on public.organization_members;
create policy "org_members_public_read" on public.organization_members
  for select using (is_active = true or public.is_admin());

drop policy if exists "org_members_admin_all" on public.organization_members;
create policy "org_members_admin_all" on public.organization_members
  for all using (public.is_admin()) with check (public.is_admin());

-- Emergency Contacts
drop policy if exists "emergency_public_read" on public.emergency_contacts;
create policy "emergency_public_read" on public.emergency_contacts
  for select using (is_active = true or public.is_admin());

drop policy if exists "emergency_admin_all" on public.emergency_contacts;
create policy "emergency_admin_all" on public.emergency_contacts
  for all using (public.is_admin()) with check (public.is_admin());

-- Posts
drop policy if exists "posts_public_read" on public.posts;
create policy "posts_public_read" on public.posts
  for select using (is_published = true or public.is_admin());

drop policy if exists "posts_admin_all" on public.posts;
create policy "posts_admin_all" on public.posts
  for all using (public.is_admin()) with check (public.is_admin());

-- Letter Types
drop policy if exists "letter_types_public_read" on public.letter_types;
create policy "letter_types_public_read" on public.letter_types
  for select using (is_active = true or public.is_admin());

drop policy if exists "letter_types_admin_all" on public.letter_types;
create policy "letter_types_admin_all" on public.letter_types
  for all using (public.is_admin()) with check (public.is_admin());

-- Letter Requests (Hanya pemilik & admin)
drop policy if exists "letter_requests_select_own_or_admin" on public.letter_requests;
create policy "letter_requests_select_own_or_admin" on public.letter_requests
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "letter_requests_insert_own" on public.letter_requests;
create policy "letter_requests_insert_own" on public.letter_requests
  for insert with check (auth.uid() = user_id);

drop policy if exists "letter_requests_admin_update_delete" on public.letter_requests;
create policy "letter_requests_admin_update_delete" on public.letter_requests
  for all using (public.is_admin()) with check (public.is_admin());

-- Complaints
drop policy if exists "complaints_select_policy" on public.complaints;
create policy "complaints_select_policy" on public.complaints
  for select using (is_public = true or auth.uid() = user_id or public.is_admin());

drop policy if exists "complaints_insert_own" on public.complaints;
create policy "complaints_insert_own" on public.complaints
  for insert with check (auth.uid() = user_id);

drop policy if exists "complaints_admin_all" on public.complaints;
create policy "complaints_admin_all" on public.complaints
  for all using (public.is_admin()) with check (public.is_admin());

-- Finance Transactions
drop policy if exists "finance_public_read" on public.finance_transactions;
create policy "finance_public_read" on public.finance_transactions
  for select using (true);

drop policy if exists "finance_admin_all" on public.finance_transactions;
create policy "finance_admin_all" on public.finance_transactions
  for all using (public.is_admin()) with check (public.is_admin());

-- UMKM Listings
drop policy if exists "umkm_select_policy" on public.umkm_listings;
create policy "umkm_select_policy" on public.umkm_listings
  for select using (status = 'approved' or auth.uid() = user_id or public.is_admin());

drop policy if exists "umkm_insert_auth" on public.umkm_listings;
create policy "umkm_insert_auth" on public.umkm_listings
  for insert with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "umkm_admin_all" on public.umkm_listings;
create policy "umkm_admin_all" on public.umkm_listings
  for all using (public.is_admin()) with check (public.is_admin());

-- Audit Logs (Hanya Admin)
drop policy if exists "audit_logs_admin_read_insert" on public.audit_logs;
create policy "audit_logs_admin_read_insert" on public.audit_logs
  for all using (public.is_admin()) with check (public.is_admin());

-- =============================================================================
-- STORAGE BUCKETS & POLICIES
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('private-documents', 'private-documents', false)
on conflict (id) do nothing;

-- Public Assets Policies
drop policy if exists "public_assets_read" on storage.objects;
create policy "public_assets_read" on storage.objects
  for select using (bucket_id = 'public-assets');

drop policy if exists "public_assets_citizen_upload" on storage.objects;
create policy "public_assets_citizen_upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'public-assets'
    and (storage.foldername(name))[1] in ('complaints', 'umkm')
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "public_assets_admin_all" on storage.objects;
create policy "public_assets_admin_all" on storage.objects
  for all to authenticated
  using (bucket_id = 'public-assets' and public.is_admin())
  with check (bucket_id = 'public-assets' and public.is_admin());

-- Private Documents Policies
-- Warga dapat upload & lihat di folder <user_id>/... dan lihat file hasil di results/<user_id>/...
drop policy if exists "private_docs_owner_insert" on storage.objects;
create policy "private_docs_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'private-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "private_docs_owner_select" on storage.objects;
create policy "private_docs_owner_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'private-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or (
        (storage.foldername(name))[1] = 'results'
        and (storage.foldername(name))[2] = auth.uid()::text
      )
      or public.is_admin()
    )
  );

drop policy if exists "private_docs_admin_all" on storage.objects;
create policy "private_docs_admin_all" on storage.objects
  for all to authenticated
  using (bucket_id = 'private-documents' and public.is_admin())
  with check (bucket_id = 'private-documents' and public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. Galeri Dokumentasi Kegiatan RW
-- -----------------------------------------------------------------------------
create table if not exists public.gallery_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'Kegiatan RW',
  description text not null,
  image_urls text[] not null default '{}',
  activity_date date,
  is_published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_gallery_posts_updated_at on public.gallery_posts;
create trigger trg_gallery_posts_updated_at
  before update on public.gallery_posts
  for each row execute function public.set_updated_at();

alter table public.gallery_posts enable row level security;

drop policy if exists "gallery_public_read" on public.gallery_posts;
create policy "gallery_public_read" on public.gallery_posts
  for select using (is_published = true or public.is_admin());

drop policy if exists "gallery_admin_all" on public.gallery_posts;
create policy "gallery_admin_all" on public.gallery_posts
  for all using (public.is_admin()) with check (public.is_admin());

-- =============================================================================
-- SCHEMA & TABLE GRANTS (Diperlukan agar role anon & authenticated dapat query
-- sesuai batasan Row Level Security di atas)
-- =============================================================================
grant usage on schema public to anon, authenticated;

grant select on
  public.rw_settings,
  public.organization_members,
  public.emergency_contacts,
  public.posts,
  public.letter_types,
  public.finance_transactions,
  public.umkm_listings,
  public.complaints,
  public.gallery_posts
to anon;

grant select, insert, update, delete on
  public.profiles,
  public.rw_settings,
  public.organization_members,
  public.emergency_contacts,
  public.posts,
  public.letter_types,
  public.letter_requests,
  public.complaints,
  public.finance_transactions,
  public.umkm_listings,
  public.audit_logs,
  public.gallery_posts
to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;
