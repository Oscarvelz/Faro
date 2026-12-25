"""Arma juicio/a-mano.json con mi clase, escrita a mano en orden. amano.py <piloto.json> <letras> [i|busca|pon|letra …]. b=bien o=otra pregunta f=falso m=mudo. Las alteradas quedan marcadas «fabricada»."""
import json,sys
O=json.load(open(sys.argv[1])); C={'b':'bien','o':'otra pregunta','f':'falso','m':'mudo'}; L=sys.argv[2]; assert len(L)==len(O),(len(L),len(O))
for o,c in zip(O,L): o['mano']=C[c]
for x in sys.argv[3:]:
    i,a,b,c=x.split('|'); o=json.loads(json.dumps(O[int(i)])); assert a in (o['r'].get('v') or ''),(i,a,o['r']); o['r']['v']=o['r']['v'].replace(a,b); o['mano']=C[c]; o['fabricada']=True; O.append(o)
json.dump(O,open('juicio/a-mano.json','w'),ensure_ascii=False,indent=0)
