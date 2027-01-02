"""Build the original Estação 07 soundtrack from the project's existing voices.
Requires Python 3, NumPy and ffmpeg. No internet sources, music or new dialogue.
"""
import base64
import re
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 32000
DURATION = 23.16
rng = np.random.default_rng(7066)
mix = np.zeros(round(DURATION * SR), dtype=np.float64)

def add(at, values, gain=1):
    i = round(at * SR)
    n = min(len(values), len(mix) - i)
    if n > 0:
        mix[i:i+n] += values[:n] * gain

def time(duration):
    return np.arange(round(duration * SR)) / SR

def envelope(t, attack, release):
    return np.minimum(1, t / max(attack, .001)) * np.minimum(1, np.maximum(0, (len(t)/SR-t)/max(release,.001)))

def filtered_noise(duration, high=900, low=200):
    t = time(duration)
    raw = rng.normal(0, 1, len(t))
    freqs = np.fft.rfftfreq(len(t), 1/SR)
    spectrum = np.fft.rfft(raw)
    weight = (freqs**2/(freqs**2+low**2)) / (1+(freqs/high)**4)
    x = np.fft.irfft(spectrum*weight, n=len(t))
    return x / max(np.sqrt(np.mean(x*x)), .001)

def voice(name, at, target):
    src = (ROOT/'src/horizonte'/f'{name}-voice.js').read_text()
    clip = base64.b64decode(re.search(r'=\s*["\']([A-Za-z0-9+/=]+)["\']',src)[1])
    pcm = np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','pipe:0','-ar',str(SR),'-ac','1','-f','f32le','pipe:1'],input=clip),dtype='<f4').astype(float)
    pcm -= np.mean(pcm)
    rms = np.sqrt(np.mean(pcm*pcm))
    # Soft peak compression raises the very quiet alien without hard clipping.
    pcm = np.tanh(pcm*target/max(rms,1e-6)/.79)*.79
    pcm *= envelope(time(len(pcm)/SR)[:len(pcm)], .012, .025)
    add(at,pcm)
    print(name, 'duration', round(len(pcm)/SR,3), 'rms', round(np.sqrt(np.mean(pcm*pcm)),4), 'peak',round(np.max(np.abs(pcm)),4))

# Subtle nonverbal crowd chatter: short breathy, voiced grains with no words.
# Duck it during both original lines to keep the question and response clear.
for i in range(55):
    at = float(rng.uniform(.15,22.7))
    if 2.65 < at < 10.15:
        continue
    duration = float(rng.uniform(.17,.56))
    t = time(duration)
    pitch = rng.uniform(105,230)
    phase = 2*np.pi*(pitch*t + rng.uniform(-28,26)*t*t)
    vocal = np.sin(phase)*.5 + np.sin(2*phase)*.22 + np.sin(3*phase)*.1
    breath = filtered_noise(duration,1250,380)*.34
    react = 1.4 if at>10.3 else .75
    add(at,(vocal+breath)*envelope(t,.06,.11)*(0.048*react))
# Leaves and subtle open-air movement, no rain.
for at,d in [(1.45,.9),(2.1,.42),(13.0,1.15),(15.25,.55)]:
    t=time(d);add(at,filtered_noise(d,2400,570)*envelope(t,.09,.2)*.014)
# Camera shutter, lens adjustments and startled nonverbal gasps.
for at in [.85,2.23,5.82,10.75,12.20,14.15,16.1,19.2,21.05]:
    t=time(.11);add(at,filtered_noise(.11,4400,1100)*np.exp(-t/.021)*np.minimum(1,t/.002)*.074)
for at in [10.55,11.22,12.48,17.8,21.1]:
    t=time(.39);add(at,filtered_noise(.39,1750,320)*envelope(t,.06,.16)*.022)
# Presence of the saucer, magnetic beam and fly-away: inharmonic motor sweeps,
# not a musical track. Each starts at the scene's exact timeline cue.
def motor(at,d,f0,f1,level,mod):
    t=time(d);progress=t/d
    freq=f0+(f1-f0)*progress**1.15
    ph=2*np.pi*np.cumsum(freq)/SR
    wobble=.75+.25*np.sin(2*np.pi*mod*t)
    tone=(np.sin(ph)*.62+np.sin(ph*1.63+.13*np.sin(2*np.pi*mod*t))*.24+np.sin(ph*3.07)*.13)*wobble
    whoosh=filtered_noise(d,1100,150)
    add(at,(tone*.83+whoosh*.17)*envelope(t,.22,.38)*level)
motor(10.35,2.1,48,124,.25,5.2)
motor(12.45,5.1,135,186,.22,11.3)
motor(17.95,3.55,104,310,.28,8.1)
# Bright, brief nonmusical charge on beam ignition.
t=time(.58);add(12.45,np.sin(2*np.pi*(420*t+660*t*t))*envelope(t,.035,.30)*.12)
# Original authorized recordings, normalized independently for intelligibility.
voice('reporter',2.9,.155)
voice('alien',6.45,.195)
# Keep full timeline and headroom for mobile speakers. Limit peak only if needed.
peak=np.max(np.abs(mix))
if peak>.65:
    mix *= .65/peak
output=ROOT/'public/horizonte/station-07-v66.mp3'
output.parent.mkdir(parents=True,exist_ok=True)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','64k',str(output)],input=mix.astype('<f4').tobytes(),check=True)
print('Mix length',len(mix)/SR,'peak',round(float(np.max(np.abs(mix))),3),'bytes',output.stat().st_size)
