"""Original synthetic stereo wind. Rebuild with Python, NumPy, SciPy and FFmpeg."""
from pathlib import Path
import subprocess as sp,tempfile
import numpy as np
from scipy.io.wavfile import write
root=Path(__file__).resolve().parents[1]
out=root/'assets/audio'
out.mkdir(exist_ok=True)
rate=32000
n=24*rate
t=np.arange(n)/rate
q=2*np.pi*t/24
gust=.46+.25*np.sin(q-.65)+.16*np.sin(3*q-1.9)+.06*np.cos(5*q+.4)
rng=np.random.default_rng(3755)
f=np.fft.rfftfreq(n,1/rate)
def band(lo,hi):
    # Filtering on a periodic domain gives a continuous seam when looped.
    h=(1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**2)/np.sqrt(np.maximum(f,lo))
    x=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*h,n)
    return x/np.std(x)
core=band(75,430)
def air():return (.56*core+.44*band(130,950))*(.014+.020*gust)+band(760,3000)*(.0018+.0045*gust**2)
stereo=np.stack([air(),air()],axis=1)
def ff(*args):sp.run(['ffmpeg','-v','error','-y',*map(str,args)],check=True)
with tempfile.TemporaryDirectory() as d:
    wav=Path(d)/'wind.wav';write(wav,rate,np.int16(stereo*32767))
    ff('-i',wav,'-b:a','80k',out/'desert-wind.mp3')
    for src,dest,level in [('film/foley.mp3','film/desert-mix.mp3',.95),('intro/media/guide.mp3','intro/media/guide-wind.mp3',.84)]:
        ff('-i',root/src,'-stream_loop','-1','-i',wav,'-filter_complex',
           f'[1:a]volume={level},afade=t=in:st=1.2:d=1.7[w];[0:a][w]amix=inputs=2:duration=first:normalize=0',
           '-ac','2','-b:a','96k',root/dest)
