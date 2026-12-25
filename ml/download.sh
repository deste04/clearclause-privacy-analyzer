#!/bin/sh
# Downloads the GloVe word vectors into ml/data (about 130 MB, public domain).
set -e
cd "$(dirname "$0")"
mkdir -p data && cd data
[ -e glove.gz ] || { curl -fsSL -o glove.gz.part https://github.com/piskvorky/gensim-data/releases/download/glove-wiki-gigaword-100/glove-wiki-gigaword-100.gz && mv glove.gz.part glove.gz; }
