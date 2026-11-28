#!/usr/bin/env bash
# Git Bash: unggah folder ini ke GitHub.
# Cara pakai (di dalam folder biomet-indeks):
#   bash push-github.sh                                  -> memakai repo Defani/ecobiometrics
#   bash push-github.sh https://github.com/USER/REPO.git "pesan commit"
# Buat repo kosong dulu di github.com (pilih Private bila tidak untuk umum).
set -euo pipefail
cd "$(dirname "$0")"

REPO="${1:-https://github.com/Defani/ecobiometrics.git}"
MSG="${2:-Update Biomet Indeks}"
BRANCH="main"

if ! command -v git >/dev/null 2>&1; then echo "Git belum terpasang."; exit 1; fi

if [ -z "$REPO" ]; then
  if git remote get-url origin >/dev/null 2>&1; then
    REPO="$(git remote get-url origin)"
  else
    read -r -p "URL repo GitHub (https://github.com/USER/REPO.git): " REPO
  fi
fi
[ -n "$REPO" ] || { echo "URL repo kosong."; exit 1; }

[ -f .gitignore ] || printf 'node_modules/\ndist/\n.DS_Store\nThumbs.db\n' > .gitignore

[ -d .git ] || git init -b "$BRANCH"
git checkout -B "$BRANCH" >/dev/null 2>&1 || true

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO"
else
  git remote add origin "$REPO"
fi

git add -A
if git diff --cached --quiet; then
  echo "Tidak ada perubahan untuk di-commit."
else
  git commit -m "$MSG"
fi

git push -u origin "$BRANCH"
echo
echo "Selesai: $REPO"
