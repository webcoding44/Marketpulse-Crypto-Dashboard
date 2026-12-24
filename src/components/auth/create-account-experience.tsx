"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, LoaderCircle, Mail, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import styles from "./create-account.module.css";

export function CreateAccountExperience() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const result = await authClient.signUp.email({ name, email, password });
      if (result.error) {
        setError(result.error.message || "Authentication failed");
        return;
      }

      let destination = "/dashboard";
      try {
        const response = await fetch("/api/account/preferences", { cache: "no-store" });
        if (response.ok) {
          const preferences = await response.json() as { landingPage?: string };
          if (["/dashboard", "/markets"].includes(preferences.landingPage ?? "")) destination = preferences.landingPage!;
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
    <main className={styles.page}>
      <section className={styles.formPanel} aria-label="Create your MarketPulse account">
        <div className={styles.formContent}>
          <div className={styles.brand} aria-label="MarketPulse">
            <span className={styles.logoMark} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M3.5 16h4l2.4-7 3.1 9 2.2-6h5.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 20h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".65" /></svg>
            </span>
            <span>Market<span className={styles.brandAccent}>Pulse</span></span>
          </div>

          <div className={styles.intro}>
            <h1>Create your account</h1>
            <p>Build a clearer view of the crypto market, tailored to you.</p>
          </div>

          <form className={styles.form} onSubmit={submit} aria-busy={pending}>
            <div className={styles.field}>
              <label htmlFor="name">Name</label>
              <div className={styles.inputShell}>
                <UserRound aria-hidden="true" className={styles.inputIcon} size={18} />
                <input aria-describedby={error ? "create-account-error" : undefined} aria-invalid={!!error || undefined} autoComplete="name" className={styles.input} id="name" name="name" onChange={(event) => setName(event.target.value)} required value={name} />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="email">Email address</label>
              <div className={styles.inputShell}>
                <Mail aria-hidden="true" className={styles.inputIcon} size={18} />
                <input aria-describedby={error ? "create-account-error" : undefined} aria-invalid={!!error || undefined} autoComplete="email" className={styles.input} id="email" name="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <div className={`${styles.inputShell} ${error ? styles.inputInvalid : ""}`}>
                <LockKeyhole aria-hidden="true" className={styles.inputIcon} size={18} />
                <input aria-describedby={error ? "create-account-error" : undefined} aria-invalid={!!error || undefined} autoComplete="new-password" className={styles.input} id="password" minLength={8} name="password" onChange={(event) => setPassword(event.target.value)} required type={passwordVisible ? "text" : "password"} value={password} />
                <button aria-label={passwordVisible ? "Hide password" : "Show password"} aria-pressed={passwordVisible} className={styles.passwordToggle} onClick={() => setPasswordVisible((visible) => !visible)} type="button">
                  {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className={styles.errorSlot} aria-live="polite" aria-atomic="true">
              {error && <p className={styles.error} id="create-account-error" role="alert">{error}</p>}
            </div>

            <button className={styles.submit} disabled={pending} type="submit">
              {pending ? <><LoaderCircle className={styles.spinner} size={18} /> Please wait…</> : <>Create account <ArrowRight className={styles.submitArrow} size={18} /></>}
            </button>
          </form>

          <p className={styles.switchPrompt}>Already have an account? <Link href="/auth/sign-in">Sign in</Link></p>
          <p className={styles.legal}>By continuing, you agree to the Terms and Privacy Policy.</p>
        </div>
        <p className={styles.formFootnote}>Secure access to your market workspace</p>
      </section>

      <aside className={styles.visualPanel} aria-label="MarketPulse market overview">
        <div className={styles.visualContent}>
          <div className={styles.visualHeader}>
            <span className={styles.panelLabel}><span aria-hidden="true" /> MARKET OVERVIEW</span>
            <span className={styles.panelIndex}>MARKETPULSE / 01</span>
          </div>
          <div className={styles.visualCopy}>
            <p>Market context, made clear.</p>
            <h2>Find your signal<br />in the bigger picture.</h2>
            <span>Track the movements and moments that matter to you.</span>
          </div>

          <div className={styles.chartPanel}>
            <div className={styles.chartHeading}>
              <div><span>Market activity</span><small>Illustrative trend</small></div>
              <span className={styles.chartGlyph} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M2.5 14h3l2.4-7 3.2 9 2.2-6h4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            </div>
            <svg className={styles.marketChart} viewBox="0 0 560 190" preserveAspectRatio="none" aria-hidden="true">
              <path className={styles.gridLine} d="M0 32.5H560M0 79.5H560M0 126.5H560M0 173.5H560" />
              <path className={styles.chartArea} d="M0 142 C24 136 32 113 55 120 S91 145 112 112 S148 85 168 99 S201 123 224 83 S260 59 278 78 S313 113 337 67 S374 87 394 54 S431 71 450 46 S485 64 507 36 S539 48 560 24 V190 H0Z" />
              <path className={styles.chartLine} d="M0 142 C24 136 32 113 55 120 S91 145 112 112 S148 85 168 99 S201 123 224 83 S260 59 278 78 S313 113 337 67 S374 87 394 54 S431 71 450 46 S485 64 507 36 S539 48 560 24" />
              <circle className={styles.chartPoint} cx="560" cy="24" r="4.5" />
            </svg>
            <div className={styles.chartAxis}><span>Market movement</span><span aria-hidden="true">••••••••••</span><span>Time</span></div>
          </div>

          <div className={styles.visualFoot}>
            <span className={styles.footMark} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M3 16h4l2.5-7 3 9 2.5-6H21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            <p>Explore markets with context,<br />not noise.</p>
            <span className={styles.footRule} />
            <span className={styles.footCaption}>A calmer way to<br />follow crypto.</span>
          </div>
        </div>
      </aside>
    </main>
  );
}
