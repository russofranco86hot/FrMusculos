# Empaqueta la malla en www/model/body.bin (+ body.json) y el mapa de musculos
import numpy as np,json,sys,shutil
from build import *
dst=sys.argv[1]
P,N,J,T=geom('m')
uv=VT[out[:,1]]
parts=[('position','f4',P.astype('<f4')),('normal','i2',np.round(np.clip(N,-1,1)*32767).astype('<i2')),('uv','u2',np.round(np.clip(uv,0,1)*65535).astype('<u2')),('skinIndex','u1',top.astype('u1')),('skinWeight','u1',np.round(tw*255).astype('u1')),('part','u1',out[:,2].astype('u1')),('index','u2',tri.astype('<u2'))]
buf=b'';meta={}
for n,t,a in parts:
    buf+=b'\0'*(-len(buf)%4);meta[n]=[t,len(buf),int(a.size)];buf+=a.tobytes()
open(dst+'/body.bin','wb').write(buf)
json.dump(dict(attrs=meta,bones=[[n,idx[par[n]] if n in par else -1,*J[i].round(5).tolist()] for i,n in enumerate(order)],regions=json.load(open('../lab/names.json'))),open(dst+'/body.json','w'))
print(len(buf))
