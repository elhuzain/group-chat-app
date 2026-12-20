import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in · Usuals" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <h1 className="font-display text-display-xl uppercase text-ink">Sign in</h1>
      {/* ?next= is per request, so the form waits for it inside Suspense.
          The fallback is the same form without it. */}
      <Suspense fallback={<SignInForm next="" />}>
        <SignInFormWithNext searchParams={searchParams} />
      </Suspense>
      <p className="text-sm text-ink-2">
        New to Usuals?{" "}
        <Link href="/sign-up" className="text-ink underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </>
  );
}

async function SignInFormWithNext({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { next } = await searchParams;
  return <SignInForm next={typeof next === "string" ? next : ""} />;
}
