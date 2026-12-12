#!/bin/sh
# Run every headless check on the simulator. Needs Node 18 or later.
set -e
cd "$(dirname "$0")"
node extract.js
node --check page.js
for t in *.test.js; do echo "== $t"; node "$t"; done
