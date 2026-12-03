import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import DashToDockAdapter from './adapters/dashToDock.js';

export default class WindowMover extends Extension {
    enable() {
        this._adapter = new DashToDockAdapter();
        this._adapter.enable();
    }

    disable() {
        this._adapter?.disable();
        this._adapter = null;
    }
}
