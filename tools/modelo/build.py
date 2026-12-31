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
def cara(P,cierre=.22,sonrisa=.35):
    # párpados relajados y media sonrisa (unidades de expresión de MakeHuman)
    import os
    for f,k in (('eye-left-closure',cierre),('eye-right-closure',cierre),('mouth-corner-puller',sonrisa)):
        if os.path.exists(f+'.target'):P=P+k*tgt(f)
    return P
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
nV=int(out[out[:,2]==0,0].max())+1
Wn=Wm/np.maximum(Wm.sum(1,keepdims=True),1e-9)
import scipy.sparse as sp
_e=np.array([(f_[k][0],f_[(k+1)%len(f_)][0]) for g_,f_ in F if g_=='body' for k in range(len(f_))])
_A=sp.coo_matrix((np.ones(len(_e)*2),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),shape=(len(V),len(V))).tocsr();_A.data[:]=1
_L=sp.diags(1/np.maximum(np.asarray(_A.sum(1)).ravel(),1))@_A
def suav(P,m,n):
    for _ in range(n):P=P+(_L@P-P)*m[:,None]
    return P
from scipy.spatial import cKDTree
def alisar(P,m,sg,fuerza=1.):
    """suavizado gaussiano en el espacio, ponderado por área: no depende de lo densa que sea la malla"""
    a=np.zeros(len(P));t=tri[out[tri[:,0],2]==0];v=out[:,0][t];ar=np.linalg.norm(np.cross(P[v[:,1]]-P[v[:,0]],P[v[:,2]]-P[v[:,0]]),axis=1)
    for k in range(3):np.add.at(a,v[:,k],ar)
    q=np.where(m>.01)[0];fu=np.where(a>0)[0];T=cKDTree(P[fu]);R=P.copy();Nn=normales(P)
    for i in q:
        j=fu[T.query_ball_point(P[i],sg*2.6)];w=a[j]*np.exp(-((P[j]-P[i])**2).sum(1)/(2*sg*sg))*np.clip(Nn[j]@Nn[i]+.35,0,1)
        if w.sum()>0:R[i]=P[i]+(w@P[j]/w.sum()-P[i])*m[i]*fuerza
    return R
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_vt=out[:,0][tri]
def normales(P):
    fn=np.zeros_like(P);n=np.cross(P[_vt[:,1]]-P[_vt[:,0]],P[_vt[:,2]]-P[_vt[:,0]])
    for k in range(3):np.add.at(fn,_vt[:,k],n)
    return fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
juntas=lambda P:np.array([P[heads[n]].mean(0) for n in order])
def estirar(P,J,leg,arm):
    """iguala el largo de brazos y piernas al de la figura base para que las poses sirvan en las dos"""
    A={n:np.eye(3) for n in order};N2=J.copy()
    for s in 'LR':
        for a,b,c,t in (('thigh','shin','foot',leg),('uarm','farm','hand',arm)):
            l=sum(np.linalg.norm(J[idx[p+s]]-J[idx[q+s]]) for p,q in((a,b),(b,c)));k=t/l
            for p,q in((a,b),(b,c)):
                d=J[idx[q+s]]-J[idx[p+s]];d/=np.linalg.norm(d);A[p+s]=np.eye(3)+(k-1)*np.outer(d,d)
            if a=='uarm':A['twist'+s]=A['farm'+s]
    for n in order:
        if n in par:N2[idx[n]]=N2[idx[par[n]]]+A[par[n]]@(J[idx[n]]-J[idx[par[n]]])
    Q=np.zeros_like(P)
    for n in order:
        w=Wn[:,idx[n]][:,None];Q+=w*((P-J[idx[n]])@A[n].T+N2[idx[n]])
    # los puntos de articulación no tienen pesos: se mueven con el hueso
    return Q,N2
pie_=lambda W:W[:,[idx[n+s] for n in('foot','toe') for s in'LR']].sum(1)
def geom(g,vestido=True):
    P=(cara(body(g)) if vestido else body(g))*.1
    if g=='f':P=P*1.07
    J=juntas(P)
    if g=='f':P,J=estirar(P,J,.866,.512)
    gy=P[out[out[:,2]==0,0],1].min();P[:,1]-=gy;J[:,1]-=gy
    cuerpo=np.zeros(len(P));cuerpo[np.unique(_vt)]=1
    ojo=np.zeros(len(P),bool);ojo[out[out[:,2]==1,0]]=1
    if not vestido:N=normales(P);return P[out[:,0]],N[out[:,0]],J,{}
    # hombros y espalda sin escalones; bajo el top deportivo, superficie lisa
    man=Wn[:,[i for n,i in idx.items() if n[:4] in('hand','twis') or n[0]=='f' and n[1].isdigit()]+[idx['head']]].sum(1)
    P=suav(P,(1-ss(.0,.3,man+pie_(Wn)))*cuerpo*.5,2)
    if g=='f':
        y=P[:,1];q=ss(1.15,1.20,y)*(1-ss(1.36,1.42,y))*ss(.0,.03,P[:,2])*(1-ss(.15,.19,np.abs(P[:,0])));P=alisar(alisar(P,q*cuerpo,.030),q*cuerpo,.022);P=P+normales(P)*(q*cuerpo*.004)[:,None]
    # pelo con volumen
    ca=np.zeros(len(P))
    try:
        R=np.load('regions.npy');uv=VT[out[:,1]];u=np.clip((uv*[2048,-2048]+[0,2048]).astype(int),0,2047);np.maximum.at(ca,out[:,0],(R[u[:,1],u[:,0]]==HAIR)*1.);ca[ojo]=0
    except FileNotFoundError:pass
    c2=ca.copy()
    for _ in range(3):c2=np.minimum(ca,_L@c2)
    P=suav(P,ca*.5,6 if g=='m' else 14);P=P+normales(P)*(c2*(.0075 if g=='m' else .0125))[:,None]
    # pantalón corto algo despegado del cuerpo
    if g=='m':
        y=P[:,1];br=Wn[:,[idx[n+s] for n in('uarm','farm','twist','hand') for s in'LR']].sum(1);q=(1-br)*ss(.722,.740,y)*(1-ss(.985,1.0,y))*(br<.1);P=suav(P,q*.4,6);P=P+normales(P)*(q*.0055)[:,None]
    N=normales(P)
    return P[out[:,0]],N[out[:,0]],J,{}
HAIR=36

if __name__=='__main__':
    for g in 'mf':
        P,N,J,T=geom(g);np.savez(f'body_{g}.npz',P=P,N=N,J=J);print(g,P.min(0),P.max(0))
        for n in ['hips','spine','chest','neck','head','clavL','uarmL','farmL','handL','thighL','shinL','footL','toeL']:print(n,J[idx[n]].round(3))
