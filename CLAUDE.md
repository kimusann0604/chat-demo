# CLAUDE.md - Repo Memory

## Purpose
<!-- なぜこのシステムが存在するのかを簡潔に記述 -->
このプロジェクトは...

## Repo Map
<!-- プロジェクトの構造を記述 -->
- `src/` - アプリケーションコード
- `src/auth/` - 認証モジュール（⚠️ 変更注意）
- `src/persistence/` - データ永続化層
- `docs/` - アーキテクチャドキュメント・ADR・運用手順書
- `.claude/skills/` - Claude用の再利用可能なワークフロー
- `.claude/hooks/` - 自動実行ガードレール

## Rules & Commands
<!-- Claudeが従うべきルールとコマンド -->
- コード変更後は必ずフォーマッターを実行する
- `src/auth/` と `src/persistence/` は慎重に扱う（ローカルCLAUDE.mdを参照）
- テストなしのコア変更はNG
- コミットメッセージは Conventional Commits 形式で
