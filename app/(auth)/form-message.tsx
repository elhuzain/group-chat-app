import type { AuthState } from "./actions";

// role="alert" is announced by screen readers as soon as it appears.
export function FormMessage({ state }: { state: AuthState }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-sm border border-danger bg-danger-tint px-3 py-2.5 text-sm text-danger">
        {state.error}
      </p>
    );
  }
  if (state.notice) {
    return (
      <p role="status" className="rounded-sm border border-rule-strong bg-card px-3 py-2.5 text-sm text-ink">
        {state.notice}
      </p>
    );
  }
  return null;
}
