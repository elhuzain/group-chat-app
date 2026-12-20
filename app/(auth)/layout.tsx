import Link from "next/link";
import { Logo } from "@/components/logo";

// Sign-in and sign-up sit outside any club, so they use the neutral brand.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div data-club="neutral" className="flex flex-1 flex-col bg-ground px-5 py-10">
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8">
        <Link href="/" className="self-start rounded-xs text-ink">
          <Logo />
        </Link>
        {children}
      </main>
    </div>
  );
}
