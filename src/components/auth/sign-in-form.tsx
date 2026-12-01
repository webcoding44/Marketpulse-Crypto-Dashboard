"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, AtSign, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { PasswordInput } from "./password-input";
import { AuthBrand } from "./auth-layout";
import styles from "./auth.module.css";

export function SignInForm({ mode = "sign-in" }: { mode?: "sign-in" | "create-account" }) {
  const router = useRouter();
  const isSignUp = mode === "create-account";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setError(result.error.message || "Authentication failed");
        return;
      }

      let destination = "/dashboard";
      try {
        const response = await fetch("/api/account/preferences", { cache: "no-store" });
        if (response.ok) {
          const preferences = await response.json() as { landingPage?: string };
          if (["/dashboard", "/markets", "/discover"].includes(preferences.landingPage ?? "")) destination = preferences.landingPage!;
        }
      } catch {}
      router.replace(destination);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.authContent}>
      <div className={styles.formBrand}><AuthBrand /></div>
      <p className={styles.welcome}>{isSignUp ? "YOUR MARKET WORKSPACE" : "WELCOME BACK"}</p>
      <h1 className={styles.heading}>{isSignUp ? "Create your account" : "Good to see you again"}</h1>
      <p className={styles.subheading}>{isSignUp ? "Set up your account to explore the market." : "Sign in to pick up where you left off."}</p>

      <form className={styles.form} onSubmit={submit} aria-busy={pending}>
        {isSignUp && <div className={styles.field}>
          <label htmlFor="name">Name</label>
          <div className={styles.inputShell}>
            <UserRound aria-hidden="true" className={styles.inputIcon} size={17} />
            <input aria-describedby={error ? "auth-error" : undefined} aria-invalid={!!error || undefined} autoComplete="name" className={styles.input} id="name" name="name" onChange={(event) => setName(event.target.value)} required value={name} />
          </div>
        </div>}
        <div className={styles.field}>
          <label htmlFor="email">Email address</label>
          <div className={styles.inputShell}>
            <AtSign aria-hidden="true" className={styles.inputIcon} size={17} />
            <input aria-describedby={error ? "auth-error" : undefined} aria-invalid={!!error || undefined} autoComplete="email" className={styles.input} id="email" name="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <PasswordInput autoComplete={isSignUp ? "new-password" : "current-password"} describedBy={error ? "auth-error" : undefined} invalid={!!error} onChange={setPassword} value={password} />
        </div>

        {!isSignUp && <div className={styles.rememberRow}>
          <label className={styles.remember}>
            <input checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" />
            <span>Remember me</span>
          </label>
          <span className={styles.secureNote}><ShieldCheck size={14} /> Secure sign in</span>
        </div>}

        <div className={styles.errorSlot} aria-live="polite" aria-atomic="true">
          {error && <p className={styles.error} id="auth-error" role="alert">{error}</p>}
        </div>
        <button className={styles.submit} disabled={pending} type="submit">
          {pending ? <><LoaderCircle className={styles.spinner} size={18} /> Please wait…</> : <>{isSignUp ? "Create account" : "Sign in to MarketPulse"}<ArrowRight className={styles.submitArrow} size={17} /></>}
        </button>
      </form>

      <div className={styles.switchPrompt}>
        {isSignUp ? "Already have an account?" : "New to MarketPulse?"}{" "}
        <Link href={isSignUp ? "/auth/sign-in" : "/auth/create-account"}>{isSignUp ? "Sign in" : "Create an account"}</Link>
      </div>
      <p className={styles.legal}>By continuing, you agree to the Terms and Privacy Policy.</p>
    </div>
  );
}
