import json,pathlib
here=pathlib.Path(__file__).parent
B=json.load(open(here/'../mishakodesh/src/bank.json'))
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
s=(here/'duel.src.html').read_text()
s=s.replace('/*WORDS*/[]',j([{k:w[k] for k in('a','h','l','g')} for w in B['B']])).replace('/*NEAR*/[]',j(B['NEAR']))
(here/'duel.html').write_text(s)
