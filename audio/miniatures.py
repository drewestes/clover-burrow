"""Short solo arrangements for the upright in Clover Burrow.
Run from the project root. Produces the rendered performances and a key
timeline from the very same notes, so the players can follow the music.
"""
import json
from score import Song, OUT, on

keys=[]
def finish(s):
    s.render(1.24,10500)
    # Quantize only the visual cues. Preserve the pianist's timing in the mix.
    keys.append(dict(seconds=round(s.size/32000,3), hands=[
        [[int(round(t*1000)),a[0]] for t,_,fn,a in sorted(p.events,key=lambda ev:ev[0]) if fn==on]
        for p in s.tracks]))

def piano(s):
    return (s.part('left',0,-19,-.15,48,8240,.18),s.part('right',0,-18,.12,48,9780,.19))

def chopsticks():
    s=Song('chopsticks',9,6,.268,287,swing=.027)
    left,right=piano(s)
    for bar in range(8):
        pair=[(65,67),(64,67),(62,71),(60,72)][bar%4]
        for q in range(6):
            if bar==7 and q>3:break
            lo,hi=pair
            if bar==3 and q>=4:
                lo,hi=[(62,71),(64,69)][q-4]
            v=[79,58,64,73,57,61][q]+(4 if bar>3 else 0)
            d=2.9 if (bar,q)==(7,3) else .63
            dt=.008*s.r.uniform(-1,1)
            left.note(bar,q,lo,d,v,.08+dt)
            right.note(bar,q,hi,d,v+4,.085+dt+.014*s.r.uniform(-1,1))
            if bar>=4 and q%3==0:
                left.note(bar,q,[43,48,43,48][bar%4],1.3,48,.076)
    finish(s)

def ode():
    s=Song('joy',9,4,.509,1792)
    left,right=piano(s)
    # The two opening phrases in D, with an answering left hand.
    top=['F#4 F#4 G4 A4','A4 G4 F#4 E4','D4 D4 E4 F#4','F#4:1.5 E4:0.5 E4:2',
         'F#4 F#4 G4 A4','A4 G4 F#4 E4','D4 D4 E4 F#4','E4:1.5 D4:0.5 D4:2']
    lower=['D3 A3 D4 A3','A2 E3 C#4 E3','B2 F#3 G2 B3','D3 A3 A2 C#4',
           'D3 A3 D4 F#3','F#2 A3 B2 E3','G2 B3 D3 A3','A2 E3 D3 A3']
    for j,line in enumerate(top):
        right.phrase(j,line,[68,66,70,58,76,74,69,62][j],'keys')
        for q,n in enumerate(lower[j].split()):
            if j==7 and q==3:break
            left.note(j,q,n,1.94 if q%2==0 else 1.06,48 if q%2==0 else 43)
    left.rake(7,2,['F#3','A3'],1.92,48)
    finish(s)

def morning():
    s=Song('morning',9,6,.358,1875,rubato=True)
    left,right=piano(s)
    # Two statements of the opening theme, flute register then oboe register.
    theme=['B5 G#5 F#5 E5 F#5 G#5',
           'B5 G#5 F#5 E5 F#5:0.5 G#5:0.5 F#5:0.5 G#5:0.5',
           'B5 G#5 B5 C#6 G#5 C#6','B5 G#5 F#5 E5:3']
    melody=theme*2
    bass=['E3 B3 E4 G#4 E4 B3','E3 B3 E4 G#4 E4 B3','G#3 B3 E4 A3 C#4 E4',
          'B2 F#3 A3 E3 B3 E4','E2 B2 E3 G#3 E3 B2','C#3 G#3 C#4 E3 G#3 C#4',
          'G#2 E3 B3 A2 E3 C#4','B2 D#3 F#3 E2 B2 E3']
    for j,line in enumerate(melody):
        right.phrase(j,line,[62,69,65,60,61,70,69,56][j],'keys',-12 if j>=4 else 0)
        for q,n in enumerate(bass[j].split()):
            left.note(j,q,n,2.91 if q%3==0 else 1.91,50 if q%3==0 else 42,.008*q)
    right.rake(7,3,['G#3','B3'],2.8,45)
    finish(s)

def butterfly():
    s=Song('kiki',13,6,.206,823,rubato=True)
    left,right=piano(s)
    lead=['A4 C5 F5 E5 D5 C5','A4:2 G4 F4:2 C5','Bb4 D5 G5 F5 E5 D5','C5:3 A4:2 G4',
          'F4 A4 C5 E5 F5 A5','G5:2 F5 E5:2 C5','D5 Bb4 G4 A4 Bb4 D5','C5:2 G4 E4:2 C4',
          'A4 C5 F5 A5 G5 F5','D5:2 F5 Bb5:2 A5','G5 E5 C5 G4 Bb4 E5','F5:6']
    for j,line in enumerate(lead):
        right.phrase(j,line,[66,55,68,58,64,71,59,64,71,71,63,55][j],'keys')
        bass,chord=[('F3','A3 C4'),('D3','F3 A3'),('G2','Bb3 D4'),('F3','A3 C4'),
                    ('F3','A3 C4'),('C3','E3 G3'),('Bb2','F3 D4'),('C3','G3 Bb3'),
                    ('F3','A3 C4'),('Bb2','D3 F3'),('C3','G3 Bb3'),('F2','F3 A3 C4')][j]
        left.note(j,0,bass,1.91 if j<11 else 5.1,58)
        if j==11:
            left.rake(j,.13,chord.split(),5.2,50)
        else:
            for q in [2,4]:left.rake(j,q,chord.split(),1.1,46 if q==2 else 38)
    finish(s)

def sapmoon():
    s=Song('maple',9,6,.388,149,rubato=True)
    left,right=piano(s)
    lead=['D5:3 B4:2 A4','G4:2 B4 E5:3','D5:2 A4 C5 B4 G4','F#4:3 _ D4 E4',
          'G4:2 A4 B4 D5 G5','F#5:2 E5 D5:2 B4','A4 C5 E5 D5:2 F#4','G4:6']
    broken=['G2 D3 B3 D4 B3 D3','E2 B2 G3 B3 E4 G3','C3 G3 E4 G4 E4 G3','D3 A3 D4 F#4 A3 C4',
            'B2 G3 B3 D4 G3 D4','E2 B2 G3 D4 B3 G3','D3 A3 C4 F#4 A3 C4','G2 D3 G3 B3 D4 G4']
    for j,line in enumerate(lead):
        right.phrase(j,line,[53,60,54,47,59,63,54,47][j],'keys')
        for i,n in enumerate(broken[j].split()):left.note(j,i,n,(6-i) if j==7 else 2.74,44 if i%3==0 else 37)
        if j in [0,1,3,5,7]:right.note(j,0,['G4','E4','','D4','','B4','','D4'][j],1.8,42)
    finish(s)

def rag():
    s=Song('jimothy',9,8,.239,514,swing=.153)
    left,right=piano(s)
    lines=['_ E5 G5:2 A5 G5:2 E5','C5:2 E5 F5 F#5 G5:2 C6',
           'B5:2 A5 G5:2 D5 F5 D5','C5 G4:2 C5 E5:2 G5:2',
           '_ A4 C5:2 F5 A5:2 G5','E5 C5:2 G4 C5 D5:2 E5',
           'F5 F#5 G5:2 B4 D5 F5 B5','C6:2 G5 E5 C5:4']
    for j,line in enumerate(lines):
        right.phrase(j,line,71+(j%2)*4,'keys')
        bass,second,chord=[('C3','G2','G3 C4 E4'),('A2','E3','G3 A3 C#4'),('G2','D3','F3 B3 D4'),
             ('C3','G2','G3 C4 E4'),('F2','C3','A3 C4 F4'),('C3','E3','G3 C4 E4'),
             ('D3','G2','F3 A3 C4'),('C3','C2','G3 C4 E4')][j]
        if j==1:chord='G3 A3 C4'
        for k,b in enumerate([bass,second]):
            left.note(j,4*k,b,1.37 if j<7 else 3.25,65)
            left.rake(j,4*k+(2 if j<7 else 0),chord.split(),.73 if j<7 else 3.13,55)
    finish(s)


if __name__=='__main__':
    chopsticks()
    ode()
    morning()
    butterfly()
    sapmoon()
    rag()
    (OUT/'keys.json').write_text(json.dumps(keys,separators=(',',':')))

