"""AJUSTA el oído de frase: granite-embedding-107m-multilingual (6 capas, vocabulario de material/voz.json, trozos congelados) con material/ensena.jsonl. Un modelo para los dos idiomas.
Uso: python afina.py <carpeta de granite> <salida.pt> [pasos=2000] [semilla=1]. PyTorch 2.15 y transformers 5.27 en CPU, 4 hilos. No da los mismos bytes en otra máquina: lo que vale es pesos/frase.bin."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,time,numpy as np,torch,torch.nn as nn
from transformers import AutoModel
from voz import trocea
md,sal=sys.argv[1:3]; N=int((sys.argv+[0]*4)[3] or 2000) if len(sys.argv)>3 else 2000; sem=int(sys.argv[4]) if len(sys.argv)>4 else 1; torch.set_num_threads(4); torch.manual_seed(sem); r=np.random.default_rng(sem); BS=48; LR=3e-4
D=[json.loads(l) for l in open('material/ensena.jsonl',encoding='utf8')]; Fa=sorted({d[2] for d in D}); p=np.array([d[3] for d in D]); p/=p.sum(); Y=np.array([Fa.index(d[2]) for d in D])
VZ=json.load(open('material/voz.json')); VS={k:v[0] for k,v in VZ.items()}; PI=sorted(VZ); U=[0,1,2,3]+[VZ[k][1] for k in PI]; ix={k:i+4 for i,k in enumerate(PI)}; ca={}
E=[[0]+[k for w in d[1].split() for k in ca.setdefault(w,[ix.get(t,3) for t in trocea(w,VS)])]+[2] for d in D]
M=AutoModel.from_pretrained(md,add_pooling_layer=False,dtype=torch.float32); M.set_input_embeddings(nn.Embedding.from_pretrained(M.get_input_embeddings().weight[U].clone(),freeze=True,padding_idx=1)); C=nn.Linear(384,len(Fa)); nn.init.zeros_(C.weight); nn.init.zeros_(C.bias); print(len(D),'frases',len(U),'trozos',len(Fa),'clases',flush=True)
def pasa(B):
    m=max(map(len,B)); i=torch.tensor([b+[1]*(m-len(b)) for b in B]); a=torch.tensor([[1]*len(b)+[0]*(m-len(b)) for b in B])
    with torch.autocast('cpu',dtype=torch.bfloat16): h=M(input_ids=i,attention_mask=a).last_hidden_state
    a=a[...,None]; return C(nn.functional.dropout((h.float()*a).sum(1)/a.sum(1)*3,.1,M.training))
O=torch.optim.AdamW([{'params':[q for q in M.parameters() if q.requires_grad],'lr':LR,'weight_decay':.01},{'params':C.parameters(),'lr':3e-3}],betas=(.9,.98)); ba=[g['lr'] for g in O.param_groups]; M.train(); t0=time.time(); ac=0
for it in range(N):
    f=min(1,(it+1)/100)*(1-it/N)
    for g,b in zip(O.param_groups,ba): g['lr']=b*f
    i=r.choice(len(D),BS,p=p); L=nn.functional.cross_entropy(pasa([E[j] for j in i]),torch.tensor(Y[i]),label_smoothing=.05); O.zero_grad(); L.backward(); nn.utils.clip_grad_norm_(M.parameters(),1.); O.step(); ac=.98*ac+.02*L.item()
    if it%250==0: print(it,round(ac/(1-.98**(it+1)),3),round(time.time()-t0),flush=True)
torch.save({'M':M.state_dict(),'C':C.state_dict(),'fam':Fa},sal); print('fin',round(time.time()-t0))
