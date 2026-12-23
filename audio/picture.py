"""The Beast of Briar Hollow. Original 75-bar woodland mazurka and Foley.
Each bar lasts two seconds. Cue times are shared with the drawings in briar.js.
Run from the game directory with python3 audio/picture.py.
"""
import json
from pathlib import Path
from score import Song, SR, filt, dsp, np, math

s=Song("briar",75,6,1/3,713)
bow=s.part("rosined fiddle",40,-22,-.14,156,6540,.34)
alto=s.part("viola responses",41,-28,.34,122,4900,.32)
bass=s.part("bowed bass",42,-23,-.1,48,3900,.20)
reed=s.part("wooden pipe",77,-25,.22,205,6700,.30,.065)
wire=s.part("hammered strings",15,-26,.38,173,6500,.26,.058)
lute=s.part("plucked lute",24,-25,-.40,128,5770,.18)
pluck=s.part("pizzicato",45,-25,.08,65,4700,.19)
strings=s.part("string choir",48,-29,.15,70,6300,.48)
bells=s.part("celesta",8,-27,.40,115,6300,.3,.09)
horn=s.part("horn",60,-28,-.21,61,4000,.35)
choir=s.part("wordless choir",52,-27,-.02,134,4500,.54)
# The shadow has a semitone turn and a rising fifth. Fern plays the
# same figure in D major, with a different second and third.
harmony={
 'd':(38,50,57,62,65),'D':(38,50,57,62,66),'C':(36,48,55,60,64),
 'Bb':(34,46,53,58,62),'g':(31,43,50,58,62),'G':(31,43,50,59,62),
 'F':(41,53,57,60,65),'Eb':(39,51,58,63,67),'a':(33,45,52,57,60),
 'A':(33,45,52,57,61),'A7':(33,45,55,61,64),'B':(35,47,54,59,62)}
# One grid cell is an eighth. + is an upper mordent, / is a slide, . is rest.
sections=[
 # 0–12. Pizzicato over the last handful of popcorn, then the old bell.
 ('d C Bb d Eb A',[
 '62 . 69 67 65 64','60 . 67 - 64 .','62 65 +70 - 69 65','/62 - 63 62 69 -','70 - 67 65 63 -','61 - 64 - 69 -']),
 # 12–24. Two tables. Leave generous rests around Gorald's responses.
 ('D G A D G A',[
 '66 - 69 71 69 66','67 71 +74 71 69 67','64 - +69 67 64 61',
 '62 . . . . .','67 71 +74 71 69 67','64 - 61 - 57 .']),
 # 24–44. The door flies open. An alarm, the price and the nod.
 ('d Bb g d Eb d g A d D',[
 '. . . . . .','58 - 65 - 62 65','67 - 69 70 69 67','65 64 65 - 69 -',
 '70 - . 63 67 70','62 - . . . .','67 - 70 69 67 62','61 - 64 - 69 -',
 '. . 57 . . .','66 - 69 - 74 .']),
 # 44–60. Dusk, tracks, carrot. The wheel complains in a low register.
 ('d C d Bb g Eb A d',[
 '/62 63 62 69 - 67','64 65 67 - 72 67','65 - 69 67 65 64','62 - 58 62 65 -',
 '67 - 62 - 70 69','67 63 62 - . .','. 61 . . 64 .','62 - . . . .']),
 # 60–76. The great beast. A little accelerando within the bar.
 ('d Eb d C Bb A d A7',[
 '62 63 62 69 67 65','70 67 63 67 70 75','74 75 74 81 79 77','76 72 67 72 76 79',
 '77 74 70 74 77 82','81 76 73 69 64 61','62 - 63 62 69 -','61 - - - . .']),
 # 76–82. No orchestra. A squeak, then a pair of glasses.
 ('d D D',['. . . . . .']*3),
 # 82–96. A woodwind plays the same turn. Who just cut what?
 ('D G D A G A d',[
 '74 76 74 81 79 78','79 74 71 74 76 79','78 . . 74 . .','76 - 73 69 . .',
 '71 - 67 . 71 .','69 . . . 61 .','62 - . . . .']),
 # 96–112. The cloak, a tug and the return of the wheel.
 ('Bb C d A7 D G A D',[
 '65 - 62 65 70 -','67 - 64 67 72 -','69 65 62 69 - 74','73 - 69 64 61 -',
 '62 . 64 66 69 .','71 - . . . .','69 - 73 76 81 76','74 76 +78 76 74 69']),
 # 112–130. Into the village. One chair saved for a friend.
 ('G A D G D g A D A',[
 '71 74 79 - 78 76','76 73 +76 81 79 76','78 74 69 66 62 -',
 '67 - 71 74 - 71','69 - 66 - 62 -','67 - 70 - . .','69 - 73 - 76 -',
 '74 - 69 66 - 69','73 - 76 79 76 73']),
 # 130–142. Feast. Cut the band off sharply at the rumble.
 ('D G A d d d',[
 '74 76 74 81 79 78','79 74 71 74 76 79','81 76 73 69 64 .',
 '. . . . . .','. . . . . .','. . . . . .']),
 # 142–150. Seconds.
 ('D G A D',['74 76 +74 81 79 78','79 74 +71 74 76 79','81 76 73 69 64 61','62 - - . . .'])
]
def melody(part,i,line,vel,offset=0):
    notes=line.split()
    assert len(notes)==6, line
    for q,p in enumerate(notes):
        if p in ['-','.']: continue
        n=int(p.lstrip('+/'))+offset
        length=1
        while q+length<6 and notes[q+length]=='-':length+=1
        grace=p.startswith('+')
        if grace:part.note(i,q,n+2,.135,vel-11,-.055)
        part.note(i,q,n,length*(.96 if length>1 else .79),vel+[1,-5,9,-3,4,-4][q],
                  s.r.uniform(-.008,.008),-68 if p.startswith('/') else 0,14 if length>1 else 0)
i=0
for changes,lines in sections:
    assert len(lines)==len(changes.split())
    for name,line in zip(changes.split(),lines):
        root,low,mid,hi,top=harmony[name]
        if not line.strip('. '):
            i+=1
            continue
        clash=30<=i<=37
        dance=i in [6,7,8,10,11,54,55,56,57,58,65,66,67,71,72,73]
        quiet=i in (9,17,20,28,29,43,46,52,61)
        last=i==74
        if i<3 or quiet:voice=pluck
        elif i in (13,14,16,18,19,21,27,51,53,59,60):voice=wire
        elif i in (25,26,47,48,49,50,61,62):voice=alto
        elif 41<=i<46 or i in (57,66,72):voice=reed
        else:voice=bow
        melody(voice,i,line,77 if clash else 70 if dance else 57 if i<22 or 41<=i<51 else 62)
        if clash:melody(alto,i,line,50,-12)
        if dance:melody(lute,i,line,57,-12)
        if i in (3,4,5,13,14,15,22,28,29,30,31,36,37,54,56,58,71,73,74):
            horn.note(i,0,low,2.3 if last else 5.5,53 if not clash else 70)
        if 29<=i<=37:
            for n in (low+12,mid+12):
                for q in ([0,3] if i in [32,33,34,35] else [0]):
                    choir.note(i,q,n,2.55 if i in [32,33,34,35] else 4.7,53 if i<31 else 72)
        if i>=3 and not (41<=i<47 or quiet or 6<=i<12):
            for n in (low,mid,top):strings.note(i,0,n,2 if last or i in (37,67) else 5.93,47 if clash or i in (62,63) else 34)
        if i>=3:
            if clash or dance:
                for q,p in enumerate([root,low,mid,low,mid,low]):
                    bass.note(i,q,p,.68 if clash else .75,67 if q in [0,2,4] else 48)
            else:
                bass.note(i,0,root,1.6 if last or quiet else 5.55,51)
        else:lute.rake(i,0,[low,mid,hi],1.9,61)
        if (i<17 or 22<=i<=26 or 30<=i<=35 or 47<=i<60 or i>=63) and not quiet and not last:
            lute.note(i,0,low,1.46,70)
            for q in [2,4]:
                lute.rake(i,q,[mid,hi,top],1.15 if dance else .84,67 if q==2 else 55,.012)
                if dance or clash:wire.rake(i,q,[hi+12,top+12],1.12,51)
        if 41<=i<46 or i in (63,64):
            for q,n in enumerate([low,mid,hi,top,hi,mid]):pluck.note(i,q,n,.72,54 if q%2 else 63)
        if i in (21,48,49,63,64,65,71,73):
            bells.note(i,0,hi+12,2.6,51)
        if 3<=i<6 or 22<=i<26 or clash or dance:
            s.hit(i,0,'skin',.182 if clash else .116)
            s.hit(i,2,'step',.15)
            s.hit(i,4,'rim',.074)
            if clash or dance:
                for q in (1.5,3,4.5,5.25):s.hit(i,q,'sand',.063 if clash else .039)
                if clash:
                    for q in (3.5,4.5,5,5.5):s.hit(i,q,'skin',.093)
        if last:
            lute.rake(i,0,[low,mid,hi,top],2,63,.037)
            bells.note(i,.08,86,2.4,52)
        i+=1
assert i==75
# A continuous, slightly beating open-fifth drone beneath the fiddle.
def wave(start,data):
    u=round(start*SR)
    s.perc[u:u+len(data)]+=data
def duration(d):return np.arange(round(d*SR))/SR
def drone(start,span,key,gain):
    t=duration(span)
    y=np.zeros_like(t)
    for hz in (key,key*1.502,key*2.004):
        a=math.tau*hz*t+.047*np.sin(math.tau*5.1*t)
        for n in range(1,10):
            y+=np.sin(a*n+n*.42)/n**1.42
    wave(start,gain*np.tanh(y*.78)*np.minimum(1,t*3)*np.minimum(1,(span-t)*2)*(1+.08*np.sin(6*math.pi*t)))
drone(5.6,6.3,146.83,.035)
drone(24.8,14.7,146.83,.041)
drone(44,31.6,146.83,.068)
drone(96,7.6,146.83,.028)
# Voiced murmurs made from formants and breath. No sampled speech.
def grunt(start,span,hz,shape):
    t=duration(span)
    pitch=hz*np.interp(t/span,[0,.15,.46,.8,1],shape)
    phase=math.tau*np.cumsum(pitch*(1+.035*np.sin(81*t)+.017*np.sin(124*t)))/SR
    throat=np.zeros_like(t)
    for n in range(1,21):
        w=hz*n
        a=(1.1*np.exp(-((w-230)/120)**2)+.63*np.exp(-((w-540)/145)**2)+
           .20*np.exp(-((w-1100)/175)**2)+.19*np.exp(-((w-2290)/380)**2))
        throat+=a*np.sin(n*phase+.7*n)/n**.66
    noise=filt(s.noise.normal(size=len(t)),380,2250)
    y=throat*(1+.2*np.sin(.51*phase))+.19*noise
    y*=np.sin(math.pi*t/span)**.72
    wave(start,.32*y/np.max(abs(y)))
for stamp,span,hz in [(17.66,.47,123),(34.1,.64,115),(39.6,.45,125),(42.95,.37,116),(55.15,.52,118),(93.03,.69,107),(105.06,.63,115),(106.3,.56,115),(139.32,.33,139)]:
    grunt(stamp,span,hz,[.81,1.15,1.03,.82,.7])
grunt(76.65,.248,437,[.87,1.37,1.62,.91,.82])
# The same strained wheel heard offstage, in the mud, then almost
# repeated by a hungry stomach. Use beating partials, rosin and a rasp.
def groan(ts,length,hz,gain,gut=False):
    t=duration(length)
    q=t/length
    f=hz*np.interp(q,[0,.17,.45,.64,.82,1],[.85,1.3,1,1.15,.8,.51])
    phase=math.tau*np.cumsum(f*(1+.081*np.sin(45*t)+.035*np.sin(94*t)))/SR
    y=sum(np.sin(n*phase+.32*np.sin(n*1.12*t))*(n**-.86) for n in range(1,16))
    grit=filt(s.noise.normal(size=len(t)),118,940)
    y=y*(1+.22*np.sin(phase*.52))+.88*grit+.33*np.sin(phase*2.02+.03)
    y=np.tanh(y)*np.sin(math.pi*q)**.73
    if gut:
        for j in range(6):
            v=t-(.07+j*.22)
            y+=.4*np.exp(-(v/.087)**2)*np.sin(math.tau*(v*(110+j*9)+372*v*v))
    wave(ts,y*gain)
for ts,hz,l,v in [(49.4,63,2.18,.145),(56.88,73,1.86,.24),(61.58,66,1.32,.19),(73.14,72,1.84,.176),(84.28,87,.97,.13),(104.67,72,1.9,.18),(135.98,67,2.01,.335)]:
    groan(ts,l,hz,v,ts>135)
def air(ts,span,gain,lo,hi):
    t=duration(span)
    wave(ts,gain*filt(s.noise.normal(size=len(t)),lo,hi)*np.sin(math.pi*t/span)**1.1)
def clack(ts,gain,base):
    t=duration(.36)
    w=sum(np.sin(math.tau*base*k*t)*np.exp(-t*f) for k,f in [(1,19),(2.37,38),(3.75,54)])
    wave(ts,w*gain*np.minimum(1,t*1600))
def hearth(ts,span):
    air(ts,span,.038,98,780)
    for j in range(round(span*8)):
        u=ts+s.r.random()*span
        clack(u,.005+.007*s.r.random(),s.r.uniform(300,810))
hearth(11.92,31);hearth(118.1,17.45)
for ts in [16.31,22.7,24.71,24.8,26.77,35.34,40.85,130.1,131.74,142.09,143.23]:
    clack(ts,.105 if ts!=24.71 else .24,152 if ts<30 else 409)
air(24.35,1.97,.175,82,1810)
air(24.73,2.41,.15,54,200)
air(43.41,10,.104,92,630);air(52,11,.084,93,1070)
for i in range(18):
    air(44+i*.399,.17,.12,83,1004)
    clack(44.04+i*.399,.034,143)
for ts in (65.11,69.26):
    t=duration(.63)
    noise=s.noise.normal(size=len(t))
    y=filt(noise,480,5200)*np.exp(-((t-.247)/.092)**2)+filt(noise,98,1400)*np.exp(-((t-.326)/.15)**2)
    wave(ts-.25,y*.213)
# Rope snap, falling twigs, cloth and the splatter as the wheel comes free.
clack(69.39,.144,483);air(69.36,.097,.63,950,7100)
for ts in [65.31,69.55,70.71,96.5,98.22,100.95,105.52,107.34,122.54,127.06]:
    air(ts,.45 if ts<95 else .87,.129,265,4030)
for i in range(10):
    clack(107.46+.067*i,.042+(.058 if i==0 else 0),s.r.uniform(129,426))
for ts in [61.08,65.12,69.31,79.35,83.08,96.46,102.5,118.25,142.19]:
    t=duration(1.37)
    chime=sum(np.sin(math.tau*f*t)*np.exp(-t*k) for f,k in [(1290,3),(1770,5),(3200,9)])
    wave(ts,(.023 if ts in [65.12,69.31,79.35] else .042)*chime*np.minimum(1,t*172))
for ts in [2.5,2.86,3.1,3.44,3.71,4.22,4.95,5.47]:
    t=duration(.19)
    wave(ts,.11*np.sin(math.tau*(730*t-131*t*t*8))*np.exp(-23*t)*np.minimum(1,600*t))
# Contact frames in the convoy. Soft earth gives way to wooden planks.
source=(Path(__file__).resolve().parent.parent/'src/briar.js').read_text()
beats=json.loads(source.split('const cartBeats=',1)[1].split(';',1)[0])
for i,ts in enumerate(beats[1:-1]):
    wood=ts>=112
    air(ts-.025,.118,.062 if wood else .098,83,1260 if wood else 810)
    clack(ts,(.056 if wood else .036)*(1-.12*(i%2)),(166 if wood else 119)+14*(i%2))

# Two swallows, then a pour back into the same bowl.
for ts,pitch in [(132.38,320),(133.28,294)]:
    t=duration(.29)
    p=pitch*np.interp(t,[0,.08,.15,.29],[.68,1.05,.8,.53])
    phase=math.tau*np.cumsum(p)/SR
    wave(ts,(.077*np.sin(phase)+.026*np.sin(2.01*phase))*np.sin(math.pi*t/.29)**2)
    air(ts,.21,.046,460,2220)
air(142.61,.57,.064,420,2500)
for j in range(9):
    t=duration(.098)
    hz=492+149*np.sin(j*7)
    wave(142.66+.061*j,.041*np.sin(math.tau*hz*t*(1+3.1*t))*np.sin(math.pi*t/.098)**2)
s.render(1.87,10100,1.02)
