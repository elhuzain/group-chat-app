"use client";

import { useFormStatus } from "react-dom";

// A primary button that knows when its form is submitting, so a second
// click can't send the form twice.
export function SubmitButton({ children, pendingLabel }: { children: React.ReactNode; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="h-11 rounded-sm bg-club px-3.5 text-sm-strong text-on-club hover:bg-club-active disabled:opacity-70"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
