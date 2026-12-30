"""cuantiza.py <x.pt> <capas> <salida.bin>: int8 por fila (una escala por salida o por trozo). Cabecera JSON de 4 bytes de largo, relleno a 4."""
import sys,json,struct,numpy as np,torch
f,cap,sal=sys.argv[1:4]; P=torch.load(f); M={k:v.float().numpy() for k,v in P['M'].items()}; C=P['C']; VZ=json.load(open('material/voz.json')); PI=sorted(VZ); T=[];B=[];o=0
def pon(n,a,q=True):
    global o
    a=np.atleast_2d(np.asarray(a,dtype=np.float32))
    if q: e=np.abs(a).max(1)/127+1e-12; b=e.astype('<f4').tobytes()+np.clip(np.round(a/e[:,None]),-127,127).astype(np.int8).tobytes()
    else: b=a.astype('<f4').tobytes()
    b+=b'\0'*(-len(b)%4); T.append([n,*a.shape,int(q),o]); B.append(b); o+=len(b)
pon('voz',M['embeddings.word_embeddings.weight']); pon('pos',M['embeddings.position_embeddings.weight'][:66]); pon('tipo',M['embeddings.token_type_embeddings.weight'][:1],False); pon('nl',M['embeddings.LayerNorm.weight'],False); pon('nb',M['embeddings.LayerNorm.bias'],False)
for i in range(int(cap)):
    k=f'encoder.layer.{i}.'
    for n,m in(('q','attention.self.query'),('k','attention.self.key'),('v','attention.self.value'),('o','attention.output.dense'),('a','intermediate.dense'),('b','output.dense')): pon(f'{i}{n}',M[k+m+'.weight']); pon(f'{i}{n}s',M[k+m+'.bias'],False)
    for n,m in(('n','attention.output.LayerNorm'),('m','output.LayerNorm')): pon(f'{i}{n}l',M[k+m+'.weight'],False); pon(f'{i}{n}b',M[k+m+'.bias'],False)
pon('c',C['weight'].numpy(),False); pon('cs',C['bias'].numpy(),False)
H=json.dumps({'capas':int(cap),'familias':P['fam'],'piezas':' '.join(PI),'puntos':[VZ[p][0] for p in PI],'tablas':T},ensure_ascii=False,separators=(',',':')).encode(); H+=b' '*(-len(H)%4); b=struct.pack('<I',len(H))+H+b''.join(B); open(sal,'wb').write(b); print(sal,round(len(b)/1e6,2),'MB; cabecera',len(H))
