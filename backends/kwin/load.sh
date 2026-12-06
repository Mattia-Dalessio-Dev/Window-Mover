#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
NAME="windowmover-kwin"

kwin() {
    timeout 3s qdbus6 org.kde.KWin /Scripting \
        "org.kde.kwin.Scripting.$1" "${@:2}"
}

if [[ "${1:-}" == "--stop" ]]; then
    kwin unloadScript "$NAME" || true
    exit 0
fi

READY=false

for ((i=0; i<30; i++)); do
    if kwin isScriptLoaded "$NAME" >/dev/null 2>&1; then
        READY=true
        break
    fi
    sleep 1
done

if [[ "$READY" != true ]]; then
    echo "KWin scripting service unavailable."
    exit 1
fi

for SCRIPT in "$NAME" windowmover-kwin-development; do
    if [[ "$(kwin isScriptLoaded "$SCRIPT")" == true ]]; then
        kwin unloadScript "$SCRIPT"
    fi
done

RUNTIME="$(mktemp -d "$XDG_RUNTIME_DIR/windowmover/script.XXXXXX")"

cp "$ROOT/main.qml" "$RUNTIME/"
cp "$ROOT/movement.js" "$RUNTIME/"

ID="$(kwin loadDeclarativeScript "$RUNTIME/main.qml" "$NAME")"

[[ "$ID" =~ ^[0-9]+$ ]]

kwin start

[[ "$(kwin isScriptLoaded "$NAME")" == true ]]

echo "WindowMover: KWin script loaded"
