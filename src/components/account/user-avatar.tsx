"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function UserAvatar({ name, email, image, className }: { name: string; email?: string; image?: string | null; className?: string }) {
  const [failedImage, setFailedImage] = useState(false);
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
    || email?.trim()[0]?.toUpperCase()
    || "?";
  const safeImage = image && (image.startsWith("/") && !image.startsWith("//") || /^https?:\/\//i.test(image)) ? image : null;

  return (
    <span className={cn("relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-inverse ring-2 ring-card", className)}>
      {safeImage && !failedImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={safeImage} alt="" className="size-full object-cover" onError={() => setFailedImage(true)} />
      ) : initials}
    </span>
  );
}
