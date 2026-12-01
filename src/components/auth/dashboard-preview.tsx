import { ArrowUpRight, Bitcoin, CircleDollarSign, Dot, Layers3 } from "lucide-react";
import styles from "./auth.module.css";

const assets = [
  { symbol: "BTC", name: "Bitcoin", price: "$67,420.18", change: "+2.41%", tone: "gold", points: "2,15 12,11 21,14 31,6 41,10 51,3 61,7 72,1" },
  { symbol: "ETH", name: "Ethereum", price: "$3,518.62", change: "+1.86%", tone: "violet", points: "2,13 12,15 21,8 31,11 41,4 51,7 61,2 72,5" },
  { symbol: "SOL", name: "Solana", price: "$182.74", change: "−0.73%", tone: "teal", points: "2,4 12,8 21,5 31,12 41,8 51,16 61,11 72,18" },
  { symbol: "BNB", name: "BNB", price: "$601.93", change: "+0.94%", tone: "amber", points: "2,14 12,9 21,13 31,5 41,8 51,2 61,6 72,3" },
];

export function DashboardPreview() {
  return (
    <div className={styles.preview} aria-label="Sample cryptocurrency market dashboard">
      <div className={styles.previewGlow} />
      <div className={styles.previewCard}>
        <div className={styles.previewTop}>
          <div>
            <div className={styles.previewEyebrow}><span className={styles.previewDot} /> MARKET OVERVIEW</div>
            <div className={styles.previewTitle}>Total market cap</div>
          </div>
          <span className={styles.sampleBadge}><Dot size={18} /> Sample data</span>
        </div>
        <div className={styles.marketValue}>$2.48T <span><ArrowUpRight size={14} /> 2.18%</span></div>
        <div className={styles.chartMeta}><span>Market movement</span><span>Last 24 hours</span></div>
        <svg className={styles.chart} viewBox="0 0 520 116" role="img" aria-label="Illustrative 24 hour market movement chart">
          <defs>
            <linearGradient id="auth-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--auth-showcase-blue)" stopOpacity=".34" /><stop offset="1" stopColor="var(--auth-showcase-blue)" stopOpacity="0" /></linearGradient>
            <linearGradient id="auth-chart-line"><stop stopColor="var(--brand-blue)" /><stop offset="1" stopColor="var(--auth-showcase-aqua)" /></linearGradient>
          </defs>
          <path d="M0 88 C28 81 31 91 53 76 S82 64 101 70 S135 56 153 61 S181 48 205 56 S235 39 255 49 S282 56 305 38 S340 43 360 31 S390 39 410 22 S445 33 463 15 S493 20 520 4 L520 116 L0 116Z" fill="url(#auth-chart-fill)" />
          <path className={styles.chartLine} d="M0 88 C28 81 31 91 53 76 S82 64 101 70 S135 56 153 61 S181 48 205 56 S235 39 255 49 S282 56 305 38 S340 43 360 31 S390 39 410 22 S445 33 463 15 S493 20 520 4" fill="none" stroke="url(#auth-chart-line)" strokeWidth="2.5" />
        </svg>
        <div className={styles.assetHeading}><span>ASSET</span><span>PRICE</span><span>24H</span></div>
        <div className={styles.assetRows}>
          {assets.map((asset, index) => (
            <div className={styles.assetRow} key={asset.symbol}>
              <div className={styles.assetIdentity}>
                <span className={`${styles.assetIcon} ${styles[asset.tone]}`}>
                  {index === 0 ? <Bitcoin size={17} /> : index === 1 ? <span className={styles.ethGlyph}>◆</span> : index === 2 ? <Layers3 size={16} /> : <CircleDollarSign size={17} />}
                </span>
                <span><strong>{asset.symbol}</strong><small>{asset.name}</small></span>
              </div>
              <strong className={styles.assetPrice}>{asset.price}</strong>
              <span className={`${styles.assetChange} ${asset.change.startsWith("+") ? styles.positive : styles.negative}`}>{asset.change}</span>
              <svg className={styles.tinyChart} viewBox="0 0 74 20" aria-hidden="true"><polyline points={asset.points} fill="none" stroke={asset.change.startsWith("+") ? "var(--positive)" : "var(--negative)"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          ))}
        </div>
        <div className={styles.previewBottom}><span><span className={styles.statusPulse} /> Markets at a glance</span><span>Illustrative values</span></div>
      </div>
    </div>
  );
}
