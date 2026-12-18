#!/bin/sh
# Downloads the datasets and GloVe into ml/data (about 250 MB). The datasets are for research, teaching and scholarship only.
set -e
cd "$(dirname "$0")"
mkdir -p data && cd data
get() { [ -e "$1" ] || { curl -fsSL -o "$1.part" "$2" && mv "$1.part" "$1"; }; }
get opp.zip https://usableprivacy.org/static/data/OPP-115_v1_0.zip &
get app.zip https://usableprivacy.org/static/data/APP-350_v1.1.zip &
get glove.gz https://github.com/piskvorky/gensim-data/releases/download/glove-wiki-gigaword-100/glove-wiki-gigaword-100.gz &
[ -d PrivacyQA ] || git clone -q --depth 1 https://github.com/AbhilashaRavichander/PrivacyQA_EMNLP PrivacyQA &
wait
unzip -qo opp.zip 'OPP-115/annotations/*' 'OPP-115/sanitized_policies/*'
unzip -qo app.zip 'APP-350_v1.1/annotations/*'
for f in OPP-115 APP-350_v1.1 PrivacyQA/data glove.gz; do [ -e "$f" ] || { echo "missing: $f" >&2; exit 1; }; done
