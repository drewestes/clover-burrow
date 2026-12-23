# Original bitmap face for the game menus.
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
f=FontBuilder(1000,isTTF=True)
rows="""
0 1c3663636363361c
1 0c1c3c0c0c0c0c3f
2 3e6303070e1c387f
3 3e63031e0363633e
4 060e1e36667f0606
5 7f60607e0363633e
6 1e30607e6363633e
7 7f6303060c181818
8 3e63633e6363633e
9 3e6363633f03063c
A 1c3663637f636363
B 7e63637e6363637e
C 3e6360606060633e
D 7c6663636363667c
E 7f60607c6060607f
F 7f60607c60606060
G 3e6360606f63633e
H 6363637f63636363
I 0f0606060606060f
J 1f0606060666663c
K 63666c78786c6663
L 606060606060607f
M 6363777f6b636363
N 6373737b6f676763
O 3e6363636363633e
P 7e6363637e606060
Q 3e636363636b663d
R 7e6363637e6c6663
S 3e63603e0303633e
T 7e18181818181818
U 636363636363633e
V 636363636336361c
W 636363636b7f7763
X 6363361c1c366363
Y 6666663c18181818
Z 7f03060c1830607f
a 00001e033f33331f
b 30303e333333333e
c 00001e333030331e
d 03031f333333331f
e 00001e333f30311e
f 0718183e18181818
g 00001f333333331f031e
h 30303e3333333333
i 0300030303030303
j 03000303030303031b0e
k 303033363c3c3633
l 0606060606060603
m 0000767f6b6b6b6b
n 00003e3333333333
o 00001e333333331e
p 00003e333333333e3030
q 00001f333333331f0303
r 00001e1b18181818
s 00001f301e03033e
t 0c0c1f0c0c0c0d06
u 000033333333331f
v 0000333333331e0c
w 000063636b6b7f36
x 0000331e0c0c1e33
y 000033333333331f031e
z 00003f03060c183f
! 0303030303000303
? 1e3303060c000c0c
+ 0018187e7e181800
- 0000003e3e000000
. 0000000000000303
, 000000000000030306
: 0003030000030300
% 3133060c18306343
/ 0103060c18306040
× 0000331e0c1e3300
' 0303030000000000
"""
gl={}; metrics={}; cmap={}; names=[]
def add(ch,pattern):
    name='.notdef' if not ch else 'uni%04x'%ord(ch)
    if ch:cmap[ord(ch)]=name
    names.append(name); pen=TTGlyphPen(None)
    w=max(n.bit_length() for n in pattern)
    edges=set()
    for row,n in enumerate(pattern):
        for i in range(w):
            if not n & (1<<(w-i-1)):continue
            x=i*90;y=(7-row)*90
            path=[(x,y),(x,y+90),(x+90,y+90),(x+90,y),(x,y)]
            for a,b in zip(path,path[1:]):
                if (b,a) in edges: edges.remove((b,a))
                else: edges.add((a,b))
    while edges:
        ini,curr=edges.pop()
        prev=ini;pen.moveTo(ini)
        while curr!=ini:
            vx,vy=curr[0]-prev[0],curr[1]-prev[1]
            choices=[b for a,b in edges if a==curr]
            nxt=min(choices,key=lambda b:vx*(b[1]-curr[1])-vy*(b[0]-curr[0]))
            if (vx,vy)!=(nxt[0]-curr[0],nxt[1]-curr[1]):pen.lineTo(curr)
            edges.remove((curr,nxt))
            prev,curr=curr,nxt
        pen.closePath()
    metrics[name]=((w+1)*90 if w else 360,0)
    gl[name]=pen.glyph()
add('',[0]);add(' ',[0])
for row in rows.strip().splitlines():
    ch,seq=row.split();add(ch,bytes.fromhex(seq))
f.setupGlyphOrder(names); f.setupCharacterMap(cmap); f.setupGlyf(gl);f.setupHorizontalMetrics(metrics)
f.setupHorizontalHeader(ascent=880,descent=-230)
f.setupNameTable({'familyName':'Clover','styleName':'Regular','fullName':'Clover Regular','psName':'Clover-Regular'})
f.setupOS2(sTypoAscender=880,sTypoDescender=-230,usWinAscent=880,usWinDescent=230)
f.setupPost();f.font.flavor='woff';f.save('src/clover.woff')

