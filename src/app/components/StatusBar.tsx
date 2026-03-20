import styles from "./StatusBar.module.css";

interface StatusBarProps {
  heartGauge: number;
  level: number;
  cp: number;
}

export default function StatusBar({ heartGauge, level, cp }: StatusBarProps) {
  const gaugePercent = Math.min(Math.max(heartGauge / 5, 0), 1) * 100;

  return (
    <div className={styles.bar}>
      {/* ゲージバー */}
      <div className={styles.gaugeOuter}>
        <div
          className={styles.gaugeFill}
          style={{ width: `${gaugePercent}%` }}
        />
      </div>

      {/* ハート + Lv */}
      <div className={styles.item}>
        <span className={styles.heartIcon}>💗</span>
        <span className={styles.labelTeal}>Lv</span>
        <span className={styles.valueDark}>{String(level).padStart(2, "0")}</span>
      </div>

      {/* コイン + CP */}
      <div className={styles.item}>
        <span className={styles.coinIcon}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" fill="url(#coinGrad)" stroke="#DAA520" strokeWidth="1.5" />
            <text x="14" y="18" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#B8860B">CP</text>
            <defs>
              <radialGradient id="coinGrad" cx="40%" cy="35%">
                <stop offset="0%" stopColor="#FFE066" />
                <stop offset="100%" stopColor="#F5A623" />
              </radialGradient>
            </defs>
          </svg>
        </span>
        <span className={styles.labelTeal}>CP</span>
        <span className={styles.valueDark}>{cp}</span>
        <span className={styles.plusBlue}>+</span>
      </div>

      {/* メニューボタン */}
      <button className={styles.menuBtn} aria-label="メニュー">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2.5" strokeLinecap="round">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
        <span className={styles.menuLabel}>メニュー</span>
      </button>
    </div>
  );
}
