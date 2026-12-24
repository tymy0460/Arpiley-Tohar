#!/bin/bash
# בונה את duel.js. NODE_PATH צריך להצביע על תיקייה עם three 0.160
set -e; cd "$(dirname "$0")"
python3 - <<'P'
import json
B=json.load(open('../mishakodesh/src/bank.json'));j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
s=open('duel3d.src.js').read().replace('__WORDS__',j([{k:w[k] for k in('a','h','l','g')} for w in B['B']])).replace('__NEAR__',j(B['NEAR']))
open('_duel.js','w').write(s)
P
npx --yes esbuild _duel.js --bundle --minify --charset=utf8 --outfile=${1:-duel.js} --log-level=warning; rm _duel.js; ls -l ${1:-duel.js}
