"use client";

import styles from "./MessageInput.module.css";

interface MessageInputProps {
  onSend: () => void;
  typingText?: string;
  isTyping?: boolean;
}

export default function MessageInput({ onSend, typingText, isTyping }: MessageInputProps) {
  return (
    <div className={styles.container}>
      <input
        className={styles.input}
        type="text"
        placeholder="メッセージを送信する"
        value={typingText || ""}
        readOnly
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
          }
        }}
      />
      <button className={styles.sendBtn} onClick={onSend} aria-label="送信" disabled={isTyping}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M22 2L11 13" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 2L15 22L11 13L2 9L22 2Z" fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
