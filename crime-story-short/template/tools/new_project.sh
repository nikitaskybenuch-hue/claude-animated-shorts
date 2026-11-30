#!/usr/bin/env bash
# usage: new_project.sh <dir>   -> copies the template and installs Remotion
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"; DST="$1"
mkdir -p "$DST"/{script,voice,final_video,references,tools}; cp -rn "$SRC/app" "$DST/"; cp -n "$SRC/tools/"*.py "$DST/tools/"
cd "$DST/app" && npm i --silent remotion@4.0.250 @remotion/cli@4.0.250 react@18.3.1 react-dom@18.3.1 typescript@5.5 @types/react@18
echo "project ready: $DST"
