"""Render the cardinal's phrases with a changing whistle and short woodland echoes."""
from pathlib import Path
import json
import subprocess
import numpy as np
from scipy.interpolate import PchipInterpolator as curve
from scipy.signal import butter, sosfilt

out = Path(__file__).resolve().parents[1] / 'src' / 'radio'
rng = np.random.default_rng(1804)
sr = 32000
shapes = {
    # Fundamental pitch contours in Hz, at fractions of one syllable.
    'cheer': [(0,3720),(.045,4190),(.12,4030),(.21,3360),(.35,2260),(.49,1880),(.76,1610),(.93,1500),(1,1560)],
    'sweet': [(0,1510),(.17,1470),(.42,1590),(.56,1820),(.71,2680),(.84,3770),(.93,4030),(1,3750)],
    'birdie': [(0,2480),(.125,3380),(.23,3630),(.31,3240),(.48,2220),(.65,1830),(.88,1700),(1,1650)],
    'wit': [(0,2130),(.19,2970),(.32,3360),(.43,3300),(.72,2220),(.83,2030),(1,1920)],
    'purdy': [(0,2360),(.08,3010),(.15,3810),(.22,4090),(.27,3910),(.48,2260),(.66,1700),(.88,1470),(1,1410)]
}
def syllable(name, duration, pitch):
    time = np.arange(round(duration*sr))/sr
    u = time / duration
    pitch_curve = np.array(shapes[name]).T
    hz = np.exp(curve(pitch_curve[0],np.log(pitch_curve[1]))(u))*pitch
    jitter = rng.normal(0, 1, len(hz))
    hz *= 1 + .006*np.sin(time*2*np.pi*rng.uniform(31,41)) + .006*jitter
    phase = np.cumsum(hz * (2*np.pi/sr))
    breath = sosfilt(butter(2,[1600,7000],btype='bandpass',fs=sr,output='sos'),jitter)
    voice = np.sin(phase)+.042*np.sin(phase*2+.7)+.011*np.sin(phase*3+.1)+.018*breath
    env=curve([0,.05,.17,.39,.46,.59,.78,.91,1],[0,.5,.85,.92,.80,.95,.71,.37,0])(u)
    env *= 1 + .051*np.sin(time*2*np.pi*rng.uniform(45,72)) + .018*breath
    return voice*env*np.minimum(1, (2700/hz)**.85)

measures = [
    [('cheer',0,.301,1.02),('cheer',.424,.318,1),('cheer',.859,.284,.984)]+
    [('birdie',1.240+gap,.144-i*.005,.96+.012*i) for i,gap in enumerate([0,.211,.412,.604,.784,.959])],
    [('sweet',0,.276,1.04),('sweet',.375,.304,1),('sweet',.781,.275,.98),('purdy',1.159,.252,1.02)]+
    [('wit',1.51+gap,.124-i*.006,1-i*.024) for i,gap in enumerate([0,.187,.358,.522,.68])],
    [('purdy',0,.265,1.025),('purdy',.381,.277,1.005),('purdy',.775,.24,.982)]+
    [('purdy',1.12+gap,.186-i*.008,1.016-i*.01) for i,gap in enumerate([0,.253,.486,.695,.902])]
]
beaks=[]
for n,phrase in enumerate(measures):
    song=np.zeros(int(sr*2.61))
    timing=[]
    for i,(name,start,length,pitch) in enumerate(phrase):
        start+=rng.uniform(.001,.007)
        length*=rng.uniform(.96,1.04)
        part=syllable(name,length,pitch*rng.uniform(.99,1.01))*rng.uniform(.81,1.06)
        offset=round(start*sr)
        song[offset:offset+len(part)]+=part
        timing.append([round(start*1000), round((start+length)*1000)])
    beaks.append(timing)
    mix=song.copy()
    for lag in rng.uniform(.027,.226,72):
        delay=int(sr*lag)
        mix[delay:]+=song[:-delay]*rng.uniform(-.07,.07)*np.exp(-lag*14)
    normalized=np.asarray(.91*mix/np.max(abs(mix)),dtype='<f4')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1',
                    '-i','pipe:','-c:a','libmp3lame','-b:a','96k',str(out/f'cardinal{n}.mp3')],
                    input=normalized.tobytes(),check=True)
(out/'beaks.json').write_text(json.dumps(beaks,separators=(',',':')))

