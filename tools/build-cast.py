"""Bake a seated cast from MakeHuman system assets. See docs/actors.md for source files."""
from pathlib import Path
import sys, re, json, struct, collections
import numpy as np
from scipy.spatial.transform import Rotation
from PIL import Image, ImageFilter, ImageOps
A=Path(sys.argv[1]); out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
def obj(name):
    vs=[];uv=[];fs=collections.defaultdict(list);g=''
    for line in (A/name).open():
        p=line.split()
        if not p:continue
        if p[0]=='v':vs.append(list(map(float,p[1:4])))
        if p[0]=='vt':uv.append(list(map(float,p[1:3])))
        if p[0]=='g':g=p[1]
        if p[0]=='f':fs[g].append([tuple(int(v)-1 for v in k.split('/')[:2]) for k in p[1:]])
    return np.array(vs),np.array(uv),fs
v,u,f=obj('base.obj')
def ids(faces):return list(set(k[0] for face in faces for k in face))
def vec(x):return np.array(x,dtype=float)
def unit(x):return x/np.linalg.norm(x)
def frame(direction,across):
    d=unit(direction);e=unit(across-d*np.dot(d,across));return np.array([d,e,np.cross(d,e)]).T
def ref(name):
    data=(A/(name+'.mhclo')).read_text().split('verts 0')[1].split('delete_verts')
    rows=[]
    for l in data[0].strip().splitlines():
        p=l.split()
        if len(p)==9:rows.append(list(map(float,p)))
        elif len(p)==1 and p[0].isdigit():rows.append([int(p[0])]*3+[1,0,0,0,0,0])
    deleted=set()
    if len(data)>1:
        for a,b in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',data[1]):deleted.update(range(int(a),int(b or a)+1))
    t=np.array(rows);return t[:,:3].astype(int),t[:,3:6],t[:,6:],deleted
weights=json.loads((A/'default_weights.mhw.data').read_text())['weights']
def group(b):
    if '.' not in b:return 'body'
    s=b[-1]
    for k in ['upperarm','lowerarm','upperleg','lowerleg','foot','wrist','finger','metacarpal','toe']:
        if b.startswith(k):return {'toe':'foot','finger':'hand','metacarpal':'hand','wrist':'hand'}.get(k,k)+s
    return 'body'
keys=list(dict.fromkeys(group(b) for b in weights));W=np.zeros((len(v),len(keys)))
for bone,data in weights.items():
    a=np.array(data);W[a[:,0].astype(int),keys.index(group(bone))]+=a[:,1]
W/=W.sum(1)[:,None]
def atlas(src,name,size,grade=(1,1,1),alpha=False):
    im=Image.open(A/src).convert('RGBA' if alpha else 'RGB'); im.thumbnail((size,size),Image.Resampling.LANCZOS)
    if name=='garment1':
        # Replace the sports emblem with fabric sampled from the back of the same shirt.
        ar=np.array(im); hh,ww=ar.shape[:2]; yy,xx=np.mgrid[:hh,:ww]; x=xx/ww;y=yy/hh
        zone=((x-.562)**2+(y-.164)**2<.069**2)
        ar[zone]=ar[yy[zone],(xx[zone]+int(.55*ww))%ww]
        fabric=(y<.415)|((x>.789)&(y>.41)&(y<.938))
        shade=np.dot(ar[:,:,:3],[.22,.57,.21]); stripe=(ar[:,:,0].astype(float)>ar[:,:,2]*1.1)&fabric
        shade[stripe]=78+6*np.sin(xx[stripe]*.48)*np.sin(yy[stripe]*.3)
        ar[fabric]=np.clip(shade[fabric,None]*np.array([.90,.92,.80])+np.array([20,19,16]),0,255).astype('uint8');im=Image.fromarray(ar)
    ar=np.array(im)
    if name=='brows': ar[:,:,3]=(ar[:,:,3].astype(float)*.76).astype('uint8')
    if name=='iris':
        from PIL import ImageDraw
        temp=Image.fromarray(ar);d=ImageDraw.Draw(temp)
        for x,y in [(.289,.710),(.710,.292)]:
            cx=int((x-.021)*im.width);cy=int((y-.026)*im.height);r=max(1,int(.0055*im.width));d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(208,201,181))
        ar=np.array(temp)
    ar[:,:,:3]=np.uint8(np.clip(ar[:,:,:3]*vec(grade),0,255))
    Image.fromarray(ar).save(out/(name+'.webp'),quality=89,method=6)
atlas('brown_eye.png.data','iris',512);atlas('eyebrow008.png','brows',512,alpha=True);atlas('shoes01_diffuse.png','shoes',768)
def facial_detail(name):
    # Paint facial hair in anatomical space and transfer the mask to the skin's UV atlas.
    # Positions are from the neutral base so both morphs share the texture layout.
    from PIL import ImageDraw
    path=out/(name+'.webp');im=Image.open(path).convert('RGB');n=im.width
    mask=Image.new('L',im.size);draw=ImageDraw.Draw(mask)
    for face in f['body']:
        p=v[[i for i,_ in face]].mean(0);x,y,z=p;ax=abs(x)
        if y<5.98 or y>7.42 or z<.20:continue
        cheek=6.72+.53*ax+.09*np.sin(ax*2.7)
        cut=np.clip((cheek-y)*7,0,1)*np.clip((y-5.98)*5,0,1)*np.clip((z-.20)*4,0,1)
        # Leave lips, philtrum and nostrils clear. Keep a narrow moustache above the lip.
        mouth=np.clip((.36-ax)*18,0,1)*np.clip((.118-abs(y-6.56))*18,0,1)
        cut*=1-mouth
        if ax<.31 and y>6.75:cut*=np.clip((6.85-y)*12,0,1)
        if cut<=0:continue
        draw.polygon([(int(u[t,0]*(n-1)),int((1-u[t,1])*(n-1))) for _,t in face],fill=int(cut*255))
    m=np.asarray(mask.filter(ImageFilter.GaussianBlur(n*.0013)))/255
    rng=np.random.default_rng(246);freq=.11 if name=='skin0' else .17
    fleck=(rng.random((n,n))<freq).astype(float); texture=np.array(im).astype(float)
    tint=(.085+.36*fleck)*m*(.52 if name=='skin0' else 1.15)
    texture*=1-tint[:,:,None];Image.fromarray(texture.astype('uint8')).save(path,quality=93,method=6)

catalog=[]
joints=[]
for actor,(hair,clothes,skin,mix) in enumerate([('short02','male_casualsuit01','young',[.64,.34,.02]),('short04','male_casualsuit02','middleage',[.12,.20,.68])]):
    mv=v.copy()
    for prop,target in zip(mix,['caucasian-male-young','african-male-young','caucasian-male-old']):
        t=np.loadtxt(A/(target+'.target'));mv[t[:,0].astype(int)]+=prop*t[:,1:]
    J=lambda n:mv[ids(f['joint-'+n])].mean(0)
    scale=.096 if actor==0 else .099
    offset=vec([0,.403,0])-scale*J('pelvis')
    rest=lambda p:p*scale+offset
    transform={};wr=[]
    for s,k,side in [('l-','L',1),('r-','R',-1)]:
        j=lambda n:rest(J(s+n))
        shoulder,elbow,wrist=j('shoulder'),j('elbow'),j('hand')
        arm=vec([side*(.22+actor*.015),.594+(side==1 and actor)*.02,.116])
        wristTarget=vec([side*(.131+.014*actor),.567+.004*actor,.297+(side==1 and actor)*.055]);wr.append(wristTarget.tolist())
        hip,knee,ankle=j('upper-leg'),j('knee'),j('ankle')
        kneeTarget=vec([side*.129,.368,.349+side*.023]);ankleTarget=vec([side*.143,.08,.302+side*.035])
        def seg(kname,o,e,to,te,across0,across1):
            R=frame(te-to,vec(across1))@frame(e-o,vec(across0)).T
            transform[kname+k]=(R,to-R@o)
        seg('upperarm',shoulder,elbow,shoulder,arm,[0,0,1],[0,0,1])
        seg('lowerarm',elbow,wrist,arm,wristTarget,[side,0,0],[side,0,0])
        along=j('finger-3-4')-wrist;cross=j('finger-5-1')-j('finger-2-1')
        seg('hand',wrist,wrist+along,wristTarget,wristTarget+vec([-side*.13,-.08,1]),cross,[side,0,0])
        seg('upperleg',hip,knee,hip,kneeTarget,[1,0,0],[1,0,0])
        seg('lowerleg',knee,ankle,kneeTarget,ankleTarget,[1,0,0],[1,0,0])
        transform['foot'+k]=(np.eye(3),ankleTarget-ankle)
    def pose(p,w):
        p=rest(p);a=np.zeros_like(p)
        for i,k in enumerate(keys):
            R,b=transform.get(k,(np.eye(3),np.zeros(3)));a+=w[:,i,None]*(p@R.T+b)
        return a
    def proxy(name):
        r,ww,d,delete=ref(name)
        src,uv,fs=obj(name+'.obj'+('.data' if name=='high-poly' else ''))
        assert len(src)==len(d),(name,len(src),len(d))
        p=(mv[r]*ww[:,:,None]).sum(1)+d
        w=(W[r]*ww[:,:,None]).sum(1)
        return p,w,uv,sum(fs.values(),[])
    delete=ref(clothes)[3]|ref('shoes01')[3]
    ff=[face for face in f['body'] if not all(i in delete for i,_ in face)]
    pack={'id':actor,'parts':[],'neck':rest(J('neck')).tolist(),'wrists':wr}
    for name,image,inp in [('skin','skin'+str(actor),(mv,W,u,ff)),('eyes','iris',proxy('high-poly')),('brows','brows',proxy('eyebrow008')),('hair','hair'+str(actor),proxy(hair)),('clothes','garment'+str(actor),proxy(clothes)),('feet','shoes',proxy('shoes01'))]:
        p,w,uv,faces=inp; xyz=pose(p,w)
        if name=='eyes':
            # The outer cornea uses a transparent UV island. Keep the iris-bearing shell.
            faces=[face for face in faces if any(uv[t,0]<.88 or uv[t,1]>.13 for _,t in face)]
        motion=np.zeros((len(p),3))
        if name=='skin':
            for side in ['L','R']:
                for bone,a in [('orbicularis03',-.0165),('orbicularis04',.0055)]:
                    for ix,val in weights[bone+'.'+side]:motion[ix,0]+=val*a
                for finger in range(2,6):
                    for segment in range(1,4):
                        for ix,val in weights['finger%d-%d.%s'%(finger,segment,side)]:
                            gain=val*(segment/3)
                            motion[ix,1+(finger%2)]+=gain*(.007 if side=='R' else .006)
                            xyz[ix,1]-=gain*.006

        # Smooth normals in the original topology, before duplicating vertices at UV seams.
        normals=np.zeros_like(p);mapping={};tri=[];pairs=[]
        for face in faces:
            for j in range(1,len(face)-1):
                face3=[face[0],face[j],face[j+1]];a,b,c=[i for i,_ in face3];n=np.cross(xyz[b]-xyz[a],xyz[c]-xyz[a])
                for pair in face3:
                    normals[pair[0]]+=n
                    if pair not in mapping:mapping[pair]=len(pairs);pairs.append(pair)
                    tri.append(mapping[pair])
        pairs=np.array(pairs);i,t=pairs.T;normals/=np.maximum(1e-9,np.linalg.norm(normals,axis=1,keepdims=True))
        # Rest-pose positions, smooth normals, UVs, and three small motion weights.
        pos=xyz[i];low=pos.min(0);span=np.maximum(pos.max(0)-low,1e-5)
        neck=rest(J('neck'))[1];h=np.clip((pos[:,1]-neck+.027)/.09,0,1)
        if name in ('eyes','hair','brows'):h[:]=1
        hands=np.array([w[i,keys.index('hand'+k)]+w[i,keys.index('lowerarm'+k)]*.32 for k in ['L','R']]).T
        if name in ['skin','clothes']:
            limb=np.column_stack([w[i,keys.index(k+side)] for side in ['L','R'] for k in ['upperarm','lowerarm','hand']])
            (out/(str(actor)+'-'+name+'-limbs.bin')).write_bytes(np.round(255*limb.clip(0,1)).astype('uint8').tobytes())
        fname=str(actor)+'-'+name+'.bin'; dst=out/fname
        with dst.open('wb') as stream:
            for a in [np.uint16(np.round((pos-low)/span*65535)),np.int8(np.round(normals[i]*127)),np.uint16(np.round(np.clip(uv[t],0,1)*65535)),np.uint8(np.round(255*np.column_stack([h,hands]).clip(0,1))),np.array(tri,np.uint16),np.int8(np.clip(np.round(motion[i]*6000),-127,127))]:stream.write(a.tobytes())
        pack['parts'].append(dict(name=name,map=image,file=fname,n=len(i),indices=len(tri),low=low.tolist(),span=span.tolist()))
    atlas(skin+'_lightskinned_male_diffuse.png','skin'+str(actor),1536,(.94,.88,.84) if actor==0 else (.96,.91,.87))
    facial_detail('skin'+str(actor))
    atlas(hair+'_diffuse.png','hair'+str(actor),768,(.78,.72,.67),True)
    atlas(clothes+'_diffuse.png','garment'+str(actor),1024)
    joints.append(dict(arms=[[rest(J(side+'shoulder')).tolist(),[k*(.22+actor*.015),.594+(k==1 and actor)*.02,.116],wr[i]] for i,(side,k) in enumerate([('l-',1),('r-',-1)])]))
    catalog.append(pack)
(out/'joints.json').write_text(json.dumps(joints)+'\n')
(out/'catalog.json').write_text(json.dumps(catalog,indent=1)+'\n')

# Recolour the existing garment UVs while preserving seams and light variation.
for i, shades in enumerate([['#262724','#776a56','#b7ac92'],['#695e50','#cbbda7','#e4dac8']]):
    grey = Image.open(out/f'garment{i}.webp').convert('L')
    toned = ImageOps.colorize(ImageOps.autocontrast(grey, cutoff=.5), shades[0], shades[2], shades[1], midpoint=110)
    toned.save(out/f'desk-cloth{i}.webp', quality=84)
