#!/bin/bash
# Hook: 機密ディレクトリへの変更をブロック
SENSITIVE_DIRS=("src/auth" "src/persistence" "infra")
# 変更対象が機密ディレクトリに含まれる場合、警告を出す
