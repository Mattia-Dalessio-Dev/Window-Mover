import Clutter from 'gi://Clutter';

export function getAction(event) {
    const type = event.type();

    if (type === Clutter.EventType.TOUCH_END)
        return 'recent';

    if (type !== Clutter.EventType.BUTTON_PRESS ||
        event.get_button() !== 1)
        return null;

    const state = event.get_state();
    const shift = state & Clutter.ModifierType.SHIFT_MASK;
    const ctrl = state & Clutter.ModifierType.CONTROL_MASK;

    if (shift && ctrl)
        return 'all';

    if (shift)
        return 'recent';

    return null;
}
