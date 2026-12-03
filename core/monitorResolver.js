import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export function monitorAt(x, y) {
    return Main.layoutManager.monitors.findIndex(monitor =>
        x >= monitor.x &&
        x < monitor.x + monitor.width &&
        y >= monitor.y &&
        y < monitor.y + monitor.height);
}

export function monitorForEvent(event) {
    return monitorAt(...event.get_coords());
}

export function monitorForActor(actor) {
    return Main.layoutManager.findIndexForActor(actor);
}
