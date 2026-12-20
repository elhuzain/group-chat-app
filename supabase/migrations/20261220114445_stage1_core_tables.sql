-- Stage 1: the core tables (people, clubs, channels, messages) and their
-- privacy rules. Later stages add mentions, reactions, meet-ups and RSVPs.
--
-- Privacy model in one line: you see a club if you're in it; you see a
-- channel if you're in it, or it's public and you're in its club; you see a
-- message if you can see its channel. Row-level security (RLS) enforces this
-- on every query, whoever sends it.


-- ---------------------------------------------------------------------------
-- Guests never touch the database: take away everything from the anon role.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on functions from anon;
alter default privileges in schema public revoke all on sequences from anon;


-- ---------------------------------------------------------------------------
-- Profiles: one per person.
-- No foreign key to auth.users, so the sample data's members can be seeded
-- as profiles without sign-ins. A signed-up user's profile shares the id of
-- their auth account (see handle_new_user below).
-- ---------------------------------------------------------------------------
create table public.profiles (
  id              uuid primary key default gen_random_uuid(),
  display_name    text not null check (char_length(display_name) between 1 and 50),
  avatar_seed     text not null,
  avatar_url      text,
  status_emoji    text,
  status_text     text check (char_length(status_text) <= 100),
  status_clear_at timestamptz(3),
  created_at      timestamptz(3) not null default now()
);


-- ---------------------------------------------------------------------------
-- Clubs and who belongs to them.
-- ---------------------------------------------------------------------------
create table public.clubs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 50),
  description text not null default '' check (char_length(description) <= 200),
  crest       text not null check (crest in ('run', 'game', 'book', 'film')),
  color_pair  text not null check (color_pair in
                ('towpath', 'slate', 'oxblood', 'petrol', 'plum', 'midnight', 'lagoon', 'cocoa')),
  owner_id    uuid not null references public.profiles (id),
  invite_code text not null unique default encode(extensions.gen_random_bytes(12), 'hex'),
  created_at  timestamptz(3) not null default now()
);

create table public.club_members (
  club_id   uuid not null references public.clubs (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  role      text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz(3) not null default now(),
  primary key (club_id, user_id)
);
create index club_members_user_id_idx on public.club_members (user_id);


-- ---------------------------------------------------------------------------
-- Channels. A DM is a channel of kind 'dm': private, nameless, two members.
-- ---------------------------------------------------------------------------
create table public.channels (
  id              uuid primary key default gen_random_uuid(),
  club_id         uuid not null references public.clubs (id) on delete cascade,
  kind            text not null default 'channel' check (kind in ('channel', 'dm')),
  name            text check (name ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(name) <= 40),
  topic           text not null default '' check (char_length(topic) <= 200),
  is_private      boolean not null default false,
  created_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz(3) not null default now(),
  -- Newest top-level message, for sorting the channel list by activity.
  last_message_at timestamptz(3),
  check (
    (kind = 'channel' and name is not null) or
    (kind = 'dm' and name is null and is_private)
  )
);
create index channels_club_id_idx on public.channels (club_id);
create unique index channels_club_id_name_key on public.channels (club_id, name)
  where kind = 'channel';

-- Who's in each channel, with their per-channel settings.
create table public.channel_members (
  channel_id   uuid not null references public.channels (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  -- Read up to here: unread counts come from it, on every device.
  last_read_at timestamptz(3) not null default now(),
  -- Notification setting (README: Notification Controls).
  notify       text not null default 'all' check (notify in ('all', 'mentions', 'muted')),
  joined_at    timestamptz(3) not null default now(),
  primary key (channel_id, user_id)
);
create index channel_members_user_id_idx on public.channel_members (user_id);


-- ---------------------------------------------------------------------------
-- Messages.
-- ---------------------------------------------------------------------------
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels (id) on delete cascade,
  -- Null for channel messages, the parent's id for thread replies.
  parent_id  uuid references public.messages (id) on delete cascade,
  author_id  uuid not null default auth.uid() references public.profiles (id),
  body       text not null check (char_length(body) between 1 and 4000),
  -- Generated by the browser on send, so a retried send is saved once.
  client_id  uuid not null,
  -- Milliseconds, the precision JavaScript sees (technical-requirements.md).
  created_at timestamptz(3) not null default now(),
  edited_at  timestamptz(3),
  unique (author_id, client_id)
);
-- Paging through a channel, newest first, with id as the tie-breaker.
create index messages_channel_page_idx on public.messages (channel_id, created_at desc, id desc)
  where parent_id is null;
create index messages_parent_id_idx on public.messages (parent_id, created_at)
  where parent_id is not null;


-- ---------------------------------------------------------------------------
-- Helper functions for the privacy rules.
-- They live in a schema the API doesn't expose, and run with the owner's
-- rights (security definer) so a policy on channel_members can look at
-- channel_members without the policy checking itself forever.
-- ---------------------------------------------------------------------------
create schema if not exists private;

create function private.is_club_member(p_club_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.club_members
    where club_id = p_club_id and user_id = (select auth.uid())
  );
$$;

create function private.is_channel_member(p_channel_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.channel_members
    where channel_id = p_channel_id and user_id = (select auth.uid())
  );
$$;

-- In it, or it's a public channel in one of your clubs.
create function private.can_see_channel(p_channel_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.channels c
    where c.id = p_channel_id
      and (
        private.is_channel_member(c.id)
        or (c.kind = 'channel' and not c.is_private and private.is_club_member(c.club_id))
      )
  );
$$;

-- Do you share a club with this person? (You can see their profile.)
create function private.shares_club_with(p_user_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.club_members mine
    join public.club_members theirs on theirs.club_id = mine.club_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = p_user_id
  );
$$;

grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;


-- ---------------------------------------------------------------------------
-- Triggers.
-- ---------------------------------------------------------------------------

-- A new sign-up gets a profile with the same id.
create function private.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_seed)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
             split_part(new.email, '@', 1)),
    new.id::text
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- A thread reply must be in its parent's channel, and threads are one level
-- deep: you can't reply to a reply.
create function private.check_message_parent()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.parent_id is not null and not exists (
    select 1 from public.messages
    where id = new.parent_id and channel_id = new.channel_id and parent_id is null
  ) then
    raise exception 'A reply must be to a top-level message in the same channel';
  end if;
  return new;
end;
$$;

create trigger messages_check_parent
  before insert on public.messages
  for each row execute function private.check_message_parent();

-- Keep channels.last_message_at current for the activity sort.
create function private.bump_channel_activity()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.parent_id is null then
    update public.channels
    set last_message_at = greatest(coalesce(last_message_at, new.created_at), new.created_at)
    where id = new.channel_id;
  end if;
  return new;
end;
$$;

create trigger messages_bump_channel_activity
  after insert on public.messages
  for each row execute function private.bump_channel_activity();


-- ---------------------------------------------------------------------------
-- Row-level security: turned on for every table, then one policy per thing
-- a signed-in person may do. Anything without a policy is refused.
-- ---------------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.clubs           enable row level security;
alter table public.club_members    enable row level security;
alter table public.channels        enable row level security;
alter table public.channel_members enable row level security;
alter table public.messages        enable row level security;

-- Profiles: your own, and those of people in your clubs. Edit only your own.
create policy "See your profile and your clubmates'"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.shares_club_with(id));

create policy "Edit your own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Clubs and their member lists: only if you're in the club.
-- (Creating, joining and leaving clubs arrive in stage 3.)
create policy "See clubs you belong to"
  on public.clubs for select to authenticated
  using (private.is_club_member(id));

create policy "See the members of your clubs"
  on public.club_members for select to authenticated
  using (private.is_club_member(club_id));

-- Channels: the ones you can see. Their member lists likewise.
create policy "See channels you can see"
  on public.channels for select to authenticated
  using (private.can_see_channel(id));

create policy "See the members of channels you can see"
  on public.channel_members for select to authenticated
  using (private.can_see_channel(channel_id));

-- Your read position and notification setting are yours to change.
create policy "Update your own channel settings"
  on public.channel_members for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Messages: read where you can see the channel; post only as yourself,
-- only in channels you're a member of.
create policy "Read messages in channels you can see"
  on public.messages for select to authenticated
  using (private.can_see_channel(channel_id));

create policy "Post as yourself in your channels"
  on public.messages for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and private.is_channel_member(channel_id)
  );


-- ---------------------------------------------------------------------------
-- Column rights: a second lock alongside RLS. Even on rows you may update,
-- only these columns can change, so nobody can rewrite a message's time or
-- author, or move themselves into another channel.
-- ---------------------------------------------------------------------------
revoke insert, update, delete on public.profiles, public.clubs, public.club_members,
  public.channels, public.channel_members, public.messages from authenticated;

grant update (display_name, avatar_url, status_emoji, status_text, status_clear_at)
  on public.profiles to authenticated;
grant update (last_read_at, notify) on public.channel_members to authenticated;
grant insert (channel_id, parent_id, body, client_id) on public.messages to authenticated;
