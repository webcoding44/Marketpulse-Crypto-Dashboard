"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Check, ChevronDown, ImagePlus, LoaderCircle, LogOut, Monitor, Moon, Sun, Trash2, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { useUserPreferences } from "@/components/providers/user-preferences-provider";
import type { ThemePreference } from "@/lib/account/preferences";
import { Dropdown } from "@/components/ui/dropdown";
import { UserAvatar } from "./user-avatar";

function displayName(name?: string | null, email?: string | null) {
  return name?.trim() || email?.split("@")[0] || "Your account";
}

type AuthUser = NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"];

async function updateProfile(input: { name?: string; image?: string | null }) {
  const response = await fetch("/api/account/profile", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await response.json() as { error?: string };
  if (!response.ok) throw new Error(body.error || "Could not update your profile");
}

function uploadAvatar(file: File, onProgress: (progress: number) => void) {
  return new Promise<{ image: string }>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/uploads");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    request.onload = () => {
      let body: { image?: string; error?: string } = {};
      try { body = JSON.parse(request.responseText) as typeof body; } catch {}
      if (request.status < 200 || request.status >= 300 || !body.image) {
        reject(new Error(body.error || "Could not upload profile picture"));
      } else {
        resolve({ image: body.image });
      }
    };
    const formData = new FormData();
    formData.set("file", file);
    request.send(formData);
  });
}

export function SidebarProfile({ collapsed = false }: { collapsed?: boolean }) {
  const router = useRouter();
  const { data, isPending, refetch } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const user = data?.user;

  async function signOut() {
    setSigningOut(true);
    setSignOutError("");
    const { error } = await authClient.signOut();
    if (error) {
      setSignOutError(error.message || "Could not sign out. Please try again.");
      setSigningOut(false);
      return;
    }
    router.replace("/auth/sign-in");
    router.refresh();
  }

  if (isPending) {
    return (
      <div className={`sidebar-profile-card flex items-center gap-3 rounded-xl border p-2.5 ${collapsed ? "justify-center" : ""}`} aria-label="Loading account">
        <span className="cv-skeleton size-9 shrink-0 rounded-full" />
        {!collapsed && <span className="min-w-0 flex-1 space-y-2"><span className="cv-skeleton block h-3 w-28 rounded" /><span className="cv-skeleton block h-2.5 w-36 rounded" /></span>}
      </div>
    );
  }

  if (!user) {
    return <Link href="/auth/sign-in" title={collapsed ? "Sign in" : undefined} className={`sidebar-profile-card flex items-center gap-3 rounded-xl border p-2.5 text-[13px] font-medium ${collapsed ? "justify-center" : ""}`}><UserRound className="size-5" />{!collapsed && <span className="sidebar-profile-name">Sign in</span>}</Link>;
  }

  const name = displayName(user.name, user.email);
  return (
    <div>
      <Dropdown
        label="Profile and account settings"
        align="left"
        side="top"
        interactive
        width="w-80 max-w-[calc(100vw-1.5rem)] max-h-[85vh] overflow-y-auto"
        triggerClassName={`sidebar-profile-card flex w-full items-center gap-3 rounded-xl border p-2 text-left ${collapsed ? "justify-center" : ""}`}
        title={`${name} account settings`}
        trigger={
          <>
            <UserAvatar name={name} email={user.email} image={user.image} className="size-9" />
            {!collapsed && <span className="min-w-0 flex-1 leading-tight">
              <span className="sidebar-profile-name block truncate text-[13px] font-semibold">{name}</span>
              <span className="sidebar-profile-email block truncate text-xs">{user.email}</span>
            </span>}
            {!collapsed && <ChevronDown className="sidebar-profile-trigger size-4 shrink-0" />}
          </>
        }
      >
        <ProfilePanel user={user} refetch={refetch} onSignOut={() => void signOut()} signingOut={signingOut} signOutError={signOutError} />
      </Dropdown>
    </div>
  );
}

function ProfilePanel({ user, refetch, onSignOut, signingOut, signOutError }: {
  user: AuthUser;
  refetch: () => Promise<void>;
  onSignOut: () => void;
  signingOut: boolean;
  signOutError: string;
}) {
  const { preferences, ready, savePreferences } = useUserPreferences();
  const { setTheme } = useTheme();
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const baseName = user.name?.trim() || user.email.split("@")[0] || "";
  const [name, setName] = useState(baseName);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const dirty = name.trim() !== baseName || Boolean(file || removeImage);
  const avatarImage = file ? preview : removeImage ? null : user.image;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function chooseFile(next?: File) {
    if (!next) return;
    setMessage(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
      setMessage({ text: "Choose a JPEG, PNG, or WebP image.", error: true });
      return;
    }
    if (next.size > 2 * 1024 * 1024) {
      setMessage({ text: "The image must be 2 MB or smaller.", error: true });
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setRemoveImage(false);
  }

  function cancelProfile() {
    setName(baseName);
    setFile(null);
    setPreview(null);
    setRemoveImage(false);
    setUploadProgress(0);
    setMessage(null);
  }

  async function saveProfile() {
    if (!dirty) return;
    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 60 || /[<>]/.test(cleanName)) {
      setMessage({ text: "Use a display name between 2 and 60 characters.", error: true });
      return;
    }
    setSavingProfile(true);
    setMessage(null);
    try {
      if (file) {
        const uploaded = await uploadAvatar(file, setUploadProgress);
        await updateProfile({ image: uploaded.image });
      } else if (removeImage && user.image) {
        const response = await fetch("/api/uploads", { method: "DELETE" });
        if (!response.ok) throw new Error("Could not remove profile picture");
        await updateProfile({ image: null });
      }
      if (cleanName !== user.name) await updateProfile({ name: cleanName });
      await refetch();
      setName(cleanName);
      setFile(null);
      setPreview(null);
      setRemoveImage(false);
      setUploadProgress(0);
      setMessage({ text: "Profile updated." });
    } catch (cause) {
      setMessage({ text: cause instanceof Error ? cause.message : "Could not update your profile.", error: true });
    } finally {
      setSavingProfile(false);
    }
  }

  async function changeTheme(theme: ThemePreference) {
    if (!ready || savingTheme || theme === preferences.theme) return;
    setSavingTheme(true);
    setTheme(theme);
    const result = await savePreferences({ ...preferences, theme });
    if (result.error) {
      setTheme(preferences.theme);
      setMessage({ text: result.error, error: true });
    } else {
      setMessage({ text: "Theme updated." });
    }
    setSavingTheme(false);
  }

  const themeOptions: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="space-y-4 p-2" onClick={(event) => event.stopPropagation()}>
      <div className="flex items-center gap-3 px-1 pb-3">
        <UserAvatar name={displayName(name, user.email)} email={user.email} image={avatarImage} className="size-12" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{displayName(name, user.email)}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
      </div>

      <section aria-labelledby={`${id}-profile`} className="space-y-3 border-t border-line pt-3">
        <h2 id={`${id}-profile`} className="text-xs font-semibold uppercase tracking-wide text-muted">Profile</h2>
        <label htmlFor={`${id}-name`} className="block text-xs font-medium text-ink">Display name</label>
        <input
          autoComplete="name"
          className="h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          data-autofocus="true"
          id={`${id}-name`}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          value={name}
        />
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => fileInput.current?.click()} disabled={savingProfile} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 text-xs font-medium text-ink transition hover:bg-soft disabled:opacity-50">
            <ImagePlus className="size-4" />Change photo
          </button>
          <input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={savingProfile} onChange={(event) => { chooseFile(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
          {(user.image || file) && <button type="button" onClick={() => { setFile(null); setPreview(null); setRemoveImage(true); }} disabled={savingProfile} aria-label="Remove profile picture" className="inline-flex size-9 items-center justify-center rounded-xl border border-line text-muted transition hover:bg-danger-soft hover:text-danger disabled:opacity-50"><Trash2 className="size-4" /></button>}
        </div>
        {savingProfile && file && <div>
          <div className="mb-1 flex justify-between text-[11px] text-muted"><span>Uploading photo</span><span>{uploadProgress}%</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${uploadProgress}%` }} /></div>
        </div>}
        {dirty && <div className="flex gap-2">
          <button type="button" disabled={savingProfile} onClick={cancelProfile} className="h-9 flex-1 rounded-xl border border-line px-3 text-xs font-medium text-muted hover:bg-soft disabled:opacity-50">Cancel</button>
          <button type="button" disabled={savingProfile} onClick={() => void saveProfile()} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xs font-semibold text-inverse hover:bg-primary-hover disabled:opacity-60">
            {savingProfile ? <><LoaderCircle className="size-4 animate-spin" />Saving</> : "Save profile"}
          </button>
        </div>}
      </section>

      <section aria-labelledby={`${id}-theme`} className="space-y-2 border-t border-line pt-3">
        <div className="flex items-center justify-between">
          <h2 id={`${id}-theme`} className="text-xs font-semibold uppercase tracking-wide text-muted">Appearance</h2>
          {savingTheme && <LoaderCircle className="size-3.5 animate-spin text-muted" aria-label="Saving theme" />}
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1">
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <button key={value} type="button" aria-pressed={preferences.theme === value} disabled={!ready || savingTheme} onClick={() => void changeTheme(value)} className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[11px] font-medium transition disabled:opacity-60 ${preferences.theme === value ? "bg-card text-primary shadow-card" : "text-muted hover:text-ink"}`}>
              <Icon className="size-3.5" />{label}{preferences.theme === value && <Check className="size-3" />}
            </button>
          ))}
        </div>
      </section>

      {message && <p className={`rounded-lg px-2.5 py-2 text-xs ${message.error ? "bg-danger-soft text-danger" : "bg-success-soft text-success"}`} role={message.error ? "alert" : "status"}>{message.text}</p>}
      {signOutError && <p className="text-xs text-danger" role="alert">{signOutError}</p>}

      <button type="button" onClick={onSignOut} disabled={signingOut} className="flex w-full items-center gap-2.5 border-t border-line px-2 py-3 text-left text-[13px] font-medium text-danger transition hover:bg-danger-soft disabled:opacity-60">
        {signingOut ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}
        {signingOut ? "Signing out..." : "Log out"}
      </button>
    </div>
  );
}
