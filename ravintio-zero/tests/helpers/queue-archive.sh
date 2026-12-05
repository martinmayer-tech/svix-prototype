#!/usr/bin/env bash
# add_step_archive N: in the current repo, write the archive build report that ship leaves on a
# step branch (0000615). The merge queue refuses a PR head that lacks it. Steps 1 to 3 use the
# feature ids that the queue test charts name.
add_step_archive() {
  local id
  case "$1" in
    1) id=0000401-first-thing ;;
    2) id=0000402-second-thing ;;
    3) id=0000403-third-thing ;;
    *) return 1 ;;
  esac
  mkdir -p "plan/_archive/$id-2026-01-01"
  echo "build report" > "plan/_archive/$id-2026-01-01/build-report.md"
}
