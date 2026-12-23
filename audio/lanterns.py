"""The Lantern Makers • a 68-second original instrumental for Kiki.
Time is in quarter notes at 120 bpm. Render with NumPy, SciPy and ffmpeg.
"""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
import subprocess
from pathlib import Path
sr=32000
rng=np.random.default_rng(616)
N=sr*68
mix=np.zeros((N,2))
wet=mix.copy()
tau=np.pi*2
def lp(x,f,kind='lowpass',order=2):
    return sosfilt(butter(order,f,btype=kind,fs=sr,output='sos'),x)
def place(t,x,amp,pan=0,rev=.25,delay=0):
    j=round(t*sr/2)
    n=min(len(x),N-j)
    if n<=0:return
    a=x[:n]*amp
    a=a[:,None]*np.sqrt([1-pan,1+pan])
    mix[j:j+n]+=a
    wet[j:j+n]+=a*rev
    if delay:
        for i in range(1,5):
            start=j+int(.375*sr)*i
            n=min(len(a),N-start)
            if n>0:mix[start:start+n]+=a[:n,::-1 if i%2 else 1]*delay**i
def tone(n):return 440*2**((n-69)/12)
def fade(t,d,att,rel):return (1-np.exp(-t/att))*np.minimum(1,np.exp((d-t)/rel))
def note(t,n,instr,amp=.2,d=1,pan=0,bend=0):
    f=tone(n)
    u=np.arange(int(sr*(d*.5+{'pad':2.1,'bass':.44,'harp':2,'lead':1,'spark':1.2,'keys':2.8,'high':1.8}[instr])))/sr
    p=tau*u*f
    if instr=='spark':
        # A round square pulse with a fast filter sweep and a glassy bell in the attack.
        env=fade(u,d*.5,.002,.089)*np.exp(-u*4.3)
        p+=.43*(1-np.exp(-u*245))
        a=np.sin(p+.76*np.sin(p*2)*np.exp(-40*u))+.42*np.sin(p*2.003)*np.exp(-13*u)+.16*np.sin(p*3)*np.exp(-5*u)
        a+=.21*np.sin(p*.499)*np.exp(-2*u)+.08*np.sin(p*5.01)*np.exp(-30*u)
        place(t,np.tanh(a)*env,amp,pan,.34,.34)
    if instr=='keys':
        env=fade(u,d*.5,.005,.36)*np.exp(-u*1.55)
        a=.75*np.sin(p)+.23*np.sin(p*1.0014)+.25*np.sin(p*2.002)*np.exp(-2*u)+.16*np.sin(p*3.011)*np.exp(-4*u)+.08*np.sin(p*4.018)*np.exp(-8*u)
        place(t,a*env,amp,pan,.42)
    if instr=='pad':
        # Detuned string ensemble with slow bow lengths and an octave shimmer.
        a=0
        for shift,s in [(.995,.36),(1,.52),(1.003,.38),(2.003,.18),(3.001,.11),(3.998,.04)]:
            a+=np.sin(shift*p+rng.random()*6+.33*np.sin(tau*(.63+rng.random())*u))*s
        a*=fade(u,d*.5,.42,.32)*np.clip((d*.5+.8-u)/.8,0,1)
        place(t,a,amp,pan,.52)
    if instr=='bass':
        a=np.sin(p+.13*np.sin(p))+.24*np.sin(p*2)+.135*np.sin(p*3)*np.exp(-3*u)+.08*np.sin(5*p)*np.exp(-8*u)
        place(t,a*fade(u,d*.5,.026,.074),amp,0,.04)
    if instr=='harp' or instr=='high':
        a=np.sin(p+.11*np.sin(2*p))+.56*np.sin(2.001*p)*np.exp(-6*u)+.13*np.sin(p*3.002)*np.exp(-9*u)
        a*=np.exp(-u*(5 if instr=='high' else 3.1))*fade(u,d*.5,.0028,.19)
        place(t,a,amp,pan,.48,.28)
    if instr=='lead':
        # Airy, singing lead with little scoops and late vibrato.
        b=1+.0026*np.sin(tau*4.95*u)*np.clip((u-.17)*3,0,1)+bend*.056*np.exp(-48*u)
        p=np.cumsum(b)*tau*f/sr
        a=.64*np.sin(p+.145*np.sin(2*p))+.28*np.sin(p*1.002)+.19*np.sin(2*p+.38)+.08*np.sin(3*p)*np.exp(-4*u)
        a+=.12*np.sin(.5*p)+.03*lp(rng.normal(size=len(u)),[500,2500],'bandpass')
        place(t,a*fade(u,d*.5,.049,.126),amp,pan,.41,.19)
def swell(beat,beats,v):
    u=np.arange(int(sr*beats*.5))/sr
    for s in [-1,1]:
        a=lp(rng.standard_normal(len(u)),[350,6000],'bandpass')
        place(beat-beats,a*(np.sin(np.pi*u/beats)**4)*np.minimum(1,(beats*.5-u)*13),v,.77*s,.7)
def drum(t,k,v,pan=0):
    u=np.arange(int(sr*.54))/sr
    w=rng.standard_normal(len(u))
    if k=='kick':a=np.sin(tau*(53*u+1.54*(1-np.exp(-u*40))))*np.exp(-11*u)
    if k=='brush':a=lp(w,[1200,6700],'bandpass')*np.exp(-16*u)+.56*np.sin(188*u*tau)*np.exp(-34*u)
    if k=='tick':a=lp(w,8400,'highpass')*np.exp(-45*u)
    place(t,a*(1-np.exp(-700*u)),v,pan,.04 if k=='kick' else .21)
# The harmony opens out under a single flickering melody. A minor iv and the
# rising bass through the bridge move it into the high string answer.
chords={
'D':(38,[50,57,61,64,66,69,76]),'G':(31,[47,54,57,59,62,69,74]),
'B':(35,[47,54,57,62,66,73,78]),'A':(33,[45,52,57,61,64,71,76]),
'E':(40,[47,52,55,59,62,66,71]),'F':(30,[45,52,54,57,61,66,69]),
'g':(31,[46,50,55,58,62,64,69]),'d':(30,[50,54,57,62,64,69,74]),
'C':(37,[49,52,57,59,64,69,73]),'a':(33,[45,52,55,59,62,64,69])}
bars='D G B A G d E A B F G A D C B G E g D A G A F B E d G a D G B A D D'.split()
for j,k in enumerate(bars):
    t=4*j;root,ch=chords[k]
    loud=8<=j<16 or 20<=j<28
    if j>0:
        for i,n in enumerate(ch[:5 if j<20 else 6]):
            note(t+rng.random()*.091,n,'pad',(.073 if loud else .058)*min(1,j*.38),4 if j<32 else 5.6,(-1)**i*.47)
    if j>=2 and j<33:
        note(t,root,'bass',.212 if loud else .157,3.56 if not loud else 2.56)
        if loud:
            note(t+2.68,root+12 if j%2 else root,'bass',.128,.74)
            note(t+3.5,root+12,'bass',.103,.44)
    if j>=3 and j<=32:
        for i,n in enumerate(ch[:5]):
            note(t+i*.053,n,'keys',(.117 if not loud else .086)*(1-.08*i),3.65,-.32+.16*i)
    if 4<=j<16 or 19<=j<30:
        for i,v in enumerate([1,3,2,4,5,2,4,3]):
            if not loud and i in [1,4,6]:continue
            note(t+.5*i+.022*(i%2),ch[v],'harp',(.086 if loud else .068)*rng.uniform(.7,1.2),.56,.63*np.sin(i+j))
    if loud:
        for beat in [0,2.5] if j%2 else [0,1.75,2.5]:drum(t+beat,'kick',.29 if beat==0 else .20)
        for beat in [1.018,3.016]:drum(t+beat,'brush',.116,.12)
        for i in range(8):drum(t+i*.5+rng.uniform(0,.018),'tick',.05 if i%2 else .017,(-1)**i*.4)
    if j in (3,7,19,27):swell(t+4,3,.045)
# Lanterns flick on in clusters. Octave-doubled pulse chords with a snappy
# filter envelope. The delayed upper voices dissolve into the harp answer.
def gleam(t,voicing,length,strength):
    u=np.arange(int(sr*(length*.5+.78)))/sr
    env=fade(u,length*.5,.004,.085)*(.52+.48*np.exp(-u*7.8))
    for i,n in enumerate(voicing):
        p=tone(n)*tau*(u-.00087*(1-np.exp(-u*109)))
        color=np.exp(-u*9.6)
        a=.66*np.sin(p+.38*np.sin(p*2)*color)+.34*np.sin(p*1.004)
        a+=.24*np.sin(p*.997)+.27*np.sin(p*2.003)*color+.23*np.sin(p*3.001)*np.exp(-u*6)
        a+=color*(.11*np.sin(p*4)+.08*np.sin(p*5.01))
        place(t+i*.006,np.tanh(a)*env,[.14,.118,.108,.103,.148][i]*strength,(-1)**i*.22*(1 if i!=4 else -.25),.23,.25)
    # Bass transient is centered, with just enough octave to carry on a phone.
    p=tone(voicing[0]-12)*tau*u
    place(t,(np.sin(p)+.28*np.sin(2*p))*env,.107*strength,0,.09)
gleam(0,    [50,57,64,66,74],.56,1)
gleam(.75,  [50,57,62,66,76],.29,.74)
gleam(1.50, [49,57,61,64,73],.44,.91)
gleam(2.25, [47,54,57,62,69],.53,1)
gleam(3.25, [47,54,62,66,74],.31,.71)
gleam(4,    [43,54,57,62,71],.88,.50)
for t,n,v in [(.25,78,.15),(.5,81,.22),(1.25,69,.147),(1.75,76,.18),(2,81,.19),(2.75,66,.142),(3,78,.185),(3.75,81,.144)]:
    note(t,n,'spark',v,.27,.31*np.cos(t*3))
# The melody travels into a new register.
for j,notes in enumerate([
    [81,76,0,78,0,73,76,0,69,0,74,0,0,73,69,0],
    [71,0,74,0,78,0,0,81,0,76,78,0,74,0,69,0],
    [78,73,0,74,0,81,78,0,71,0,73,0,0,66,69,0],
    [76,0,73,0,71,0,0,69,0,73,76,0,81,0,0,0]]):
    for i,n in enumerate(notes):
        if not n:continue
        v=(.29 if i%4==0 else .195)*rng.uniform(.85,1)
        if j:note(j*4+.25*i,n,'spark',v,.32,.38*np.sin(i*1.6+j))
        if j<2:note(112+j*4+.25*i,n,'spark',.119,.36,.33*np.cos(i))
        if j and i%4==0:note(j*4+i*.25,n-12,'keys',.105,1.3,-.22)
for j in [3,7,11,15,19,23,27,31]:
    for i in range(8):
        note(4*j+2+i*.25,chords[bars[j]][1][i%6+1]+12*(i//6),'high',.075,.33,(i-4)/5)
lead=[
[(74,1.4),(76,.45),(78,2)],[(69,1.9),(0,.45),(73,.44),(74,1)],[(71,2.6),(69,.44),(66,.84)],[(69,2.7),(71,.46),(73,.46),(76,.32)],
[(78,1.5),(81,1.36),(78,.95)],[(76,1.5),(73,1.47),(69,.9)],[(71,1.4),(74,.54),(78,1.5),(76,.5)],[(73,1.5),(71,.5),(69,1.0),(73,.48),(76,.45)],
[(81,2.45),(78,.46),(76,.94)],[(73,2.9),(69,.48),(73,.44)],[(74,1.41),(78,.5),(81,.93),(85,.96)],[(83,2.48),(81,.48),(78,.96)],
[(79,1.5),(78,.5),(76,.94),(71,.93)],[(70,1.45),(69,.48),(67,1.95)],[(66,1.9),(69,.92),(74,1)],[(73,2.96),(76,.46),(81,.46)],
[(83,1.44),(81,.46),(78,.92),(74,.89)],[(76,1.5),(78,.5),(81,1.88)],[(85,1.4),(81,.5),(78,1.44),(76,.5)],[(78,2.5),(74,.49),(71,.96)],
[(79,1.5),(78,.45),(76,.96),(74,.88)],[(81,1.43),(78,.5),(76,.92),(74,.93)],[(71,1.5),(74,.5),(78,1.43),(81,.45)],[(76,2.5),(74,.46),(73,.89)],
[(74,3.6)],[],[(66,1.45),(69,.46),(73,.94),(74,.92)],[(76,1.4),(73,.5),(69,1.86)],[(74,3.5)]]
for j,bar in enumerate(lead,4):
    pos=4*j
    for n,d in bar:
        if n:
            instr='keys' if 16<=j<19 or j>=30 else 'lead'
            note(pos,n,instr,(.205 if n<80 else .168) if instr=='lead' else .255,d,.05,-.6 if d>1.3 else 0)
            if 20<=j<28:note(pos+.025,n-12,'lead',.088,d,-.28)
        pos+=round(d*2)/2
for i,n in enumerate([50,57,62,66,69,76,81,86]):note(128+i*.42,n,'keys' if i<5 else 'spark',.124-i*.006,3.2,.52-i*.15)
# Diffuse stereo reverb with a short pre-delay, then a gentle soft knee.
for j in range(2):
    ts=np.arange(sr*4)/sr
    ir=rng.standard_normal(sr*4)*np.exp(-2.05*ts)*np.clip((ts-.022)*29,0,1)
    ir=lp(ir,[180,5700],'bandpass')
    ir/=np.linalg.norm(ir)
    mix[:,j]+=fftconvolve(wet[:,j]+.21*wet[:,1-j],ir)[:N]
    mix[:,j]=lp(mix[:,j],31,'highpass')
t=np.arange(N)/sr
mix=np.tanh(mix*1.06)
mix*=np.clip((68-t[:,None])/3,0,1)**1.65
mix*=.12/np.sqrt(np.mean(mix**2))
print('dBFS RMS / peak',20*np.log10(np.sqrt(np.mean(mix**2))),20*np.log10(np.max(np.abs(mix))))
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','128k','src/radio/lanterns.mp3'],input=mix.astype('<f4').tobytes(),check=True)
