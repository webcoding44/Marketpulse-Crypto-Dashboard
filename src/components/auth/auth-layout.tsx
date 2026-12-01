import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout/logo";
import { AuthShowcase as AuthShowcaseContent } from "./auth-showcase";
import styles from "./auth.module.css";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className={styles.layout}>
      <section className={styles.formSide} aria-label="Account access">
        <header className={styles.mobileBrand}>
          <Brand />
          <span className={styles.mobileTagline}>A clearer view of crypto markets</span>
        </header>
        <div className={styles.formWrap}>{children}</div>
        <p className={styles.formFootnote}>Secure access to your market workspace</p>
      </section>
      <aside className={styles.showcaseSide}>
        <AuthShowcaseContent />
      </aside>
    </main>
  );
}

function Brand() {
  return (
    <div className={styles.brand}>
      <LogoMark size={40} />
      <span>Market<span className={styles.brandAccent}>Pulse</span></span>
    </div>
  );
}

export function AuthBrand() {
  return <Brand />;
}
