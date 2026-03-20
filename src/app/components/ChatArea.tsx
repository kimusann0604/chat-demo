"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import styles from "./ChatArea.module.css";
import StatusBar from "./StatusBar";
import MessageBubble from "./MessageBubble";
import CommentButtons from "./CommentButtons";
import MessageInput from "./MessageInput";
import SideActions from "./SideActions";

interface Message {
  role: "character" | "user";
  name?: string;
  text: string;
  hasAudio?: boolean;
}

type VideoMode = "talk" | "idle" | "kimepose";

// video: "talk" = しゃべり, "idle" = 頷き, "kimepose" = 決めポーズ
// durationMs: この表示を何ミリ秒維持するか
interface SceneStep {
  role: "character" | "user";
  name?: string;
  text: string;
  hasAudio?: boolean;
  video: VideoMode;
  durationMs: number;
  typingDelayMs?: number;
}

const allMessages: SceneStep[] = [
  // 1-2: しゃべり
  { role: "character", name: "青山夏生", text: "はじめまして♪", video: "talk", durationMs: 2250 },
  { role: "character", name: "青山夏生", text: "キミのなまえ教えて？", hasAudio: true, video: "talk", durationMs: 2260 },
  // 3: ユーザー送信後 頷き
  { role: "user", text: "かわいい!ボクの名前はひろとだよ", video: "idle", durationMs: 2250 },
  // 4-5: しゃべり
  { role: "character", name: "青山夏生", text: "ひろとくんか！いい名前じゃん", video: "talk", durationMs: 2580 },
  { role: "character", name: "青山夏生", text: "ねぇ、ひろとくん今日暇でしょ？", hasAudio: true, video: "talk", durationMs: 1900, typingDelayMs: 1500 },
  // 6: ユーザー送信後 頷き
  { role: "user", text: "え、まあ暇だけど…なんで？", video: "idle", durationMs: 2200 },
  // 7: 決めポーズ
  { role: "character", name: "青山夏生", text: "今日泊ってもいいよね？", hasAudio: true, video: "kimepose", durationMs: 5000 },
];

interface ChatAreaProps {
  onVideoModeChange?: (mode: VideoMode) => void;
}

export default function ChatArea({ onVideoModeChange }: ChatAreaProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [typingText, setTypingText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const runningRef = useRef(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visibleCount, typingText]);

  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const typeText = (fullText: string) => {
    return new Promise<void>((resolve) => {
      setIsTyping(true);
      let i = 0;
      const interval = setInterval(() => {
        i++;
        setTypingText(fullText.slice(0, i));
        if (i >= fullText.length) {
          clearInterval(interval);
          setTimeout(() => {
            setTypingText("");
            setIsTyping(false);
            setVisibleCount((prev) => prev + 1);
            resolve();
          }, 400);
        }
      }, 45);
    });
  };

  // Auto-play all scenes on mount
  useEffect(() => {
    if (runningRef.current) return;
    runningRef.current = true;

    const run = async () => {
      for (let i = 0; i < allMessages.length; i++) {
        const step = allMessages[i];

        if (step.role === "user") {
          // Keep talk video during typing, switch to idle AFTER send
          await typeText(step.text);
          onVideoModeChange?.(step.video);
          await sleep(step.durationMs);
        } else {
          onVideoModeChange?.(step.video);
          // Show character message
          setVisibleCount((prev) => prev + 1);
          // 次がユーザーメッセージなら、待ち時間中にタイピングを重ねて開始
          const next = allMessages[i + 1];
          if (next && next.role === "user") {
            // 少し間を置いてからタイピング開始
            const delay = step.typingDelayMs ?? 800;
            await Promise.all([
              sleep(step.durationMs),
              sleep(delay).then(() => typeText(next.text)),
            ]);
            onVideoModeChange?.(next.video);
            await sleep(next.durationMs);
            i++; // 次のユーザーステップはもう処理済み
          } else {
            await sleep(step.durationMs);
          }
        }
      }
      // End: switch to idle
      onVideoModeChange?.("idle");
    };

    run();
  }, []);

  const visibleMessages = allMessages.slice(0, visibleCount);

  return (
    <div className={styles.wrapper}>
      <StatusBar heartGauge={3} level={0} cp={256} />
      <SideActions />
      <div className={styles.chatScroll} ref={scrollRef}>
        <div className={styles.messageList}>
          {visibleMessages.map((msg, i) => {
            const prev = visibleMessages[i - 1];
            const showName = msg.role === "character" && (!prev || prev.role !== "character" || prev.name !== msg.name);
            const isNew = i === visibleCount - 1;
            return (
              <MessageBubble
                key={i}
                role={msg.role}
                name={msg.name}
                text={msg.text}
                hasAudio={msg.hasAudio}
                showName={showName}
                animate={false}
              />
            );
          })}
        </div>
      </div>
      <CommentButtons />
      <MessageInput onSend={() => {}} typingText={typingText} isTyping={isTyping} />
    </div>
  );
}
