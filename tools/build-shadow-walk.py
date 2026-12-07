"""Project clothed MakeHuman meshes in profile into two walk-cycle masks.
Run with the inputs from docs/actors.md plus the bundled animations/walks/walk1.bvh.
"""
from pathlib import Path
import sys,re
import numpy as np
from scipy.spatial.transform import Rotation
from PIL import Image,ImageDraw,ImageFilter
# Load only mesh and skin-weight helpers; do not regenerate the seated cast.
common=Path(__file__).with_name('build-cast.py').read_text().split('def atlas(')[0]
exec(compile(common,'cast-geometry','exec'))
hier,motion=(A/'walk1.bvh').read_text().split('MOTION')
stack=[];names=[];par=[];off=[];channel=[];cursor=0
for l in hier.splitlines():
    p=l.split()
    if not p:continue
    if p[0] in ['ROOT','JOINT','End']:
        par.append(stack[-1] if stack else -1);names.append(p[1] if p[0]!='End' else '_end');off.append(None);channel.append((0,0));stack.append(len(names)-1)
    elif p[0]=='OFFSET':off[stack[-1]]=vec(list(map(float,p[1:4])))
    elif p[0]=='CHANNELS':
        n=int(p[1]);channel[stack[-1]]=(cursor,n);cursor+=n
    elif p[0]=='}':stack.pop()
frames=np.array([list(map(float,s.split())) for s in motion.strip().splitlines()[2:]])
def fk(row):
    loc=[];rot=[]
    for i,(o,(k,n)) in enumerate(zip(off,channel)):
        parent=par[i];r=Rotation.from_euler('XYZ',row[k+n-3:k+n],degrees=True).as_matrix() if n else np.eye(3)
        rot.append(rot[parent]@r if parent>=0 else r);loc.append(loc[parent]+rot[parent]@o if parent>=0 else o)
    return {name:vec([p[0],p[2],-p[1]]) for name,p in zip(names,loc)}
def load_proxy(name):
    rr,w,delta,_=ref(name);_,_,groups=obj(name+'.obj');p=(mv[rr]*w[:,:,None]).sum(1)+delta
    return p,(W[rr]*w[:,:,None]).sum(1),sum(groups.values(),[])
N=128;H=208
for actor,(hair,garment,target) in enumerate([('short02','male_casualsuit01','caucasian-male-young'),('short04','male_casualsuit02','caucasian-male-old')]):
    mv=v.copy();a=np.loadtxt(A/(target+'.target'));mv[a[:,0].astype(int)]+=a[:,1:]
    J=lambda n:mv[ids(f['joint-'+n])].mean(0)
    parts=[(mv,W,f['body']),load_proxy(hair),load_proxy(garment),load_proxy('shoes01')]
    P=[];WW=[];tri=[];n=0
    for pp,ww,faces in parts:
        ff=[[i for i,t in face] for face in faces]
        tri.extend([[n+face[0],n+face[j],n+face[j+1]] for face in ff for j in range(1,len(face)-1)])
        n+=len(pp);P.extend(pp);WW.extend(ww)
    P=np.array(P);WW=np.array(WW);tri=np.array(tri);atlas=Image.new('L',(7*N,2*H))
    for fi,row in enumerate(frames):
        F=fk(row);D={};origin=J('pelvis');D['body']=(np.eye(3),-origin)
        for side,s in [('L','l-'),('R','r-')]:
            j=lambda n:J(s+n);q=lambda n:F[n+'_'+side]
            for limb,chain in [('arm',[('upperarm','shoulder','elbow','UpArm','LoArm'),('lowerarm','elbow','hand','LoArm','Hand'),('hand','hand','finger-3-4','Hand','Middle3')]),('leg',[('upperleg','upper-leg','knee','UpLeg','LoLeg'),('lowerleg','knee','ankle','LoLeg','Foot'),('foot','ankle','foot-2','Foot','Toe')])]:
                start=j(chain[0][1])-origin
                for key,ja,jb,ba,bb in chain:
                    old=j(jb)-j(ja);direction=unit(q(bb)-q(ba));across=[1,0,0] if key!='hand' else [0,0,1]
                    R=frame(direction,vec(across))@frame(old,vec(across)).T
                    D[key+side]=R,start-R@j(ja);start=start+direction*np.linalg.norm(old)
        posed=np.zeros_like(P)
        for i,key in enumerate(keys):
            R,b=D[key];posed+=WW[:,i,None]*(P@R.T+b)
        # A slight three-quarter view separates the arms at mid-stride.
        screen=posed[:,2]*.97+posed[:,0]*.24; limbs=posed[tri.ravel()];floor=limbs[:,1].min()
        scale=(H-13)/(18.55 if actor==0 else 17.8)
        points=np.round(np.column_stack([N/2+screen*scale,H-5-(posed[:,1]-floor)*scale])*2).astype(int)
        stamp=Image.new('L',(N*2,H*2));d=ImageDraw.Draw(stamp)
        for tr in points[tri].tolist():d.polygon([tuple(p) for p in tr],fill=255)
        stamp=stamp.resize((N,H),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.85 if actor==0 else 1.65))
        atlas.paste(stamp,(N*(fi%7),H*(fi//7)))
    atlas.save(out/('stride-'+str(actor)+'.webp'),lossless=True,method=6)
