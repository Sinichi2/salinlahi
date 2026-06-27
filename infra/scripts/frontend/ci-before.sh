#!/usr/bin/env bash
set -euo pipefail

unset FIREBASE_TOKEN || true

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -qq nodejs
fi

echo "Node $(node -v)"
echo "npm $(npm -v)"

npm i -g firebase-tools

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "${SCRIPT_DIR}/../gcp/configure_google_credentials.sh"
configure_google_credentials