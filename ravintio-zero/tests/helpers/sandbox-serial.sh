# Serial-driver fixture for the step sandbox suites (0000621).
#
# Source after assert.sh. Set WORK to a temporary folder first. The stub claude ends its turn early
# on a first call and merges on a resume. It writes each argument of each call to its own line in
# $STUB_LOG.{call}.args, so a suite reads --settings and the prompt without word splitting.
#
#   sandbox_fixture <name>          builds a one-step initiative and prints its root
#   sandbox_run <root> [VAR=value]  runs the driver. Sets OUT and CODE.
#   call_arg_after <root> <call> <flag>   prints the argument after the flag, or nothing
#   call_last_arg <root> <call>           prints the last argument, the prompt

sandbox_stub() {
  mkdir -p "$WORK/sbin"
  cat > "$WORK/sbin/claude" <<'STUB'
#!/usr/bin/env bash
n=$(( $(ls "$STUB_LOG".*.args 2>/dev/null | wc -l) + 1 ))
printf '%s\n' "$@" > "$STUB_LOG.$n.args"
resumed=no
case " $* " in *" --resume "*) resumed=yes ;; esac
if [ "$resumed" = yes ]; then
  mkdir -p plan/_archive
  mv plan/current-initiative "plan/_archive/0000050-demo-initiative-2026-10-23"
  exit 0
fi
printf '{"type":"system","subtype":"init","session_id":"sess-abc12345"}\n'
exit 0
STUB
  chmod +x "$WORK/sbin/claude"
}

sandbox_fixture() {
  local d="$WORK/$1"
  mkdir -p "$d/plan/current-initiative" "$d/plan/current"
  cat > "$d/plan/current-initiative/initiative.md" <<EOF2
---
title: "Initiative: demo"
summary: "One step."
status: active
---
# Initiative: demo

goal: demo
branch: initiative/0000050-demo
status: active
position: 1

| Step | Feature id | Backlog entries | Bump | Version | Status |
|------|------------|-----------------|------|---------|--------|
| 1 | 0000051-a | 0000011 | minor | | pending |
EOF2
  : > "$d/plan/current/build-log.md"
  [ -x "$WORK/sbin/claude" ] || sandbox_stub
  printf '%s' "$d"
}

sandbox_run() {
  local r="$1"
  shift
  OUT="$(cd "$r" && env -u RAVINTIO_INITIATIVE_ROOT -u RAVINTIO_INITIATIVE_CONTROL -u RAVINTIO_INITIATIVE_QUEUE "$@" PATH="$WORK/sbin:$PATH" STUB_LOG="$r/stub.log" RAVINTIO_TEMP_PATH_LIMIT=4096 \
    node "$DRIVER" --root "$r" 2>&1)"
  CODE=$?
}

call_arg_after() {
  awk -v f="$3" 'prev == f { print; exit } { prev = $0 }' "$1/stub.log.$2.args"
}

call_last_arg() {
  tail -n 1 "$1/stub.log.$2.args"
}
