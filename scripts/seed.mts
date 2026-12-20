// Seeds the development database with Lockside Runners from the sample data,
// plus two test accounts you can sign in as.
//
//   npm run db:seed
//
// Uses the secret key, which bypasses row-level security: run it only from
// your own machine. Safe to rerun: it deletes and recreates the seeded club.
//
// - test1@usuals.test takes the sample guest's place: the same channels
//   (including the private #committee) and the same read positions.
// - test2@usuals.test is a newer member, in the public channels only.
// Both use SEED_TEST_PASSWORD from .env.local.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const CLUB_ID = "club_run";
const DAY = 24 * 60 * 60 * 1000;

type Status = { emoji: string; text: string; clearAt: string | null } | null;
type Person = { id: string; displayName: string; avatarSeed: string; status: Status; isAgent?: boolean };
type Channel = { id: string; name: string; topic: string; isPrivate: boolean; creatorId: string; memberIds: string[] };
type Club = {
  id: string; name: string; description: string; crest: string; colors: { pair: string };
  ownerId: string; members: { userId: string; role: string }[]; channels: Channel[];
};
type Message = {
  id: string; channelId?: string; parentId?: string; authorId: string;
  body: string; createdAt: string; editedAt?: string;
};
type ReadState = { userId: string; channelId?: string; lastReadAt: string };
type SampleData = { now: string; users: Person[]; clubs: Club[]; messages: Message[]; readState: ReadState[] };

const env = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
};

const supabase = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const password = env("SEED_TEST_PASSWORD");

const data: SampleData = JSON.parse(readFileSync(new URL("../data/sample-clubs.json", import.meta.url), "utf8"));
const club = data.clubs.find((c) => c.id === CLUB_ID)!;
const people = new Map(data.users.map((u) => [u.id, u]));
const isAgent = (id: string) => Boolean(people.get(id)?.isAgent);

// The sample's ids ("u_fran") aren't UUIDs. Derive a stable UUID from each,
// so reruns give every row the same id.
function uuidFor(sampleId: string) {
  const h = createHash("sha1").update(`usuals-seed:${sampleId}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h[16], 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

// Shift by whole days so the sample's "now" is the most recent past day at
// the same clock time: the newest messages are recent, the clock times hold.
const sampleNow = Date.parse(data.now);
const shiftMs = Math.floor((Date.now() - sampleNow) / DAY) * DAY;
const shift = (iso: string) => new Date(Date.parse(iso) + shiftMs).toISOString();

async function main() {
  // 1. The two test accounts (created confirmed, so no email is sent).
  const test1 = await ensureUser("test1@usuals.test", "Test One");
  const test2 = await ensureUser("test2@usuals.test", "Test Two");
  const idFor = (sampleId: string) => (sampleId === "guest" ? test1 : uuidFor(sampleId));

  // 2. Start clean: deleting the club cascades to its members, channels and messages.
  await must(supabase.from("clubs").delete().eq("id", uuidFor(club.id)));

  // 3. The club's people, as profiles without sign-ins.
  const clubPeople = club.members
    .filter((m) => m.role !== "agent" && m.role !== "guest")
    .map((m) => people.get(m.userId)!);
  await must(
    supabase.from("profiles").upsert(
      clubPeople.map((p) => ({
        id: uuidFor(p.id),
        display_name: p.displayName,
        avatar_seed: p.avatarSeed,
        status_emoji: p.status?.emoji ?? null,
        status_text: p.status?.text ?? null,
        status_clear_at: p.status?.clearAt ? shift(p.status.clearAt) : null,
      })),
    ),
  );

  // 4. The club and its members ("admin" is a Stretch role: treated as member).
  await must(
    supabase.from("clubs").insert({
      id: uuidFor(club.id),
      name: club.name,
      description: club.description,
      crest: club.crest,
      color_pair: club.colors.pair,
      owner_id: uuidFor(club.ownerId),
    }),
  );
  await must(
    supabase.from("club_members").insert([
      ...clubPeople.map((p) => ({
        club_id: uuidFor(club.id),
        user_id: uuidFor(p.id),
        role: p.id === club.ownerId ? "owner" : "member",
      })),
      { club_id: uuidFor(club.id), user_id: test1, role: "member" },
      { club_id: uuidFor(club.id), user_id: test2, role: "member" },
    ]),
  );

  // 5. Channels and who's in them.
  await must(
    supabase.from("channels").insert(
      club.channels.map((c) => ({
        id: uuidFor(c.id),
        club_id: uuidFor(club.id),
        kind: "channel",
        name: c.name,
        topic: c.topic,
        is_private: c.isPrivate,
        created_by: uuidFor(c.creatorId),
      })),
    ),
  );
  const readAt = (userId: string, channelId: string) => {
    const row = data.readState.find((r) => r.userId === userId && r.channelId === channelId);
    return shift(row?.lastReadAt ?? data.now);
  };
  await must(
    supabase.from("channel_members").insert(
      club.channels.flatMap((c) => [
        ...c.memberIds
          .filter((id) => !isAgent(id))
          .map((id) => ({ channel_id: uuidFor(c.id), user_id: idFor(id), last_read_at: readAt(id, c.id) })),
        ...(c.isPrivate ? [] : [{ channel_id: uuidFor(c.id), user_id: test2, last_read_at: shift(data.now) }]),
      ]),
    ),
  );

  // 6. Messages: not the agent's, nor those asking it something, nor replies
  // to those. Tokens like <@u_fran> point at the new ids. Photos, link
  // previews and reactions arrive in later stages.
  const channelIds = new Set(club.channels.map((c) => c.id));
  const skipped = new Set<string>();
  const messages = data.messages
    .filter((m) => m.channelId && channelIds.has(m.channelId))
    .sort((a, b) => Number(Boolean(a.parentId)) - Number(Boolean(b.parentId))); // parents first
  const rows = [];
  for (const m of messages) {
    const asksAgent = [...m.body.matchAll(/<@([^>]+)>/g)].some(([, id]) => isAgent(id));
    if (isAgent(m.authorId) || asksAgent || (m.parentId && skipped.has(m.parentId))) {
      skipped.add(m.id);
      continue;
    }
    rows.push({
      id: uuidFor(m.id),
      channel_id: uuidFor(m.channelId!),
      parent_id: m.parentId ? uuidFor(m.parentId) : null,
      author_id: idFor(m.authorId),
      body: m.body.replace(/<([@#])([^>]+)>/g, (_, kind, id) => `<${kind}${idFor(id)}>`),
      client_id: uuidFor(`client:${m.id}`),
      created_at: shift(m.createdAt),
      edited_at: m.editedAt ? shift(m.editedAt) : null,
    });
  }
  const topLevel = rows.filter((r) => !r.parent_id);
  await must(supabase.from("messages").insert(topLevel));
  await must(supabase.from("messages").insert(rows.filter((r) => r.parent_id)));

  console.log(
    `Seeded ${club.name}: ${clubPeople.length} people, ${club.channels.length} channels, ` +
      `${rows.length} messages (${rows.length - topLevel.length} thread replies), ${skipped.size} skipped.`,
  );
  console.log(`Times shifted by ${shiftMs / DAY} days. Sign in as test1@usuals.test or test2@usuals.test.`);
}

// Creates the account, or resets its password if it already exists.
async function ensureUser(email: string, displayName: string) {
  const { data: list, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  const existing = list.users.find((u) => u.email === email);
  if (existing) {
    await must(supabase.auth.admin.updateUserById(existing.id, { password }));
    return existing.id;
  }
  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });
  if (createError) throw createError;
  return created.user.id;
}

async function must<T extends { error: unknown }>(query: PromiseLike<T>) {
  const result = await query;
  if (result.error) throw result.error;
  return result;
}

main().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
