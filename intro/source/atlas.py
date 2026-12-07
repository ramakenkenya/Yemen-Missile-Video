"""Convert Natural Earth countries (QGIS world_map.gpkg -> GeoJSON) to an illustrated globe texture. Input GeoJSON, output JPEG."""
import sys,json,math
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
patch='--region' in sys.argv
W,H=(1408,864) if patch else (3072,1536)
west,east,south,north=(33,60,6,25) if patch else (-180,180,-90,90)
m=Image.new('L',(W,H)); borders=Image.new('L',(W,H)); d=ImageDraw.Draw(m); b=ImageDraw.Draw(borders)
for f in json.load(open(sys.argv[1]))['features']:
 g=f['geometry']
 if not g:continue
 for poly in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
  for k,ring in enumerate(poly):
   pts=[((x-west)/(east-west)*W,(north-y)/(north-south)*H) for x,y,*_ in ring]
   d.polygon(pts,fill=(240 if f['properties']['NAME']=='Yemen' else 128) if not k else 0);b.line(pts,fill=255,width=1)
rng=np.random.default_rng(667);X,Y=np.meshgrid(np.arange(W),np.arange(H))
def noise(s):
 a=Image.fromarray(rng.integers(0,255,(max(2,H//s),max(2,W//s)),dtype='uint8')).resize((W,H),Image.Resampling.BICUBIC)
 return (np.asarray(a).astype('float32')-127)/127
A=np.asarray(m);coast=np.asarray(m.filter(ImageFilter.GaussianBlur(3))).astype(float);grain=noise(2)*1.2; broad=noise(42)*8+noise(14)*3;ridge=np.sin(X*.054+Y*.089+noise(60)*5+noise(16)*.8)*3.9
land=np.where((A==240)[:,:,None],np.array([188,108,64]),np.array([213,194,155]));sea=np.array([61,93,92])
rgb=np.where((A>0)[:,:,None],land,sea);var=np.where(A>0,broad+ridge,noise(92)*7+noise(23)*2+np.minimum(coast,45)*.25)+grain
var-=np.asarray(borders)/255*24;var+=np.where((X%(W/36)<1.2)|(Y%(H/18)<1.2),4,0)
Image.fromarray(np.uint8(np.clip(rgb+var[:,:,None],0,255))).save(sys.argv[2],quality=89,optimize=True)
