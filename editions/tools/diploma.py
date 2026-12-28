"""Build the 2026 diploma. Run python3 tools/diploma.py [web directory].
Dependencies: Node.js 24, reportlab, fonttools, PyMuPDF, pdftocairo (Poppler).
Set AWARD_FONT_DIR to the root of a font tree containing these OFL fonts:
  cormorant-garamond/CormorantGaramond_400Regular.ttf
  cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf
  jost/Jost_400Regular.ttf
A single transparent page supplies the vector preview and both print formats.
"""
import json
import os
import subprocess
import sys
from contextlib import contextmanager
from math import cos, sin, pi, radians, atan2, degrees, hypot
from pathlib import Path

import fitz
from fontTools.svgLib.path import parse_path
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('dist' if Path('dist').is_dir() else '.')
data = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {record} from './records.js';console.log(JSON.stringify(record))"
], cwd=root, text=True))
flower = data['code'] == 'TBW'
title, name, council = (data[k][1] for k in ['prize', 'name', 'council'])
year, *_, citation = data['years'][0][:5]
assert year == 2026
out = root / 'assets' / ('diploma-' + str(year))
fonts = Path(os.environ.get('AWARD_FONT_DIR', '/usr/share/fonts/truetype/artifacts'))
for alias, face in [('Book', 'cormorant-garamond/CormorantGaramond_400Regular'),
                    ('It', 'cormorant-garamond/CormorantGaramond_400Regular_Italic'),
                    ('Sans', 'jost/Jost_400Regular')]:
    fm.registerFont(TTFont(alias, str(fonts/(face+'.ttf'))))

W, H = landscape(A4)
center = W/2
c = canvas.Canvas(str(out.with_suffix('.pdf')), pagesize=(W,H), invariant=True,
                  pageCompression=True, lang='en')
c.setAuthor(council)
c.setTitle(f'{title} {year} | {name}')
c.setSubject(f'Diploma of the {title} | 1 April {year}')
c.setCreator(council)
c.setLineCap(1)
c.setLineJoin(1)
ink = '#1b2040' if flower else '#361923'
dark = '#181c30' if flower else '#241923'
gold = '#a87b3c' if flower else '#a27330'
bronze = '#895c23' if flower else '#815319'
light = '#c4a66a'

@contextmanager
def at(x=0, y=0, angle=0, xs=1, ys=None):
    c.saveState()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(xs, xs if ys is None else ys)
    yield
    c.restoreState()

def draw(path, edge=gold, weight=.5, fill=None):
    if edge:
        c.setStrokeColor(HexColor(edge))
        c.setLineWidth(weight)
    if fill:
        c.setFillColor(HexColor(fill))
    c.drawPath(path, stroke=int(bool(edge)), fill=int(bool(fill)), fillMode=1)

class MotifPen:
    """Pen for the emblem linework, in typographic points, positive y up."""
    def __init__(self):
        self.p = c.beginPath()
    def moveTo(self,pt): self.p.moveTo(*pt)
    def lineTo(self,pt): self.p.lineTo(*pt)
    def curveTo(self,a,b,d): self.p.curveTo(*a,*b,*d)
    def closePath(self): self.p.close()
    def endPath(self): pass

def motif(d, edge=gold, weight=.5, fill=None):
    pen = MotifPen()
    parse_path(d, pen)
    draw(pen.p, edge, weight, fill)

def line(a, b, col=gold, weight=.5):
    c.setStrokeColor(HexColor(col))
    c.setLineWidth(weight)
    c.line(*a,*b)

def ring(x,y,r,edge=gold,w=.5,fill=None):
    p=c.beginPath()
    p.circle(x,y,r)
    draw(p,edge,w,fill)

def dot(x,y,r,col=gold): ring(x,y,r,None,0,col)

def type_line(y,s,pt,font='Book',col=ink,track=0,x=center):
    span=fm.stringWidth(s,font,pt)+max(0,len(s)-1)*track
    obj=c.beginText(x-span/2,y)
    obj.setFillColor(HexColor(col))
    obj.setFont(font,pt)
    obj.setCharSpace(track)
    obj.textOut(s)
    obj.setCharSpace(0)
    c.drawText(obj)

def star(x,y,r,col=gold):
    with at(x,y,0,r):
        motif('M-1 0 C-.17 .1 -.12 .3 0 1 C.12 .3 .17 .1 1 0 C.17 -.1 .12 -.3 0 -1 C-.12 -.3 -.17 -.1 -1 0Z',None,0,col)

def leaf(x,y,a,size=1,metal=gold):
    with at(x,y,a,size):
        motif('M0 0 C2.4 4.1 8 3.3 13.5 .7 C8.1 .4 5 -5.2 0 0Z',metal,.55)
        motif('M0 0 C4 1.4 8.9 .8 13.5 .7 C7 .2 5.5 -4.8 0 0Z',None,0,metal)
        motif('M1.6 .6 L3.7 2.2 M3.2 .85 L5.3 2.5 M5 .9 L7 2.4 M7.4 .87 L9.1 1.9',metal,.32)

def olive(metal):
    for sign in (-1,1):
        with at(0,0,0,sign,1):
            motif('M-6 -38 C6 -32 34 -36 42 -3 M-5.2 -39 C7 -32 20 -35 34 -19',metal,.76)
            for j in range(8):
                t=radians(5+10*j)
                x,y=43*sin(t), -34*cos(t)
                a=degrees(atan2(34*sin(t),43*cos(t)))
                leaf(x,y,a-30,1-j*.032,metal)
                if j>0: leaf(x,y,a+37,.91-j*.025,metal)
                if j%2: dot(x+4*cos(radians(a)),y+4*sin(radians(a)),1,metal)
            leaf(41.1,-7,74,.88,metal)

def swallow(metal=gold):
    for sign in (-1,1):
        with at(0,0,0,sign,1):
            motif('M1 5 C10 18 32 21 54 27 C33 17 27 6 17 1 L9 -2 L5 -3 L1 -5Z',metal,.6,metal)
            for j in range(6):
                outer=54-4.7*j
                height=27-4.1*j
                edge=15-1.9*j
                motif(f'M{edge} {1-j*.68} C{edge+12} {5-j*.96} {outer-8} {height-4} {outer} {height} C{outer-10} {height-8} {edge+8} {-6-j*.49} {edge} {-4-j*.75}Z',metal,.44)
            motif('M3 -5 C8 -6 17 -5 24 -4 C17 -10 10 -11 5 -12 L1 -10 Z',metal,.6,metal)
            motif('M2 -5 C4 -13 3 -18 14 -28 C9 -26 3 -22 0 -18 L0 -4Z',None,0,metal)
    motif('M-6 8 C-7 16 0 19 5 14 L12 13 L6 11 C4 6 7 3 6 -4 C6 -12 2 -15 0 -18 C-6 -14 -9 -3 -6 8Z',None,0,metal)
    dot(2.1,13.9,.81,'#fffaf0')
    olive(metal)

def camellia(metal=gold):
    for sign in (-1,1):
        with at(0,0,0,sign,1):
            motif('M17 -21 C27 -18 44 -13 53 4 M22 -20 C38 -15 47 -19 54 -13',metal,.71)
            leaf(27,-17,-17,1.04,metal)
            leaf(31,-15,57,1.06,metal)
            leaf(37,-11,4,1.18,metal)
            leaf(42,-9,39,1.15,metal)
            dot(48,-3,1.26,metal)
            dot(51,-5,1.04,metal)
    for j in range(8):
        with at(angle=j*45+4):
            motif('M-9 19 C-10.8 21 -16 28 -10 32 C-5.5 36 0 31 5.5 34 C13 34 14 28 10 21 C8 18 4 17 3 16',metal,.89)
            motif('M-7 20 C-14 27 -11 35 -1 32 M-9.5 23 C-11 27 -10.4 29 -8.5 30 M9 24 C8.8 27 8 29 6 32',metal,.54)
            motif('M-2 11 C-5 10 -12 14 -7 19 C-3 23 0 21 4 23 C9 24 12 19 7 15 L4 12',metal,.93)
            motif('M-3 12 C-7 13 -9 17 -4 20 M-1 12 C-5 15 -4 18 -2 19',metal,.5)
        with at(angle=j*45+26):
            motif('M-4 5 C-8 7 -6.7 14 0 13 C3 13 5 10 4 8 C3 6 2 5 1 5',metal,.9)
            motif('M-3 6 C-4 8 -4 10 -1 11',metal,.63)
    for j in range(13):
        t=j*2.4
        r=j**.5*1.4
        dot(r*cos(t),r*sin(t),1.0,metal)

emblem = camellia if flower else swallow

def arc_words(text, radius, spread, reverse=False):
    widths=[fm.stringWidth(ch,'Sans',5.2)+.94 for ch in text]
    advance=spread/sum(widths)
    angle=-spread/2
    for ch,d in zip(text,widths):
        t=radians(angle+.5*d*advance)
        flip=-1 if reverse else 1
        with at(radius*sin(t),flip*radius*cos(t),-flip*degrees(t)):
            type_line(0,ch,5.2,'Sans','#4f3111',0,0)
        angle+=d*advance

def seal():
    """Scalloped die, spun highlights, lettering and rosette."""
    with at(center,112):
        outline=c.beginPath()
        for j in range(480):
            t=2*pi*j/480
            r=47.9-1.28*cos(48*t)
            (outline.lineTo if j else outline.moveTo)(r*cos(t),r*sin(t))
        outline.close()
        with at():
            c.clipPath(outline,stroke=0,fill=0)
            c.linearGradient(-38,38,38,-38,
                [HexColor(col) for col in ('#9b651e','#ffe69f','#bb832c','#f6d677','#e4b149','#ffefb0','#99641c')],
                positions=[0,.18,.36,.55,.73,.86,1])
        draw(outline,'#986216',.48)
        for i in range(96):
            with at(angle=3.75*i):
                line((0,42),(0,46.1 if i%2==0 else 48.1),'#855625',.32)
                line((.6,42),(.6,45.6 if i%2==0 else 47.6),'#fff0b8',.43)
        for rad,weight,col in [(45,.5,'#8c5d19'),(44.5,.73,'#ffecab'),(42,1,'#754816'),
                              (41,.6,'#ffefaf'),(40.5,.4,'#86531c'),(32,.6,'#fff9cb'),
                              (31,.7,'#8f5b19'),(30,.46,'#8f5b19'),(24,.35,'#83521b')]:
            ring(0,0,rad,col,weight)
        for i in range(60):
            with at(angle=i*6):
                motif('M-4 24 C2 25 11 30 1 29 C-7 28 -8 25 4 24', '#805618',.29)
        for i in range(84):
            with at(angle=i*360/84):
                dot(0,22.9,.53,'#91651f')
        arc_words(council.upper(),34,178 if flower else 169)
        arc_words('EST. '+str(data['founded']),37.7,64,True)
        for sign in (-1,1):
            with at(angle=sign*111): star(0,35.8,2.15,'#5e3b0c')
            with at(angle=sign*129):
                for k in range(4): dot(35.8*sin(radians(k*4)),35.8*cos(radians(k*4)),.7,'#774613')
        for dy,tone in [(-.55,'#fff5bd'),(.4,'#6f410b')]:
            with at(0,dy+1,0,.46 if flower else .385):
                emblem(tone)

def trim():
    """Hairline rules with distinct corner engraving. No coloured backing."""
    gap=85 if flower else 61
    for side in (-1,1):
        for end in (-1,1):
            x=26 if side>0 else W-26
            y=26 if end>0 else H-26
            with at(x,y,0,side,end):
                line((gap,0),(center-26,0),gold,.63)
                line((0,gap),(0,H/2-26),gold,.63)
                if flower:
                    motif('M0 85 C0 68 13 55 9 41 C3 19 36 6 51 10 C65 15 67 0 85 0',gold,.61)
                    motif('M0 85 C4 50 22 55 18 33 C15 15 36 23 46 18 C59 13 62 5 85 0',light,.42)
                    with at(13.7,13.7,-45,.45): camellia()
                    for offset,angle,size in [(29,-36,.89),(39,-22,.94),(50,-14,.77),(61,-8,.7)]:
                        leaf(offset,8 if offset<53 else 6,angle,size)
                        with at(angle=90,ys=-1): leaf(offset,8 if offset<53 else 6,angle,size)
                    star(0,0,2.2)
                else:
                    motif('M0 61 L0 12 L12 12 L12 0 L61 0',gold,.7)
                    motif('M5 53 L5 5 L53 5 M-3 19 L19 19 L19 -3',light,.45)
                    star(11.9,11.9,4)
                    star(5,54,1.7)
                    star(54,5,1.7)
                    with at(24,24,45,.88):
                        motif('M-4 0 C5 .6 10 -.2 25 0',gold,.8)
                        for idx in range(3):
                            for flip in (-1,1):
                                leaf(idx*6,0,flip*52,1-idx*.1)
                        leaf(18,0,0,.83)
    for x in [26,W-26]:
        with at(x,H/2):
            line((0,-21),(0,21),'#c5a467',1.1)
            for y in [-21,-14,14,21]: dot(0,y,.98)
            with at(xs=1,ys=1.7): star(0,0,5)

# Each signature is an original pen drawing for this award, with an individual
# stroke rhythm. The printed names and offices remain independent text.
adrian = [
 'M7 9 C-4 4 -1 -8 9 -5 C22 -2 36 25 55 37 C68 45 39 13 34 -12 C33 -14 32 -22 38 -15',
 'M8 1 C24 8 60 17 62 16 C69 16 47 9 46 3 C44 -2 58 8 70 27 C84 46 59 6 57 3 C55 -2 62 4 67 9 C65 4 63 2 71 8 C75 11 69 0 78 6 C83 13 88 9 83 8 C79 10 72 -2 84 6 C90 11 83 -1 93 5 C102 15 91 -1 101 4 L111 9',
 'M78 15 L80 16',
 'M95 27 C104 37 119 48 118 25 C118 9 108 -14 118 1 C140 35 170 48 158 36 C152 30 140 26 134 22',
 'M141 11 C143 14 132 13 128 4 C126 -1 134 3 141 12 C132 -5 152 11 158 22 C174 49 146 12 145 4 C143 -4 162 9 162 11 C160 14 148 3 157 3 C168 3 175 11 190 14',
 'M33 -9 C62 -3 156 2 180 -1 C184 -2 172 -2 162 -2'
]
eleanor = [
 'M13 9 C23 12 50 29 43 35 C38 39 22 30 16 20 C9 9 25 11 29 17 C23 17 4 8 3 -2 C2 -12 27 0 39 14 C50 26 51 37 44 28 C39 21 28 -3 36 2 C38 3 49 11 46 12 C43 14 37 -3 49 5 C63 16 57 13 54 11 C47 6 48 1 55 6 C58 9 61 14 60 11 C58 6 55 -1 66 9 C70 9 64 -3 76 8 C77 14 70 3 74 2 C81 2 84 10 79 10 C78 9 84 5 88 9 C85 2 88 8 95 10',
 'M84 14 C103 33 126 41 113 26 C107 18 94 -5 94 -10 C96 -3 114 9 130 27 C144 44 123 19 113 -6 C112 -11 117 -8 120 -5',
 'M86 2 C103 7 117 12 134 13',
 'M131 8 C129 11 122 4 124 1 C126 0 134 10 134 9 C129 0 134 2 139 8 C141 10 135 1 140 6 C143 9 143 5 147 10 L155 23 C153 25 139 -5 149 2 C153 5 156 8 154 8 C152 7 149 -4 158 6 C162 11 155 -2 165 6 C171 12 160 8 165 3 C170 -1 190 34 185 29 C179 24 164 1 173 2 C177 2 192 24 193 28 C189 30 171 -1 185 3 L203 10',
 'M134 15 C152 14 170 19 181 18',
 'M80 -6 C111 1 207 6 187 -1 C177 -4 155 -4 142 -3'
]
madeleine = [
 'M8 12 C-5 11 1 1 15 12 C19 15 41 43 37 31 C31 17 19 0 14 -7 C20 2 61 51 48 26 C41 14 37 6 34 2 C54 16 87 53 70 29 C59 13 53 4 55 -2 C59 -12 74 11 75 13 C70 15 60 0 70 4 C75 6 81 17 79 11 C74 1 75 1 87 10 C93 17 86 12 81 6 C76 -2 88 7 99 24 C110 41 85 5 88 4 C92 3 99 12 98 13 C93 14 90 -1 107 10',
 'M106 6 L107 6',
 'M101 -8 C116 8 147 35 155 36 C165 38 140 -4 144 -9 C147 -15 155 -4 162 11 C162 12 154 -1 160 3 C168 8 175 19 172 12 C169 6 178 9 181 13 C180 17 169 2 178 4 C183 6 190 14 188 12 C183 4 187 8 193 11 C197 12 189 3 197 6 C205 10 208 20 203 9 C196 -6 176 -20 180 -10 C182 -6 191 0 220 5',
 'M91 -1 C107 6 136 16 176 17',
 'M-2 -9 C21 -3 103 7 120 3 C126 2 122 -2 94 -5'
]
julian = [
 'M17 24 C6 21 9 34 58 36 C71 36 69 32 57 29',
 'M56 39 C50 21 21 -25 9 -20 C-2 -15 9 -5 24 2 C37 8 41 8 48 12 C43 1 44 -2 52 7 C62 20 43 -7 61 8 C79 23 82 39 73 26 C61 9 54 -10 73 9 C70 0 74 1 83 8 C88 14 77 10 78 4 C79 2 82 6 87 10 C85 0 89 4 93 7 C102 15 90 0 101 5 L112 10',
 'M77 16 L78 17',
 'M98 -6 C105 5 131 49 128 33 L117 5 C135 26 147 41 144 32 C139 16 126 -7 135 -6 C139 -4 155 13 147 11 C141 9 141 0 147 4 C156 10 146 13 151 9 C155 5 158 10 159 11 L156 5 C159 8 165 12 166 9 C171 6 174 13 172 12 C170 12 161 0 173 6 C181 10 200 40 192 32 C188 28 169 -1 184 4 L213 13',
 'M56 -10 C73 -3 147 4 188 -2 C197 -4 175 -8 165 -8'
]

class InkPen:
    """Sample the nib along a cubic stroke and join its two pressure contours."""
    def __init__(self,thickness):
        self.weight = thickness
        self.points=[]
    def moveTo(self,p): self.points=[p]
    def lineTo(self,p): self.points.append(p)
    def curveTo(self,a,b,d):
        x=self.points[-1]
        for j in range(1,14):
            t=j/13
            u=1-t
            self.lineTo(tuple(u**3*z+3*u*u*t*i+3*u*t*t*k+t**3*q
                              for z,i,k,q in zip(x,a,b,d)))
    def endPath(self):
        pts=self.points
        lo,hi=[],[]
        for i,(x,y) in enumerate(pts):
            a,b=pts[max(0,i-1)],pts[min(i+1,len(pts)-1)]
            dx,dy=b[0]-a[0],b[1]-a[1]
            norm=hypot(dx,dy) or 1
            dx,dy=dx/norm,dy/norm
            w=self.weight*(.35+.48*max(0,-dy)+.15*abs(dx))*(.83+.15*cos(i*.22))
            if len(pts)>5:
                w*=min(.34+i*.23, .37+(len(pts)-i)*.18,1)
            hi.append((x+dy*w,y-dx*w))
            lo.append((x-dy*w,y+dx*w))
        p=c.beginPath()
        p.moveTo(*hi[0])
        for pt in hi[1:]+lo[::-1]: p.lineTo(*pt)
        p.close()
        draw(p,None,0,'#142442')
    closePath=endPath

def signer(x,person,title,signature,size,tilt,thickness):
    with at(x,119,tilt,size):
        for d in signature:
            with at(-100,0):
                parse_path(d, InkPen(thickness))
    line((x-89,101),(x+89,101),gold,.6)
    type_line(82,person,16,'Book',dark,.22,x)
    type_line(65,title.upper(),8.1,'Sans',bronze,1.6,x)


trim()
with at(center,515 if flower else 520,0,1.0 if flower else 1.04): emblem()
type_line(462,council.upper(),12.6,'Sans',bronze,3.25)
type_line(402,title,46 if flower else 48,'Book',ink,.22)
type_line(367,'is hereby conferred upon',20,'It',dark)
type_line(290 if flower else 283,name,77 if flower else 82,'Book',ink,-.45)
for sign in (-1,1):
    with at(center,259,0,sign,1):
        line((11,0),(80,0),light,.52)
        dot(9,0,.85)
        if flower:
            motif('M4 0 C4 9 12 7 4 0',gold,.61)
            motif('M4 0 C4 -9 12 -7 4 0',gold,.61)
        else:
            motif('M4 0 L10 2.8 L21 0 L10 -2.8Z',gold,.57)
star(center,259,4.2)
words=citation.split()
# Choose a phrase break where the two parts of the citation meet.
split_before='their' if flower else 'that'
i=words.index(split_before) if split_before in words else len(words)//2
for j,group in enumerate([words[:i],words[i:]]):
    type_line(228-23*j,' '.join(group),19.5,'It',dark)
type_line(176,'1 APRIL 2026',9.5,'Sans',bronze,2.4)
seal()
if flower:
    signer(209,'Madeleine Avery','Chair of the Jury',madeleine,.83,2.5,1.33)
    signer(W-209,'Julian Morel','Secretary-General',julian,.81,-1.8,1.58)
else:
    signer(209,'Adrian Vale','Chair of the Jury',adrian,.90,-1.3,1.41)
    signer(W-209,'Eleanor Hartwell','Secretary-General',eleanor,.83,2,1.25)
type_line(42,f"{data['code']}  /  D  /  {year}",7.4,'Sans',bronze,1.65)
c.showPage()
c.save()
with fitz.open(out.with_suffix('.pdf')) as doc:
    doc[0].get_pixmap(dpi=240,alpha=False).save(out.with_suffix('.png'))
# Outlines avoid remote fonts and missing glyphs on phones.
subprocess.run(['pdftocairo','-svg',out.with_suffix('.pdf'),out.with_suffix('.svg')],check=True)
