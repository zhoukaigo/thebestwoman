"""Typeset the bilingual ceremony book from the web copy and the published pictures.
Requires PyMuPDF, fonttools, the Noto CJK and Liberation font families and Node.js 24+.
Run from the Site checkout or an editions/ directory with this script in tools/.
"""
import json, subprocess, tempfile, sys, re
from pathlib import Path
import fitz
from song import embed_song

base=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist' if Path('dist').is_dir() else '.')
extract="""
globalThis.document={querySelector:()=>({addEventListener(){}})}
globalThis.matchMedia=()=>({matches:false})
const {record}=await import('./records.js')
const {evening}=await import('./ceremony-data.js')
const {proceedings}=await import('./ceremony.js')
console.log(JSON.stringify({record,evening,zh:proceedings(false),en:proceedings(true)}))
"""
raw=subprocess.check_output(['node','--input-type=module','-e',extract],cwd=base,text=True)
data=json.loads(raw)
r,e,zh,en=[data[k] for k in ('record','evening','zh','en')]
female=r['code']=='TBW'
assets=base/'assets'
root=Path('/usr/share/fonts/truetype/liberation')
tmp=tempfile.TemporaryDirectory()
ch=Path(tmp.name)/'book.otf'
chars=Path(tmp.name)/'alphabet.txt'
chars.write_text(raw+'\n'+Path(__file__).read_text())
subprocess.run(['pyftsubset','/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc','--font-number=2','--text-file='+str(chars),'--output-file='+str(ch),'--no-hinting','--layout-features='],check=True)
ch=embed_song(ch)
fonts={'Song':ch,'Roman':root/'LiberationSerif-Regular.ttf','Sans':root/'LiberationSans-Regular.ttf','Italic':root/'LiberationSerif-Italic.ttf'}
measures={name:fitz.Font(fontfile=str(f)) for name,f in fonts.items()}
def col(h):return tuple(i/255 for i in bytes.fromhex(h))
ink=col('211f3e' if female else '321920')
accent=col('63457e' if female else '843926')
gold=col('ead29a')
paper=col('fdfcff' if female else 'fffdf6')
muted=col('635951')
w,h=595,842
doc=fitz.open()
toc=[]
def put(x,y,s,size=15,f='Song',c=None,align='left'):
    width=measures[f].text_length(s,fontsize=size)
    if align=='center':x-=width/2
    if align=='right':x-=width
    assert x>=0 and x+width<w+1,(x,y,s,width)
    if f=='Song':
        missing=[char for char in s if not measures[f].has_glyph(ord(char))]
        assert not missing,missing
    page.insert_text((x,y),s,fontsize=size,fontname=f,fontfile=str(fonts[f]),color=c or ink)
def rule(y,c=accent,x=49,x2=546,width=.48):
    page.draw_line((x,y),(x2,y),width=width,color=c)
def new(label,dark=False):
    global page
    page=doc.new_page(width=w,height=h)
    i=len(doc)
    toc.append([1,label,i])
    page.draw_rect(page.rect,fill=ink if dark else paper,color=None)
    if dark:return
    put(49,45,r['prize'][1].upper(),10,'Sans',accent)
    put(546,45,'CEREMONY     /     01 APR 2026',10,'Sans',accent,'right')
    rule(60)
    rule(783)
    put(49,806,r['code']+'   /   C   /   2026',10,'Sans',muted)
    put(546,806,str(i).zfill(2)+'   /   12',10,'Sans',muted,'right')
def pairtitle(cn,eng,y=119):
    put(49,y,cn,29)
    put(49,y+30,eng,18,'Italic',accent)
def picture(name,x,y,width,height):
    page.insert_image(fitz.Rect(x,y,x+width,y+height),filename=str(assets/(name+'.jpg')),keep_proportion=True)
def lines(s,width,size,font):
    row=''
    for word in (list(s) if font=='Song' else re.findall(r'\S+\s*',s)):
        if row and measures[font].text_length(row+word,fontsize=size)>width and word not in '。！？、；，”：':
            yield row.rstrip()
            row=''
        row+=word
    if row:yield row.rstrip()
def para(y,string,size=15,font='Song',gap=1.65,c=None,x=49,width=493):
    for row in lines(string,width,size,font):
        put(x,y,row,size,font,c)
        y+=size*gap
    return y
def essay(lang,opening):
    key='presentation' if opening else 'speech'
    ps=(zh if lang==0 else en)[key]
    cn,eng=('颁授辞','Presentation address') if opening else e['speechTitle']
    title=eng if lang else cn
    new(title)
    put(49,122,title,30 if lang else 28,'Roman' if lang else 'Song')
    sub=(['评审委员会主席','Chair of the jury'] if opening else r['name'])[lang]
    put(49,157,sub+'    /    '+e['hall'][lang]+('    /    19:38' if opening else '    /    20:00'),13,'Sans' if lang else 'Song',accent)
    ff='Roman' if lang else 'Song'
    for sz in range(185,121,-3):
        size=sz/10
        leading=1.44 if lang else 1.69
        gap=10 if lang else 12
        num=sum(len(list(lines(t,485,size,ff))) for t in ps)
        if 213+size*leading*(num-1)+gap*(len(ps)-1)<754:break
    y=213
    for text in ps:
        y=para(y,text,size,ff,leading,accent if text.startswith('“') else ink,width=485)+gap
    print(title,round(y-gap-leading*size,1))
    assert y-gap-leading*size<767
new('年度颁授典礼',True)
rule(53,gold)
put(49,88,r['prize'][1].upper(),17,'Roman',gold)
put(546,88,'2026',24,'Roman',gold,'right')
put(49,186,r['prize'][0],38,'Song',paper)
put(49,249,'年度颁授典礼',36,'Song',gold)
put(49,301,'The Award Ceremony',27,'Italic',paper)
picture('gala',0,354,595,335)
put(49,737,'二〇二六年四月一日    /    '+e['hall'][0],16,'Song',paper)
put(49,771,'1 APRIL 2026     /     '+e['hall'][1].upper(),12,'Sans',gold)
rule(794,gold)
new('获奖者 · Laureate')
pairtitle(r['name'][0],r['name'][1])
put(546,115,'2026   /   LAUREATE',11,'Sans',accent,'right')
picture('council',49,180,497,280)
put(49,503,e['sidenote'][0],15,'Song',accent)
put(546,503,r['medal'][1],16,'Italic',accent,'right')
rule(532)
y=para(590,'“'+r['years'][0][3]+'”',22)
assert para(y+26,'“'+r['years'][0][4]+'”',17,'Italic',1.42,accent)<775
new('典礼程序 · Programme')
pairtitle('典礼程序','Order of proceedings')
for i,(a,b) in enumerate(zip(zh['programme'],en['programme'])):
    y=200+78*i
    rule(y-21)
    put(49,y+9,a[0],17,'Roman',accent)
    put(128,y+9,a[1],16)
    put(546,y+9,b[1],14,'Italic',accent,'right')
    put(128,y+37,a[2],11.6)
put(49,758,'北京时间  /  BEIJING TIME   (UTC+8)',11,'Song',muted)
for opening in (True,False):
    for lang in (0,1):essay(lang,opening)
new('开场曲 · Prelude')
pairtitle('开场曲 · '+e['work'][0],e['work'][1])
picture('evening-1',49,177,497,331)
put(49,550,e['forces'][0],16,'Song',accent)
put(546,551,e['forces'][1],15,'Italic',accent,'right')
y=para(596,e['extract'][0],15)
assert para(y+9,e['extract'][1],15,'Roman',1.39)<784
new('典礼影集 · Photographs')
for src,idx,y in [('evening-2',4,83),('evening-3',5,435)]:
    picture(src,49,y,497,249)
    put(49,y+276,e['caption'][idx][0],13)
    assert para(y+299,e['caption'][idx][1],12,'Italic',1.3,accent)<780
new('评审档案 · Jury file')
pairtitle(e['feature'][0],e['feature'][1])
put(49,192,e['catalogue'],12,'Sans',accent)
y=244
for cn,eng in e['readings']:
    y=para(y,cn,15,'Song',1.69)+4
    y=para(y,eng,15,'Roman',1.4,muted)+30
assert y-45<767
new('授奖记录 · Register')
pairtitle('近五年授奖记录','Annual citations, 2022–2026')
for j,(year,cn,eng,cit,quote,*_) in enumerate(r['years']):
    y=207+j*115
    rule(y-26)
    put(49,y,str(year),19,'Roman',accent)
    put(126,y,cn,16)
    put(546,y,eng,14,'Italic',accent,'right')
    yy=para(y+26,cit,12,'Song',1.44,x=126,width=413)
    assert para(yy+1,quote,11.6,'Roman',1.23,muted,x=126,width=415)-14<y+89
put(49,757,r['name'][0]+'    /    '+r['name'][1],14,'Song',accent)
new('出版信息 · Colophon',True)
picture('evening-0',0,0,595,396)
put(49,466,'2026',40,'Roman',gold)
rule(498,gold)
put(49,559,r['council'][0],23,'Song',paper)
put(49,593,r['council'][1],18,'Italic',gold)
put(49,698,'年度颁授典礼纪念册    /    中文及英文合订本',14,'Song',paper)
put(49,734,'CEREMONY BOOK     /     BILINGUAL EDITION',12,'Sans',gold)
rule(777,gold)
doc.set_toc(toc)
doc.set_metadata({'title':r['prize'][0]+' · 2026 年度颁授典礼','author':r['council'][1],'subject':'2026 Award Ceremony'})
doc.save(assets/(r['code']+'-2026-ceremony.pdf'),garbage=4,deflate=True)

