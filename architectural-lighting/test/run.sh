#!/bin/sh
# Run the headless checks for the sightline checker and trial log. Needs Node 18 or later.
set -e
cd "$(dirname "$0")"
node --test ./*.test.js
