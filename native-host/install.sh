#!/bin/bash
# StreamLearning Native Helper Installer
# Registers the native messaging host for Chrome on macOS/Linux

set -e

HOST_NAME="com.streamlearning.helper"
HOST_SCRIPT="$(cd "$(dirname "$0")" && pwd)/streamlearning_host.py"

echo "StreamLearning Native Helper Installer"
echo "======================================="

# Make the host script executable
chmod +x "$HOST_SCRIPT"

# Determine the target directory based on OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    TARGET_DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
elif [[ "$OSTYPE" == "linux"* ]]; then
    TARGET_DIR="$HOME/.config/google-chrome/NativeMessagingHosts"
else
    echo "Error: Unsupported OS. Please install manually."
    exit 1
fi

mkdir -p "$TARGET_DIR"

# Get the extension ID from the user or use a placeholder
EXTENSION_ID="${1:-}"
if [ -z "$EXTENSION_ID" ]; then
    echo ""
    echo "To find your extension ID:"
    echo "  1. Go to chrome://extensions"
    echo "  2. Enable Developer Mode"
    echo "  3. Find StreamLearning and copy its ID"
    echo ""
    read -rp "Enter your StreamLearning extension ID: " EXTENSION_ID
fi

if [ -z "$EXTENSION_ID" ]; then
    echo "Error: Extension ID is required."
    exit 1
fi

# Generate the native messaging host manifest
cat > "$TARGET_DIR/$HOST_NAME.json" << EOF
{
  "name": "$HOST_NAME",
  "description": "StreamLearning Native Helper for custom file saving",
  "path": "$HOST_SCRIPT",
  "type": "stdio",
  "allowed_origins": [
    "chrome-extension://$EXTENSION_ID/"
  ]
}
EOF

echo ""
echo "Native Helper installed successfully!"
echo "  Manifest: $TARGET_DIR/$HOST_NAME.json"
echo "  Host:     $HOST_SCRIPT"
echo ""
echo "You can now set a custom save path in the StreamLearning extension settings."
