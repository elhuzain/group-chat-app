import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../(auth)/actions";

export const metadata: Metadata = { title: "Clubs · Usuals" };

// Placeholder: shows who's signed in. Clubs and channels come next.
// The heading is static, so it's prerendered; who you are depends on the
// request's cookies, so it streams in inside <Suspense>.
export default function ClubsPage() {
  return (
    <main data-club="neutral" className="flex flex-1 flex-col items-start gap-4 bg-ground p-6 text-ink">
      <h1 className="font-display text-display-xl uppercase">Your clubs</h1>
      <Suspense fallback={<p className="text-ink-2">Loading…</p>}>
        <SignedInAs />
      </Suspense>
    </main>
  );
}

async function SignedInAs() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  // The proxy already guards this route; this check is the second lock.
  if (!userId) redirect("/sign-in");

  // Row-level security lets you read your own profile.
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .single();

  return (
    <>
      <p>Signed in as {profile?.display_name ?? "you"}.</p>
      <form action={signOut}>
        <button
          type="submit"
          className="h-9 rounded-sm border border-rule-strong bg-ground px-3.5 text-sm-strong text-ink hover:bg-card"
        >
          Sign out
        </button>
      </form>
    </>
  );
}
