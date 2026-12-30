import numpy as np,json,sys
from scipy import ndimage as nd
from PIL import Image
from matplotlib.path import Path
from build import *
S=2048
P,N,J,T=geom('m');uv=VT[out[:,1]]
j=lambda n:J[idx[n]]
def smooth(p,k=8):
    p=np.array(p,float);n=len(p);r=[]
    for i in range(n):
        a,b,c,d=p[i-1],p[i],p[(i+1)%n],p[(i+2)%n]
        for t in np.arange(k)/k:r.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return Path(np.array(r))
# --- rasterise position/normal/arm weight in UV
pos=np.zeros((S,S,3),np.float32);nor=np.zeros((S,S,3),np.float32);ww=np.zeros((S,S,3),np.float32);cov=np.zeros((S,S),bool);px=np.zeros((S,S),np.float32)
arm=ow[:,[idx[n+s] for n in('uarm','farm','twist','hand') for s in'LR']].sum(1)+ow[:,[i for n,i in idx.items() if n[0]=='f' and n[1].isdigit()]].sum(1)
hand=ow[:,[idx['hand'+s] for s in'LR']].sum(1)+ow[:,[i for n,i in idx.items() if n[0]=='f' and n[1].isdigit()]].sum(1)
head=ow[:,idx['head']]
wv=np.stack([arm,hand,head],1)
bt=tri[out[tri[:,0],2]==0]
import os
if os.path.exists('raster.npz'):
    z_=np.load('raster.npz');pos,nor,ww,cov,px=[z_[k] for k in('pos','nor','ww','cov','px')]
else:
    U=uv*[S,-S]+[0,S]
    for t in bt:
        a=U[t];lo=np.floor(a.min(0)).astype(int);hi=np.ceil(a.max(0)).astype(int)
        lo=np.maximum(lo,0);hi=np.minimum(hi,S-1)
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1))
        d=(a[1]-a[0])[0]*(a[2]-a[0])[1]-(a[2]-a[0])[0]*(a[1]-a[0])[1]
        if abs(d)<1e-9:continue
        qx=X+.5-a[0,0];qy=Y+.5-a[0,1]
        v=(qx*(a[2]-a[0])[1]-qy*(a[2]-a[0])[0])/d;w=(qy*(a[1]-a[0])[0]-qx*(a[1]-a[0])[1])/d;u=1-v-w
        m=(u>=-.02)&(v>=-.02)&(w>=-.02)
        if not m.any():continue
        b=np.stack([u,v,w],-1)[m]
        ys,xs=Y[m],X[m];pos[ys,xs]=b@P[t];nor[ys,xs]=b@N[t];ww[ys,xs]=b@wv[t];cov[ys,xs]=1
        px[ys,xs]=np.sqrt(np.linalg.norm(np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]))/abs(d))
    np.savez('raster.npz',pos=pos,nor=nor,ww=ww,cov=cov,px=px)
print('cov',cov.mean())
x=np.abs(pos[...,0]);y=pos[...,1];z=pos[...,2];nx=nor[...,0]*np.sign(pos[...,0]);nz=nor[...,2]
isarm=ww[...,0]>.5;ishand=ww[...,1]>.5;ishead=ww[...,2]>.6
XY=np.stack([x,y],-1).reshape(-1,2)
def poly(p,k=8):return smooth(p,k).contains_points(XY).reshape(S,S)
# sub-ids
names=['skin'];
ID=np.zeros((S,S),np.uint8)
def put(name,mask,over=False):
    if name not in names:names.append(name)
    m=mask&cov&((ID==0)|over);ID[m]=names.index(name)
front=nz>=0;back=~front;tors=~isarm&~ishead
torsY=y>.80
# arm coords
L=lambda n:j(n+'L')
def limb(a,b,fdir):
    d=b-a;l=np.linalg.norm(d);d/=l;f=fdir-d*(fdir@d);f/=np.linalg.norm(f);o=np.cross(d,f)
    q=np.stack([x,y,z],-1)-a;t=q@d/l
    return t,np.degrees(np.arctan2(q@o,q@f)),o
tu,au,ou=limb(L('uarm'),L('farm'),L('hand')-L('farm'))
print('ou',ou)
# deltoid
df=poly([(.14,1.45),(.2,1.475),(.26,1.455),(.30,1.40),(.335,1.335),(.318,1.312),(.275,1.342),(.237,1.352),(.208,1.367),(.18,1.402)])
db=poly([(.135,1.437),(.2,1.475),(.26,1.455),(.30,1.40),(.335,1.335),(.318,1.312),(.27,1.328),(.225,1.345),(.17,1.383),(.13,1.408)])
dl=np.where(front,df,db)&~ishead
zr=z-.018
dk=np.clip((1.45-y)/.12,0,1);put('delt_f',dl&(zr>.028-.022*dk));put('delt_r',dl&(zr<-.032+.022*dk));put('delt_s',dl)
up=isarm&(tu<1.02)&(tu>.1)
lim=66
put('biceps',up&(np.abs(au-0)<lim)&(tu>.3)&(tu<.93))
put('triceps',up&(np.abs(au)>=lim+6)&(tu>.12)&(tu<.9)&(au*np.sign(1)>0)&(np.abs(au)<140)|up&(np.abs(au)>=lim+6)&(tu>.12)&(tu<.9)&False)
put('triceps2',up&(np.abs(au)>=lim+6)&(tu>.12)&(tu<.9))
tf,af,of=limb(L('farm'),L('hand'),L('uarm')-L('farm'))
fo=isarm&~ishand&(tf>-.02)&(tf<.80)
put('farm_a',fo&(af>0));put('farm_b',fo)
# torso
t=tors
put('traps_f',t&front&poly([(.035,1.47),(.05,1.53),(.10,1.51),(.2,1.48),(.17,1.452),(.08,1.448)])&(z<.075))
put('chest',(t|(x<.215))&~ishead&front&poly([(.005,1.422),(.06,1.436),(.13,1.426),(.178,1.402),(.208,1.366),(.206,1.335),(.185,1.305),(.152,1.266),(.11,1.243),(.06,1.243),(.02,1.262),(.005,1.30)]))
for i,(a,b) in enumerate([(1.193,1.256),(1.128,1.19),(1.062,1.125),(.9,1.059)]):
    put('abs%d'%i,t&front&(y>a)&(y<=b)&poly([(.003,1.27),(.045,1.25),(.066,1.225),(.074,1.15),(.07,1.05),(.055,.98),(.022,.915),(.003,.905)]))
put('serratus',t&front&poly([(.085,1.232),(.115,1.234),(.158,1.262),(.19,1.302),(.3,1.30),(.3,1.2),(.12,1.19),(.082,1.2)]))
put('obl',t&front&poly([(.08,1.193),(.12,1.183),(.3,1.193),(.3,1.02),(.16,1.022),(.12,.995),(.068,.945),(.062,.985),(.078,1.05),(.082,1.13)]))
put('traps_u',(t|(x<.2))&back&~ishead&poly([(0,1.58),(.045,1.55),(.07,1.51),(.13,1.49),(.22,1.47),(.18,1.425),(.10,1.408),(.05,1.41),(-.02,1.41)]))
put('traps_l',t&back&poly([(-.01,1.407),(.05,1.407),(.095,1.405),(.062,1.355),(.032,1.28),(.002,1.195),(-.01,1.2)])&(x>.002))
put('upback',(t|(x<.21))&back&poly([(.103,1.403),(.135,1.404),(.175,1.38),(.205,1.348),(.17,1.327),(.11,1.317),(.05,1.32),(.067,1.36)]))
put('lats',(t|(x<.2))&back&poly([(.045,1.314),(.11,1.31),(.17,1.32),(.215,1.34),(.3,1.31),(.2,1.2),(.12,1.158),(.075,1.115),(.046,1.085),(.03,1.14),(.012,1.2),(.03,1.27)]))
put('lowback',t&back&(x>.002)&poly([(.0,1.19),(.010,1.185),(.026,1.14),(.043,1.08),(.055,1.053),(.03,1.036),(.0,1.01)]))
put('obl',t&back&poly([(.052,1.082),(.078,1.112),(.12,1.152),(.18,1.193),(.3,1.2),(.3,1.02),(.16,1.03),(.11,1.048),(.063,1.056)]))
# hips / legs
tl,al,ol=limb(L('thigh'),L('shin'),np.array([0,0,1.]))
al=np.degrees(np.arctan2(x-(L('thigh')[0]+np.clip(tl,0,1)*(L('shin')[0]-L('thigh')[0])),z-(L('thigh')[2]+np.clip(tl,0,1)*(L('shin')[2]-L('thigh')[2])))) # 0 front, + lateral
legs=t&(y<1.05)
put('glute',legs&back&(x>.004)&poly([(.004,1.02),(.05,1.043),(.11,1.012),(.142,.955),(.166,.90),(.15,.85),(.09,.838),(.03,.852),(.004,.87)]))
put('abduct',legs&back&poly([(.062,1.05),(.11,1.042),(.16,1.024),(.3,1.02),(.3,.86),(.172,.88),(.148,.955),(.113,1.018)]))
put('abduct',legs&front&poly([(.122,.99),(.16,1.016),(.3,1.02),(.3,.86),(.172,.87),(.14,.925)]))
q0=np.interp(y,[.55,.62,.70,.78,.88],[-88,-84,-60,-40,-22])
ing=y<.965-np.clip(.145-x,0,.2)*1.02
thigh=legs&(y<.98)&(y>.50)
qd=thigh&ing&(al>q0)&(al<98)&(y>.555-.0*x)
k=(np.hypot((x-.143)/.034,(y-.515)/.048)<1)&front
put('knee',k&(z>.05))
kk=np.clip((.86-y)/.26,0,1);rf=(al>-30+26*kk**2)&(al<40-22*kk**2)&(y>.60)
put('quad_rf',qd&rf);put('quad_vl',(qd|(thigh&(al>0)&(al<80)&(y>.545)))&(al>4));put('quad_vm',qd|(thigh&(al<=4)&(al>-80)&(y>.525)&(y<.7)))
hs=thigh&(y<.86)&(y>.50)
put('adduct',thigh&(al<=q0)&(al>-128+30*np.clip((.8-y)/.25,0,1))&(y>.60)&(y<.885))
hm=np.where(al<0,al+360,al)  # 180 = back
put('ham_l',hs&(hm>=98)&(hm<=182));put('ham_m',hs&(hm>182)&(hm<=290)&(y<.85))
ts,_,_=limb(L('shin'),L('foot'),np.array([0,0,1.]))
cx=L('shin')[0]+np.clip(ts,0,1)*(L('foot')[0]-L('shin')[0]);cz=L('shin')[2]+np.clip(ts,0,1)*(L('foot')[2]-L('shin')[2])
as_=np.degrees(np.arctan2(x-cx,z-cz));hc=np.where(as_<0,as_+360,as_)
sh=legs&(y<.475)&(y>.10)
gl=.295+.02*np.cos(np.radians(hc-180)*2)
put('calf_l',sh&(hc>100)&(hc<=184)&(y>gl+.012));put('calf_m',sh&(hc>184)&(hc<=300)&(y>gl-.005))
put('soleus',sh&(hc>92)&(hc<=312)&(y>.13)&(y<.40))
put('shin',sh&(as_>8)&(as_<=np.interp(y,[.11,.2,.3],[45,75,92]))&(y<.455)&(y>.12))
# neck + hair + shorts
neckm=~isarm&(y>1.445)&(y<1.57)&(np.hypot(x,z-.025-.3*(y-1.5))<.075)&(z<.09)&~((y>1.52)&(z>.06))
put('neck',neckm)
hl=np.interp(z,[-.06,.0,.045,.075,.10,.125,.16],[1.558,1.578,1.655,1.665,1.678,1.70,1.712])-.0*x
put('hair',(y>hl)&~isarm&(y>1.54)&~((x>.071)&(y<1.665)),True)

# contornos orgánicos: argmax de mascaras difuminadas (a 1024)
sm=ID[::2,::2];cv=cov[::2,::2]
fixed=names.index('hair')
best=np.zeros((S,S),np.float32);res=np.zeros((S,S),np.uint8)
nz_=nd.gaussian_filter(cv.astype(np.float32),5)+1e-6
for i in range(len(names)):
    b_=nd.gaussian_filter(((sm==i)&cv).astype(np.float32),5)/nz_*(1.0 if i else .92)
    b_=np.asarray(Image.fromarray(b_.astype(np.float32)).resize((S,S),Image.BICUBIC))
    m=b_>best;best[m]=b_[m];res[m]=i
big=res
ID=np.where(cov,big,0).astype(np.uint8)
print(names)
# fill outside islands
ind=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True)
full=ID[ind[0],ind[1]]
# grooves
edge=np.zeros((S,S),bool)
for dy,dx in((0,1),(1,0)):
    a=np.roll(ID,-dy,0);a=np.roll(a,-dx,1);c=np.roll(np.roll(cov,-dy,0),-dx,1);edge|=(a!=ID)&cov&c
mid=np.isin(ID,[names.index(n) for n in('chest','abs0','abs1','abs2','abs3','traps_l','lats','lowback','glute')])&(x<.0011)&cov;edge|=mid
hair=names.index('hair');edge&=~((ID==hair)|(np.roll(ID,1,0)==hair)|(np.roll(ID,1,1)==hair)|(np.roll(ID,-1,0)==hair)|(np.roll(ID,-1,1)==hair))
dist=nd.distance_transform_edt(~edge)*np.where(cov,px,px[ind[0],ind[1]])  # metres
h=1-np.exp(-(dist/.006))          # height profile 0 at groove
mus=np.array([n not in('skin','hair','neck','knee') for n in names])[full]
h=np.where(mus|(dist<.004),h,1-(1-h)*.6)
# muscle fibre / bulge
h=nd.gaussian_filter(h,3.5)
shorts=(~isarm)&((y>.735)&(y<1.0+.0*x))&cov
sf=shorts[ind[0],ind[1]]
np.save('regions.npy',full)
Image.fromarray(full).save('id.png')
H=(np.clip(h,0,1)*255).astype(np.uint8)
D=sys.argv[1] if len(sys.argv)>1 else '../lab'
Image.fromarray(np.stack([H,H,(nd.gaussian_filter(sf.astype(np.float32),1)*255).astype(np.uint8)],-1)).resize((1024,1024),Image.LANCZOS).save(D+'/detalle.png',optimize=True)
Image.fromarray(full).save(D+'/regiones.png',optimize=True)
json.dump(names,open('../lab/names.json','w'))
import colorsys
rng=np.random.RandomState(3);pal=np.array([[185,140,112]]+[[int(255*c) for c in colorsys.hsv_to_rgb((i*.381)%1,.65,.95)] for i in range(1,len(names))])
c=pal[full]*(0.35+.65*h[...,None])
Image.fromarray(c.astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save('../lab/dbg.png')
