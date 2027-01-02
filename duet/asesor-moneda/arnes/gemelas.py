# ¿el español y el inglés de una misma frase dicen la cifra con la misma voz? cuenta c.money( y Txt( en cada mitad
import re
s=open('ask2.ts').read(); i=0; n=0
def lit(s,i): # literal de plantilla desde `
    j=i+1
    while True:
        if s[j]=='\\': j+=2; continue
        if s[j]=='`': return j
        if s[j:j+2]=='${':
            d=1;j+=2
            while d:
                if s[j]=='`': j=lit(s,j)
                elif s[j]=='{': d+=1
                elif s[j]=='}': d-=1
                j+=1
            continue
        j+=1
VOZ=re.compile(r"(?<![\w.])(c\.money|money|asentadoTxt|lineasTxt|lineaTxt|lineaCorta|suyaTxt|suyaCorta|sumaTxt|propiaTxt41|campoTxt|enviosTxt|delMesTxt|partesTxt)\(")
def arg(s,i): # expr hasta coma/cierre de nivel 0
    d=0
    while True:
        ch=s[i]
        if ch=='`': i=lit(s,i)
        elif ch in '"' : 
            i+=1
            while s[i]!='"': i+=2 if s[i]=='\\' else 1
        elif ch in '([{': d+=1
        elif ch in ')]}':
            if d==0: return i
            d-=1
        elif ch==',' and d==0: return i
        i+=1
for m in re.finditer(r"\bL\((?:c\.)?lang, ?",s):
    try: a=arg(s,m.end()); b=arg(s,a+1)
    except IndexError: continue
    es,en=s[m.end():a],s[a+1:b]
    f=lambda t: sorted('vista' if x in('c.money','money') else 'suya' for x in VOZ.findall(t))
    if f(es)!=f(en): n+=1; print(s.count('\n',0,m.start())+1,f(es).count('vista'),f(es).count('suya'),'|',f(en).count('vista'),f(en).count('suya'),'|',' '.join(es.split())[:150])
print(n)
