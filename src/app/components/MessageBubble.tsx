import styles from "./MessageBubble.module.css";

interface MessageBubbleProps {
  role: "character" | "user";
  name?: string;
  text: string;
  hasAudio?: boolean;
  showName?: boolean;
  animate?: boolean;
}

export default function MessageBubble({ role, name, text, hasAudio, showName, animate }: MessageBubbleProps) {
  const isCharacter = role === "character";
  const animClass = animate ? (isCharacter ? styles.slideInLeft : styles.slideInRight) : "";

  return (
    <div className={`${isCharacter ? styles.characterRow : styles.userRow} ${animClass}`}>
      {isCharacter && showName && (
        <div className={styles.nameRow}>
          <div className={styles.avatar}>
            <img src="/character-icon.png" alt="avatar" width={28} height={28} className={styles.avatarImg} />
          </div>
          <span className={styles.name}>{name}</span>
        </div>
      )}
      <div className={isCharacter ? styles.bubbleWrap : styles.bubbleWrapUser}>
        <div className={isCharacter ? styles.characterBubble : styles.userBubble}>
          <span>{text}</span>
        </div>
        {isCharacter && hasAudio && (
          <button className={styles.audioBtn} aria-label="音声再生">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#ccc" stroke="#999" />
              <path d="M15.54 8.46a5 5 0 010 7.07" />
              <path d="M19.07 4.93a10 10 0 010 14.14" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
