import QtQuick
import org.kde.kwin
import org.kde.plasma.workspace.dbus as DBus
import "movement.js" as Movement

Item {
    id: root

    Component.onCompleted:
        console.log("WindowMover: KWin backend ready")

    DBus.SignalWatcher {
        busType: DBus.BusType.Session
        service: "io.github.windowmover.Bridge"
        path: "/io/github/windowmover/Bridge"
        iface: "io.github.windowmover.Bridge"

        function dbusMoveRequested(requestId, payload) {
            try {
                const request = JSON.parse(String(payload));

                if (!Array.isArray(request.windows))
                    throw new Error("Invalid window list");

                if (typeof request.output !== "string")
                    throw new Error("Invalid output");

                const count = Movement.moveWindows(
                    Workspace,
                    request.windows,
                    request.output,
                    request.activate === true
                );

                console.log(
                    "WindowMover: request " + requestId +
                    " dispatched for " + count + " window(s)"
                );
            } catch (error) {
                console.warn(
                    "WindowMover: request " + requestId +
                    " failed: " + error
                );
            }
        }
    }
}
