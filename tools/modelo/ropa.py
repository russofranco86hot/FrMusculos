# Ropa y rasgos pintados: www/model/ropa_{m,f}.png (R tela, G acento, B pie oculto por la zapatilla) y detalle.png (R relieve, G cejas, B labios)
import sys,json
from scipy import ndimage as nd
from PIL import Image
from build import *
S=1024;D=sys.argv[1];uv=VT[out[:,1]]
bt=tri[out[tri[:,0],2]==0];peso=lambda *n:ow[:,[idx[a+s] for a in n for s in'LR']].sum(1)
dedos=ow[:,[i for n,i in idx.items() if n[0]=='f' and n[1].isdigit()]].sum(1)
extra=np.stack([peso('uarm','farm','twist','hand')+dedos,peso('foot','toe','shin'),ow[:,idx['head']]],1)
def raster(P,N):
    A=np.concatenate([P,N,extra],1);Z=np.zeros((S,S,9),np.float32);cov=np.zeros((S,S),bool);U=uv*[S,-S]+[0,S]
    for t in bt:
        a=U[t];lo=np.maximum(np.floor(a.min(0)).astype(int),0);hi=np.minimum(np.ceil(a.max(0)).astype(int),S-1)
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));p,q=a[1]-a[0],a[2]-a[0];d=p[0]*q[1]-q[0]*p[1]
        if abs(d)<1e-9:continue
        x=X+.5-a[0,0];y=Y+.5-a[0,1];v=(x*q[1]-y*q[0])/d;w=(y*p[0]-x*p[1])/d;u=1-v-w;m=(u>=-.03)&(v>=-.03)&(w>=-.03)
        if m.any():Z[Y[m],X[m]]=np.stack([u,v,w],-1)[m]@A[t];cov[Y[m],X[m]]=1
    i=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True)
    return Z[i[0],i[1]],cov
b=lambda m,s=.7:(np.clip(nd.gaussian_filter(m.astype(np.float32),s),0,1)*255).astype(np.uint8)
I=lambda v,*p:np.interp(v,[a for a,_ in p],[c for _,c in p])
for g in 'mf':
    P,N,J,_=geom(g);Z,cov=raster(P,N);x=np.abs(Z[...,0]);y=Z[...,1];z=Z[...,2];nx=Z[...,3]*np.sign(Z[...,0]);nz=Z[...,5];arm=Z[...,6]>.45;foot=Z[...,7]>.5;head=Z[...,8]>.5
    leg=~arm&~head;fr=nz>=0
    zap=foot&(y<.093)
    if g=='m':
        tela=leg&(y>.735)&(y<1.0);ac=tela&(y>.975)|tela&(nx>.955)&(y<.975)&(np.abs(z-.0)<.013)
    else:
        tela=leg&(y>.165)&(y<1.045);ac=tela&(y>1.012)|tela&(nx>.93)&(np.abs(z-I(y,(.2,.03),(.53,.05),(.93,.005)))<.011)&(y<1.012)
        yn=np.where(fr,I(x,(0,1.345),(.03,1.35),(.06,1.375),(.074,1.43),(.078,1.6)),I(x,(0,1.36),(.035,1.37),(.05,1.42),(.062,1.6)))
        xs=np.where(fr,I(y,(1.18,.3),(1.30,.3),(1.335,.150),(1.38,.116),(1.44,.112),(1.6,.10)),I(y,(1.18,.3),(1.27,.3),(1.31,.12),(1.36,.088),(1.42,.094),(1.6,.10)))
        top=(leg|(Z[...,6]<.8)&~head)&(y>1.165)&(y<yn)&(x<xs);tela|=top;ac|=top&(y<1.187)
    im=np.stack([b(tela),b(ac),b(zap)],-1);Image.fromarray(im).quantize(96,dither=Image.Dither.NONE).save(f'{D}/ropa_{g}.png',optimize=True)
    if g=='m':
        # rasgos: cejas, línea de pestañas y labios
        eye=P[(out[:,2]==1)&(P[:,0]>0)];c=eye.mean(0);r=np.linalg.norm(eye-c,axis=1).mean();print('ojo',c,r)
        t=(x-c[0])/.021;ce=.0178+.0036*(1-t*t)+.0016*t;gr=np.where(t<0,.0034,.0034-.0022*np.clip(t,0,1.3)/1.3)
        ceja=head&(z>.06)&(np.abs(t)<1.18)&(np.abs(y-c[1]-ce)<gr)
        dd=np.sqrt((x-c[0])**2+(y-c[1])**2+(z-c[2])**2)-r;pest=head&(dd<.0022)&(y>c[1]-.004)
        np.save('cara.npy',np.stack([x,y,z,nz,head]).astype(np.float32))
        json.dump([*map(float,c),float(r)],open('ojo.json','w'))
        mb=y-(c[1]-.0735);lab=head&(z>.10)&(x<.026)&(np.abs(mb)<.0095*np.sqrt(np.clip(1-(x/.0265)**2,0,1)))
        H=np.array(Image.open('../lab/relieve.png').convert('L').resize((S,S)))
        Image.fromarray(np.stack([H,np.maximum(b(ceja,.8)*.8,b(pest,.6)*.75).astype(np.uint8),b(lab,1.2)],-1)).save(D+'/detalle.png',optimize=True)
