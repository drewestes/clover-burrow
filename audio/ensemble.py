"""Three little Music room performances. Run python3 -B audio/ensemble.py."""
from score import Song, SR, OUT, filt
import numpy as np
import subprocess


def guitar():
    # A four-bar porch lick in G. Let the top two open strings ring.
    s = Song('guitar', 4, 8, .25, 2206, swing=.055)
    g = s.part('steel string', 25, -16, -.06, 83, 9800, .19)
    for bar, (low, shape, answer) in enumerate([
        (43, [50, 55, 59, 62, 67], [62, 64, 67]),
        (48, [52, 55, 60, 62, 67], [67, 64, 62]),
        (50, [57, 60, 62, 66], [64, 62, 57]),
    ]):
        g.note(bar, 0, low, 2.7, 88, .035)
        g.rake(bar, 1, shape, 1.72, 69, .011)
        g.rake(bar, 2.9, shape[::-1][:3], 1.3, 61, .013)
        g.note(bar, 4, low + 7, 1.7, 76)
        for i, note in enumerate(answer):
            g.note(bar, 5+i, note, .94, 77-4*i)
    g.rake(3, 0, [43, 47, 50, 55, 59, 67], 6.4, 77, .029)
    s.render(1.04, 10800)


def drums():
    s = Song('drums', 4, 8, .25, 117)
    for bar in range(3):
        for q in range(8):
            s.hit(bar, q, 'sand', .09 if q%2 else .154)
        for q in ([0, 3, 4] if bar == 0 else [0, 1.5, 4, 5]):
            s.hit(bar, q, 'step', .57)
        for q in (2, 6):
            s.hit(bar, q, 'rim', .24)
            s.hit(bar, q, 'brush', .45)
        if bar == 1:
            for q in (3.5, 7.5):
                s.hit(bar, q, 'brush', .21)
    for q, skin in enumerate(['rim', 'rim', 'skin', 'skin', 'step']):
        s.hit(3, q, skin, .3 + .066*q)
        s.hit(3, q, 'brush', .29)
    t = np.arange(SR)/SR
    s.perc[-3*SR:-2*SR] += .41*filt(s.noise.normal(size=SR),4200,13000)*np.exp(-6*t)
    s.render(1.17, 11800, 1.5)


def bleat():
    # Breathy attack, nasal onset, open vowel and a little wobble in the jaw.
    r = np.random.default_rng(2102)
    t = np.arange(int(.97*SR))/SR
    tau = 2*np.pi
    def curve(vals):
        return np.interp(t, *zip(*vals))
    jaw = tau*(8.7*t + 1.6*t*t + .082*np.sin(t*15))
    pulse = np.sin(jaw)
    pitch = curve([(0,154),(.056,227),(.118,279),(.205,252),(.42,260),(.73,218),(.84,179),(.94,119)])
    pitch *= 1 + .048*pulse + .014*np.sin(t*126) + .009*r.normal(size=len(t))
    phase = tau*np.cumsum(pitch)/SR
    mouth = curve([(0,0),(.045,.1),(.13,1),(.42,.83),(.61,.98),(.84,.49),(.9,0)])
    mouth = mouth*(1+.12*pulse)
    sound = 0
    for num in range(1,33):
        hz = pitch*num
        level = .18/num**1.2
        for f,width,energy in [(325,110,.17),(395+345*mouth,130,.53),
                               (1120+410*mouth,185,.51),(2640,265,.29),(3940,365,.12)]:
            level += energy*np.exp(-.5*((hz-f)/width)**2)
        sound += level*np.sin(phase*num+num*.17)/num**.46
    air = filt(r.normal(size=t.size),600,5100)
    sound += .057*air+.048*np.sin(phase*.5)
    env = curve([(0,0),(.024,.13),(.058,.27),(.14,.91),(.3,1),(.59,.81),(.72,.78),(.87,.18),(.94,0)])
    sound = np.tanh(1.4*sound)*env*(.7+.29*pulse+.09*np.sin(jaw*2))
    sound *= .15 / np.sqrt(np.mean(sound**2))
    assert np.abs(sound).max() < .97
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),
                    '-ac','1','-i','pipe:','-c:a','libmp3lame','-b:a','96k',str(OUT/'bleat.mp3')],
                   input=sound.astype('<f').tobytes(),check=True)


if __name__ == '__main__':
    guitar()
    drums()
    bleat()
