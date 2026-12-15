#!/bin/bash
# Restart the channel when state/health.json is older than 120 s (channel.mjs writes it every 10 s while it runs),
# when the channel ITSELF has grown past its memory marks, or when the booth's browser profile grows past its cap.
# Acts only on its own user unit.
set -u
UNIT=${CHANNEL_UNIT:-gifos-channel}
ROOM=${CHANNEL_ROOM:?set CHANNEL_ROOM to the channel room name}
DIR=${CHANNEL_DIR:-$HOME/channel}
H=$DIR/state/health.json
CAP_MB=${CHANNEL_STATE_CAP_MB:-600}
FLOOR_MB=${CHANNEL_MEM_FLOOR_MB:-600}
# The unit's own memory in MB: Pss + SwapPss of its main process and every process under it (the tree, not the
# cgroup: Chromium moves its browser process into a scope of its own; swapped-out pages still count).
own_mb() { ps -eo pid=,ppid= | awk -v r="$1" '{p[$1]=$2} END{t[r]=1; do {n=0; for (k in p) if (!(k in t) && (p[k] in t)) {t[k]=1; n=1}} while (n); for (k in t) print k}' \
  | while read -r q; do cat /proc/$q/smaps_rollup 2>/dev/null; done | awk '/^(Pss|SwapPss):/{s+=$2} END{print int(s/1024)}'; }
mark_mb() { local v; v=$(systemctl --user show "$UNIT" -p "$1" --value); case "$v" in ''|infinity) echo "$2";; *) echo $(( v / 1048576 ));; esac; }
systemctl --user is-active --quiet "$UNIT" || exit 0          # a dead process is Restart='s job
ts=$(systemctl --user show "$UNIT" -p ActiveEnterTimestampMonotonic --value)
up=$(( ( $(cut -d' ' -f1 /proc/uptime | cut -d. -f1) * 1000000 - ${ts:-0} ) / 1000000 ))
[ "$up" -lt 240 ] && exit 0                                     # a fresh start gets 4 minutes to go on air
age=999999; [ -f "$H" ] && age=$(( $(date +%s) - $(stat -c %Y "$H") ))
if [ "$age" -gt 120 ]; then echo "channel watchdog: health is ${age}s old: restarting"; systemctl --user restart "$UNIT"; exit 0; fi
# MEMORY: a restart only fixes the channel's OWN growth, so only that restarts it: over the unit's MemoryMax= always,
# over its MemoryHigh= while the computer has under FLOOR_MB available (a kernel without the memory cgroup does not
# enforce them, so this does). A computer short of memory for other reasons is the kernel's to handle (swap, then the
# OOM killer, which picks user units before system services); restarting a channel inside its marks there frees
# little and cuts every viewer's picture.
pid=$(systemctl --user show "$UNIT" -p MainPID --value)
if [ -n "$pid" ] && [ "$pid" != 0 ]; then
  own=$(own_mb "$pid"); max=$(mark_mb MemoryMax 1800); high=$(mark_mb MemoryHigh "$max")
  avail=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
  if [ "$own" -gt "$max" ] || { [ "$avail" -lt "$FLOOR_MB" ] && [ "$own" -gt "$high" ]; }; then
    echo "channel watchdog: channel ${own} MB (high ${high}, max ${max}), ${avail} MB available: restarting"
    systemctl --user restart "$UNIT"; exit 0
  fi
fi
mb=$(du -sm "$DIR/state" | cut -f1)
if [ "$mb" -gt "$CAP_MB" ]; then
  echo "channel watchdog: state is ${mb} MB (cap $CAP_MB): clearing the browser cache and restarting"
  systemctl --user stop "$UNIT"
  rm -rf "$DIR/state/mcp-home/booth-$ROOM/Default/Cache" "$DIR/state/mcp-home/booth-$ROOM/Default/Code Cache"
  systemctl --user start "$UNIT"
fi
