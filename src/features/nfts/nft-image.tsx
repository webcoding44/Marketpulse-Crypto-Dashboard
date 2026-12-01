"use client";

import Image from "next/image";
import { useState } from "react";

export function NftImage({ src, name, className = "" }: { src?: string | null; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span aria-label={`${name} image unavailable`} className={`flex items-center justify-center bg-gradient-to-br from-slate-500/20 to-slate-400/5 text-lg font-semibold uppercase text-muted ${className}`}>{name.trim().slice(0, 2) || "NFT"}</span>;
  return <Image src={src} alt={`${name} collection`} width={480} height={360} unoptimized onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
