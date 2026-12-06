# Changelog

## 0.006-alpha

### Added
- Experimental KDE Plasma 6.8.4 support.
- Native Plasma task manager adapter.
- Declarative KWin window movement backend.
- Session-local D-Bus bridge.
- Persistent systemd user service.
- Reproducible native applet builder.
- User-local installer.
- Mixed-DPI physical and virtual display testing.

### Compatibility
- KDE Plasma / KWin Wayland 6.8.4.
- Existing GNOME 0.005 implementation retained unchanged.
- KDE backend remains experimental.

## 0.005

### Added
- Native window thumbnail previews in the Bring here submenu.
- Window-title fallback when native previews are unavailable.
- Monitor-aware window resizing and positioning.
- Independent WindowMover extension identity.

### Changed
- Preserve fullscreen, maximized and tiled window states
  when moving windows between monitors.
- Updated installation instructions and documentation.

### Removed
- Legacy branding.
- Obsolete backup implementation from the source tree.

### Compatibility
- GNOME Shell 50 and 51.
- Dash to Dock.
- KDE Plasma support is planned but not yet implemented.

## 0.003

- Event-driven architecture.
- Separation of window management and dock integration.
- Individual window selection.
- Bring all here functionality.
- Automatic dock lifecycle handling.
- GNOME Shell 50 and 51 compatibility.

## 0.002

- Initial working implementation.
