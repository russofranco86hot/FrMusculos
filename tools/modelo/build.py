import numpy as np, json, collections
V=[];VT=[];F=[];g=None
for l in open('base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('vt '):VT.append([float(x) for x in l.split()[1:3]])
    elif l.startswith('g '):g=l[2:].strip()
    elif l.startswith('f ') and g in('body','helper-l-eye','helper-r-eye'):F.append((g,[tuple(int(a or 0)-1 for a in p.split('/')[:2]) for p in l.split()[1:]]))
V=np.array(V);VT=np.array(VT)
def tgt(f):
    o=np.zeros_like(V)
    for l in open(f+'.target'):
        p=l.split()
        if len(p)==4 and p[0].isdigit():o[int(p[0])]=[float(x) for x in p[1:]]
    return o
def body(g):
    if g=='m':return V+tgt('caucasian-male-young')+.8*tgt('universal-male-young-maxmuscle-averageweight')+.2*tgt('universal-male-young-maxmuscle-minweight')+.8*tgt('male-young-maxmuscle-averageweight-idealproportions')
    return V+tgt('caucasian-female-young')+.55*tgt('universal-female-young-maxmuscle-averageweight')+.45*tgt('universal-female-young-averagemuscle-minweight')+.8*tgt('female-young-maxmuscle-averageweight-idealproportions')
sk=json.load(open('default.mhskel'));W=json.load(open('default_weights.mhw'))['weights']
keep=collections.OrderedDict(root='hips',spine04='spine',spine02='chest',neck01='neck',head='head')
par=dict(spine='hips',chest='spine',neck='chest',head='neck');order=['hips','spine','chest','neck','head']
def add(m,n,p):keep[m]=n;par[n]=p;order.append(n)
for s in 'LR':
    add('clavicle.'+s,'clav'+s,'chest');add('upperarm01.'+s,'uarm'+s,'clav'+s);add('lowerarm01.'+s,'farm'+s,'uarm'+s);add('lowerarm02.'+s,'twist'+s,'farm'+s);add('wrist.'+s,'hand'+s,'twist'+s)
    for f in range(1,6):
        for k in range(1,4):add(f'finger{f}-{k}.{s}',f'f{f}{k}{s}','hand'+s if k==1 else f'f{f}{k-1}{s}')
    add('upperleg01.'+s,'thigh'+s,'hips');add('lowerleg01.'+s,'shin'+s,'thigh'+s);add('foot.'+s,'foot'+s,'shin'+s)
    keep['toe1-1.'+s]='toe'+s;par['toe'+s]='foot'+s;order.append('toe'+s)
    for k in range(2,6):keep[f'toe{k}-1.{s}']='toe'+s
def mapb(b):
    while b not in keep:b=sk['bones'][b]['parent'] or 'root'
    return keep[b]
idx={n:i for i,n in enumerate(order)}
Wm=np.zeros((len(V),len(order)))
for b,ws in W.items():
    if b not in sk['bones']:continue
    j=idx[mapb(b)]
    for i,w in ws:Wm[i,j]+=w
heads={}
for mb,n in keep.items():
    if n not in heads:heads[n]=sk['joints'][sk['bones'][mb]['head']]
# verts used
nb=0;tri=[];key={};out=[]
for g,f in F:
    ids=[]
    for c in f:
        if c not in key:key[c]=len(out);out.append((c[0],c[1],0 if g=='body' else 1))
        ids.append(key[c])
    for k in range(1,len(ids)-1):tri.append((ids[0],ids[k],ids[k+1]))
tri=np.array(tri);out=np.array(out)
ow=Wm[out[:,0]].copy()
ow[out[:,2]==1]=0;ow[out[:,2]==1,idx['head']]=1
top=np.argsort(-ow,1)[:,:4];tw=np.take_along_axis(ow,top,1);print('w sum min',tw.sum(1).min());tw/=np.maximum(tw.sum(1,keepdims=True),1e-9)
def geom(g):
    P=body(g)*.1
    gy=P[out[out[:,2]==0,0],1].min();P[:,1]-=gy
    fn=np.zeros_like(P)
    vt=out[:,0][tri];n=np.cross(P[vt[:,1]]-P[vt[:,0]],P[vt[:,2]]-P[vt[:,0]])
    for k in range(3):np.add.at(fn,vt[:,k],n)
    fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
    J=np.array([P[heads[n]].mean(0) for n in order])
    tips={}
    for s in 'LR':
        tips['toe'+s]=P[sk['joints'][sk['bones']['toe1-2.'+s]['tail']]].mean(0) if 'toe1-2.'+s in sk['bones'] else J[idx['toe'+s]]
    tips['head']=np.array([0,P[out[out[:,2]==0,0],1].max(),0])
    return P[out[:,0]],fn[out[:,0]],J,{k:v.tolist() for k,v in tips.items()}
if __name__=='__main__':
    res={}
    for g in 'mf':
        P,N,J,T=geom(g);np.savez(f'body_{g}.npz',P=P,N=N,J=J);print(g,len(P),len(tri),P.min(0),P.max(0))
        for n in ['hips','spine','chest','neck','head','clavL','uarmL','farmL','handL','thighL','shinL','footL','toeL']:print(n,J[idx[n]].round(3))
        res[g]=dict(P=P.round(5).ravel().tolist(),N=N.round(4).ravel().tolist(),J=J.round(5).tolist())
    res.update(uv=VT[out[:,1]].round(5).ravel().tolist(),tri=tri.ravel().tolist(),si=top.ravel().tolist(),sw=tw.round(4).ravel().tolist(),bones=[[n,idx[par[n]] if n in par else -1] for n in order],eye=out[:,2].tolist())
    json.dump(res,open('../lab/body.json','w'))
