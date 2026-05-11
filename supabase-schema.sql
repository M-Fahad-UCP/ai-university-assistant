-- ============================================================
-- AI University Assistant — Supabase Schema (Safe / Idempotent)
-- Safe to run multiple times — uses IF NOT EXISTS everywhere
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists vector;

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists public.profiles (
  id           uuid references auth.users(id) on delete cascade primary key,
  email        text unique not null,
  full_name    text,
  avatar_url   text,
  university   text,
  course       text,
  year         int check (year between 1 and 8),
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null
);

alter table public.profiles enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='profiles' and policyname='Users can view own profile'
  ) then
    create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='profiles' and policyname='Users can update own profile'
  ) then
    create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='profiles' and policyname='Users can insert own profile'
  ) then
    create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
  end if;
end $$;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- CHATS
-- ============================================================
create table if not exists public.chats (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references public.profiles(id) on delete cascade not null,
  title       text not null default 'New Chat',
  chat_type   text not null default 'general'
                check (chat_type in ('general', 'pdf', 'timetable', 'assignment')),
  pdf_id      uuid,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null
);

alter table public.chats enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='chats' and policyname='Users can manage own chats'
  ) then
    create policy "Users can manage own chats" on public.chats for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create index if not exists chats_user_id_idx on public.chats(user_id);
create index if not exists chats_created_at_idx on public.chats(created_at desc);

-- ============================================================
-- MESSAGES
-- ============================================================
create table if not exists public.messages (
  id           uuid default uuid_generate_v4() primary key,
  chat_id      uuid references public.chats(id) on delete cascade not null,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  role         text not null check (role in ('user', 'assistant', 'system')),
  content      text not null,
  tokens_used  int default 0,
  created_at   timestamptz default now() not null
);

alter table public.messages enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='messages' and policyname='Users can manage messages in own chats'
  ) then
    create policy "Users can manage messages in own chats" on public.messages for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create index if not exists messages_chat_id_idx on public.messages(chat_id);
create index if not exists messages_created_at_idx on public.messages(created_at asc);

-- ============================================================
-- UPLOADED PDFs
-- ============================================================
create table if not exists public.uploaded_pdfs (
  id                uuid default uuid_generate_v4() primary key,
  user_id           uuid references public.profiles(id) on delete cascade not null,
  file_name         text not null,
  file_path         text not null,
  file_size         int,
  extracted_text    text,
  chunk_count       int default 0,
  processing_status text default 'pending'
                    check (processing_status in ('pending', 'processing', 'done', 'error')),
  created_at        timestamptz default now() not null
);

alter table public.uploaded_pdfs enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='uploaded_pdfs' and policyname='Users can manage own PDFs'
  ) then
    create policy "Users can manage own PDFs" on public.uploaded_pdfs for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

-- Add FK from chats → uploaded_pdfs (safe)
do $$ begin
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_name = 'chats_pdf_id_fkey' and table_name = 'chats'
  ) then
    alter table public.chats
      add constraint chats_pdf_id_fkey
      foreign key (pdf_id) references public.uploaded_pdfs(id) on delete set null;
  end if;
end $$;

-- ============================================================
-- PDF CHUNKS (RAG / vector search)
-- ============================================================
create table if not exists public.pdf_chunks (
  id          uuid default uuid_generate_v4() primary key,
  pdf_id      uuid references public.uploaded_pdfs(id) on delete cascade not null,
  user_id     uuid references public.profiles(id) on delete cascade not null,
  chunk_index int not null,
  content     text not null,
  embedding   vector(1536),
  created_at  timestamptz default now() not null
);

alter table public.pdf_chunks enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='pdf_chunks' and policyname='Users can access own PDF chunks'
  ) then
    create policy "Users can access own PDF chunks" on public.pdf_chunks for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create index if not exists pdf_chunks_pdf_id_idx on public.pdf_chunks(pdf_id);

-- Vector similarity search function
create or replace function match_pdf_chunks(
  query_embedding vector(1536),
  match_pdf_id    uuid,
  match_count     int default 5,
  match_threshold float default 0.7
)
returns table (id uuid, content text, chunk_index int, similarity float)
language plpgsql
as $$
begin
  return query
  select
    pc.id,
    pc.content,
    pc.chunk_index,
    1 - (pc.embedding <=> query_embedding) as similarity
  from public.pdf_chunks pc
  where
    pc.pdf_id = match_pdf_id
    and 1 - (pc.embedding <=> query_embedding) > match_threshold
  order by pc.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- ============================================================
-- TIMETABLE ENTRIES
-- ============================================================
create table if not exists public.timetable_entries (
  id           uuid default uuid_generate_v4() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  subject      text not null,
  lecturer     text,
  room         text,
  day_of_week  text not null
                check (day_of_week in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  start_time   time not null,
  end_time     time not null,
  semester     text,
  color        text default '#6366f1',
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null
);

alter table public.timetable_entries enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='timetable_entries' and policyname='Users can manage own timetable'
  ) then
    create policy "Users can manage own timetable" on public.timetable_entries for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create index if not exists timetable_user_id_idx on public.timetable_entries(user_id);
create index if not exists timetable_day_idx on public.timetable_entries(day_of_week);

-- ============================================================
-- ASSIGNMENTS
-- ============================================================
create table if not exists public.assignments (
  id             uuid default uuid_generate_v4() primary key,
  user_id        uuid references public.profiles(id) on delete cascade not null,
  title          text not null,
  description    text,
  subject        text,
  due_date       date,
  status         text default 'todo'
                 check (status in ('todo', 'in_progress', 'done')),
  ai_suggestions text,
  created_at     timestamptz default now() not null,
  updated_at     timestamptz default now() not null
);

alter table public.assignments enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='assignments' and policyname='Users can manage own assignments'
  ) then
    create policy "Users can manage own assignments" on public.assignments for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create index if not exists assignments_user_id_idx on public.assignments(user_id);
create index if not exists assignments_due_date_idx on public.assignments(due_date);

-- ============================================================
-- UPDATED_AT trigger function + triggers
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists handle_updated_at on public.profiles;
create trigger handle_updated_at before update on public.profiles
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at on public.chats;
create trigger handle_updated_at before update on public.chats
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at on public.timetable_entries;
create trigger handle_updated_at before update on public.timetable_entries
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at on public.assignments;
create trigger handle_updated_at before update on public.assignments
  for each row execute procedure public.handle_updated_at();

-- ============================================================
-- STORAGE BUCKET (run once manually if not already created)
-- ============================================================
insert into storage.buckets (id, name, public)
  values ('pdfs', 'pdfs', false)
  on conflict (id) do nothing;

-- Storage RLS policies (safe — drop then recreate)
drop policy if exists "Users can upload own PDFs" on storage.objects;
create policy "Users can upload own PDFs" on storage.objects for insert
  with check (bucket_id = 'pdfs' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users can read own PDFs" on storage.objects;
create policy "Users can read own PDFs" on storage.objects for select
  using (bucket_id = 'pdfs' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users can delete own PDFs" on storage.objects;
create policy "Users can delete own PDFs" on storage.objects for delete
  using (bucket_id = 'pdfs' and auth.uid()::text = (storage.foldername(name))[1]);
