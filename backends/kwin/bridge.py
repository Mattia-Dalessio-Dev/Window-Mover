#!/usr/bin/env python3

import json
import uuid

from gi.repository import Gio, GLib

SERVICE = "io.github.windowmover.Bridge"
PATH = "/io/github/windowmover/Bridge"
INTERFACE = SERVICE

XML = """
<node>
  <interface name="io.github.windowmover.Bridge">
    <method name="Move">
      <arg name="payload" type="s" direction="in"/>
      <arg name="requestId" type="s" direction="out"/>
    </method>
    <signal name="MoveRequested">
      <arg name="requestId" type="s"/>
      <arg name="payload" type="s"/>
    </signal>
  </interface>
</node>
"""

node = Gio.DBusNodeInfo.new_for_xml(XML)
loop = GLib.MainLoop()


def handle_call(connection, sender, path, interface,
                method, parameters, invocation):
    try:
        if method != "Move":
            raise ValueError("Unsupported method")

        payload = parameters.unpack()[0]
        request = json.loads(payload)

        windows = request["windows"]
        output = request["output"]
        activate = request.get("activate", False)

        if not isinstance(windows, list) or not windows:
            raise ValueError("Expected a non-empty window list")

        if len(windows) > 256:
            raise ValueError("Too many windows")

        windows = [str(uuid.UUID(value)) for value in windows]

        if not isinstance(output, str) or not output:
            raise ValueError("Invalid output")

        if not isinstance(activate, bool):
            raise ValueError("Invalid activation policy")

        request_id = str(uuid.uuid4())

        payload = json.dumps({
            "windows": windows,
            "output": output,
            "activate": activate,
        })

        connection.emit_signal(
            None,
            PATH,
            INTERFACE,
            "MoveRequested",
            GLib.Variant("(ss)", (request_id, payload)),
        )

        invocation.return_value(
            GLib.Variant("(s)", (request_id,))
        )

        print(f"Dispatched {request_id}: {payload}", flush=True)

    except Exception as error:
        invocation.return_dbus_error(
            INTERFACE + ".InvalidRequest",
            str(error),
        )


def bus_acquired(connection, name):
    connection.register_object(
        PATH,
        node.interfaces[0],
        handle_call,
        None,
        None,
    )


def name_acquired(connection, name):
    print("WindowMover: D-Bus bridge ready", flush=True)


def name_lost(connection, name):
    print("WindowMover: D-Bus name unavailable", flush=True)
    loop.quit()


owner = Gio.bus_own_name(
    Gio.BusType.SESSION,
    SERVICE,
    Gio.BusNameOwnerFlags.NONE,
    bus_acquired,
    name_acquired,
    name_lost,
)

try:
    loop.run()
finally:
    Gio.bus_unown_name(owner)
