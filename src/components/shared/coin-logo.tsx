import { cn } from "@/lib/utils";
import Image from "next/image";

const GLYPHS: Record<string, string> = { BTC: "₿", ETH: "Ξ", SOL: "◎", LTC: "Ł", DOGE: "Ð", XRP: "✕", ADA: "₳", DAI: "◈" };

interface Props {
  symbol: string;
  color: string;
  size?: number;
  rounded?: "full" | "xl";
  className?: string;
  image?: string | null;
}

/** Brand-tinted asset mark. Swap for real logo images when API data lands. */
export function CoinLogo({ symbol, color, size = 36, rounded = "full", className, image }: Props) {
  const glyph = GLYPHS[symbol] ?? symbol.slice(0, symbol.length > 3 ? 2 : 1);
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 select-none items-center justify-center font-bold text-white", rounded === "full" ? "rounded-full" : "rounded-xl", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * (glyph.length > 1 ? 0.34 : 0.46),
        background: `linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 72%, var(--background)))`,
        boxShadow: "inset 0 1px 0 var(--border-glass)",
      }}
    >
      {image ? <Image src={image} alt={`${symbol} logo`} width={size} height={size} unoptimized className="h-full w-full object-cover" /> : glyph}
    </span>
  );
}
