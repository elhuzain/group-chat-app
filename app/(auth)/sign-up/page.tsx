import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Create an account · Usuals" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="font-display text-display-xl uppercase text-ink">Create an account</h1>
      <SignUpForm />
      <p className="text-sm text-ink-2">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-ink underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </>
  );
}
