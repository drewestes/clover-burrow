"""Bake the procedural star dust and the two shaded worlds for the HD sky layer.
Run from the game directory with Python, numpy, scipy and Pillow.
Coordinates in the nebula are measured in image heights. The noise is periodic in x.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
r = np.random.default_rng(244610)
dest = Path('src')
def noise(x,y,scale,sy=None):
    # A lattice of periodic cubic B-splines. Distort it at successively smaller scales.
    nx=max(4,round(scale*2))
    ny=max(8,round(sy or scale))
    grid=r.standard_normal((ny,nx),dtype='f')
    return map_coordinates(grid,[y*ny,x*(nx/2)],mode='grid-wrap',order=3)
def fbm(x,y,n=7,start=5,rate=.6):
    out=np.zeros_like(x)
    for i in range(n):
        out+=(rate**i)*noise(x,y,start*2**i)
    return out
def sat(q):return np.clip(q,0,1)
def gauss(x):return np.exp(-x*x)
def screen(name,rgb,a=None,quality=93):
    if a is not None:rgb.append(a*255)
    t=Image.fromarray(np.clip(np.stack(rgb,axis=-1),0,255).astype('uint8'))
    t.save(dest/(name+'.webp'),quality=quality,method=6)
def gas():
    h=1440
    y,x=np.indices((h,h*2),dtype='f')/h
    x-=1;y-=.5
    A=fbm(x,y,5,3)
    B=fbm(x,y,5,4)
    u=x+.04*A;v=y+.025*B
    fog=fbm(u,v,8,6,.68)
    fog2=fbm(u+.042*fog,v+.033*fog,7,8,.64)
    dust=fbm(u-.008*fog2,v+.009*fog,7,19,.73)
    fine=fbm(u+.011*dust,v+.013*dust,5,44,.74)
    axis=y+.018+.24*np.sin(3.14159*(x+.105))+.026*A+.018*fog
    arc=axis-.04*fog+.025*dust-.014*fine
    plume=gauss(arc/.137)
    wave=sat(.51+.28*fog+.08*fog2+.06*fine)
    cuts=sat(.5+.41*dust+.16*fog+.07*fine)
    tints=.5+.5*np.cos(np.pi*(2*x+.14)+.7*A+.2*fog)
    violet=plume*(.42+wave*.7)+gauss(axis/.30)*(.18+.22*wave)
    indigo=(.36+.68*sat(.5+.3*B+.23*fog2))*(1-.56*plume)
    ray=gauss(arc/.044)*(.12+.7*wave)*(.44+.72*cuts)
    mint=gauss((axis-.088)/.113)*gauss((x+.32)/.20)*(.37+.42*B+.35*fog2+.17*fine)
    mint=np.maximum(0,mint)+gauss((axis+.043)/.072)*gauss((x-.14)/.11)*wave
    red=gauss((axis+.013)/.075)*sat(.34+.32*A+.2*fog2+.32*fog+.18*fine)*tints
    hot=gauss((arc+.018*fog2)/.025)*(.14+.86*wave**1.4)*(.1+.9*cuts)*(.45+.65*tints)
    vein=gauss((axis-.013+.018*fog2-.02*dust+.006*fine)/.017)*sat(.49+.3*fog2+.19*fine)
    depth=1-(.43*vein+.52*gauss(axis/.095)*cuts**2.3*(1-wave*.42))
    blue=gauss((arc-.022)/.102)*gauss((x-.47)/.22)*(.6+fog*.23)
    rgb=[]
    for k,(base,sea,vio,light,cyan,rose,fire,ice) in enumerate([
         (4,10,47,58,1,119,156,20),(6,25,19,64,84,33,111,73),(23,60,95,105,97,48,64,130)]):
        color=base+indigo*sea+depth*(vio*violet+light*ray+cyan*mint+rose*red+fire*hot+ice*blue)
        rgb.append(color)
    # A far spiral galaxy, built up from dust, an elliptical core, and two trailing arms.
    u=x-.29;v=y-.105
    a=u*.85-v*.527;b=(u*.527+v*.85)*2.7
    rr=np.sqrt(a*a+b*b);angle=np.arctan2(b,a)
    arms=(.5+.5*np.cos(2*angle+np.log(rr+.012)*9+.5*dust+.28*fine))**2
    galaxy=gauss(rr/.078)*(.12+arms*sat(.6+.36*fine+.22*dust))
    for k in range(3):
        rgb[k]+=galaxy*[88,97,121][k]+gauss(rr/.024)*[162,146,130][k]+gauss(rr/.009)*132
    # Hot stellar nurseries, each with a different shell of emission.
    for ux,vy,sz,col in [(-.104,-.028,.065,[137,69,23]),(-.247,.098,.075,[1,54,93]),
                         (.076,-.17,.093,[84,18,44]),(-.44,.186,.14,[55,18,5]),(.61,-.16,.15,[45,12,4])]:
        burst=gauss((np.hypot(x-ux,y-vy)+fog*.009)/sz)*(.6+.56*wave+.23*fine)
        for k in range(3):rgb[k]+=burst*col[k]
    count=150000
    xs=r.integers(0,h*2,count);ys=r.integers(0,h,count)
    light=(.17+1.7*plume[ys,xs]+galaxy[ys,xs]*2)*r.random(count)**3
    for k in range(3):
        scatter=np.zeros_like(x)
        np.add.at(scatter,(ys,xs),light*([94,105,137][k]))
        rgb[k]+=gaussian_filter(scatter,.47)
    # Stars baked at subpixel positions, plus extra little clusters near the gas.
    for j in range(6700):
        i=r.integers(13,2*h-13);z=r.integers(13,h-13)
        if j<3200 and plume[z,i]<.4:continue
        size=.28+r.random()**5*1.15
        m=np.arange(-11,12)
        d2=(m[None,:]+r.random())**2+(m[:,None]+r.random())**2
        f=np.exp(-d2/(size*size))+.16*np.exp(-d2/(size*size*12))
        color=r.choice([[255,203,140],[163,212,255],[205,223,255],[252,240,255],[183,149,255]])*(r.random()*.7+.4)
        for k in range(3):rgb[k][z-11:z+12,i-11:i+12]+=color[k]*f
    # Dark, velvet edges and a hint of film grain.
    grain=r.standard_normal(x.shape,dtype='f')*1.36
    for k in range(3):rgb[k]=rgb[k]*(1-.41*(sat(abs(y)*2)**2))+grain
    screen('dust',rgb,quality=94)
def planet(name,ice=False):
    n=780
    y,x=4.8*(np.indices((n//2,n),dtype='f')/n)-np.float32([1.2,2.4])[:,None,None]
    rad=np.hypot(x,y);z=np.sqrt(np.maximum(.00001,1-rad**2))
    # A shallow tilt reveals the undersides of the rings in front.
    angle=.245
    lat=y*np.cos(angle)-z*np.sin(angle)
    lon=np.arctan2(x,z)/np.pi
    clouds=fbm(.6*lon,lat,6,7)
    band=lat+.024*clouds+.006*fbm(lon,lat,4,18)
    haze=fbm(lon*.5,band*1.3,5,13)
    belts=.48+.17*np.sin(23*band)+.09*np.cos(66*band+1)+.12*np.sin(9*band+.4)+.1*haze+.028*np.sin(187*band)
    if ice:
        belts=sat(.4+.21*clouds+.15*haze+.18*fbm(x,y,4,3))
        palette=[[22,32,84],[42,74,139],[76,171,195],[154,237,231],[239,255,251]]
    else:palette=[[94,28,93],[173,62,103],[231,118,111],[254,171,114],[255,240,181]]
    # Negative z light produces the very slender turquoise crescent.
    lighting= (.91*x-.35*y-.44*z if ice else -.77*x-.54*y+.26*z)
    d=sat(lighting+.02)**.56
    rim=np.exp(-z*10)
    edge=np.exp(-z*3)*sat(.15+lighting+.22*z)
    rr=np.hypot(x,y/np.sin(angle))
    gap=sat((rr-1.28)*880)*sat((2.24-rr)*650)
    bands=r.random(1000)
    rings=.12+.4*np.exp(-((rr-1.55)/.2)**2)+.23*gauss((rr-1.97)/.11)+.025*np.sin(70*rr)
    rings*=.48+.52*bands[(rr*260).astype('int32')%1000]
    for a,b in [(1.79,1.86),(2.10,2.13),(1.418,1.44)]:rings*=np.where((rr>a)&(rr<b),.054,1.)
    ringValue=gap*rings*1.65
    ringValue+=gauss((rr-2.27)/.006)*.72+gauss((rr-1.92)/.009)*.51+gauss((rr-1.23)/.012)*.41
    ringValue=sat(ringValue)
    front=(y>0)|(rad>1)
    # shadow cast by globe on the far rings
    shade=sat(((x*.49-y*.86)**2+(y*1.7)**2-.7)*5)
    ringValue*=np.where((x>.28)&(y<0),.26+.74*shade,1.)
    if ice:ringValue*=0
    disc=sat((1.005-rad)*180)
    fringe=np.exp(-abs(1-rad)*24)
    alpha=sat(disc+ringValue+fringe*.75)
    rgb=[]
    for k in range(3):
        color=np.interp(sat(belts),np.linspace(0,1,5),np.asarray(palette)[:,k])
        night=[22,16,58][k]+[16,9,23][k]*belts+[39,14,24][k]*np.exp(-np.abs(lighting+.08)*5)
        base=d*color+(1-d)*night+edge*[178,149,90][k]
        base+=rim*([76,163,230][k] if ice else [138,98,79][k])*(.35+.85*sat(lighting+.1))
        halo=([123,225,255][k] if ice else [255,177,128][k])*(.25+.91*sat(lighting+.16))
        col=base*disc+halo*(1-disc)
        # Ring shadows fall across the lower hemisphere.
        if not ice:col*=1-.33*gauss((lat-.46-.08*x)/.057)*disc
        f=ringValue*front
        ring=([255,196,147][k]+(1.8-rr)*[5,82,135][k])*(.81+.28*ringValue)
        rgb.append(col*(1-f)+f*ring+(1-disc)*(1-f)*ringValue*ring*.25)
    screen(name,rgb,alpha,96)
if __name__=='__main__':
    planet('ember')
    planet('pearl',True)
    gas()
