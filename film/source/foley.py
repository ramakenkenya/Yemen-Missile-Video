"""Render original paper, cloth, mechanical and room sounds for the picture cut.
Run from repository root with Python, NumPy, SciPy and FFmpeg. No third-party audio assets.
"""
import numpy as np, subprocess, pathlib
from scipy.signal import butter,sosfilt
R=32000; L=86.5; rng=np.random.default_rng(4411); a=np.zeros((round(L*R),2))
def filt(v,lo,hi):
    return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),v)
def emit(t,v,pan=0):
    start=round(t*R); n=min(len(v),len(a)-start)
    if n>0: a[start:start+n]+=v[:n,None]*np.sqrt([(.99-pan)/2,(.99+pan)/2])
def rustle(t,d,amp,pan=0,metal=False):
    n=round(d*R); x=np.arange(n)/R; env=np.sin(np.pi*x/d)**1.5
    modulation=.29+.71*np.sin(x*(30 if metal else 17)+.9*np.sin(x*61))**2
    v=filt(rng.standard_normal(n),1650 if metal else 740,7200 if metal else 6000)
    emit(t,amp*env*modulation*v,pan)
def knock(t,amp,pitch,pan=0):
    d=.15;n=round(d*R);x=np.arange(n)/R
    v=(np.sin(x*2*np.pi*pitch*(1-.09*x/d))*.72+.35*np.sin(x*2*np.pi*pitch*2.68))*np.exp(-x*43)
    v+=filt(rng.standard_normal(n),1400,5500)*np.exp(-x*178)*.55
    emit(t,amp*v*np.minimum(1,x/.0015),pan)
# Layered air, gently lifting for the descent and dying away at the end.
x=np.arange(len(a))/R
for pan in [-.55,.55]:
    v=filt(rng.standard_normal(len(a)),100,870);env=(.016+.021*np.exp(-((x-1.6)/1.8)**2))*(.84+.16*np.sin(.55*x+pan))
    emit(0,v*env*np.minimum(1,x/.35)*np.minimum(1,(L-x)/1.6),pan)
for t,d,pan in [(2.2,.75,-.3),(5.65,.41,.18),(7.22,1.2,.1),(10.7,1.02,-.3),(14.5,.71,.0),(18.8,.88,.35),(33.8,.9,.2),(41.5,.3,-.25),(44.0,.55,.33),(60.1,.55,-.12),(60.9,.57,.4),(64.9,.70,.1),(70.4,.72,-.45),(73.05,.72,0),(75.95,.8,.43),(79.45,1.1,-.15)]: rustle(t,d,.066,pan)
for begin,end in [(3.15,4.9),(24.1,28.2),(44.1,47.3)]:
    t=begin
    while t<end:
        knock(t,.020+rng.random()*.020,310+rng.random()*170,rng.uniform(-.32,.32)); t+=rng.uniform(.11,.35)
for t in np.arange(39.1,43.3,.53):knock(t,.039,940,-.38)
for t in [49.03,50.24,51.45,57.93]: knock(t,.13,148,-.21);knock(t+.036,.043,302,-.21)
for t in [65.1,66.95,68.45,71.77,74.46,77.08]:knock(t,.061,513,.23)
out=pathlib.Path(__file__).resolve().parents[1]/'foley.mp3'
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','72k',str(out)],input=(a.astype('float32')).tobytes(),check=True)
