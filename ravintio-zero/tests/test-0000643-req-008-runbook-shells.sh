#!/usr/bin/env bash
# Tests for feature 0000643 REQ-008: the "Connect the runner" commands work in zsh and bash.
# AC-1: each shell block parses in both shells. AC-2: the key block loads the keys and prints nothing.
# AC-3: the guide states the folder and the key script. The zsh checks run only when zsh is present.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ROOT="$(repo_root "$SCRIPT_DIR")"
GUIDE="${EVAL_GUIDE:-$ROOT/docs/langfuse-local-install.md}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

# Write each fenced bash block of the "Connect the runner" section to its own file.
section="$(awk '/^## /{keep = ($0 == "## Connect the runner")} keep' "$GUIDE" 2>/dev/null)"
printf '%s\n' "$section" | awk -v dir="$TMP_ROOT" '
  /^[[:space:]]*```bash[[:space:]]*$/ { n++; file = dir "/block-" n ".sh"; inside = 1; next }
  /^[[:space:]]*```/ { inside = 0; next }
  inside { sub(/^   /, ""); print > file }
'
blocks=("$TMP_ROOT"/block-*.sh)
assert_equals "yes" "$([ -f "${blocks[0]}" ] && echo yes || echo no)" "AC-1: the section holds shell blocks"

SHELLS="bash"
if command -v zsh >/dev/null 2>&1; then SHELLS="bash zsh"; else echo "  SKIP: zsh is not present"; fi

for shell in $SHELLS; do
  for block in "${blocks[@]}"; do
    "$shell" -n "$block" 2>/dev/null
    assert_equals "0" "$?" "AC-1: $shell -n reads $(basename "$block")"
  done
done

assert_not_contains "read -p" "$section" "AC-1: no block uses read -p"
assert_not_contains "read -rsp" "$section" "AC-1: no block uses read -rsp"

# AC-2: run the block that loads the keys from the Langfuse .env file, with a sample file in a temporary home.
loader=""
for block in "${blocks[@]}"; do
  if grep -q 'LANGFUSE_INIT_PROJECT_SECRET_KEY' "$block"; then loader="$block"; fi
done
assert_equals "yes" "$([ -n "$loader" ] && echo yes || echo no)" "AC-2: one block loads the keys from .env"
mkdir -p "$TMP_ROOT/home/langfuse"
printf 'OTHER=1\nLANGFUSE_INIT_PROJECT_PUBLIC_KEY=sample-public=x\nLANGFUSE_INIT_PROJECT_SECRET_KEY=sample-secret\n' > "$TMP_ROOT/home/langfuse/.env"
for shell in $SHELLS; do
  printed="$(HOME="$TMP_ROOT/home" "$shell" -c '. "$1"' _ "$loader" 2>&1)"
  assert_equals "" "$printed" "AC-2: $shell prints nothing while it loads the keys"
  loaded="$(HOME="$TMP_ROOT/home" "$shell" -c '. "$1"; sh -c '\''printf "%s %s %s" "$LANGFUSE_PUBLIC_KEY" "$LANGFUSE_SECRET_KEY" "$LANGFUSE_BASE_URL"'\''' _ "$loader" 2>/dev/null)"
  assert_equals "sample-public=x sample-secret http://localhost:37300" "$loaded" "AC-2: $shell exports both keys and the address"
done

# The prompt block reads two keys from standard input in each shell.
prompt=""
for block in "${blocks[@]}"; do
  if grep -q 'read -rs' "$block"; then prompt="$block"; fi
done
assert_equals "yes" "$([ -n "$prompt" ] && echo yes || echo no)" "AC-2: one block prompts for the keys"
for shell in $SHELLS; do
  typed="$(printf 'typed-public\ntyped-secret\n' | "$shell" -c '. "$1" >/dev/null; printf "%s %s" "$LANGFUSE_PUBLIC_KEY" "$LANGFUSE_SECRET_KEY"' _ "$prompt" 2>&1)"
  assert_equals "typed-public typed-secret" "$typed" "AC-2: $shell reads both keys from the prompt"
done

# AC-3: the folder and the key script.
assert_contains "root of this repo" "$section" "AC-3: the section names the repo root"
guide="$(cat "$GUIDE" 2>/dev/null)"
assert_contains 'LANGFUSE_INIT_PROJECT_PUBLIC_KEY=pk-lf-$(openssl rand -hex 16)' "$guide" "AC-3: the script generates the public key"
assert_contains 'LANGFUSE_INIT_PROJECT_SECRET_KEY=sk-lf-$(openssl rand -hex 16)' "$guide" "AC-3: the script generates the secret key"
assert_contains "cat >> .env" "$guide" "AC-3: the script appends to .env"
assert_contains "You choose the values" "$guide" "AC-3: the guide says the reader chooses the values"

print_summary
