"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import "./login.css";

/** Only same-site paths, so the login page can't be used to bounce people elsewhere. */
function safeCallback(v: string | null): string {
  return v && /^\/(?!\/)/.test(v) && !v.startsWith("/\\") ? v : "/dashboard/study";
}

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = safeCallback(params.get("callbackUrl"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await signIn("credentials", {
      redirect: false,
      email: String(fd.get("email") ?? ""),
      password: String(fd.get("password") ?? ""),
      callbackUrl,
    });
    if (!res || res.error) {
      setBusy(false);
      setError(
        res?.error && res.error !== "CredentialsSignin" ? res.error : "That email and password don’t match. Try again."
      );
      return;
    }
    router.replace(callbackUrl);
    router.refresh();
  }

  return (
    <form className="login-card" onSubmit={onSubmit}>
      <div className="login-brand">
        <span className="lock" aria-hidden="true">
          <svg width="18" height="20" viewBox="0 0 18 20">
            <rect x="2" y="8" width="14" height="11" rx="2.5" fill="#E9C88E" />
            <path d="M5 8V5.5a4 4 0 0 1 8 0V8" stroke="#E9C88E" strokeWidth="2" fill="none" />
            <circle cx="9" cy="13" r="1.6" fill="#16161A" />
          </svg>
        </span>
        <span className="k">alexlorton.com</span>
      </div>
      <h1>Admin sign-in</h1>
      <p>Edit what the study says. Changes go live when you publish.</p>
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required autoFocus />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <p className="login-err" role="alert">
        {error}
      </p>
      <button className="login-go" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <a className="login-back" href="/">
        Back to the study
      </a>
    </form>
  );
}
