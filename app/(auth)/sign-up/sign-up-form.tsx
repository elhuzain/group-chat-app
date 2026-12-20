"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { SubmitButton } from "@/components/submit-button";
import { signUp, type AuthState } from "../actions";
import { FormMessage } from "../form-message";

export function SignUpForm() {
  const [state, action] = useActionState<AuthState, FormData>(signUp, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <Field
        label="Your name"
        name="displayName"
        autoComplete="name"
        required
        maxLength={50}
        hint="How your clubs will see you. You can change it later."
        defaultValue={state.fields?.displayName}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.fields?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="At least 8 characters."
      />
      <SubmitButton pendingLabel="Creating your account…">Create account</SubmitButton>
    </form>
  );
}
