cd "$(dirname "$0")"; (cd bake && node bake_men.mjs sable | head -1); python3 - <<'P'
import json,base64
m=json.load(open('bake/out/w/men.json'));b=open('bake/out/w/men.bin','rb').read();json.dump({"m":m,"b":base64.b64encode(b).decode()},open('out/w/men.json','w'),separators=(',',':'))
P
bash mk.sh
