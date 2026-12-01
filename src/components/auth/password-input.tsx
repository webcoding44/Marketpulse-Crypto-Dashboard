"use client";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
import styles from "./auth.module.css";

type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  invalid?: boolean;
  describedBy?: string;
};

export function PasswordInput({ value, onChange, autoComplete, invalid, describedBy }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`${styles.inputShell} ${invalid ? styles.inputInvalid : ""}`}>
      <LockKeyhole aria-hidden="true" className={styles.inputIcon} size={17} />
      <input
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        autoComplete={autoComplete}
        className={styles.input}
        id="password"
        minLength={8}
        name="password"
        onChange={(event) => onChange(event.target.value)}
        required
        type={visible ? "text" : "password"}
        value={value}
      />
      <button
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className={styles.passwordToggle}
        onClick={() => setVisible((current) => !current)}
        type="button"
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
