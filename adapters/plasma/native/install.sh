#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
PLUGIN="${1:?Specify the compiled native applet}"

PREFIX="$HOME/.local"
BACKEND="$PREFIX/opt/windowmover/kwin"
PLUGINS="$PREFIX/lib/qt6/plugins/plasma/applets"
UNITS="$HOME/.config/systemd/user"
DROPIN="$UNITS/plasma-plasmashell.service.d"

test -f "$PLUGIN"
command -v qdbus6 >/dev/null

/usr/bin/python3 -c 'from gi.repository import Gio, GLib'

if ldd "$PLUGIN" | grep "not found"; then
    exit 1
fi

mkdir -p "$BACKEND" "$PLUGINS" "$UNITS" "$DROPIN"

install -m644 "$ROOT/backends/kwin/main.qml" "$BACKEND/"
install -m644 "$ROOT/backends/kwin/movement.js" "$BACKEND/"
install -m644 "$ROOT/backends/kwin/bridge.py" "$BACKEND/"
install -m755 "$ROOT/backends/kwin/load.sh" "$BACKEND/"

install -m644 \
    "$ROOT/backends/kwin/windowmover-kwin.service" \
    "$UNITS/"

TARGET="$PLUGINS/io.github.windowmover.taskmanager.so"

install -m755 "$PLUGIN" "$TARGET.new"
mv -f "$TARGET.new" "$TARGET"

if [[ ! -f "$DROPIN/windowmover.conf" ]]; then
    cat > "$DROPIN/windowmover.conf" <<CONFIG
[Service]
Environment="QT_PLUGIN_PATH=$PREFIX/lib/qt6/plugins:/usr/lib/qt6/plugins"
CONFIG
fi

systemctl --user daemon-reload

echo "WindowMover KDE installation complete."
echo "No graphical services were restarted."
