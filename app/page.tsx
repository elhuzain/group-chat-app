import Link from "next/link";
import { Logo } from "@/components/logo";

// Placeholder until the landing page (stage 6).
export default function Home() {
  return (
    <main data-club="neutral" className="flex flex-1 flex-col items-center justify-center gap-6 bg-ground p-6 text-ink">
      <h1>
        <Logo className="text-display-xl" />
      </h1>
      <p className="text-ink-2">Where your club talks between meet-ups.</p>
      <Link
        href="/sign-in"
        className="inline-flex h-11 items-center rounded-sm bg-club px-3.5 text-sm-strong text-on-club hover:bg-club-active"
      >
        Sign in
      </Link>
    </main>
  );
}
