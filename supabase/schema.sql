create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  done boolean default false,
  created_at timestamptz default now()
);
