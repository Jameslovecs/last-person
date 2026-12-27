from PIL import Image,ImageDraw,ImageColor
import random, math
random.seed(123)
def box(x,y,w,h,c): d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def poly(p,c):d.polygon(p,'#'+c)
def shade(c,k):return ''.join('%02x'%min(255,int(v*k)) for v in ImageColor.getrgb('#'+c))
im=Image.new('RGB',(600,128));d=ImageDraw.Draw(im)
for y in range(128):
 t=(y/128)**1.8
 box(0,y,600,1,'%02x%02x%02x'%(int(13+68*t),int(14+47*t),int(26+117*t)))
for i in range(195):
 x=random.randrange(600);y=random.randrange(105)
 box(x,y,1,1,random.choice(['686489','beb7ea','484864','5d5691']))
for x,y in [(31,32),(134,19),(105,53),(174,63),(389,12),(448,49),(564,17),(516,66),(68,12)]:
 box(x-1,y,3,1,'cdc5ff');box(x,y-2,1,5,'cdc5ff');box(x,y,1,1,'ffffff')
for r in range(32,10,-1):d.ellipse((493-r,30-r,493+r,30+r),fill=(20+(32-r)*2,19+(32-r)*2,40+(32-r)*4))
d.ellipse((482,19,504,41),'#fff6cb');d.ellipse((488,16,507,35),'#372c61')
for i in range(50):
 x=random.choice([random.randrange(150),random.randrange(430,600)]);y=random.randrange(49,105)
 for j in range(5):box(x+random.randrange(-18,15),y+j*2,random.randrange(10,52),2,'514484' if y>70 else '342e60')
for a,c,l in [(0,'40387b','7465bd'),(1,'292658','4e4388'),(2,'171831','292753'),(3,'0d0e16','0d0e16')]:
 y=90
 for x in range(600):
  if x%2==0:
   edge=abs(x-300)/300
   y=int(111+9*a-edge**1.6*(48-4*a)+edge*(11*math.sin(x*.054+a*3)+5*math.cos(x*.133+a)+3*math.sin(x*.26))+random.randrange(2))
  box(x,y,1,130,c)
  if a<3:box(x,y,1,random.randint(1,4),l)
  if a>=2 and random.random()<.27:
   h=int(edge**3*random.randrange(5,35))+3
   for j in range(h):
    w=int((j%max(3,h//3)+j)*.15)
    box(x-w,y-h+j,1+2*w,1,c)
im.save('public/sky.png')
letters={'L':[96]*5+[127]*2,'A':[62,127,99,127,127,99,99],'S':[63,127,96,62,3,127,126],'T':[255,255,24,24,24,24,24],'P':[126,127,99,127,126,96,96],'E':[127,127,96,126,96,127,127],'R':[126,127,99,126,124,110,103],'O':[62,127,99,99,99,127,62],'N':[99,115,123,127,111,103,99]}
im=Image.new('RGBA',(84,8));d=ImageDraw.Draw(im)
x=0
for ch in 'LAST PERSON':
 if ch==' ':x+=4;continue
 lime=x>34
 for offset in (1,0):
  for y,row in enumerate(letters[ch]):
   for k,b in enumerate(format(row,'08b' if ch=='T' else '07b')):
    if b=='1':box(x+k,y+offset,1,1,('5b902f' if lime else '9191ab') if offset else ('b0fa55' if lime else 'faf9ff'))
 x+=9 if ch=='T' else 8
im.crop(im.getbbox()).save('public/title.png')
# skin, hair, clothing, background, details
rows="""ffbf8c fff2da 826053 6687b8 wild moustache
edac77 43312c 252638 9270ad bald specs stubble
dc8853 2d2023 a7dafa 407e83 fade beard stripes
ffbe93 ffce6d dd405d b56077 long bangs lips
ebb080 59342c 262938 6477aa suit swoop
c47c42 291c22 f4b126 a46143 bald beard jersey
efb074 252025 f9f5e2 9976bd bangs
ffb582 c45921 335088 498784 straw beard
ac5b3d 211921 ffffff 577bae afro band
ffbf89 39241e 202638 9a7158 long
c78054 211c22 e13938 557c97 fade jersey
efaa7b 292333 22232b 8763a8 bob shades
d08e61 29232c 8e3643 577e7e afro specs
ffbd8e 93482d 496194 996c87 swoop specs
e19c61 21191b dcc993 627bb0 bun flowers lips
f1bc84 624937 483144 896396 suit moustache
9e523c 241c22 f4ebdf 4c8273 bald moustache jersey
f6b47b f2d896 342f39 587da6 long lips
ffc697 292123 934639 91624f long beard
edb07a 513526 367abc 81628c swoop
eeab77 251e1d 343946 51847c suit moustache bowler
efa679 342326 344766 b16765 bun
9b5033 26191d 5c4393 507bae afro lips jersey
ffbc83 c4aa82 875231 667d93 long beard cap"""
for i,row in enumerate(rows.splitlines()):
 s,h,c,b,*f=row.split();k='1a1423';m=shade(s,.78);v=shade(s,.59);a=shade(h,.65);u=shade(h,1.22)
 im=Image.new('RGB',(44,36));d=ImageDraw.Draw(im)
 for j in range(36):box(0,j,44,1,shade(b,.83+j/95))
 for j in range(26):box(random.randrange(44),random.randrange(36),random.randrange(1,4),2,shade(b,1.15))
 def oval(x,y,w,r,color,outline=None):
  d.ellipse((x-w,y-r,x+w,y+r),'#'+color,outline=('#'+outline if outline else None))
 def hair(x,y,w,r):
  oval(x,y,w,r,a,k);oval(x-1,y-1,w-2,r-2,h)
 if 'long' in f or 'bob' in f:
  hair(22,18,14,16 if 'long' in f else 13)
  for x in [10,12,31,33]:box(x,16,1,13,u)
 if 'bun' in f:hair(26,6,6,6)
 if 'wild' in f or 'afro' in f:
  for j in range(17):
   x=22+int(14*math.cos(j*.26-.48));y=15-int(11*math.sin(j*.26-.48))
   hair(x,y,random.randint(4,6),random.randint(3,5))
 # shoulders
 for j in range(8):
  w=[6,10,12,14,15,16,16,17][j]
  box(22-w,28+j,w*2+1,1,k);box(23-w,28+j,w*2-1,1,shade(c,.63));box(24-w,28+j,w+4,1,c)
 box(17,24,11,7,k);box(18,25,9,6,v);box(18,29,7,2,m)
 box(18,31,9,1,k)
 if 'jersey' in f or 'stripes' in f:
  for x in [11,29]:box(x,31,3,6,'fff7e3' if i!=16 else 'ee3941')
 if 'suit' in f:
  poly([(16,28),(28,28),(22,37)],'eeeeff');box(21,31,3,5,'922937')
 if i==1:box(16,29,13,5,c)
 if 'bald' not in f:hair(22,14,12,11)
 for x in [11,33]:oval(x,19,2,3,m,k)
 oval(22,17,11,13,v,k);oval(22,16,10,12,m);oval(20,16,8,11,s)
 box(15,12,12,7,s);box(16,20,10,5,s)
 if 'bald' not in f:
  for x in [12,30]:box(x,11,3,5,a)
  oval(22,8,10,4,a);oval(21,7,9,4,h)
  if 'swoop' in f or 'fade' in f:
   hair(20,7,10,5);box(15,4,8,1,u);box(13,5,5,1,u)
  if 'bangs' in f:
   for x in range(13,32,3):box(x,8,3,random.randrange(4,8),h)
  if 'wild' in f:oval(22,11,7,4,s)
 else:
  box(17,7,4,1,shade(s,1.15));box(15,8,2,1,shade(s,1.15))
 if 'beard' in f or 'stubble' in f:
  col=a if 'beard' in f else '766058'
  for j in range(9):
   w=[9,9,9,8,8,7,6,5,3][j];box(22-w,j+21,2*w+1,1,col)
   if j<5:box(16,21+j,12,1,s)
   for x in range(22-w,23+w,2):
    if j>4 or abs(x-22)>6:box(x,j+21,1,1,h if 'beard' in f else m)
 for x in [17,26]:
  box(x-2,14,5,1,a if i!=0 else '887466');box(x-2,15,5,1,m)
  box(x-2,17,5,2,'fff3db');box(x-1,16,3,4,k);box(x-1,16,1,1,'ffffff')
  if 'lips' in f:box(x-3,16,6,1,k)
  if 'specs' in f or 'shades' in f:
   oval(x,18,4,4,k if 'shades' in f else None,k) if 'shades' in f else d.ellipse((x-4,14,x+4,22),outline='#'+k)
   box(11,16,3,1,k);box(30,16,4,1,k);box(21,17,2,1,k)
 box(21,19,1,3,m);box(21,21,3,1,v);box(19,24,6,1,'722e28')
 if 'lips' in f:box(19,24,6,2,'bd253a')
 if 'moustache' in f or 'beard' in f:
  box(18,22,8,1,h);box(17,23,4,1,h);box(23,23,4,1,h)
  if i==0:box(16,24,3,2,h);box(25,24,3,2,h)
 if i==20:box(20,22,4,2,k)
 if 'straw' in f or 'bowler' in f or 'cap' in f:
  z=['d89b3c',k,'70362c'][[7,20,23].index(i)]
  oval(22,9,12,8,z,k);box(11,8,23,2,'9c4923' if i==7 else '322533');box(5,10,34,3,k);box(6,10,32,2,z)
 if 'band' in f:box(10,10,25,3,'fff6e1')
 if 'flowers' in f:
  box(19,14,6,1,k)
  for x in range(12,34,5):oval(x,6,3,3,'e0314e',k);box(x,5,2,2,'ffb831')
 if i not in [0, 1, 6, 7, 11, 12, 14, 15, 18, 20, 21, 23]: im.save('public/%d.png'%i)
