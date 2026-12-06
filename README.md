# WindowMover

**Stable GNOME version: 0.005**

**Experimental KDE version: 0.006-alpha**

A GNOME Shell extension that lets you summon application
windows to the monitor you are interacting with.

Designed for multi-monitor desktops, touchscreen devices
and remote desktop setups.

## Features

- Move the most recently used application window to
  your current monitor.
- Move all windows belonging to an application.
- Select individual windows through the native dock menu.
- Restore and activate selected minimized windows.
- Touchscreen support.
- Native window thumbnail previews.
- Automatic window fitting to the destination monitor.
- Preservation of fullscreen, maximized and tiled window states.
- Event-driven operation without periodic actor-tree scanning.
- Automatic reconnection when Dash to Dock is restarted.

## Controls

| Input | Action |
| --- | --- |
| Touch dock icon | Bring most recent window here |
| Shift + Left Click | Bring most recent window here |
| Ctrl + Shift + Left Click | Bring all windows here |
| Right Click | Access native window movement options |

When an application has multiple windows, the **Bring here**
submenu allows you to select a specific window using native
thumbnail previews. Window titles are used as a fallback
when native previews are unavailable.

**Bring all here** moves all eligible application windows
to the monitor containing the dock.

## Compatibility

Currently supported:

- GNOME Shell 50 and 51
- Dash to Dock

Tested environments:

- GNOME 50.1 on Ubuntu, single-display laptop.
- GNOME 51.1 on CachyOS, multi-monitor Wayland desktop
  with fractional scaling and Sunshine remote desktop.
- Dash to Dock version 110.

Other dock implementations are not currently supported.

## Installation

Install and enable Dash to Dock first.

Clone this repository:

    git clone https://github.com/Mattia-Dalessio-Dev/Window-Mover.git
    cd Window-Mover

Install the extension:

    UUID="windowmover@mattia-dalessio-dev"
    DEST="$HOME/.local/share/gnome-shell/extensions/$UUID"

    mkdir -p "$DEST"
    cp extension.js metadata.json "$DEST/"
    cp -r core "$DEST/"
    mkdir -p "$DEST/adapters"
    cp adapters/dashToDock.js "$DEST/adapters/"

Log out and log back in, then enable WindowMover:

    gnome-extensions enable windowmover@mattia-dalessio-dev

Disable any previous WindowMover installation before enabling
this version. The extension uses a new independent UUID.

## Removal

    gnome-extensions disable windowmover@mattia-dalessio-dev
    gnome-extensions uninstall windowmover@mattia-dalessio-dev

## Architecture

WindowMover separates its core functionality from
dock-specific integrations.

    WindowMover/
    ├── extension.js
    ├── metadata.json
    ├── core/
    │   ├── inputPolicy.js
    │   ├── monitorResolver.js
    │   └── windowManager.js
    └── adapters/
        └── dashToDock.js

This allows additional dock adapters and GNOME compatibility
implementations to be introduced without rewriting the core.

WindowMover does not require modifications to Dash to Dock
or GNOME Shell system files.


## KDE Plasma support

WindowMover now includes experimental native KDE Plasma
and KWin Wayland support.

The KDE backend is independent of the GNOME extension
and is currently tested against Plasma 6.8.4.

See the [KDE installation and compatibility guide](adapters/plasma/native/README.md).

## Roadmap

- Complete KDE Plasma feature parity and broader compatibility.
- Compositor-independent core interfaces.
- Additional dock integrations.
- Independent window previews.
- Configurable input shortcuts.
- Interaction-aware placement of GNOME system dialogs,
  including authentication prompts.
