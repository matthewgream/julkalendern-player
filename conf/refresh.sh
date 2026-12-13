#!/bin/bash
# Run every 6 hours by julkalendern-player-refresh.timer:
#   1. if UPNP=yes, renew the router's port mapping
#   2. git pull
#   3. restart the server, but only if conf/ changed (new episodes are picked up live)
set -u
PORT="${PORT:-5134}"
UNIT=julkalendern-player.service
cd "$(dirname "$(readlink -f "$0")")/.." || exit 1
failed=0

if [ "${UPNP:-no}" = yes ]; then
  # A 7 hour lease: outlives the 6 hour timer, and lapses by itself once this is stopped.
  ip=$(ip -4 route get 1.1.1.1 | sed -n 's/.* src \([0-9.]*\).*/\1/p')
  if out=$(upnpc -e julkalendern-player -a "$ip" "$PORT" "$PORT" TCP 25200 2>&1) && ! grep -q failed <<<"$out"; then
    echo "upnp: external port $PORT -> $ip:$PORT"
  else
    echo "upnp: mapping failed: $(tail -n 2 <<<"$out")" >&2
    failed=1
  fi
fi

before=$(git rev-parse HEAD)
if ! git pull --ff-only --quiet; then
  echo "git: pull failed, still on ${before:0:7}" >&2
  exit 1
fi
after=$(git rev-parse HEAD)

if [ "$before" = "$after" ]; then
  echo "git: already up to date at ${after:0:7}"
else
  echo "git: updated ${before:0:7} -> ${after:0:7}"
  if ! git diff --quiet "$before" "$after" -- conf/; then
    echo "conf/ changed, restarting $UNIT"
    systemctl daemon-reload
    systemctl try-restart "$UNIT" || failed=1
  fi
fi
exit "$failed"
