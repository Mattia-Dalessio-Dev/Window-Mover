import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const DOCK_UUID = 'dash-to-dock@micxgx.gmail.com';

export default class SulWindowMover extends Extension {
    enable() {
        this._bindings = new Map();
        this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 2, () => {
            this._scan();
            return GLib.SOURCE_CONTINUE;
        });
        this._scan();
    }

    disable() {
        if (this._timer) {
            GLib.Source.remove(this._timer);
            this._timer = 0;
        }
        for (const [icon, id] of this._bindings) {
            try { icon.disconnect(id); } catch (_) { /* actor destroyed */ }
        }
        this._bindings.clear();
        this._bindings = null;
    }

    _scan() {
        // Only operate when Dash to Dock is enabled; no monkey-patching.
        const dock = Main.extensionManager.lookup(DOCK_UUID);
        if (!dock || dock.state !== 1)
            return;
        // Find actors by their actual app property. Dash to Dock's
        // DockAbstractAppIcon instances have both app and getInterestingWindows.
        const walk = actor => {
            if (!actor || this._bindings.has(actor)) return;
            if (actor.app && typeof actor.getInterestingWindows === 'function' &&
                typeof actor.activate === 'function') {
                const id = actor.connect('captured-event', (_actor, event) =>
                    this._onEvent(actor, event));
                this._bindings.set(actor, id);
                actor.connect('destroy', () => this._bindings?.delete(actor));
            }
            for (const child of actor.get_children?.() ?? []) walk(child);
        };
        walk(global.stage);
    }

    _onEvent(icon, event) {
        const type = event.type();
        const isTouch = type === Clutter.EventType.TOUCH_END;
        const isShiftClick =
            type === Clutter.EventType.BUTTON_PRESS &&
            event.get_button() === 1 &&
            (event.get_state() & Clutter.ModifierType.SHIFT_MASK) !== 0;

        if (!isTouch && !isShiftClick)
            return Clutter.EVENT_PROPAGATE;

        const [x, y] = event.get_coords();
        const monitor = Main.layoutManager.monitors.findIndex(m =>
            x >= m.x && x < m.x + m.width && y >= m.y && y < m.y + m.height);
        if (monitor < 0) return Clutter.EVENT_PROPAGATE;

        const windows = icon.app.get_windows?.() ?? [];
        const candidates = windows.filter(w => !w.is_skip_taskbar?.());
        if (!candidates.length) return Clutter.EVENT_PROPAGATE;
        candidates.sort((a, b) => (b.get_user_time?.() ?? 0) - (a.get_user_time?.() ?? 0));
        const window = candidates[0];
        try {
            window.move_to_monitor(monitor);
            if (window.minimized) window.unminimize();
            Main.activateWindow(window);
            return Clutter.EVENT_STOP;
        } catch (e) {
            console.error('Sul Window Mover:', e);
            return Clutter.EVENT_PROPAGATE;
        }
    }
}
