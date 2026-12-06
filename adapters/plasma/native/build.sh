#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
CACHE="$HOME/.cache/windowmover"
PREFIX="$HOME/.local"

mkdir -p "$CACHE"

WORK="$(mktemp -d "$CACHE/plasma-native.XXXXXX")"
REF="$WORK/upstream"

git clone --depth 1 --branch v6.8.4 \
    https://invent.kde.org/plasma/plasma-desktop.git \
    "$REF"

EXPECTED="$(cat "$ROOT/UPSTREAM_COMMIT")"
ACTUAL="$(git -C "$REF" rev-parse HEAD)"

if [[ "$ACTUAL" != "$EXPECTED" ]]; then
    echo "Unexpected upstream Plasma revision."
    exit 1
fi

git -C "$REF" apply --check \
    "$ROOT/plasma-desktop-6.8.4.patch"

git -C "$REF" apply \
    "$ROOT/plasma-desktop-6.8.4.patch"

mkdir -p "$WORK/applets" "$WORK/kcms"

cp -a "$REF/applets/taskmanager" "$WORK/applets/"
cp -a "$REF/kcms/recentFiles" "$WORK/kcms/"
cp "$ROOT/CMakeLists.txt" "$WORK/"

cmake -S "$WORK" -B "$WORK/build" -G Ninja \
    -DQT_MAJOR_VERSION=6 \
    -DCMAKE_BUILD_TYPE=Release \
    -DCMAKE_INSTALL_PREFIX="$PREFIX" \
    -DKDE_INSTALL_PLUGINDIR=lib/qt6/plugins \
    -DCMAKE_LIBRARY_OUTPUT_DIRECTORY="$WORK/build/lib"

cmake --build "$WORK/build" -j"$(nproc)"

PLUGIN="$WORK/build/lib/plasma/applets/io.github.windowmover.taskmanager.so"

test -f "$PLUGIN"

echo
echo "=== Native applet built ==="
echo "$PLUGIN"

if ldd "$PLUGIN" | grep "not found"; then
    echo "Missing runtime dependencies."
    exit 1
fi

echo "Build successful. Running Plasma installation unchanged."
