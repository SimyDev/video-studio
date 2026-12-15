#!/bin/sh
# Downloads DeepFilterNet's noise removal program (MIT or Apache-2.0) into bot/tools/. Nothing is installed system-wide.
set -eu
cd "$(dirname "$0")/.."
url=https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-x86_64-unknown-linux-musl
sum=70775e251eee44c0f2451a1e833326cf8bcbbe304d3e7cd12851e6fce72ef7da
mkdir -p tools
curl -fsSL -o tools/deep-filter.part "$url"
echo "$sum  tools/deep-filter.part" | sha256sum -c - >/dev/null || { rm tools/deep-filter.part; echo "The download isn't the expected file, so I deleted it." >&2; exit 1; }
chmod +x tools/deep-filter.part
mv tools/deep-filter.part tools/deep-filter
echo "Ready: bot/tools/deep-filter"
