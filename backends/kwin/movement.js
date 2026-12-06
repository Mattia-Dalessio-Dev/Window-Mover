function normalizeUuid(value) {
    return String(value).replace(/[{}]/g, "").toLowerCase();
}

function findWindow(workspace, uuid) {
    const target = normalizeUuid(uuid);

    return Array.from(workspace.windows).find(window =>
        normalizeUuid(window.internalId) === target &&
        window.normalWindow &&
        !window.skipTaskbar
    );
}

function findOutput(workspace, name) {
    return workspace.screens.find(output =>
        output.name === name
    );
}

function moveWindows(workspace, uuids, outputName, activate) {
    const output = findOutput(workspace, outputName);

    if (!output)
        throw new Error("Unknown output: " + outputName);

    const windows = [];
    const seen = new Set();

    // Resolve every requested window before moving anything.
    for (const uuid of uuids) {
        const id = normalizeUuid(uuid);

        if (seen.has(id))
            continue;

        seen.add(id);

        const window = findWindow(workspace, id);

        if (!window)
            throw new Error("Unknown window: " + id);

        if (!window.moveable && window.output.name !== outputName)
            throw new Error("Window cannot be moved: " + id);

        windows.push(window);
    }

    if (windows.length === 0)
        throw new Error("No windows requested");

    for (const window of windows) {
        if (window.output.name !== outputName)
            workspace.sendClientToScreen(window, output);
    }

    if (activate) {
        const window = windows[0];
        window.minimized = false;
        workspace.activeWindow = window;
    }

    return windows.length;
}
