import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export function getWindows(app) {
    return (app.get_windows?.() ?? [])
        .filter(window => !window.is_skip_taskbar?.())
        .sort((a, b) =>
            (b.get_user_time?.() ?? 0) -
            (a.get_user_time?.() ?? 0));
}

export function moveWindow(window, monitor, activate = true) {
    if (!window || !Main.layoutManager.monitors[monitor])
        return false;

    try {
        if (window.get_monitor() !== monitor)
            window.move_to_monitor(monitor);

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
