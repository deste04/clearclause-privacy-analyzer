#!/bin/sh
# Downloads the word vectors into ml/data: GloVe for English (about 130 MB, public domain) and the 200,000 most common
# words of NLPL model 52 for Italian (about 80 MB of its 1.8 GB, CC BY 4.0), read from the middle of its zip.
set -e
cd "$(dirname "$0")"
mkdir -p data && cd data
[ -e glove.gz ] || { curl -fsSL -o glove.gz.part https://github.com/piskvorky/gensim-data/releases/download/glove-wiki-gigaword-100/glove-wiki-gigaword-100.gz && mv glove.gz.part glove.gz; }
[ -e it.gz ] || { python3 - <<'PY' && mv it.gz.part it.gz; }
import gzip, urllib.request, zlib
start = 938477124  # where model.txt begins
r = urllib.request.urlopen(urllib.request.Request("http://vectors.nlpl.eu/repository/20/52.zip", headers={"Range": f"bytes={start}-{start + 400_000_000}"}), timeout=60)
unzip, rest, n = zlib.decompressobj(-15), b"", 0
with gzip.open("it.gz.part", "wb") as out:
    while n < 200_000:
        *lines, rest = (rest + unzip.decompress(r.read(1 << 20))).split(b"\n")
        out.writelines(l + b"\n" for l in lines)
        n += len(lines)
PY
