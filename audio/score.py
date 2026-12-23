"""Clover Burrow original score and offline mix.
Run python3 audio/score.py with NumPy, SciPy, FluidSynth 2, TimGM6mb and FFmpeg.
The country cue also uses npm or PORCH_SAMPLES (see porch.py).
Only the finished stereo performances are needed by build.py.
"""
import os
os.environ['OMP_NUM_THREADS']='1'
os.environ['OPENBLAS_NUM_THREADS']='1'
import sys, math, random, ctypes as C, subprocess
from pathlib import Path
import numpy as np
from scipy import signal as dsp
from scipy.ndimage import uniform_filter1d
SR=32000
OUT=Path(__file__).resolve().parent.parent/'src/radio'
OUT.mkdir(exist_ok=True)
lib=C.CDLL('libfluidsynth.so.3')
I,P,S=C.c_int,C.c_void_p,C.c_char_p
def bind(name,t,*args):
    f=getattr(lib,name)
    f.restype=t
    f.argtypes=list(args)
    return f
settings=bind('new_fluid_settings',P)()
setnum=bind('fluid_settings_setnum',I,P,S,C.c_double)
setint=bind('fluid_settings_setint',I,P,S,I)
setnum(settings,b'synth.sample-rate',SR)
setnum(settings,b'synth.gain',.38)
for k in ['threadsafe-api','reverb.active','chorus.active']:
    setint(settings,('synth.'+k).encode(),0)
synth=bind('new_fluid_synth',P,P)(settings)
font=bind('fluid_synth_sfload',I,P,S,I)(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)
assert font>=0
select=bind('fluid_synth_program_select',I,P,I,I,I,I)
cc=bind('fluid_synth_cc',I,P,I,I,I)
tune=bind('fluid_synth_pitch_bend',I,P,I,I)
on=bind('fluid_synth_noteon',I,P,I,I,I)
off=bind('fluid_synth_noteoff',I,P,I,I)
silence=bind('fluid_synth_all_sounds_off',I,P,I)
reset=bind('fluid_synth_system_reset',I,P)
write=bind('fluid_synth_write_float',I,P,I,P,I,I,P,I,I)
def pitch(p):
    if not isinstance(p,str):return int(p)
    n=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)[p[0]]
    return 12*(int(p[-1])+1)+n+{'':0,'#':1,'b':-1}[p[1:-1]]
def db(v):
    return 10**(v/20)
def filt(x,hi,lo):
    return dsp.sosfilt(dsp.butter(2,[hi,lo],btype='bandpass',fs=SR,output='sos'),x,axis=0).astype('f')
def fold(x,sz):
    y=x[:sz].copy()
    y[:len(x)-sz]+=x[sz:]
    return y
def events_to_audio(events,program,sz):
    silence(synth,-1)
    reset(synth)
    assert select(synth,0,font,0,program)==0
    cc(synth,0,7,105)
    cc(synth,0,91,0)
    cc(synth,0,93,0)
    lead=round(SR*.35)
    end=sz+lead+3*SR
    out=np.zeros((end,2),'f')
    last=0
    for tm,prio,fn,args in sorted(events+[((end-lead)/SR,5,None,())],key=lambda a:(a[0],a[1])):
        pos=max(0,min(end,lead+round(SR*tm)))
        if pos>last:
            assert write(synth,pos-last,out.ctypes.data,last*2,2,out.ctypes.data,last*2+1,2)==0
            last=pos
        if fn:fn(synth,0,*args)
    return np.roll(fold(out.mean(axis=1),sz),-lead)
class Part:
    def __init__(self,s,name,pg,vol,pan,hi,lo,room,echo):
        self.s=s;self.name=name;self.pg=pg;self.vol=vol;self.pan=pan
        self.events=[];self.hi=hi;self.lo=lo;self.room=room;self.echo=echo
    def note(self,bar,q,p,d,v,delay=0,slide=0,vib=0):
        f=self.s.when
        t=f(bar,q)+delay
        l=f(bar,q+d)-f(bar,q)
        k=pitch(p)
        assert 0<k<128 and l>0
        v=max(6,min(121,round(v+self.s.r.uniform(-3.8,3.8))))
        self.events.extend([(t,3,on,(k,v)),(t+l,0,off,(k,))])
        if slide or vib:
            for a in np.arange(0,l,.009):
                cents=slide*max(0,1-a/.142)**1.8+vib*min(1,a*3.4)*math.sin(33*a)
                self.events.append((t+a,2,tune,(int(8192+40.96*cents),)))
            self.events.append((t+l,1,tune,(8192,)))
    def rake(self,bar,q,notes,d,v,spread=.014):
        for i,p in enumerate(notes):self.note(bar,q,p,d,v-abs(1-i)*2,spread*i)
    def phrase(self,bar,line,v,style,transpose=0):
        q=0
        for item in line.split():
            name,_,dur=item.partition(':')
            d=float(dur or 1)
            if name!='_':
                grace=name.startswith('^')
                slide=name.startswith('~')
                k=pitch(name.lstrip('~^'))+transpose
                timing=self.s.r.uniform(-.011,.012)
                if style in ('fiddle','pipes','whistle'):
                    if grace:
                        upper=next(n for n in range(k+1,k+4) if n%12 in [2,4,6,7,9,11,0])
                        self.note(bar,q,upper,.18,v-12,timing-.046)
                    accent=6 if q==0 else 3 if q==3 else -4
                    self.note(bar,q,k,d*(.96 if style!='fiddle' or d>1 else .83),v+accent,timing,-30 if slide else 0,12 if style=='fiddle' and d>=2 else 0)
                elif style=='keys':
                    self.note(bar,q,k,d*(.89 if d>1 else .82),v+(4 if q==0 else 0),timing)
                else:
                    self.note(bar,q,k,d*.979,v,timing,vib=8 if d>1 else 0)
            q+=d
        assert abs(q-self.s.beats)<.001,(bar,line,q)
class Song:
    def __init__(self,name,bars,beats,seconds,seed,swing=0,rubato=False):
        self.name=name;self.r=random.Random(seed);self.noise=np.random.default_rng(seed)
        self.beats=beats;self.bars=bars;self.seconds=seconds
        self.tracks=[]
        self.swing=swing
        lengths=[]
        for j in range(bars):
            scale=1
            if rubato:
                scale=1+.024*math.cos(j*1.4)+(.092 if j%8==7 else -.02)
                if j in (bars-2,bars-1):scale+=.083
            weights=[1.04,1.04,.96,.94,1,1.02] if rubato else [1+swing*(-1)**i for i in range(beats)]
            lengths.extend([seconds*scale*w for w in weights])
        self.grid=np.cumsum([0]+lengths)
        self.size=round(self.grid[-1]*SR)
        self.perc=np.zeros(self.size+SR*2,'f')
    def when(self,bar,q):
        i=bar*self.beats+q
        if i<0:return i*self.seconds
        if i>=len(self.grid)-1:return self.grid[-1]+(i-len(self.grid)+1)*self.seconds
        n=int(i)
        return self.grid[n]+(i-n)*(self.grid[n+1]-self.grid[n])
    def part(self,name,program,volume,pan,high=70,low=9400,room=.14,echo=0):
        a=Part(self,name,program,volume,pan,high,low,room,echo)
        self.tracks.append(a)
        return a
    def hit(self,bar,q,kind,v):
        sr=SR
        start=max(0,round(sr*(self.when(bar,q)+self.r.uniform(-.007,.01))))
        t=np.arange(int(sr*.54))/sr
        a=self.noise.normal(size=len(t))
        if kind=='step':
            s=np.sin(math.tau*(58*t+1.35*(1-np.exp(-t*43))))*np.exp(-14*t)+.18*filt(a,460,1700)*np.exp(-105*t)
        if kind in ('skin','rim'):
            f=92 if kind=='skin' else 198
            s=(np.sin(math.tau*(f*t+.64*(1-np.exp(-t*48))))+.41*np.sin(math.tau*f*1.57*t))*np.exp(-t*17)
            s+=.73*filt(a,88,3100)*np.exp(-65*t)
        if kind=='brush':
            s=filt(a,930,8200)*(.42*np.exp(-24*t)+.37*np.exp(-((t-.068)/.083)**2))
            s+=.14*np.sin(math.tau*188*t)*np.exp(-30*t)
        if kind=='sand':
            s=filt(a,4400,11100)*np.exp(-42*t)
        if kind=='tick':
            s=(np.sin(math.tau*763*t)+.38*np.sin(math.tau*1171*t))*np.exp(-88*t)+.5*filt(a,1600,7400)*np.exp(-80*t)
        self.perc[start:start+len(t)]+=v*s*np.minimum(1,t*750)
    def render(self,roomtime,air,drive=1):
        sr=SR;sz=self.size
        main=np.zeros((sz,2),'f');send=np.zeros_like(main)
        for tr in self.tracks:
            if not tr.events:continue
            x=events_to_audio(tr.events,tr.pg,sz)
            x=filt(x,tr.hi,tr.lo)
            levels=np.sqrt(np.mean(x[:len(x)//3200*3200].reshape(-1,3200)**2,axis=1))
            rms=np.percentile(levels[levels>max(levels)*.05],69)
            assert rms>1e-6,tr.name
            x*=db(tr.vol)/rms
            side=np.array([math.sqrt(1-tr.pan),math.sqrt(1+tr.pan)],'f')
            main+=x[:,None]*side
            send+=x[:,None]*side*tr.room
            if tr.echo:
                echo=filt(x,430,3800)
                for i in [1,2]:
                    main[:,i%2]+=np.roll(echo,round(sr*self.seconds*i*1.5))*tr.echo*(.34**(i-1))
            print(self.name,tr.name,len(tr.events),round(float(abs(x).max()),3),flush=True)
        if np.any(self.perc):
            perc=fold(self.perc,sz)
            main+=perc[:,None];send+=.1*perc[:,None]
        # Dark stereo room with a short predelay. Fold reverb into the next downbeat.
        for ch in (0,1):
            t=np.arange(round(sr*roomtime))/sr
            ir=filt(self.noise.normal(size=len(t)),160,5600)
            ir*=np.exp(-6.7*t/roomtime)*np.clip((t-.021)*80,0,1)
            ir/=np.linalg.norm(ir)
            for i,g in [(.031,.25),(.053,.21),(.088,.16)]:ir[round(sr*i)+ch*51]+=g
            wet=dsp.oaconvolve(send[:,ch]*.74+send[:,1-ch]*.38,ir)
            main[:,ch]+=fold(wet,sz)
        # A light, common tape wobble, preserving stereo phase and the exact loop length.
        t=np.arange(sz,dtype='f')
        pos=t+4.7*np.sin(t*(math.tau*round(sz/sr*.52)/sz))+1.3*np.sin(t*(math.tau*round(sz/sr*2.03)/sz))
        for ch in (0,1):main[:,ch]=np.interp(pos,t,main[:,ch])
        main=filt(main,38,air)
        levels=np.sqrt(uniform_filter1d(np.mean(main*main,axis=1),round(sr*.19),mode='wrap').clip(min=1e-9))
        main/=np.maximum(1,levels[:,None]/.109)**.52
        main=np.tanh(main*drive*1.56)
        main*=min(.88/np.max(abs(main)),.123/np.sqrt(np.mean(main**2)))
        dest=OUT/(self.name+'.mp3')
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:','-c:a','libmp3lame','-b:a','112k','-write_xing','1','-metadata','artist=Clover Burrow',str(dest)],input=main.astype('<f').tobytes(),check=True)
        print('Mixed',self.name,sz,round(sz/sr,3),'s',round(float(abs(main).max()),3),round(float(np.sqrt(np.mean(main**2))),4),flush=True)

def country():
    from porch import render
    render(sys.modules[__name__])

# D Mixolydian, compound duple. Each return of the A strain changes the
# lead instrument, ornaments and accompaniment.
jigA=[
 ('D','^D4:2 A4 F#4 E4 D4'),('G','G4 B4 G4 ^D4:2 G4'),
 ('D','~A4:2 F#4 D4 F#4 A4'),('C','^C5:2 B4 G4 E4 C4'),
 ('D','D4 F#4 A4 ^D5:2 A4'),('G','B4 A4 G4 D4 G4 B4'),
 ('C','C5 B4 A4 G4 E4 C4'),('D','^D4:3 _:2 A3')]
jigB=[
 ('D','^D5:2 A4 F#4 A4 D5'),('C','E5 D5 C5 ^G4:2 C5'),
 ('G','^B4:2 D5 G5 F#5 E5'),('D','D5:2 A4 ^A4:2 F#4'),
 ('Bm','~B4:2 F#4 B4 D5 F#5'),('G','G5:2 F#5 E5 D5 B4'),
 ('C','C5 E5 G4 ^C5 B4 A4'),('D','D5:3 _:1 A4 D5')]
jigC=[
 ('Bm','F#4:2 B4 ^D5:2 B4'),('A','C#5:2 A4 E4 A4 C#5'),
 ('G','^B4:3 A4 B4 D5'),('D','A4:3 _:2 F#4'),
 ('G','G4:2 D4 G4 A4 B4'),('Em','^E5:2 D5 B4 G4 E4'),
 ('C','E4 G4 C5 B4 A4 G4'),('A','A4:2 E4 C#4:2 A3')]
folkChords={'D':(38,[50,57,62,66,69]),'G':(31,[50,55,59,62,67]),'C':(36,[48,55,60,64,67]),
    'A':(33,[52,57,61,64,69]),'Bm':(35,[50,54,59,62,66]),'Em':(40,[52,55,59,64,67])}
def highlands():
    s=Song('jig',48,6,20/99,719)
    fiddle=s.part('bow',110,-20.6,-.16,174,7200,.29)
    pipes=s.part('chanter',109,-23.4,.18,184,5650,.4)
    whistle=s.part('tin whistle',77,-25,.33,290,6400,.39,.06)
    drone=s.part('low reeds',70,-28.5,.11,70,2100,.24)
    harp=s.part('clarsach',46,-23.9,-.33,109,9300,.29)
    pluck=s.part('backbeat',25,-26,.46,185,7100,.14)
    bass=s.part('plucked cello',45,-22.6,-.03,44,3200,.13)
    for section,line in enumerate([jigA,jigA,jigB,jigC,jigB,jigA]):
        for bar,(ch,m) in enumerate(line):
            i=8*section+bar
            root,shape=folkChords[ch]
            if section==1 and bar==7:m='F#4 E4 D4 F#4 A4 C5'
            if section==2 and bar==7:m='D5:3 A4 F#4 D4'
            if i==47:m='^D4:4 _:2'
            if section in [0,1,4,5]:
                fiddle.phrase(i,m,79 if section!=4 else 72,'fiddle')
            if section in [2,4]:
                pipes.phrase(i,m,73 if section==2 else 65,'pipes')
            if section==3:whistle.phrase(i,m,79,'whistle')
            elif section in (1,5) and bar in (1,3,5,6):
                whistle.phrase(i,m,57,'whistle',12)
            if section==2 or section==3:
                fiddle.note(i,0,shape[2],2.92,52,vib=8)
                fiddle.note(i,3,shape[1],2.95,55,vib=9)
            if section in (0,5) and bar in (0,2,4):
                pipes.note(i,0,'A3',2.8,47)
                pipes.note(i,3,'D4',2.84,50)
            if bar%2==0 and section!=3:
                drone.note(i,0,'D3',11.96,63)
                drone.note(i,0,'A3',11.94,53)
            bass.note(i,0,root,2.43,80)
            if i!=47:bass.note(i,3,root+7,1.72,68,.011)
            for q,j in enumerate(([0,2,3,1,3,4] if bar%2 else [0,2,4,3,1,2])):
                if (section not in [1,3] and q in (2,4)) or (i==47 and q>2):continue
                harp.note(i,q,shape[j]+(12 if section==3 and j>1 else 0),2.68,78 if q in [0,3] else 65,.012)
            if section==3 or i==47:continue
            pluck.rake(i,1,shape[1:4],1.15,70,.009)
            pluck.rake(i,4.04,shape[2:5],1,61,.011)
            s.hit(i,0,'skin',.176)
            s.hit(i,3,'skin',.128)
            if bar!=7:
                s.hit(i,2,'rim',.047);s.hit(i,4,'tick',.063)
                if section in (1,2,4,5):
                    s.hit(i,5,'rim',.067)
                    for q in [0,1,3,4]:s.hit(i,q,'sand',.026 if q%3==0 else .049)
            elif section in (1,2,4):
                for q in (3,4,4.5,5):s.hit(i,q,'rim',.067)
    s.render(2.07,8200,1.08)

# In the waltz the opening tune migrates between the right hand, clarinet,
# bowed strings and high celesta. The trio goes to C minor.
waltzA=[
 ('Eb','G5:3 F5 Eb5 Bb4'),('Gd','D5:2 Bb4:3 G4'),
 ('Cm','C5 Eb5 G5:2 F5 Eb5'),('Bb','D5:4 _:1 Bb4'),
 ('Ab','C5:3 Bb4 Ab4 C5'),('Eg','Bb4 G4 Eb4:2 G4 Bb4'),
 ('Fm','Ab4:2 G4 F4 C5 Ab4'),('Bb7','F4:3 _:1 F5 D5')]
waltzReply=[
 ('Eb','G5:3 Bb5 G5 Eb5'),('G7','D5:2 B4:2 G4 B4'),
 ('Cm','C5 D5 Eb5:2 G5 Eb5'),('Db','Ab5:3 F5 Db5 Ab4'),
 ('Ab','Eb5:2 C5:2 Ab4 C5'),('Bdim','D5:2 F5:2 Ab5 F5'),
 ('Bb7','G5 F5 Eb5 D5 C5 D5'),('Eb','Eb5:5 _')]
waltzB=[
 ('Cm','G4:2 C5:3 D5'),('Ab','Eb5:3 C5 G4 Ab4'),
 ('Fm','F4:2 Ab4 C5 F5 Eb5'),('G7','D5:4 G4 B4'),
 ('Cm','C5:2 Eb5 G5 C6 Bb5'),('Fm','Ab5:2 G5 F5 C5 Eb5'),
 ('D7','D5:2 C5 A4 F#4 A4'),('G7','G4:4 _:2')]
waltzC=[
 ('Ab','Ab4:2 C5:2 Eb5:2'),('Bb7','D5:2 F5:2 Ab5:2'),
 ('Eg','G5:3 Eb5 Bb4 G4'),('Cm','C5:3 G4 C5 D5'),
 ('Ab','Eb5:2 Ab5 G5 F5 Eb5'),('F','C5:2 A4:2 F4 A4'),
 ('Bb','Bb4 D5 F5:2 D5 Bb4'),('Bb7','Ab4:2 F4:2 _:2')]
waltzFinal=[
 ('Eb','G5:3 F5 Eb5 Bb4'),('Gd','D5:2 Bb4:3 G4'),
 ('Cm','C5 Eb5 G5:2 F5 Eb5'),('Eb7','Bb5:4 Ab5 G5'),
 ('Ab','F5:2 Eb5:2 C5 Ab4'),('Abm','Cb5:3 Eb5 Ab5 F5'),
 ('Bb7','G5 F5 Eb5 D5 Bb4 D5'),('Eb','Eb5:4 _:2')]
keys={
 'Eb':(39,[55,58,63]),'Gd':(38,[55,58,62]),'Cm':(36,[55,60,63]),
 'Bb':(34,[53,58,62]),'Ab':(32,[51,56,60]),'Eg':(31,[51,55,58]),
 'Fm':(41,[53,56,60]),'F':(41,[53,57,60]),'Bb7':(34,[50,56,60]),
 'G7':(31,[53,55,59]),'D7':(38,[54,57,60]),'Db':(37,[53,56,61]),
 'Bdim':(35,[53,56,62]),'Eb7':(39,[55,58,61]),'Abm':(32,[51,56,59])
}
def waltz():
    s=Song('waltz',40,6,30/88,811,rubato=True)
    piano=s.part('piano',0,-19.2,.05,55,6100,.315)
    left=s.part('piano left',0,-23.8,-.14,52,4600,.243)
    clar=s.part('clarinet',71,-23,-.24,140,5600,.41)
    strings=s.part('chamber strings',48,-26.2,.15,123,6200,.355)
    cello=s.part('cello',42,-25.7,.19,75,3800,.305)
    pizz=s.part('pizzicato',45,-27,-.32,65,5200,.18)
    cel=s.part('celesta',8,-29.2,.35,280,7050,.46)
    for i,(ch,m) in enumerate(waltzA+waltzReply+waltzB+waltzC+waltzFinal):
        bass,shape=keys[ch];n=i//8;b=i%8
        if n==2:clar.phrase(i,m,66,'legato',-12)
        else:piano.phrase(i,m,[62,69,60,64,57][n]+(4 if b in [2,4] else 0),'keys')
        if n in (1,3) and b<7:
            clar.note(i,0,shape[2],3.9,55)
            clar.note(i,4,shape[1],1.9,50)
        if (n==0 and b in (1,3,7)) or (n==4 and b in (0,2,5,7)):
            cel.note(i,0,pitch(m.split()[0].split(':')[0])+12,3.6,54,.02)
        if n==2:
            for q,j in enumerate([0,1,2,1,2,1]):
                piano.note(i,q,shape[j]+12,1.31,49+(b%4)*2,delay=.016)
        left.note(i,0,bass,4.42 if i==39 else 2.42,65 if n in (1,3) else 57)
        if i==39:left.rake(i,.05,shape,4.65,53,.029)
        elif n!=2:
            left.rake(i,2,shape,1.59,48,.009)
            left.rake(i,4,shape[1:]+[shape[0]+12],1.23,43,.012)
        if i>=4 and i!=39:
            cello.note(i,0,bass+12,3.76 if b!=7 else 5.6,53,vib=6)
            if b!=7:cello.note(i,4,keys[(waltzA+waltzReply+waltzB+waltzC+waltzFinal)[i+1][0]][0]+12,1.84,42)
        if n in (1,2,3) or (n==4 and b<6):
            strings.rake(i,0,[shape[0]+12,shape[1]+12,shape[2]+12],5.95,43+(8 if b in (2,5) else 0),.014)
        if 7<i<16 or 24<=i<32:
            pizz.note(i,0,bass+12,1,68)
            pizz.note(i,2,shape[1],1,57)
            pizz.note(i,4,shape[2],1,53)
    s.render(2.62,8300,1.15)

# A short fourth cue actually played by the family in a music room.
def jam():
    guitar={'G':(31,[50,55,59,64]),'C':(36,[52,55,59,64]),'D7':(38,[50,57,60,66])}
    s=Song('jam',8,8,30/148,433,.07)
    bow=s.part('fiddle',110,-20,-.28,190,7300,.21)
    pick=s.part('banjo',105,-21,.27,130,7200,.18)
    low=s.part('bass',32,-23,-.06,45,2200,.12)
    for i,(ch,m) in enumerate([
        ('G','G4 B4 D5 B4 ^G4:2 D4 G4'),('C','E4 G4 C5:2 E5 D5 C5 G4'),
        ('G','G4 B4 D5 B4 G4 D4 G4 B4'),('D7','A4:3 F#4 D4 E4 F#4 A4'),
        ('G','B4:2 G4 B4 D5 G5 D5 B4'),('C','C5:2 A4 G4 E4 G4 C5 E5'),
        ('D7','D5 A4 C5 A4 F#4 D4 E4 F#4'),('G','G4:3 D4 G4:2 _:2')]):
        root,shape=guitar[ch]
        bow.phrase(i,m,76,'fiddle')
        for q,j in enumerate([0,2,3,1,2,0,1,3]):
            if i==7 and q>4:break
            pick.note(i,q,shape[j]+12,1.17,73 if q%2==0 else 65)
            if q%2==0:
                s.hit(i,q,'rim' if q%4 else 'skin',.144)
                low.note(i,q,root+(0 if q%4==0 else 7),1.62,69)
            else:s.hit(i,q,'tick',.078)
    s.render(1.03,8400)
if __name__=='__main__':
    for cue in [country,highlands,waltz,jam]:
        if len(sys.argv)==1 or cue.__name__ in sys.argv[1:]:cue()

