#!/bin/sh
# Converts a language's model.h5 to TensorFlow.js format and copies its vocabulary: out/en -> models/en
set -e
cd "$(dirname "$0")"
lang=${1:-en}
src=${2:-./out/$lang}
dst=../models/$lang
mkdir -p "$dst"
tensorflowjs_converter --input_format=keras "$src/model.h5" "$dst"
cp "$src/vocab.json" "$src/parity.json" "$src/metrics.json" "$dst/"
