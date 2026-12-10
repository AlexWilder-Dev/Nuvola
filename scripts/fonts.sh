#!/bin/sh
# Makes the two font files in src/assets/fonts from the npm packages (both SIL Open Font License):
# Roboto Serif (headings), kept to the widths and weights the sites use, and Figtree (text).
# Only the Latin characters the sites need are kept. Needs the two font packages, fonttools and brotli:
#   npm i --no-save @fontsource-variable/roboto-serif @fontsource-variable/figtree
#   pip install fonttools brotli && sh scripts/fonts.sh
set -e
U="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026,U+20AC,U+2212,U+2190-2193,U+2197"
F="kern,liga,tnum,lnum,pnum,onum,case,ccmp,locl,mark,mkmk"
OUT=src/assets/fonts
TMP=$(mktemp -d)
pyftsubset node_modules/@fontsource-variable/roboto-serif/files/roboto-serif-latin-wdth-normal.woff2 --unicodes="$U" --layout-features="$F" --flavor=woff2 --output-file="$TMP/rs.woff2"
fonttools varLib.instancer "$TMP/rs.woff2" wdth=50:100 wght=400:900 -o "$TMP/rs.ttf"
pyftsubset "$TMP/rs.ttf" --glyphs='*' --layout-features='*' --flavor=woff2 --output-file="$OUT/roboto-serif.woff2"
pyftsubset node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2 --unicodes="$U" --layout-features="$F" --flavor=woff2 --output-file="$OUT/figtree.woff2"
rm -r "$TMP"
ls -la "$OUT"
