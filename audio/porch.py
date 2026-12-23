"""Peaches on the Porch. 72 bars in D, 96 bpm. Offline mix for the radio.

Run python3 audio/score.py country. The three sampled instruments are read
from PORCH_SAMPLES or downloaded into a temporary directory with npm pack.
Only the stereo mix ships. The MP3 credits the players' sample sources.
"""
import os
import random
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d

CREDIT = ('Guitar and piano samples from tonejs-instruments by Nicholaus Brosowsky '
          '(Iowa, Karoryfer, VSO2), https://github.com/nbrosowsky/tonejs-instruments '
          'under CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ '
          'Edited, retuned, filtered and mixed into an original score.')
PACKS = {'guitar-acoustic':'1.1.2', 'guitar-electric':'1.1.1', 'piano':'1.1.2'}
SR = 32000
BEAT = 60/96
BAR = 4*BEAT
N = int(72*BAR*SR)
TAU = np.pi*2

# A chord consists of the upright bass note and a guitar grip from low to high.
# Lower inversions let the bass connect the changes rather than jumping to roots.
CHORDS = {
  'D':  (38,[50,54,57,62,66]),   'D6': (38,[50,54,57,59,66]),
  'D9': (38,[50,54,60,64,69]),   'DF': (30,[42,50,57,62,66]),
  'DA': (33,[45,50,54,59,62]),
  'D2': (38,[50,54,57,62,64]),   'Ds': (38,[50,55,57,62,64]),
  'G':  (31,[43,50,55,59,67]),   'G6': (31,[43,50,55,59,64]),
  'GB': (35,[47,50,55,59,62]),   'Gm': (31,[43,50,55,58,64]),
  'Gd': (32,[44,50,53,59,62]),
  'A7': (33,[45,52,55,61,64]),   'As': (33,[45,52,55,62,64]),
  'A9': (33,[45,49,55,59,64]),
  'B':  (35,[47,54,57,62,66]),   'B7': (35,[47,51,57,59,66]),
  'E7': (28,[40,47,56,62,64]),
  'Em': (28,[40,50,55,59,64]),   'EG': (32,[44,50,56,59,64]),
  'F':  (30,[42,49,52,57,61]),   'F7': (30,[42,49,52,58,61]),
  'FA': (34,[46,52,54,58,61]),   'Am': (33,[45,52,55,60,64]),
  'BmA':(33,[45,54,59,62,66]),   'BmG':(32,[44,54,59,62,66]),
}
# Chords separated by / change at the midpoint of the bar.
CHART = """
 D2   D6        G6       D/DF     Em      A9       D6/GB     As/A7
 D    DF        G6       Gd       DA/B7   Em/A9    D6        Am/D9
 G6   G6/GB     Gm       D/DF     Em      A7       D2        As/A7
 B    F         G6       DF       Em      E7/EG    As        A9
 D6   B7        Em       A9       DF      B7       Em/A7     D6/D9
 G    Am/D9     G6       Gm       DF/B    Em/A9    D6        F7/FA
 B    BmA       BmG      G6       D/DF    Em       As        A7
 D    D9        G6       Gm       DA/B7   Em/A9    D6        D/DF
 G6   D/DF      Em       A9       B       G6       Ds/D2     As/A7
""".split()
assert len(CHART)==72
def chord(bar,q=0):
    names = CHART[bar%72].split('/')
    return CHORDS[names[0 if q<4 else -1]]

# Off-beats sit later when the players lean into the swing. Keep the exact
# downbeat of each section, but ease into the breathing spaces between them.
def at(bar,q):
    beat = (bar*8+q)/2
    swing = (.585,.603,.59,.565,.615,.599,.564,.597,.575)[int(beat//32)%9]
    f=beat%1
    return BEAT*(beat+(swing-.5)*2*min(f,1-f)) + .014*np.sin(TAU*beat/16) + .012*np.sin(TAU*beat/32)

def band(x,lo,hi):
    return signal.sosfilt(signal.butter(2,(lo,hi),fs=SR,btype='bandpass',output='sos'),x).astype('f')

def cyclic_filter(x,lo,hi):
    pad = 8192
    return band(np.concatenate((x[-pad:],x)),lo,hi)[pad:]

def place(track,second,sound):
    i=round(second*SR)%N
    n=min(N-i,len(sound))
    track[i:i+n]+=sound[:n]
    track[:len(sound)-n]+=sound[n:]

def sample_bank(root, pitch):
    samples={}
    def read(path):
        x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),
              '-t','5','-ac','1','-ar',str(SR),'-f','f32le','-']),'<f4')
        onset=np.where(abs(x)>.012*abs(x).max())[0][0]
        x=x[max(0,onset-60):].copy()
        x[:72]*=np.linspace(0,1,72)
        x[-2000:]*=np.linspace(1,0,2000)
        # Reference the first bit of body after the pick. Avoid matching peaks
        # alone, which makes a bright string disappear under the next one.
        x*=.10/np.sqrt(np.mean(x[250:6400]**2))
        return x
    for pack,version in PACKS.items():
        name='tonejs-instrument-'+pack+'-mp3'
        folder=root/name
        if not (folder/'package').is_dir():
            folder.mkdir(parents=True,exist_ok=True)
            artifact=subprocess.check_output(['npm','pack',name+'@'+version,'--silent','--ignore-scripts'],
                                             text=True,cwd=folder).strip()
            subprocess.run(['tar','-xzf',artifact,'--wildcards','package/*.mp3'],cwd=folder,check=True)
        paths={pitch(p.stem.replace('s','#')):p for p in sorted((folder/'package').glob('*.mp3'))}
        paths={k:p for k,p in paths.items() if 40<=k<=78}
        with ThreadPoolExecutor(5) as pool:
            samples[pack]=dict(zip(paths,pool.map(read,paths.values())))
    return samples

class Session:
    def __init__(self,samples,engine):
        self.samples=samples
        self.engine=engine
        self.r=random.Random(61696)
        self.noise=np.random.default_rng(427)
        self.parts={p:np.zeros(N,'f') for p in
                    ('thumb','neck','flatpick','steel','keys','felt','bass','skin','brush')}
        self.upright=[]

    def pick(self,part,bar,q,note,length,velocity,delay=0,bend=0):
        r=self.r.uniform
        p=self.engine.pitch(note)
        electric=part=='steel'
        keys=part in ('keys','felt')
        bank=self.samples['piano' if keys else 'guitar-electric' if electric else 'guitar-acoustic']
        reference=min(bank,key=lambda k:abs(k-p))
        x=bank[reference]
        t=at(bar,q)
        d=at(bar,q+length)-t
        release=.24 if keys else .15 if electric else .115 if part=='flatpick' else .071
        a=np.arange(round(SR*(d+5*release)),dtype='f')/SR
        cents=(p-reference)*100+r(-2.3,2.3)
        if electric:
            # Pedal movement is independent on each string of a double stop.
            # Break up the vibrato, only letting it in once the slide lands.
            cents+=bend*np.clip(1-(a-.045)/r(.185,.29),0,1)**1.3
            cents+=r(7,14)*np.sin(TAU*r(4.15,5.05)*a+.29*np.sin(9*a))*np.clip((a-.21)*3,0,1)
            attack=min(.009,d*.025) if velocity>.41 else min(.093,d*.145)
            if bend and d>.5:
                attack=.014
                cents+=8*np.exp(-((a-.29)/.081)**2)
        else:
            cents+=bend*np.maximum(1-a/.101,0)**1.25
            attack=.003 if keys else .0013
        # Retain the acoustic attack and a different release for each note.
        pos=np.cumsum(np.exp2(cents/1200),dtype='d')
        y=np.interp(pos,np.arange(len(x)),x,right=0)
        shape=(1-np.exp(-a/attack))*np.exp(np.minimum(d-a,0)/release)
        if electric:
            shape*=1+.64*np.minimum(1,a/.72)
            # The direct pickup is blended with a bright, sustained string.
            # Keep the pick on single notes, roll it off when playing a pad.
            phase=pos*TAU*440*2**((reference-69)/12)/SR
            over=np.zeros(len(a))
            for h in range(1,14):
                strength=np.sin(h*.46)*np.cos(h*.133)/(h**.86)
                over+=strength*np.sin(phase*h*(1+.000011*h*h))*np.exp(-a*(.76+.16*h))
            y=.66*y+.120*over
            y+=.36*band(y,1320,4950)
        elif part=='thumb':
            shape*=np.exp(-a*r(.83,1.26))
        elif part=='neck' and d<.235:
            shape*=np.exp(-a*3)
        else:
            shape*=1-.12*np.exp(-a/.012)
        # Vary touch, not just gain. A lightly played note has a rounder edge.
        warmth=np.clip((1-velocity)*.48+.05+r(-.075,.075),0,.63)
        y+=warmth*(signal.lfilter([.22],[1,-.78],y)-y)
        if not keys and not electric:
            # Reinstate a little unpitched finger / winding texture under the note.
            size=min(len(y),round(.083*SR))
            noise=band(self.noise.normal(size=size),1250,8400)
            scratch=(1-np.exp(-1100*a[:size]))*np.exp(-99*a[:size])
            y[:size]+=noise*scratch*(.064 if part=='neck' else .024)
            y+=.37*band(y,1870,8150)
        if part=='flatpick':
            velocity*=.8 if p>=70 else .86 if p>=66 else 1
        place(self.parts[part],t+delay+r(-.009,.011),y*shape*velocity*r(.91,1.07))

    def brush(self,i,amount):
        if amount==0:return
        # One hand sweeps the head in arcs. The other pats it on two and four.
        rng=self.noise
        r=self.r.uniform
        for q in (0,4):
            t=at(i,q)+r(-.009,.005)
            u=np.arange(round(SR*.49))/SR
            felt=(np.sin(TAU*(55*u+.97*(1-np.exp(-61*u))))+.25*np.sin(TAU*113*u))*np.exp(-13*u)
            felt+=.35*band(rng.normal(size=len(u)),110,1245)*np.exp(-55*u)
            place(self.parts['skin'],t,felt*(1-np.exp(-360*u))*amount*(.17 if q==0 else .13))
            u=np.arange(round(SR*1.36))/SR
            arc=band(rng.normal(size=len(u)),620,4930)
            arc*=np.sin(np.pi*u/1.36)**1.7*(1+.26*np.sin(TAU*u*4.9))
            place(self.parts['brush'],t-.14,arc*.005*amount*r(.68,1.12))
            u=np.arange(round(SR*.52))/SR
            tap=band(rng.normal(size=len(u)),670,8500)*np.exp(-23*u)
            tap+=.18*np.sin(TAU*r(175,201)*u)*np.exp(-28*u)
            tap+=.21*band(rng.normal(size=len(u)),1130,7950)*np.exp(-((u-.08)/.084)**2)
            place(self.parts['brush'],at(i,q+2)+r(.012,.033),tap*(1-np.exp(-280*u))*amount*r(.037,.053))

            # A light ride outlining the skip, with plenty of missing strokes.
            for b in ([0,2,3] if (8<=i<22 or 32<=i<46 or 56<=i<62) else [2]):
                if b==3 and ((i+q//4)%3==0 or i==45):continue
                length=r(.11,.23) if b==2 else r(.26,.45)
                grain=band(rng.normal(size=len(u)),5150,12300)
                for h in (3110,3813,4168,4700,5011,5855,7331):
                    grain+=.068*np.sin(TAU*r(.994,1.006)*h*u+r(0,TAU))
                grain*=np.exp(-u*4.3/length)*(1-np.exp(-u*800))
                ride=.65 if b==3 else 1 if b==2 else .8
                place(self.parts['brush'],at(i,q+b)+r(-.009,.019),grain*ride*amount*.017)

    def fret(self,i,q,up):
        # A quiet changing resonance from a finger moving along a wound string.
        u=np.arange(round(.162*SR))/SR
        wind=band(self.noise.standard_normal(len(u)),1240,5750)
        phase=TAU*np.cumsum((880+up*335*(u-.08)/.08)*(1+.11*wind))/SR
        y=(.39*np.sin(phase)+.14*np.sin(phase*1.92)+wind)
        y*=np.sin(np.pi*u/.162)**2*(.70+.3*np.cos(TAU*35*u))
        place(self.parts['neck'],at(i,q)-.152,y*.009)

    def bass(self,i,level):
        if not level:return
        r=self.r.uniform
        k=chord(i)[0]
        k2=chord(i,4)[0]
        following=chord(i+1)[0]
        if k==k2:
            k2=k+(7 if k<=34 else -5)
            if CHART[i] in ('DF','GB','BmG','BmA','Gd'):k2={30:33,35:38,32:35,33:35}[k]
        def pluck(q,n,d,v):
            t=at(i,q)+r(-.013,.009)
            self.upright.extend([(t,3,self.engine.on,(n,round(level*v+r(-2,2)))),
                                 (t+at(i,q+d)-at(i,q),0,self.engine.off,(n,))])
        walking = {
            14:[38,37,35,34], 15:[33,36,38,30], 18:[31,34,36,37],
            22:[38,33,35,36], 32:[38,37,36,34], 33:[35,39,42,41],
            34:[40,38,35,34], 35:[33,37,35,31], 36:[30,33,38,36],
            37:[35,39,42,41], 38:[40,35,33,37], 39:[38,36,33,30],
            44:[30,33,35,33], 45:[28,31,33,37], 47:[30,33,34,37],
            60:[33,38,35,39], 61:[40,38,33,37],
        }
        if i in walking:
            for b,n in enumerate(walking[i]):pluck(b*2,n,1.74,82 if b%2==0 else 75)
        elif i in (0,1,2,3,25,27,31,48,49,50,51,64,65,68,69,70):
            pluck(0,k,6.7,84)
        else:
            walk=i in (5,7,9,11,13,17,21,26,28,40,51,54,57,59,63,67,71)
            pluck(0,k,r(2.83,3.46),84)
            pluck(4,k2,1.65 if walk else r(2.48,3.42),79)
            if walk:pluck(6,following+(1 if k2>following else -1),1.61,71)

    def guitar(self,i,style,level):
        r=self.r.uniform
        for q in (0,4):
            _,f=chord(i,q)
            thumb=f[0] if q==0 or f[0]>=50 else f[1]
            if f[0]>=50 and q==4:thumb=45
            def roll(offset,strings,vol,duration,spread=.018):
                for j,x in enumerate(strings):
                    self.pick('neck',i,q+offset,f[x],duration,level*vol*(1-j*.043),j*spread)
            if style=='chop':
                roll(0,[0,1],.33,r(1.1,1.65))
                if (i,q) in ((13,4),(17,0),(21,4),(35,4),(42,0),(45,4),(59,4)):
                    roll(1,[1,2,3,4],.33,2.24,.027)
                elif (i,q) in ((8,0),(14,4),(20,0),(39,4),(41,0),(57,0)):
                    roll(2,[2,3],.27,1.35,.022)
                else:
                    roll(2,[1,2,3,4] if (i+q//4)%3==0 else [1,2,3],.38,r(.84,1.14),.015)
                if (i+q//4)%4==1:roll(3,[4,3],.18,.58)
            elif style=='open':
                if q==0:
                    roll(0,[0,1,2,3],.48,5.4,.043)
                    if i%2:roll(3,[4],.37,3.1)
                else:
                    roll(0,[1,2],.35,3.7,.048)
                    roll(1 if i%2 else 2,[3+(i//2)%2],.42,1.94)
            else:
                # Alternating thumb under syncopated upper strings.
                self.pick('thumb',i,q,thumb,1.79,.69*level)
                self.pick('thumb',i,q+2,f[1 if thumb!=f[1] else 0],1.27,.49*level)
                move=(i*2+q//4)%7
                if move in (1,4,6):
                    roll(0,[3],.49,2.6)
                    roll(2,[2,3] if move==4 else [2],.31,1.63)
                    if move==6:roll(3,[4],.35,1.61)
                elif move in (0,3):
                    roll(1,[2],.46,2.33)
                    roll(2,[3,4] if move==0 else [3],.45,1.42)
                else:
                    roll(1,[3,2],.43,1.67)
                    roll(3,[2 if move==5 else 4],.40,1.4)

    def phrase(self,part,start,text,vol):
        """Pitches with lengths in swung eighths. Plus joins two strings.
        A tilde bends up a tone, a caret a semitone. Dots are rests.
        Leave the unfinished part of a bar empty for the other player.
        """
        for i,line in enumerate(text.split('|'),start):
            q=0
            for token in line.split():
                name,_,dur=token.partition(':')
                d=float(dur or 1)
                if name!='.':
                    length=d*(.97 if part=='steel' else .92 if d>1 else .89)
                    v=vol*(1.01 if q%2==0 else .88)*(.97 if d==1 else 1)
                    if name.startswith('('):
                        # A piano hammer falling across a neighbouring key.
                        name=name[1:]
                        self.pick(part,i,q,self.engine.pitch(name.split('+')[-1])-1,.23,.42*v,-.066)
                    pitches=name.split('+')
                    for j,p in enumerate(pitches):
                        bend=-200 if p.startswith('~') else -100 if p.startswith('^') else 0
                        delay={'steel':.012,'flatpick':.013,'keys':.024}[part]+.012*j
                        self.pick(part,i,q,p.lstrip('~^'),length,v*(.69 if j<len(pitches)-1 else 1),
                                  delay,bend)
                q+=d
            assert q<=8 and i<72,(i,line,q)

    def arrange(self):
        # Change the size of the little band every few phrases. Parts have
        # distinct accents and rests, even under echoes of the opening tune.
        for i in range(72):
            section=i//8
            g,b,d,p=[
                (.91,.85,.51,0), (.83,.96,.80,.24), (.77,.99,.90,.19),
                (.92,.86,.48,.31),(.91,1,.96,.18),(.86,1,.78,.24),
                (.85,.87,.31,.39),(.86,.99,.85,.29),(.92,.86,.42,.10)
            ][section]
            if i in (0,1,2,3,23,30,31,47,48,49,50,51,55,68,69,70,71):d=0
            if i in (0,1,2,3,48,49,68,69,70,71):b=0
            style='chop' if 8<=i<22 or 32<=i<46 or 56<=i<62 else (
                   'open' if i in (6,7,22,23,26,27,30,31,46,47,*range(48,52),54,55,66,67) else 'pick')
            self.guitar(i,style,g)
            self.bass(i,b)
            if i in (7,14,21,29,38,45,53,61,66): d*=.72
            if i in (10,18,41,48,58): d*=.53
            self.brush(i,d)
            if p and i not in (14,15,23,26,27,30,31,39,46,47,54,55,62,63,68,69,70,71):
                for q in ([0,4] if '/' in CHART[i] else [0]):
                    f=chord(i,q)[1]
                    hold=3.56 if '/' in CHART[i] else 5.85
                    for j,n in enumerate(f[1:4]):
                        self.pick('felt',i,q,n,hold,p*(.98-j*.04),.055+.027*j)

        def ac(i,line,v=.76):self.phrase('flatpick',i,line,v)
        def steel(i,line,v=.67):self.phrase('steel',i,line,v)
        def piano(i,line,v=.62):self.phrase('keys',i,line,v)

        # 0:00. A little upward skip and a long answer. No drums for four bars.
        ac(0,'.:2 A3 D4 ^F#4:2 E4 D4 | B3:3 . A3:2 | . D4 E4:2 G4 ^F#4 E4:2 | D4:4')
        steel(3,'.:3 A3+~F#4:4 | G3+B3:3 . B3+G4:3 | A3+E4:4',.49)
        ac(5,'.:5 C#4 E4 G4 | F#4:3 E4 D4 B3:2 | A3:3')
        piano(7,'.:3 G3+E4:2 C#4 A3',.39)

        # 0:20. The steel takes the question and bends just the inside note.
        steel(8,'. A3 D4:2 ~F#4+A4:4 | E4:2 D4:3 . A3 | B3+G4:4 . A4 ~B4:2 | B3+F4:4')
        ac(9,'.:5 F#3 A3 D4 | E4:2',.56)
        piano(11,'.:4 B3 D4 F4:2 | F#4+A4:3 . D#4+F#4:2 | E4+G4:3 F#4 E4:2 C#4 | B3 D4:4')
        steel(14,'.:2 ~F#4+A4:5 | G4:3 E4 F#4:3',.51)

        # 0:40. IV, then a borrowed minor iv. Let the piano finish the sentence.
        piano(16,'. B3 D4:2 (E4+G4:2 A4 G4 | B3+D4:3 .:2 G3 B3 D4 | E4:3 D4 Bb3:2 | A3+D4:3',.67)
        steel(17,'.:2 B3+G4:4 | Bb3+G4:5 | A3+F#4:4',.35)
        ac(19,'.:5 D4 E4 F#4 | G4:3 E4 B3 D4:2 | C#4:3 . E4:2',.66)
        steel(21,'.:5 G4 ~A4:2 | F#4:3 E4 D4:3 | A3+E4:4',.59)

        # 1:00. A quiet conversation across the den, with open spaces.
        ac(24,'B3+D4:3 . F#4:2 A4:2 | A3+C#4:3 B3 A3:3')
        piano(25,'.:5 C#4 E4 F#4 | B3+G4:4 F#4 E4:2 | D4:4',.54)
        steel(27,'.:5 A3 D4:2 | B3+E4:4 . D4 | G#3+B3:5 | A3+D4:5 | G3+C#4:3',.49)
        ac(29,'.:4 E3 G#3 B3:2 | A3:3',.50)

        # 1:20. A light four-beat walk. Piano and the acoustic trade short fills.
        piano(32,'. A3 D4 (F#4 A4:2 B4 A4 | D#4+F#4:3 . D#4 B3 | G3+B3:2 D4 E4:2 G4:2 | C#4+E4:3')
        ac(33,'.:5 F#4 D#4 B3 | E4:3',.54)
        ac(35,'.:4 C#4 B3 A3 E4 | D4:2 ^F#4:2 . D4 A3:2 | B3:2 D#4 F#4:2 A4 | G4:3 F#4 E4 C#4:2 | D4:4')
        piano(37,'.:3 B3+F#4:4 | B3+E4:3 . G3+C#4:3 | A3+D4:2 . A3 C4 E4 F#4:2',.48)

        # 1:40. Long harmony, a returning motif and a pivot through F#7.
        steel(40,'.:2 ~B3+D4:3 E4 G4:2 | A4:2 G4 E4 ~F#4:3 | B3+G4:5 | Bb3+G4:4 E4:3 | A3+F#4:4')
        piano(42,'.:5 A4 G4 D4 | E4:3',.43)
        ac(44,'.:4 B3 D4 F#4:2 | G4:2 E4 D4 C#4:3 | A3+D4:4 . A3 B3 D4 | C#4:3 A#3 F#3:2')
        steel(46,'.:2 ~F#4+A4:5 | F#4+A#4:4',.44)

        # 2:00. A descending bass line takes the tune into its relative minor.
        piano(48,'.:2 F#4:2 A4 B4:3 | D4+F#4:4 . E4 D4 | B3:3 . D4 E4:3 | G3+B3:4',.55)
        ac(51,'.:4 G3 B3 D4 E4 | ^F#4:3 A4 D4:3 | E4:2 D4 B3 G3:2',.63)
        steel(53,'.:5 B3 D4 E4 | D4+~A4:4 G4:3 | C#4+E4:4',.54)

        # 2:20. Reprise, with the answering instruments swapped.
        ac(56,'. A3 D4:2 ^F#4:2 E4 D4 | C4:3 A3 . E4 F#4:2 | B3+G4:3 . G4 A4 B4:2 | Bb4:3 G4 E4:2')
        steel(56,'.:4 ~F#4+A4:4 | E4+G4:3 | B3+D4:4 | Bb3+E4:4',.38)
        piano(59,'.:5 G3 Bb3 E4 | (D4+F#4:3 A4 D#4+F#4:3 | E4+G4:2 . B3 C#4+E4:3 | A3+D4:4')
        steel(62,'.:3 D4 ~F#4+A4:4 | F#4:3 E4 D4:3',.54)

        # 2:40. Back to fingers and wood. No final cadence or hard restart.
        ac(64,'. B3 D4:2 E4:2 D4 | A3:3 . D4:2 | G3+B3:4',.66)
        piano(65,'.:5 A3 D4 F#4 | E4:3 B3 D4:2 | C#4:4',.45)
        steel(67,'.:4 A3+E4:4 | B3+F#4:4 | B3+E4:5 | A3+D4:4',.40)
        ac(68,'.:3 A3 B3 D4:2 | G3:3 B3 E4:2 | D4:3 A3 F#3:2 A3 | G3:3 . E3 A3 C#4:2',.55)
        for i in (2,6,9,13,20,24,27,30,32,38,43,45,48,52,58,64,69,71):
            self.fret(i,0,1 if chord(i)[0]>chord(i-1)[0] else -1)
        self.parts['bass']=self.engine.events_to_audio(self.upright,32,N)

    def mix(self):
        # Trim, position, HP, LP, room send. The bass and foot are centred.
        mix={
            'thumb':    (.81,-.40, 87, 6750,.22),
            'neck':     (.73,-.4,150, 9300,.24),
            'flatpick': (.85, .12,141, 8340,.29),
            'steel':    (.81, .34,157, 7700,.43),
            'keys':     (.88,-.04,128, 6030,.29),
            'felt':     (.65, .24,151, 4260,.32),
            'bass':     (1.,  .00, 39, 2200,.09),
            'skin':     (.52, .00, 42, 1750,.08),
            'brush':    (.77, .23,220,10800,.27)
        }
        dry=np.zeros((N,2),'f')
        send=np.zeros_like(dry)
        for part,(gain,pan,lo,hi,room) in mix.items():
            x=cyclic_filter(self.parts[part],lo,hi)
            if part=='bass':
                x*=.042/np.sqrt(np.mean(x[SR*81:SR*99]**2))
            if part in ('steel','flatpick'):
                # Amp soft compression and a low-level tape slap across the room.
                x=.26*np.tanh(x/.25)
                offset=round(SR*(.146 if part=='steel' else .111))
                slap=np.roll(cyclic_filter(x,350,3050),offset)
                dry[:,0]+=slap*gain*(.194 if part=='steel' else .103)
                dry[:,1]+=np.roll(slap,433)*gain*.046
            x*=gain
            print(part,'dB rms',round(10*np.log10(np.mean(x*x)),2),'peak',round(float(abs(x).max()),3))
            for side in (0,1):
                channel=x*np.sqrt(1+pan*(2*side-1))
                dry[:,side]+=channel
                send[:,side]+=channel*room
        # Fold the room reflections onto the beginning of the tape so the
        # sustained A7 can settle under the fingerpicked opening chord.
        for side in (0,1):
            t=np.arange(round(1.98*SR))/SR
            ir=band(self.noise.normal(size=len(t)),170,5650)
            ir*=np.exp(-3.69*t)*np.clip((t-.019)*53,0,1)
            ir/=np.linalg.norm(ir)
            for when,amp in ((.015,.27),(.038,.19),(.056,.16),(.084,.09)):
                ir[round(when*SR)+side*125]+=amp
            wet=signal.oaconvolve(.73*send[:,side]+.34*send[:,1-side],ir)
            dry[:,side]+=wet[:N]
            dry[:len(wet)-N,side]+=wet[N:]
            air=dry[:,side]-signal.sosfilt(signal.butter(1,1820,fs=SR,output='sos'),dry[:,side])
            dry[:,side]=cyclic_filter(dry[:,side]+.47*air,33,12900)
        # A little bus compression. No hard limit, pumping, or end fades.
        power=np.mean(dry**2,axis=1)
        level=np.sqrt(uniform_filter1d(power,round(SR*.26),mode='wrap').clip(min=1.e-9))
        dry/=np.maximum(1,level[:,None]/.078)**.46
        dry=.70*np.tanh(dry/.55)
        dry*=min(.825/np.max(abs(dry)),.097/np.sqrt(np.mean(dry**2)))
        return dry

def encode(stereo,path,game):
    # The in-game loop points are both inside the music, clear of encoder
    # padding. Leave four MP3 frames of the opposite end on either side.
    margin=4*1152
    if game:
        stereo=np.concatenate((stereo[-margin:],stereo,stereo[:margin]))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:',
                    '-c:a','libmp3lame','-b:a','128k' if game else '256k','-write_xing','1',
                    '-metadata','title=Peaches on the Porch','-metadata','album=Clover Burrow',
                    '-metadata','comment='+CREDIT,str(path)],input=stereo.astype('<f').tobytes(),check=True)

def render(engine):
    with tempfile.TemporaryDirectory() as tmp:
        bank=sample_bank(Path(os.environ.get('PORCH_SAMPLES',tmp)),engine.pitch)
        session=Session(bank,engine)
        session.arrange()
        stereo=session.mix()
        encode(stereo,engine.OUT/'porch.mp3',True)
        master=os.environ.get('PORCH_MASTER')
        if master: encode(stereo,master,False)
