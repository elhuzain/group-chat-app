"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Server Actions: form submissions run here, on the server, so passwords
// never pass through client-side JavaScript we wrote.

export type AuthState = {
  error?: string;
  notice?: string;
  // Echoed back so the form keeps what was typed after an error.
  fields?: { email?: string; displayName?: string };
};

const MIN_PASSWORD = 8;

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) {
    return { error: "Enter your email and password.", fields: { email } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: friendlyError(error.code, error.message), fields: { email } };
  }
  redirect(next);
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const displayName = String(formData.get("displayName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fields = { email, displayName };

  if (!displayName || !email || !password) {
    return { error: "Fill in your name, email and password.", fields };
  }
  if (displayName.length > 50) {
    return { error: "Keep your name to 50 characters or fewer.", fields };
  }
  if (password.length < MIN_PASSWORD) {
    return { error: `Use a password of at least ${MIN_PASSWORD} characters.`, fields };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // Read by the handle_new_user trigger to name the new profile.
    options: { data: { display_name: displayName } },
  });

  if (error) {
    return { error: friendlyError(error.code, error.message), fields };
  }
  // With email confirmation on, there's no session until the link is opened.
  if (!data.session) {
    return { notice: `Check ${email} for a link to confirm your account.`, fields };
  }
  redirect("/clubs");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}

// Only follow same-site paths, so a crafted link can't send people elsewhere
// after they sign in ("//evil.com" is another site, too).
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/clubs";
}

function friendlyError(code: string | undefined, message: string) {
  switch (code) {
    case "invalid_credentials":
      return "That email and password don't match. Check them and try again.";
    case "user_already_exists":
    case "email_exists":
      return "There's already an account with that email. Sign in instead.";
    case "weak_password":
      return "Choose a stronger password: longer, or less common.";
    case "email_address_invalid":
      return "That doesn't look like an email address.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a minute, then try again.";
    default:
      return message || "Something went wrong. Try again.";
  }
}
