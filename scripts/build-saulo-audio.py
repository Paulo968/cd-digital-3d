"""Render the existing BETHANY melody from night-life.js with a local GM violin.
No new melody or commercial recording. TimGM6mb (Tim Brechbill / David Bolton,
GPL-2), rendered locally using FluidSynth; existing 1882 hymn arrangement.
Requires numpy, scipy, libfluidsynth, ffmpeg and TimGM6mb.sf2.
"""
import ast, ctypes as C, pathlib, re, subprocess, tempfile
import numpy as np
from scipy import signal
ROOT = pathlib.Path(__file__).resolve().parents[1]
notes = ast.literal_eval(re.search(r'const hymn=(\[.*?\]);', (ROOT/'src/horizonte/night-life.js').read_text()).group(1))
rate=44100
intro=1.4
music_end=intro+sum(d for _,d in notes)*.79+.15
duration=music_end+6.2
f=C.CDLL('libfluidsynth.so.3')
def bind(name,restype,*args):
    fn=getattr(f,name);fn.restype=restype;fn.argtypes=args;return fn
P=C.c_void_p; I=C.c_int; D=C.c_double
settings=bind('new_fluid_settings',P)()
bind('fluid_settings_setnum',I,P,C.c_char_p,D)(settings,b'synth.sample-rate',rate)
bind('fluid_settings_setnum',I,P,C.c_char_p,D)(settings,b'synth.gain',.8)
s=bind('new_fluid_synth',P,P)(settings)
sf=bind('fluid_synth_sfload',I,P,C.c_char_p,I)(s,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)
assert sf>=0
bind('fluid_synth_program_select',I,P,I,I,I,I)(s,0,sf,0,40)
cc=bind('fluid_synth_cc',I,P,I,I,I)
cc(s,0,91,30);cc(s,0,93,0)
on=bind('fluid_synth_noteon',I,P,I,I,I);off=bind('fluid_synth_noteoff',I,P,I,I)
write=bind('fluid_synth_write_float',I,P,I,P,I,I,P,I,I)
def samples(n):
    a=np.zeros((n,2),np.float32);write(s,n,a.ctypes.data,0,2,a.ctypes.data,1,2);return a
pieces=[samples(round(rate*intro))]
for i,(p,d) in enumerate(notes):
    length=round(rate*d*.79); sustain=round(length*.92)
    on(s,0,p, 77 + (i%5)*3)
    pieces.append(samples(sustain));off(s,0,p);pieces.append(samples(length-sustain))
pieces.append(samples(round(rate*7)))
music=np.concatenate(pieces)[:round(duration*rate)]
# Soft body resonance, controlled room reflections, no orchestral additions.
music=signal.sosfilt(signal.butter(2,[160,6900],btype='bandpass',fs=rate,output='sos'),music,axis=0)
music *= .75/max(.001,np.max(np.abs(music)))
rng=np.random.default_rng(67);n=len(music);t=np.arange(n)/rate
# Fireplace: gentle low roar, tiny organic wood crackles throughout the scene.
noise=rng.standard_normal(n)
fire=signal.sosfilt(signal.butter(2,[75,480],btype='bandpass',fs=rate,output='sos'),noise)*.042
for at in np.cumsum(rng.uniform(.15,1.15,100)):
    if at>=duration-.2:break
    k=int(at*rate);length=min(int(rate*rng.uniform(.018,.065)),n-k);x=np.arange(length)/rate
    crack=rng.standard_normal(length)*np.exp(-x*100)
    fire[k:k+length]+=signal.sosfilt(signal.butter(1,[650,5300],btype='bandpass',fs=rate,output='sos'),crack)*rng.uniform(.025,.105)
# Soft fabric and footsteps as the children rise and walk.
for at in [music_end+.65,music_end+1.1,music_end+1.55,music_end+2.0,music_end+2.45,music_end+2.9]:
    k=int(at*rate);x=np.arange(int(rate*.17))/rate
    fire[k:k+len(x)]+=(np.sin(2*np.pi*92*x)*.025+rng.standard_normal(len(x))*.012)*np.exp(-x*25)
mix=music+fire[:,None]*np.array([1,.84])
fade=np.minimum(1,np.minimum(t/.15,(duration-t)/.65));mix*=fade[:,None]
mix=np.clip(mix,-.95,.95)
from scipy.io.wavfile import write as wav
with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d)/'saulo.wav';wav(p,rate,(mix*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(p),'-codec:a','libmp3lame','-b:a','96k',str(ROOT/'public/horizonte/saulo-violin-v67.mp3')],check=True)
print('intro',intro,'music_end',music_end,'duration',duration,'peak',np.max(np.abs(mix)))
