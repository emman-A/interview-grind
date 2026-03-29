create table if not exists profiles (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  headline text not null,
  raw_text text not null,
  created_at timestamptz not null default now()
);

create table if not exists stories (
  id text primary key,
  profile_id text not null references profiles(id) on delete cascade,
  title text not null,
  situation text not null,
  task text not null,
  actions jsonb not null,
  result text not null,
  impact text not null,
  skills jsonb not null,
  themes jsonb not null
);

create table if not exists prep_sessions (
  id text primary key,
  profile_id text not null references profiles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  selected_question_id text not null,
  answers jsonb not null,
  audio_queue jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists profiles_user_id_idx on profiles(user_id);
create index if not exists stories_profile_id_idx on stories(profile_id);
create index if not exists prep_sessions_profile_id_idx on prep_sessions(profile_id);
create index if not exists prep_sessions_user_id_idx on prep_sessions(user_id);
create index if not exists prep_sessions_created_at_idx on prep_sessions(created_at desc);

alter table profiles enable row level security;
alter table stories enable row level security;
alter table prep_sessions enable row level security;

create policy "Users manage own profiles"
on profiles
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage own stories"
on stories
for all
using (
  exists (
    select 1 from profiles
    where profiles.id = stories.profile_id
    and profiles.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from profiles
    where profiles.id = stories.profile_id
    and profiles.user_id = auth.uid()
  )
);

create policy "Users manage own prep sessions"
on prep_sessions
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
