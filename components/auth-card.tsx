"use client";

import { useActionState } from "react";
import { signInWithOtp } from "@/app/auth/actions";

const initialState = {
  error: "",
  success: ""
};

export function AuthCard() {
  const [state, formAction, isPending] = useActionState(signInWithOtp, initialState);

  return (
    <form action={formAction} className="story-card stack">
      <h4>Sign in to save your prep</h4>
      <p>Use a magic link so your resumes, answer packs, and practice history stay attached to your account.</p>
      <input className="input" type="email" name="email" placeholder="you@example.com" required />
      <button className="button" type="submit" disabled={isPending}>
        {isPending ? "Sending..." : "Send magic link"}
      </button>
      {state.error ? <p className="helper">{state.error}</p> : null}
      {state.success ? <p className="helper">{state.success}</p> : null}
    </form>
  );
}
