"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import styles from "./CharacterVideo.module.css";

type VideoMode = "talk" | "idle" | "kimepose";

interface CharacterVideoProps {
  videoMode?: VideoMode;
}

const CROSSFADE_DURATION = 400; // ms

export default function CharacterVideo({ videoMode = "talk" }: CharacterVideoProps) {
  const canvasARef = useRef<HTMLCanvasElement>(null);
  const canvasBRef = useRef<HTMLCanvasElement>(null);
  const talkVideoRef = useRef<HTMLVideoElement>(null);
  const idleVideoRef = useRef<HTMLVideoElement>(null);
  const kimeposeVideoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  // どちらのcanvasがアクティブか
  const activeCanvasRef = useRef<"A" | "B">("A");
  // 各canvasが表示するモード
  const canvasAModeRef = useRef<VideoMode>(videoMode);
  const canvasBModeRef = useRef<VideoMode>(videoMode);
  // CSSクラス切り替え用のstate
  const [canvasAMode, setCanvasAMode] = useState<VideoMode>(videoMode);
  const [canvasBMode, setCanvasBMode] = useState<VideoMode>(videoMode);

  const prevModeRef = useRef<VideoMode>(videoMode);
  const transitionRef = useRef<{ active: boolean; startTime: number; duration: number }>({
    active: false,
    startTime: 0,
    duration: CROSSFADE_DURATION,
  });

  // ビデオRefマップ取得
  const getVideoForMode = useCallback((mode: VideoMode) => {
    const map = {
      talk: talkVideoRef.current,
      idle: idleVideoRef.current,
      kimepose: kimeposeVideoRef.current,
    };
    return map[mode];
  }, []);

  // canvasにビデオフレームを描画（alpha処理含む）
  const drawVideoToCanvas = useCallback((canvas: HTMLCanvasElement, video: HTMLVideoElement): ImageData | null => {
    const ctx = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
    if (!ctx || video.readyState < 2) return null;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 128) {
        data[i] = 0;
        data[i - 1] = 0;
        data[i - 2] = 0;
        data[i - 3] = 0;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    return imageData;
  }, []);

  // モード切り替え時のクロスフェード開始
  useEffect(() => {
    if (videoMode === prevModeRef.current) return;

    const oldActive = activeCanvasRef.current;
    const newActive = oldActive === "A" ? "B" : "A";
    activeCanvasRef.current = newActive;

    // 切り替え先の動画を先頭に戻す
    const newVideo = getVideoForMode(videoMode);
    if (newVideo) {
      newVideo.currentTime = 0;
    }

    // 新しいcanvasのモードを設定
    if (newActive === "A") {
      canvasAModeRef.current = videoMode;
      setCanvasAMode(videoMode);
    } else {
      canvasBModeRef.current = videoMode;
      setCanvasBMode(videoMode);
    }

    // トランジション開始
    transitionRef.current = {
      active: true,
      startTime: performance.now(),
      duration: CROSSFADE_DURATION,
    };

    prevModeRef.current = videoMode;
  }, [videoMode]);

  // メイン描画ループ
  useEffect(() => {
    const talkVideo = talkVideoRef.current;
    const idleVideo = idleVideoRef.current;
    const kimeposeVideo = kimeposeVideoRef.current;
    const canvasA = canvasARef.current;
    const canvasB = canvasBRef.current;
    if (!talkVideo || !idleVideo || !kimeposeVideo || !canvasA || !canvasB) return;

    let animationId: number;

    const draw = () => {
      const active = activeCanvasRef.current;
      const activeCanvas = active === "A" ? canvasA : canvasB;
      const activeMode = active === "A" ? canvasAModeRef.current : canvasBModeRef.current;
      const inactiveCanvas = active === "A" ? canvasB : canvasA;

      // アクティブcanvasに現在のモードのビデオを描画
      const activeVideo = getVideoForMode(activeMode);
      let imageData: ImageData | null = null;
      if (activeVideo) {
        imageData = drawVideoToCanvas(activeCanvas, activeVideo);
      }

      // トランジション中のopacity更新
      const tr = transitionRef.current;
      if (tr.active) {
        const elapsed = performance.now() - tr.startTime;
        const progress = Math.min(elapsed / tr.duration, 1);
        // easeInOutQuad
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;

        activeCanvas.style.opacity = String(eased);
        inactiveCanvas.style.opacity = String(1 - eased);
        activeCanvas.style.zIndex = "2";
        inactiveCanvas.style.zIndex = "1";

        if (progress >= 1) {
          tr.active = false;
          inactiveCanvas.style.opacity = "0";
          activeCanvas.style.opacity = "1";
          activeCanvas.style.zIndex = "1";
          inactiveCanvas.style.zIndex = "0";
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    const startAll = async () => {
      try {
        await Promise.all([talkVideo.play(), idleVideo.play(), kimeposeVideo.play()]);
        // 初期状態: canvasAがアクティブ、canvasBは非表示
        canvasA.style.opacity = "1";
        canvasA.style.zIndex = "1";
        canvasB.style.opacity = "0";
        canvasB.style.zIndex = "0";
        draw();
      } catch {
        setVideoError(true);
      }
    };

    const ready = () => talkVideo.readyState >= 2 && idleVideo.readyState >= 2 && kimeposeVideo.readyState >= 2;

    if (ready()) {
      startAll();
    } else {
      const check = () => { if (ready()) startAll(); };
      talkVideo.addEventListener("loadeddata", check, { once: true });
      idleVideo.addEventListener("loadeddata", check, { once: true });
      kimeposeVideo.addEventListener("loadeddata", check, { once: true });
    }

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [drawVideoToCanvas, getVideoForMode]);

  const modeClassA = canvasAMode === "idle" ? styles.videoIdle : canvasAMode === "kimepose" ? styles.videoKimepose : styles.videoTalk;
  const modeClassB = canvasBMode === "idle" ? styles.videoIdle : canvasBMode === "kimepose" ? styles.videoKimepose : styles.videoTalk;

  return (
    <div className={styles.container}>
      <video
        ref={talkVideoRef}
        src="/character.webm"
        loop
        muted
        playsInline
        onError={() => setVideoError(true)}
        className={styles.hiddenVideo}
      />
      <video
        ref={idleVideoRef}
        src="/character-idle.webm"
        loop
        muted
        playsInline
        className={styles.hiddenVideo}
      />
      <video
        ref={kimeposeVideoRef}
        src="/character-kimepose.webm"
        loop
        muted
        playsInline
        className={styles.hiddenVideo}
      />
      {!videoError && (
        <>
          <canvas
            ref={canvasARef}
            className={`${styles.video} ${modeClassA}`}
            style={{ transition: "none" }}
          />
          <canvas
            ref={canvasBRef}
            className={`${styles.video} ${modeClassB}`}
            style={{ transition: "none" }}
          />
        </>
      )}
    </div>
  );
}
