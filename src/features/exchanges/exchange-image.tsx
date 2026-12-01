"use client";

import Image from "next/image";
import { useState } from "react";

export function ExchangeImage({ src, name, size = 40, className = "" }: { src?: string | null; name: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span aria-label={name + " logo unavailable"} style={{ width: size, height: size }} className={"inline-flex shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold uppercase text-primary " + className}>{name.trim().slice(0, 1) || "E"}</span>;
  return <Image src={src} alt={name + " logo"} width={size} height={size} unoptimized onError={() => setFailed(true)} className={"shrink-0 rounded-xl object-contain " + className} />;
}
