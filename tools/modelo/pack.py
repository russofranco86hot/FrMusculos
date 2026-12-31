# Empaqueta las mallas: www/model/body.bin (+ body.json) con la base y body_f.bin con la figura femenina (misma topología)
import json,sys
from build import *
dst=sys.argv[1];uv=VT[out[:,1]]
def bloque(partes):
    buf=b'';meta={}
    for n,t,a in partes:buf+=b'\0'*(-len(buf)%4);meta[n]=[t,len(buf),int(a.size)];buf+=a.tobytes()
    return buf,meta
nor=lambda N:np.round(np.clip(N,-1,1)*32767).astype('<i2')
P,N,J,_=geom('m');Pf,Nf,Jf,_=geom('f')
b,m=bloque([('position','f4',P.astype('<f4')),('normal','i2',nor(N)),('uv','u2',np.round(np.clip(uv,0,1)*65535).astype('<u2')),('skinIndex','u1',top.astype('u1')),('skinWeight','u1',np.round(tw*255).astype('u1')),('part','u1',out[:,2].astype('u1')),('index','u2',tri.astype('<u2'))])
bf,mf=bloque([('position','f4',Pf.astype('<f4')),('normal','i2',nor(Nf))])
open(dst+'/body.bin','wb').write(b);open(dst+'/body_f.bin','wb').write(bf)
hue=lambda J:[[n,idx[par[n]] if n in par else -1,*J[i].round(5).tolist()] for i,n in enumerate(order)]
json.dump(dict(attrs=m,attrsF=mf,bones=hue(J),bonesF=hue(Jf),regions=json.load(open('../lab/names.json'))),open(dst+'/body.json','w'))
print(len(b),len(bf))
