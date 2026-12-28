"""Render this edition's vector A4 diploma from its bilingual annual record.
Requires Node.js 24, reportlab, PyMuPDF, fonttools, Noto Serif CJK and Liberation.
Usage: python tools/diploma.py [dist path or editions directory]
"""
from pathlib import Path
import io,json,sys,subprocess,tempfile
from math import sin,cos,pi
import fitz
from song import embed_song
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
base=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist' if Path('dist').is_dir() else '.')
r=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {record} from './records.js';console.log(JSON.stringify(record))"],cwd=base,text=True))
female=r['code']=='TBW'
asset=base/'assets'
W,H=landscape(A4)
x=W/2
paper,ink,metal,dark,pale,wash=('fcfbfe','17233d','c0a06b','876239','e5d7bc','f1eff5') if female else ('fffdf6','4c1423','bc8e4c','8a5c26','e7d4ac','f6efe1')
buffer=io.BytesIO()
c=canvas.Canvas(buffer,pagesize=(W,H))
def color(s):return HexColor('#'+s)
for a,b in [('Rom','Serif-Regular'),('It','Serif-Italic'),('San','Sans-Regular')]:
    fm.registerFont(TTFont(a,'/usr/share/fonts/truetype/liberation/Liberation'+b+'.ttf'))
def fill(f):c.setFillColor(color(f))
def pen(col,w):c.setStrokeColor(color(col));c.setLineWidth(w)
def path(points,f=None,s=None,w=.4,closed=False):
    p=c.beginPath()
    p.moveTo(*points[0])
    for pt in points[1:]:p.lineTo(*pt)
    if closed:p.close()
    if f:fill(f)
    if s:pen(s,w)
    c.drawPath(p,stroke=int(bool(s)),fill=int(bool(f)))
def ring(i,col,w):
    pen(col,w);c.rect(i,i,W-i*2,H-i*2,fill=0,stroke=1)
def loop(px,py,rad,col,width=.35,bg=None):
    pen(col,width)
    if bg:fill(bg)
    c.circle(px,py,rad,stroke=1,fill=int(bool(bg)))
zh=[]
def put(y,s,size,font='Rom',hue=ink,tracking=0,pos=x):
    if font=='Zh':
        zh.append((pos,H-y,s,size,hue))
        return
    width=fm.stringWidth(s,font,size)+tracking*(len(s)-1)
    assert width/2<min(pos,W-pos),(s,width)
    fill(hue)
    t=c.beginText(pos-width/2,y)
    t.setFont(font,size);t.setCharSpace(tracking);t.textOut(s);t.setCharSpace(0)
    c.drawText(t)
def diamond(a,b,d,col):path([(a,b+d),(a+.69*d,b),(a,b-d),(a-.69*d,b)],col,closed=True)
def bloom(px,py,size,fg,bg):
    c.saveState();c.translate(px,py);c.scale(size,size)
    if female:
        for petals,scale,offset in [(8,1,0),(6,.70,22),(5,.43,0)]:
            for k in range(petals):
                c.saveState();c.rotate(offset+360*k/petals)
                p=c.beginPath();p.moveTo(0,0);p.curveTo(-.31*scale,.43*scale,-.55*scale,scale,0,scale)
                p.curveTo(.43*scale,.95*scale,.51*scale,.46*scale,0,0)
                fill(bg);pen(fg,.034);c.drawPath(p,stroke=1,fill=1);c.restoreState()
        fill(fg);c.circle(0,0,.135,fill=1,stroke=0)
    else:
        p=c.beginPath();p.moveTo(1,.47);p.curveTo(.58,.38,.35,.4,.15,.26)
        p.curveTo(.10,.54,-.13,.48,-.16,.35);p.lineTo(-.35,.31);p.lineTo(-.16,.26)
        p.curveTo(-.48,.15,-.68,.31,-1,.49);p.curveTo(-.73,-.04,-.54,-.2,-.17,-.13)
        p.lineTo(-.48,-.77);p.lineTo(0,-.28);p.lineTo(.44,-.67);p.lineTo(.14,-.11)
        p.curveTo(.47,-.13,.71,.04,1,.47);p.close()
        fill(fg);c.drawPath(p,stroke=0,fill=1)
        for side in [-1,1]:
            c.saveState();c.scale(side,1);c.rotate(-15)
            for i in range(8):
                c.rotate(10);fill(fg);c.ellipse(-.012,-1.16,.064,-.97,fill=1,stroke=0)
            c.restoreState()
    c.restoreState()
if '--stage' in sys.argv:
 for kind in ['panel','seal','card']:
    a=kind=='panel';b=kind=='card'
    wd,ht=(1200,540) if a else ((600,345) if b else (512,512))
    W=wd
    bg='0c1941' if female else '380a17'
    fg='ffdfa2'
    buf=io.BytesIO()
    c=canvas.Canvas(buf,pagesize=(wd,ht));fill(bg);c.rect(0,0,wd,ht,fill=1,stroke=0)
    if a:
        bloom(600,400,95,fg,bg)
        put(210,r['prize'][1],100,'Rom',fg,1,600)
        put(110,'2 0 2 6',52,'Rom',fg,7,600)
        for side in [-1,1]:path([(600+side*160,127),(600+side*370,127)],s=fg,w=2.7)
    elif b:
        for j in [9,16]:pen(fg,2);c.rect(j,j,wd-j*2,ht-j*2,stroke=1)
        bloom(300,229,73,fg,bg);put(101,r['prize'][1],38,'Rom',fg,1,300);put(55,'2026',25,'San',fg,4,300)
    else:
        loop(256,256,218,fg,5);loop(256,256,205,fg,1.8)
        for j in range(60):diamond(256+189*sin(j*pi/30),256+189*cos(j*pi/30),4,fg)
        bloom(256,261,155,fg,bg)
    c.showPage();c.save();z=fitz.open('pdf',buf.getvalue());z[0].get_pixmap().save('stage'+kind+'.ppm')

 raise SystemExit(0)

fill(paper);c.rect(0,0,W,H,fill=1,stroke=0)
for i,z,w in [(14,metal,1.15),(17,ink,.45),(32,ink,.45),(34.8,metal,1.1),(40,pale,.46)]:ring(i,z,w)
for j,length in enumerate([W,H,W,H]):
    c.saveState();c.translate(*[(0,0),(W,0),(W,H),(0,H)][j]);c.rotate(j*90)
    for s in range(7):
        path([(22+(length-44)*i/1770,24.5+5.75*sin(i*(43 if length>700 else 29)*2*pi/1770+s*pi/6)) for i in range(1771)],s=metal,w=.27)
    c.restoreState()
for a in [40,W-40]:
    for b in [40,H-40]:
        loop(a,b,17,metal,.64,paper);loop(a,b,14.2,ink,.5)
        bloom(a,b,9.7,dark,paper)
for px in (89,W-89):
    for i in range(9):
        path([(px+17*sin(t*.045+i*.43)*sin(pi*t/355),H/2-177.5+t) for t in range(356)],s=pale,w=.35)
    for b in (H/2-187,H/2+187):diamond(px,b,4,metal)
# Guilloche around the institution's emblem
for k in range(15):
    path([(x+(92+13*cos(15*t+k*.42))*sin(t),(H/2+5)+(92+13*cos(15*t+k*.42))*cos(t)) for t in (i*pi/420 for i in range(841))],s=wash,w=.35)
bloom(x,520,22,dark,paper)
put(480,r['council'][1].upper(),10,'San',dark,2.9)
put(457,r['council'][0],12,'Zh')
for side in [-1,1]:
    path([(x+side*42,524),(x+side*166,524)],s=metal,w=.65)
    diamond(x+side*171,524,3.5,metal)
put(401,r['prize'][1],43,'Rom',ink,.2)
put(367,'2026 年度'+r['prize'][0]+'授奖证书',18,'Zh',ink)
put(329,'Conferred upon',15,'It',dark)
put(267,' '.join(r['name'][0]),44,'Zh')
put(237,r['name'][1].upper(),14,'Rom',ink,4.5)
put(196,r['years'][0][3],13,'Zh')
put(175,r['years'][0][4],12,'It',ink)
for i in range(12):
    path([(x+(32+3.6*sin(29*t+i*pi/6))*cos(t),104+(32+3.6*sin(29*t+i*pi/6))*sin(t)) for t in [j*pi/390 for j in range(781)]],s=metal,w=.34)
loop(x,104,29,metal,.8,ink);loop(x,104,26,pale,.5)
bloom(x,108,14,pale,ink)
put(85,'2026',7.5,'Rom',pale,1.25)
for pt,top,bot in [(229,'1 April 2026','二〇二六年四月一日'),(W-229,r['code']+' / D / 2026','第五届' if female else '连续第三十三次获奖')]:
    put(113,top,15,'Rom',ink,1.1,pt)
    path([(pt-96,103),(pt+96,103)],s=metal,w=.55)
    put(82,bot,10.2,'Zh',dark,0,pt)
c.showPage();c.save()
doc=fitz.open('pdf',buffer.getvalue());page=doc[0]
with tempfile.TemporaryDirectory() as tmp:
    subset=Path(tmp)/'song.otf'
    subprocess.run(['pyftsubset','/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc','--font-number=2','--text='+''.join(a[2] for a in zh),'--output-file='+str(subset),'--no-hinting','--layout-features='],check=True)
    subset=embed_song(subset)
    f=fitz.Font(fontfile=str(subset))
    for a,b,txt,fs,col in zh:
        assert all(f.has_glyph(ord(j)) for j in txt)
        pos=a-f.text_length(txt,fontsize=fs)/2
        page.insert_text((pos,b),txt,fontsize=fs,fontname='Song',fontfile=str(subset),color=tuple(k/255 for k in bytes.fromhex(col)))
doc.set_metadata(dict(title=r['prize'][1]+' 2026 | '+r['name'][1],author=r['council'][1],subject=r['prize'][0]+' · '+r['name'][0]))
doc.save(asset/'diploma-2026.pdf',deflate=True,garbage=4)
page.get_pixmap(matrix=fitz.Matrix(2.35,2.35)).save(asset/'diploma-2026.png')

