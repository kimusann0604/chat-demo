# Claude Code 1ショットプロンプト

以下をそのままClaude Codeに投げてください。

---

```
# NSFW C2C キャラチャット Webアプリ — フルモック構築

## ゴール
ブラウザで動くNSFWキャラチャットWebアプリのフルモック（ダミーデータ入り）を、Docker環境でNext.js + TypeScript + bunで構築する。チャット画面1ページのみ。クリエイター管理画面なし。AI応答はダミー固定。

## 参考UIレイアウト（スクショ準拠・1280px横幅固定）

画面は左右2カラム構成:

### 左カラム（約50%幅）— キャラ映像エリア
- MP4ループ動画を全面表示（object-fit: cover）
- 動画パス: `/public/character.mp4`（存在しない場合はグラデーション背景+「キャラ動画をここに配置」テキストのフォールバック表示）
- autoplay, loop, muted, playsInline
- 角丸なし、左端から表示

### 右カラム（約50%幅）— チャット＋UIエリア
上から順に:

#### 1. ステータスバー（右上固定）
- 右寄せ横並び
- ♥️ ハートアイコン＋赤〜グレーのゲージバー（5段階、見た目だけ）
- `Lv` ラベル＋数値: `00`
- `CP` ラベル＋数値: `256↑`（矢印付き）
- 背景: 半透明ダーク（rgba(0,0,0,0.5)）、角丸、パディング
- フォント: 白、小さめ

#### 2. チャットエリア（メインスクロール領域）
- 背景: 薄いベージュ/クリーム（#FFF8F0程度）
- メッセージは吹き出し形式

**キャラ側メッセージ（左寄せ）:**
- 名前ラベル: 「西園つくる」（小さめ、グレー）
- 吹き出し: 白背景、角丸、左に小三角
- ピンク〜ローズ系のアクセント（`#F48FB1`程度）の吹き出し背景でもOK（スクショ準拠でピンク系）
- 🔊 音声アイコン（見た目だけ）

**ユーザー側メッセージ（右寄せ）:**
- 吹き出し: シアン/ターコイズ（`#26C6DA`程度）背景、白テキスト、角丸

**ダミーチャットフロー（スクショ準拠）:**
```json
[
  { "role": "character", "name": "西園つくる", "text": "はじめまして♪" },
  { "role": "character", "name": "西園つくる", "text": "きみのなまえ教えて！", "hasAudio": true },
  { "role": "user", "text": "かわいい！ボクの名前はひろとだよ" },
  { "role": "character", "name": "西園つくる", "text": "ひろとくんか！" },
  { "role": "character", "name": "西園つくる", "text": "すてきな名前だね😊", "hasAudio": true }
]
```

#### 3. コメントボタン群（チャットエリア下部）

- 横並び3つ: 「コメント1」「コメント2」「コメント3」
- スタイル: 白背景、グレーボーダー、角丸、小さめフォント
- クリック時: 何もしない（見た目のみ）

#### 4. メッセージ入力エリア（最下部固定）

- 入力フィールド: placeholder「メッセージを送信する」
- 右端に送信ボタン（アイコンまたは矢印、シアン/ターコイズ系）
- 送信時の動作: 入力テキストをユーザー吹き出しとして追加 → 1秒後にダミー固定応答「ありがとう！もっとお話しよう♪」をキャラ吹き出しとして追加
- 入力欄の左にカメラ/画像アイコン（見た目だけ）

### フッター

- 最下部に小さく: `v0.0.0 © Edgar inc. / Royal GAME Lab.`（スクショ準拠）
- グレー、センター揃え、小フォント

## テックスタック

- Next.js 14（App Router）
- TypeScript
- CSS Modules（外部UIライブラリ不要。Tailwind使わない。素のCSS Modulesで）
- bun（パッケージマネージャ＋ランタイム）

## ディレクトリ構成

```




project-root/
├── docker-compose.yml
├── Dockerfile
├── package.json
├── bun.lockb
├── next.config.ts
├── tsconfig.json
├── public/
│   └── character.mp4          # サンプル動画（手動配置前提）
├── src/
│   └── app/
│       ├── layout.tsx
│       ├── page.tsx            # メインチャット画面
│       ├── globals.css
│       └── components/
│           ├── CharacterVideo.tsx
│           ├── CharacterVideo.module.css
│           ├── StatusBar.tsx
│           ├── StatusBar.module.css
│           ├── ChatArea.tsx
│           ├── ChatArea.module.css
│           ├── MessageBubble.tsx
│           ├── MessageBubble.module.css
│           ├── CommentButtons.tsx
│           ├── CommentButtons.module.css
│           ├── MessageInput.tsx
│           ├── MessageInput.module.css
│           └── Footer.tsx
├── data/
│   └── character.json          # キャラ情報JSON








```

## data/character.json

```json
{
  "id": "nishizono-tsukuru",
  "name": "西園つくる",
  "level": 0,
  "cp": 256,
  "heartGauge": 3,
  "videoSrc": "/character.mp4",
  "greetingMessages": [
    { "text": "はじめまして♪", "hasAudio": false },
    { "text": "きみのなまえ教えて！", "hasAudio": true }
  ],
  "fallbackResponse": "ありがとう！もっとお話しよう♪"
}
```

## Docker構成

### Dockerfile

```dockerfile
FROM oven/bun:1-alpine
WORKDIR /app
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile || bun install
COPY . .
EXPOSE 3000
CMD ["bun", "run", "dev"]
```

### docker-compose.yml

```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
```

## 実装上の注意点

1. **"use client"** — ChatArea, MessageInput, CharacterVideo など状態/イベントを持つコンポーネントは先頭に `"use client"` を付けること
2. **動画フォールバック** — `character.mp4` が存在しない場合、onErrorで検知し、紫〜ピンクのグラデーション背景＋中央に「🎬 キャラ動画をここに配置」テキストを表示
3. **チャット自動スクロール** — メッセージ追加時、useRefでチャット最下部へ自動スクロール
4. **レスポンシブ不要** — 1280px固定。bodyにmin-width: 1280pxとmax-width: 1280px、margin: 0 auto
5. **フォント** — system-ui, -apple-system, sans-serif（日本語はブラウザデフォルト）
6. **カラーパレット:**
   - チャット背景: `#FFF8F0`
   - キャラ吹き出し: `#FCE4EC`（ピンク薄）テキスト `#333`
   - ユーザー吹き出し: `#26C6DA`（シアン）テキスト `#FFF`
   - ステータスバー背景: `rgba(0,0,0,0.5)`
   - ハートゲージ赤: `#E53935` グレー: `#616161`
   - コメントボタン: 白背景、`#BDBDBD`ボーダー
   - 送信ボタン: `#26C6DA`
   - フッター: `#9E9E9E`
7. **全ファイルを一度に生成すること** — 不足ファイルがないように、上記ディレクトリ構成のファイルを全て生成する
8. **package.jsonのscripts:**

```json
   {
     "scripts": {
       "dev": "next dev --turbopack -p 3000"
     }
   }
```

9. **起動確認コマンド:** `docker compose up --build` → ブラウザで http://localhost:3000

## やらないこと（スコープ外）

- クリエイター管理画面
- 認証・ログイン
- 実際のAI API接続
- データベース
- レスポンシブ対応
- 音声再生の実装（アイコンのみ）
- 画像アップロード機能（アイコンのみ）

以上の仕様に基づき、全ファイルを生成し、docker compose up --buildで即座に動く状態にしてください。

```

```
