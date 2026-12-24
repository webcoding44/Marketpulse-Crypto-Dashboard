import Link from "next/link";
import Image from "next/image";
import type { OnchainNetwork } from "@/lib/coingecko/onchain-types";
import { networkOptions } from "@/features/defi/network-options";

export function NetworkSelector({ networks, selectedId, pathname, query, resetDex = false }: { networks: OnchainNetwork[]; selectedId: string; pathname: string; query: Record<string, string | string[] | undefined>; resetDex?: boolean }) {
  const options = networkOptions(networks);
  const hrefFor = (id: string) => {
    const params = new URLSearchParams();
    for (const [key, raw] of Object.entries(query)) {
      if (key === "page" || (resetDex && key === "dex") || (id === "all" && pathname === "/defi/pools" && key === "view")) continue;
      const value = Array.isArray(raw) ? raw[0] : raw;
      if (value) params.set(key, value);
    }
    if (id === "all") params.delete("network");
    else params.set("network", id);
    const search = params.toString();
    return search ? `${pathname}?${search}` : pathname;
  };
  const selectedExists = selectedId === "all" || networks.some((network) => network.id === selectedId);
  return <div className="space-y-2" aria-label="Filter by network">
    <div className="text-[10px] font-semibold uppercase tracking-[.08em] text-muted">Network</div>
    <nav aria-label="Network" className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
      {[{ id: "all", label: "All Networks", color: "var(--primary)", imageUrl: null }, ...options].map((network) => {
        const selected = selectedId === network.id;
        return <Link key={network.id} href={hrefFor(network.id)} aria-current={selected ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${selected ? "border-primary bg-primary text-inverse" : "border-line bg-card text-muted hover:border-primary/30 hover:text-ink"}`}>
          {network.id === "all" ? <span className="size-2 rounded-full" style={{ backgroundColor: selected ? "white" : network.color }} /> : network.imageUrl ? <Image src={network.imageUrl} alt="" width={16} height={16} unoptimized className="size-4 rounded-full" /> : <span className="size-2 rounded-full" style={{ backgroundColor: selected ? "white" : network.color }} />}{network.label}
        </Link>;
      })}
    </nav>
    {!selectedExists && <p role="status" className="text-sm text-warning">That network is not available in CoinGecko’s current networks response.</p>}
  </div>;
}
