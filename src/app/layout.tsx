import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NSFW C2C キャラチャット",
  description: "キャラクターチャットWebアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
