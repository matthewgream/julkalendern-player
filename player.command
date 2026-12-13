#!/bin/bash
# Mac version of player.bat: starts a small local web server for this folder
# (only reachable from this Mac) and opens the player.
# Close the Terminal window, or press Ctrl+C in it, to stop the server.
cd "$(dirname "$0")" || exit 1
url="http://127.0.0.1:8765/player.html"

if ! python3 --version >/dev/null 2>&1; then
  echo "Python 3 is needed. Install it from https://www.python.org/downloads/"
  echo "(or run: xcode-select --install) and then try again."
  exit 1
fi

# Already running? Just open the page.
if curl -fs -o /dev/null "$url"; then
  open "$url"
  exit 0
fi

# Open the browser as soon as the server answers.
(
  for _ in $(seq 1 50); do
    if curl -fs -o /dev/null "$url"; then open "$url"; exit; fi
    sleep 0.2
  done
) &

echo "Julkalendern server running. Close this window to stop it."
exec python3 -m http.server 8765 --bind 127.0.0.1
