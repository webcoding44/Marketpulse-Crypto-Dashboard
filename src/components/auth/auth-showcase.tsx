import { ArrowUpRight, BarChart3, Search, Star, TrendingUp } from "lucide-react";
import { DashboardPreview } from "./dashboard-preview";
import styles from "./auth.module.css";

const features = [
  { icon: TrendingUp, label: "Prices & market cap" },
  { icon: BarChart3, label: "Trends across timeframes" },
  { icon: Star, label: "Watchlists & market movers" },
  { icon: Search, label: "Fast asset search" },
];

export function AuthShowcase() {
  return (
    <div className={styles.showcaseInner}>
      <div className={styles.showcaseHeader}>
        <div className={styles.desktopBrand}>
          <span className={styles.showcaseLogo}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h4l3-9 4 12 3-8h4" /></svg></span>
          <span>Market<span className={styles.brandAccent}>Pulse</span></span>
        </div>
        <span className={styles.previewBadge}><i aria-hidden="true" /> Product preview</span>
      </div>
      <div className={styles.showcaseCopy}>
        <p className={styles.kicker}>THE MARKET, IN FOCUS</p>
        <h2>See the signal.<br />Move with <span>clarity.</span></h2>
        <p className={styles.description}>Follow crypto prices, market caps, volume and daily movers in one clean dashboard, powered by CoinGecko data.</p>
      </div>
      <DashboardPreview />
      <div className={styles.featureGrid}>
        {features.map(({ icon: Icon, label }) => <div className={styles.feature} key={label}><span><Icon size={15} /></span>{label}</div>)}
      </div>
      <footer className={styles.showcaseFooter}>
        <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">Data provided by CoinGecko <ArrowUpRight size={13} /></a>
        <span>Prices are for information only, not financial advice.</span>
      </footer>
    </div>
  );
}
