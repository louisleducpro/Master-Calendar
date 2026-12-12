#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
export HOME=/workspace/.lifeflow-home BROWSER=none EXPO_NO_TELEMETRY=1
unset CI
mkdir -p "$HOME"
url=http://127.0.0.1:3000
if ! curl -fsS --max-time 3 "$url/" >/dev/null 2>&1; then
  nohup npm run web -- --port 3000 --offline --max-workers 2 >"$HOME/mobile-preview.log" 2>&1 </dev/null &
fi
html=$(curl --retry 20 --retry-delay 1 --retry-connrefused -fsS "$url/")
grep -q '<title>LifeFlow</title>' <<<"$html"
bundle=$(sed -n 's/.*script src="\([^"]*\)".*/\1/p' <<<"$html" | head -1)
[[ "$bundle" == /* ]]
curl -fsS "$url$bundle" -o /dev/null
echo 'LifeFlow Web OK (3000)'
