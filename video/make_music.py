# Original synthesized soundtrack, 36s, 110 BPM, synced to scene cuts. No copyrighted material.
import numpy as np, wave
SR=44100; D=36.0; n=int(SR*D); t=np.arange(n)/SR; bpm=110; beat=60/bpm
out=np.zeros(n)
def add(sig,start):
    i=int(start*SR); j=min(n,i+len(sig)); out[i:j]+=sig[:j-i]
def kick():
    x=np.arange(int(.35*SR))/SR; f=120*np.exp(-x*18)+45; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*9)*.9
def hat():
    x=np.arange(int(.06*SR))/SR; return np.random.RandomState(1).randn(len(x))*np.exp(-x*70)*.12
def pluck(fr):
    x=np.arange(int(.5*SR))/SR; return (np.sin(2*np.pi*fr*x)+.4*np.sin(4*np.pi*fr*x))*np.exp(-x*6)*.16
# pad chords (Am - F - C - G), 4 beats each
chords=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]]
bar=4*beat
for b in range(int(D/bar)+1):
    c=chords[b%4]; s=b*bar
    if s>=D: break
    x=np.arange(int(min(bar,D-s)*SR))/SR
    pad=sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*.045
    env=np.minimum(1,x/.4)*np.minimum(1,(bar-x)/.4); add(pad*env,s)
    add(np.sin(2*np.pi*(c[0]/2)*x)*.22*env,s)  # bass
nb=int(D/beat)
for k in range(nb):
    s=k*beat
    if s>=3.0: add(kick(),s)            # beat drops at end of hook
    if s>=8.0: add(hat(),s+beat/2)
    if s>=8.0: add(pluck(chords[(k//4)%4][(k%4)%3]*2),s)
# riser into the beat drop + reverse hit at CTA
x=np.arange(int(3*SR))/SR; add(np.random.RandomState(2).randn(len(x))*(x/3)**2*.06,0)
add(kick()*1.1,0.0)
out/= np.max(np.abs(out))*1.1
fade=np.minimum(1,(D-t)/1.5); out*=fade
w=wave.open('music.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
