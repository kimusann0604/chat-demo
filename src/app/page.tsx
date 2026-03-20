"use client";

import { useState } from "react";
import CharacterVideo from "./components/CharacterVideo";
import ChatArea from "./components/ChatArea";
import Footer from "./components/Footer";

type VideoMode = "talk" | "idle" | "kimepose";

export default function Home() {
  const [videoMode, setVideoMode] = useState<VideoMode>("talk");

  return (
    <main style={{ display: "flex", width: "1280px", height: "100vh", position: "relative" }}>
      <div style={{ width: "60%", height: "100vh", position: "relative", background: "#f0d5cc", overflow: "hidden" }}>
        <CharacterVideo videoMode={videoMode} />
      </div>
      <div style={{ width: "40%", height: "100vh", display: "flex", flexDirection: "column", position: "relative" }}>
        <ChatArea onVideoModeChange={setVideoMode} />
        <Footer />
      </div>
    </main>
  );
}
