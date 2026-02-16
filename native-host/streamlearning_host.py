#!/usr/bin/env python3
"""
StreamLearning Native Messaging Host
Allows the Chrome extension to save files to any local directory.
"""
import sys
import json
import struct
import os


def read_message():
    """Read a message from stdin using Chrome's native messaging protocol."""
    raw_length = sys.stdin.buffer.read(4)
    if not raw_length:
        sys.exit(0)
    message_length = struct.unpack("=I", raw_length)[0]
    message = sys.stdin.buffer.read(message_length).decode("utf-8")
    return json.loads(message)


def send_message(obj):
    """Send a message to stdout using Chrome's native messaging protocol."""
    encoded = json.dumps(obj).encode("utf-8")
    sys.stdout.buffer.write(struct.pack("=I", len(encoded)))
    sys.stdout.buffer.write(encoded)
    sys.stdout.buffer.flush()


def handle_save(msg):
    """Save content to a file at the specified path."""
    file_path = os.path.expanduser(msg["filePath"])
    content = msg["content"]
    os.makedirs(os.path.dirname(file_path), exist_ok=True)
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    return {"success": True, "path": file_path}


def handle_list_dir(msg):
    """List subdirectories at the given path."""
    path = os.path.expanduser(msg.get("path", "~"))
    if not os.path.isdir(path):
        return {"success": False, "error": f"Not a directory: {path}"}
    dirs = sorted(
        [d for d in os.listdir(path) if os.path.isdir(os.path.join(path, d))]
    )
    return {"success": True, "directories": dirs}


def main():
    while True:
        try:
            msg = read_message()
        except Exception:
            break
        if msg is None:
            break

        action = msg.get("action")
        try:
            if action == "ping":
                send_message({"success": True, "version": "1.0.0"})
            elif action == "save":
                send_message(handle_save(msg))
            elif action == "list_dir":
                send_message(handle_list_dir(msg))
            else:
                send_message({"success": False, "error": f"Unknown action: {action}"})
        except Exception as e:
            send_message({"success": False, "error": str(e)})


if __name__ == "__main__":
    main()
