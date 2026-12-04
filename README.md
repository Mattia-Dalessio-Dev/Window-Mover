# WindowMover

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
submenu allows you to select a specific window by its title.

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

    UUID="sul-window-mover@sul.local"
    DEST="$HOME/.local/share/gnome-shell/extensions/$UUID"

    mkdir -p "$DEST"
    cp extension.js metadata.json "$DEST/"
    cp -r core adapters "$DEST/"

Log out and log back in, then enable WindowMover:

    gnome-extensions enable sul-window-mover@sul.local

The original extension UUID is retained for compatibility
with previous installations.

## Removal

    gnome-extensions disable sul-window-mover@sul.local
    gnome-extensions uninstall sul-window-mover@sul.local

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

## Roadmap

- Additional dock integrations.
- Configurable input shortcuts.
- Interaction-aware placement of GNOME system dialogs,
  including authentication prompts.

## History

Originally developed as Sul Window Mover, the project has
evolved into WindowMover, an independent general-purpose
GNOME Shell extension.
