import Clutter from 'gi://Clutter';
import St from 'gi://St';
import GObject from 'gi://GObject';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {
    getWindows,
    moveWindow,
    bringRecent,
    bringAll,
} from '../core/windowManager.js';

import {
    monitorForEvent,
    monitorForActor,
} from '../core/monitorResolver.js';

import {getAction} from '../core/inputPolicy.js';

const UUID = 'dash-to-dock@micxgx.gmail.com';

export default class DashToDockAdapter {
    constructor() {
        this._enabled = false;
        this._generation = 0;
        this._manager = null;
        this._managerSignals = [];
        this._boxes = new Map();
        this._icons = new Map();
    }

    enable() {
        this._enabled = true;

        this._extensionSignal = Main.extensionManager.connect(
            'extension-state-changed', (_manager, extension) => {
                if (extension.uuid === UUID)
                    this._refresh();
            });

        this._refresh();
    }

    disable() {
        this._enabled = false;
        this._generation++;

        if (this._extensionSignal) {
            Main.extensionManager.disconnect(this._extensionSignal);
            this._extensionSignal = 0;
        }

        this._detach();
    }

    async _refresh() {
        const generation = ++this._generation;

        this._detach();

        const extension = Main.extensionManager.lookup(UUID);

        if (!this._enabled || !extension || extension.state !== 1)
            return;

        try {
            const uri = extension.dir
                .get_child('docking.js').get_uri();

            const {DockManager} = await import(uri);

            let PreviewItem = null;

            try {
                const previewUri = extension.dir
                    .get_child('windowPreview.js').get_uri();

                const previews = await import(previewUri);
                PreviewItem = previews.WindowPreviewMenuItem ?? null;
            } catch (error) {
                console.warn('WindowMover: native previews unavailable', error);
            }

            if (!this._enabled || generation !== this._generation)
                return;

            const manager = DockManager.getDefault();

            if (!manager)
                return;

            this._manager = manager;
            this._DockManager = DockManager;
            this._PreviewItem = PreviewItem;

            this._managerSignals.push(
                manager.connect('docks-ready', () => this._syncDocks()),
                manager.connect('toggled', () => this._syncDocks()),
                manager.connect('destroy', () => this._detach())
            );

            this._syncDocks();

            console.log('WindowMover: Dash to Dock adapter attached');
        } catch (error) {
            this._detach();
            console.error('WindowMover: adapter initialization failed', error);
        }
    }

    _syncDocks() {
        if (!this._manager)
            return;

        const boxes = new Set(
            this._DockManager.allDocks
                .map(dock => dock.dash?._box)
                .filter(Boolean)
        );

        for (const box of this._boxes.keys()) {
            if (!boxes.has(box))
                this._unbindBox(box);
        }

        for (const box of boxes) {
            if (!this._boxes.has(box))
                this._bindBox(box);
        }
    }

    _bindBox(box) {
        const legacy = GObject.signal_lookup(
            'actor-added', box.constructor.$gtype) !== 0;

        const added = legacy ? 'actor-added' : 'child-added';
        const removed = legacy ? 'actor-removed' : 'child-removed';

        const record = {
            signals: [],
            icons: new Set(),
        };

        this._boxes.set(box, record);

        record.signals.push(
            box.connect(added, (_box, child) =>
                this._scanItem(box, child)),

            box.connect(removed, (_box, child) =>
                this._removeItem(box, child)),

            box.connect('destroy', () =>
                this._unbindBox(box))
        );

        for (const child of box.get_children())
            this._scanItem(box, child);
    }

    _scanItem(box, actor) {
        if (!actor)
            return;

        if (actor.app &&
            typeof actor.getInterestingWindows === 'function' &&
            typeof actor.popupMenu === 'function') {
            this._bindIcon(box, actor);
            return;
        }

        for (const child of actor.get_children?.() ?? [])
            this._scanItem(box, child);
    }

    _removeItem(box, actor) {
        if (!actor)
            return;

        if (this._icons.has(actor))
            this._unbindIcon(actor);

        for (const child of actor.get_children?.() ?? [])
            this._removeItem(box, child);
    }

    _bindIcon(box, icon) {
        if (this._icons.has(icon))
            return;

        const record = {
            box,
            signals: [],
            menu: null,
            menuSignal: 0,
            menuDestroySignal: 0,
            section: null,
        };

        this._icons.set(icon, record);
        this._boxes.get(box).icons.add(icon);

        record.signals.push(
            icon.connect('captured-event', (_icon, event) =>
                this._onEvent(icon, event)),

            icon.connect('menu-state-changed', (_icon, opened) => {
                if (opened)
                    this._bindMenu(icon);
            }),

            icon.connect('destroy', () =>
                this._unbindIcon(icon))
        );

        if (icon._menu)
            this._bindMenu(icon);
    }

    _onEvent(icon, event) {
        const action = getAction(event);

        if (!action)
            return Clutter.EVENT_PROPAGATE;

        const monitor = monitorForEvent(event);

        if (monitor < 0)
            return Clutter.EVENT_PROPAGATE;

        const success = action === 'all'
            ? bringAll(icon.app, monitor)
            : bringRecent(icon.app, monitor);

        return success
            ? Clutter.EVENT_STOP
            : Clutter.EVENT_PROPAGATE;
    }

    _bindMenu(icon) {
        const record = this._icons.get(icon);
        const menu = icon._menu;

        if (!record || !menu || record.menu === menu)
            return;

        this._unbindMenu(record);

        record.menu = menu;

        record.menuSignal = menu.connect(
            'open-state-changed', (_menu, opened) => {
                if (opened)
                    this._populateMenu(icon);
            });

        record.menuDestroySignal = menu.connect('destroy', () => {
            record.menu = null;
            record.menuSignal = 0;
            record.menuDestroySignal = 0;
            record.section = null;
        });

        if (menu.isOpen)
            this._populateMenu(icon);
    }

    _populateMenu(icon) {
        const record = this._icons.get(icon);
        const menu = record?.menu;

        if (!menu)
            return;

        this._destroySection(record);

        const windows = getWindows(icon.app);

        if (!windows.length)
            return;

        const section = new PopupMenu.PopupMenuSection();

        record.section = section;

        section.connect('destroy', () => {
            if (record.section === section)
                record.section = null;
        });

        section.addMenuItem(
            new PopupMenu.PopupSeparatorMenuItem());

        const monitor = () => monitorForActor(icon);

        if (windows.length === 1) {
            section.addAction('Bring here', () =>
                bringRecent(icon.app, monitor()));
        } else {
            const submenu = new PopupMenu.PopupSubMenuMenuItem(
                'Bring here');

            if (submenu.menu?.actor)
                submenu.menu.actor.overlayScrollbars = true;

            for (const window of windows) {
                const activate = () => {
                    if (getWindows(icon.app).includes(window))
                        moveWindow(window, monitor());
                };

                if (this._PreviewItem) {
                    let item = null;

                    try {
                        item = new this._PreviewItem(
                            window, St.Side.LEFT);

                        // Dash to Dock overrides activate() without
                        // emitting the standard activation signal.
                        item.activate = () => {
                            activate();
                            menu.close();
                        };

                        // Also handle activation emitted directly,
                        // e.g. by the preview's dialog handler.
                        item.connect('activate', activate);

                        submenu.menu.addMenuItem(item);
                        continue;
                    } catch (error) {
                        item?.destroy();
                        console.warn(
                            'WindowMover: preview fallback', error);
                    }
                }

                submenu.menu.addAction(
                    window.get_title() || icon.app.get_name(),
                    activate);
            }

            section.addMenuItem(submenu);

            section.addAction('Bring all here', () =>
                bringAll(icon.app, monitor()));
        }

        const items = menu._getMenuItems();
        const quitIndex = items.indexOf(menu._quitMenuItem);

        menu.addMenuItem(
            section,
            quitIndex >= 0 ? quitIndex : items.length);
    }

    _destroySection(record) {
        const section = record.section;
        record.section = null;

        if (section) {
            try {
                section.destroy();
            } catch (_) {}
        }
    }

    _unbindMenu(record) {
        this._destroySection(record);

        if (record.menu) {
            this._disconnect(record.menu, record.menuSignal);
            this._disconnect(record.menu, record.menuDestroySignal);
        }

        record.menu = null;
        record.menuSignal = 0;
        record.menuDestroySignal = 0;
    }

    _unbindIcon(icon) {
        const record = this._icons.get(icon);

        if (!record)
            return;

        this._icons.delete(icon);
        this._boxes.get(record.box)?.icons.delete(icon);

        this._unbindMenu(record);

        for (const id of record.signals)
            this._disconnect(icon, id);
    }

    _unbindBox(box) {
        const record = this._boxes.get(box);

        if (!record)
            return;

        for (const icon of [...record.icons])
            this._unbindIcon(icon);

        this._boxes.delete(box);

        for (const id of record.signals)
            this._disconnect(box, id);
    }

    _detach() {
        for (const box of [...this._boxes.keys()])
            this._unbindBox(box);

        for (const id of this._managerSignals)
            this._disconnect(this._manager, id);

        this._managerSignals = [];
        this._manager = null;
        this._DockManager = null;
        this._PreviewItem = null;
    }

    _disconnect(object, id) {
        if (!object || !id)
            return;

        try {
            object.disconnect(id);
        } catch (_) {}
    }
}
