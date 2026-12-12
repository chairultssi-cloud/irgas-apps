-- IRGAS Firebase -> Supabase migration foundation
-- Keeps the original Firestore collection/document shape in JSONB so existing
-- records can be imported without lossy column mapping.

create table if not exists public.irgas_documents (
  collection text not null,
  document_id text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, document_id),
  constraint irgas_documents_collection_name check (collection ~ '^[a-z][a-z0-9_]{0,62}$')
);

create index if not exists irgas_documents_collection_idx
  on public.irgas_documents (collection);
create index if not exists irgas_documents_data_gin_idx
  on public.irgas_documents using gin (data);

create or replace function public.irgas_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists irgas_documents_updated_at on public.irgas_documents;
create trigger irgas_documents_updated_at
before update on public.irgas_documents
for each row execute function public.irgas_set_updated_at();

alter table public.irgas_documents enable row level security;

-- Initial safe default: authenticated users can read app documents.
-- Writes are performed by trusted server-side code using the service-role key.
-- Do NOT expose the service-role key in Vite/client environment variables.
drop policy if exists "Authenticated users can read IRGAS documents" on public.irgas_documents;
create policy "Authenticated users can read IRGAS documents"
  on public.irgas_documents for select to authenticated
  using (true);

-- No INSERT/UPDATE/DELETE policy for anon/authenticated is intentional.
-- Add narrowly scoped policies only after role/permission claims are migrated.

grant select on public.irgas_documents to authenticated;
grant all on public.irgas_documents to service_role;

-- Enable Realtime updates for the document table (safe to run more than once).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'irgas_documents'
  ) then
    alter publication supabase_realtime add table public.irgas_documents;
  end if;
exception when undefined_object then
  raise notice 'supabase_realtime publication is not available in this project yet';
end;
$$;
