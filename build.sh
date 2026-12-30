#!/bin/sh
set -e
# Lazy on-use files stay out of precache.json (the SW keeps them after first use): pdf.js (pdftext + worker) the OCR (ocrrun chunk + ocr/ folder), the photo-format decoders (decoders/, 1.3.927) and the ear (oido/, 236 MB, only on request). The legal/ folder (1.3.632) stays out too: its pages are plain documents fetched on tap, and listing the folder itself in the precache made cache.addAll fail on a 404 — the 632 service worker never activated (cured in 1.3.633).
cd "$(dirname "$0")"
python3 tools/stamp-version.py
npx vite build -c vite.spa.config.ts
cd dist
rm -rf __grok og.jpg
ls | grep -v -e '^sw.js$' -e '^precache.json$' -e '^pdftext-' -e '^pdf\.worker' -e '^ocr$' -e '^ocr2$' -e '^oido$' -e '^ocrrun-' -e '^legal$' -e '^cabeza-oido$' -e '^cabeza-ciudadano$' -e '^cabeza-forma$' -e '^oido-chico-2$' -e '^oido-4$' -e '^cabeza-familia-segunda$' -e '^decoders$' | python3 -c "import sys,json;print(json.dumps(['./'+l.strip() for l in sys.stdin if l.strip()]))" > precache.json
touch .nojekyll
ls -la
