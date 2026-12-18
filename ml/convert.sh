#!/bin/sh
# Converts out/model.h5 to TensorFlow.js format and copies the vocabulary: out/ -> public/model
set -e
cd "$(dirname "$0")"
src=${1:-./out}
tensorflowjs_converter --input_format=keras "$src/model.h5" ../public/model
cp "$src/vocab.json" "$src/parity.json" "$src/metrics.json" ../public/model/
