import styles from "./CommentButtons.module.css";

export default function CommentButtons() {
  return (
    <div className={styles.container}>
      <div className={styles.left}>
        <button className={styles.button}>コメント1</button>
        <button className={styles.button}>コメント2</button>
        <button className={styles.button}>コメント3</button>
      </div>
      <div className={styles.right}>
        <button className={styles.iconBtn} aria-label="ギフト">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
          </svg>
        </button>
        <button className={styles.iconBtn} aria-label="グループ">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
          </svg>
        </button>
      </div>
    </div>
  );
}
