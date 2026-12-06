# WindowMover for KDE Plasma

Experimental native KDE Plasma and KWin Wayland integration.

## Supported environment

- KDE Plasma 6.8.4
- KWin Wayland 6.8.4
- Qt 6.12.1
- CachyOS reference environment

Other Plasma versions have not yet been validated.

## Features

- Monitor-aware application window movement.
- Touchscreen interaction.
- Shift-click to summon an application window.
- Ctrl+Shift-click to summon application windows.
- Native Plasma task manager grouping and previews.
- Native KWin window fitting.
- Preservation of maximized, fullscreen and tiled states.
- Restoration and activation of minimized windows.
- Persistent session-local D-Bus backend.

## Architecture

The KDE implementation consists of three components:

- Native Plasma task manager adapter.
- Session-local D-Bus bridge.
- Declarative KWin window movement backend.

The GNOME implementation remains independent.

The native task manager is built from a pinned upstream
Plasma Desktop revision with WindowMover-specific patches.

## Building

Install the required KDE Plasma and Qt development
dependencies, CMake, Ninja, extra-cmake-modules,
a C++ compiler and Python GObject bindings.

From the WindowMover repository:

    ./adapters/plasma/native/build.sh

The builder prints the path of the compiled native applet.

## Installation

Pass the compiled applet path to the installer:

    ./adapters/plasma/native/install.sh /path/to/compiled-applet.so

Enable the persistent backend:

    systemctl --user enable --now windowmover-kwin.service

Restart Plasma Shell when convenient:

    systemctl --user restart plasma-plasmashell.service

This may temporarily blank the desktop or panels.
Do not restart KWin.

Enter Plasma Edit Mode and add WindowMover Task Manager
to the desired panel.

Keep the original task manager until the replacement
has been tested.

## Backend status

    systemctl --user status windowmover-kwin.service

    journalctl --user -u windowmover-kwin.service

## Disabling

Restore the original Plasma task manager and remove
the WindowMover widget.

Disable the backend:

    systemctl --user disable --now windowmover-kwin.service

The installation does not replace system-owned packages.

## Reference hardware

- AMD Ryzen 5 3600
- NVIDIA GeForce RTX 2060
- 1920 x 1080 physical display
- 2360 x 1640 virtual display
- Mixed fractional scaling
- iPad Air 4
- Sunshine remote desktop

## Limitations

- Experimental release.
- Native applet currently targets Plasma 6.8.4.
- Individual-window Bring here menu is not implemented.
- Complete GNOME input-policy parity is not yet validated.
- Automatic startup has been configured but a complete
  logout and reboot validation remains pending.

## Attribution

Based on the KDE Plasma Desktop task manager.

https://invent.kde.org/plasma/plasma-desktop

The exact upstream revision and relevant upstream
license texts are included alongside the patch.
