import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export function getWindows(app) {
    return (app.get_windows?.() ?? [])
        .filter(window => !window.is_skip_taskbar?.())
        .sort((a, b) =>
            (b.get_user_time?.() ?? 0) -
            (a.get_user_time?.() ?? 0));
}

function fitWindowToMonitor(window, monitor) {
    // Preserve fullscreen, maximized and tiled window states.
    if (window.is_fullscreen?.() ||
        window.get_maximized?.() ||
        window.maximized_horizontally ||
        window.maximized_vertically ||
        window.get_tile_match?.())
        return;

    const area = Main.layoutManager.getWorkAreaForMonitor(monitor);
    const frame = window.get_frame_rect();

    const width = window.allows_resize?.()
        ? Math.min(frame.width, area.width)
        : frame.width;

    const height = window.allows_resize?.()
        ? Math.min(frame.height, area.height)
        : frame.height;

    const x = Math.max(area.x,
        Math.min(frame.x, area.x + area.width - width));

    const y = Math.max(area.y,
        Math.min(frame.y, area.y + area.height - height));

    if (x === frame.x && y === frame.y &&
        width === frame.width && height === frame.height)
        return;

    if (width !== frame.width || height !== frame.height)
        window.move_resize_frame(true, x, y, width, height);
    else
        window.move_frame(true, x, y);
}

export function moveWindow(window, monitor, activate = true) {
    if (!window || !Main.layoutManager.monitors[monitor])
        return false;

    try {
        if (window.get_monitor() !== monitor) {
            window.move_to_monitor(monitor);
            fitWindowToMonitor(window, monitor);
        }

        if (activate) {
            if (window.minimized)
                window.unminimize();

            Main.activateWindow(window);
        }

        return true;
    } catch (error) {
        console.error('WindowMover:', error);
        return false;
    }
}

export function bringRecent(app, monitor) {
    return moveWindow(getWindows(app)[0], monitor);
}

export function bringAll(app, monitor) {
    let moved = false;

    for (const window of getWindows(app))
        moved = moveWindow(window, monitor, false) || moved;

    return moved;
}
