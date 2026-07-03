#!/bin/bash
set -euo pipefail

STATE="${1:-idle}"
STATE_FILE="${HOME}/.kimi-code/agent-state.json"
STATES_DIR="${HOME}/.kimi-code/agent-states"
WORKTREE="${PWD}"

# Eventos de tool (PreToolUse/PostToolUse) enviam JSON via stdin com tool_name.
TOOL_NAME=""
if ! [ -t 0 ]; then
    TOOL_NAME=$(jq -r '.tool_name // empty' 2>/dev/null || true)
fi

mkdir -p "$(dirname "$STATE_FILE")" "$STATES_DIR"

# Estado global (compatibilidade com consumidores que leem um único arquivo).
printf '{"state":"%s","job":"%s","worktree":"%s","since":%s}\n' \
    "$STATE" "$TOOL_NAME" "$WORKTREE" "$(date +%s)" > "$STATE_FILE"

# Estado por worktree, permitindo indicadores por aba/editor.
WORKTREE_HASH=$(printf '%s' "$WORKTREE" | python3 -c "import hashlib,sys; print(hashlib.sha1(sys.stdin.read().encode()).hexdigest())")
printf '{"state":"%s","job":"%s","worktree":"%s","since":%s}\n' \
    "$STATE" "$TOOL_NAME" "$WORKTREE" "$(date +%s)" > "${STATES_DIR}/${WORKTREE_HASH}.json"
