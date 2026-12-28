// A self-contained, single-page A4 facsimile. The browser rasterises the
// bilingual type to avoid relying on a particular PDF viewer's CJK fonts.
function pdfImage(jpeg,width,height){
  const parts=[],offsets=[0]
  let length=0
  const add=data=>{
    const bytes=typeof data==='string'?new TextEncoder().encode(data):data
    parts.push(bytes)
    length+=bytes.length
  }
  function obj(content,stream){
    offsets.push(length)
    add(`${offsets.length-1} 0 obj\n<< ${content} >>\n`)
    if(stream){add('stream\n');add(stream);add('\nendstream\n')}
    add('endobj\n')
  }
  add('%PDF-1.4\n')
  obj('/Type /Catalog /Pages 2 0 R')
  obj('/Type /Pages /Kids [3 0 R] /Count 1')
  obj('/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Art 4 0 R >> >> /Contents 5 0 R')
  obj(`/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length}`,jpeg)
  const commands='q\n595 0 0 842 0 0 cm\n/Art Do\nQ'
  obj('/Length '+commands.length,commands)
  const start=length
  add('xref\n0 6\n0000000000 65535 f \n')
  offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'))
  add(`trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n${start}\n%%EOF\n`)
  return new Blob(parts,{type:'application/pdf'})
}

export function saveBulletin(d){
  const canvas=document.createElement('canvas')
  canvas.width=1785
  canvas.height=2526
  const c=canvas.getContext('2d')
  const accent=d.woman?'#78203b':'#102a47'
  const serif='Georgia,"Songti SC","Noto Serif CJK SC",SimSun,serif'
  const sans='Arial,"PingFang SC","Microsoft YaHei",sans-serif'
  const line=(y,w=2)=>{
    c.fillStyle='#aa8b54'
    c.fillRect(152,y,1481,w)
  }
  function write(s,y,size,font=serif,fill=accent,x=152,align='left'){
    c.fillStyle=fill
    c.font=size+'px '+font
    c.textAlign=align
    c.fillText(s,x,y,1481)
  }
  function paragraph(s,y,size,width=1480,x=152,color='#202933'){
    c.font=size+'px '+serif
    let row=''
    for(const token of (d.en?s.split(/(\s+)/):Array.from(s))){
      if(c.measureText(row+token).width>width&&row&&!/^[，。、；”]/.test(token)){
        write(row.trimEnd(),y,size,serif,color,x)
        row=''
        y+=Math.round(size*1.59)
      }
      if(row||token.trim())row+=token
    }
    write(row,y,size,serif,color,x)
    return y+Math.round(size*1.59)
  }
  c.fillStyle='#fffefa'
  c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle=accent
  c.fillRect(0,0,canvas.width,36)
  write(d.brand.toUpperCase(),210,62)
  write(d.reference,208,36,sans,accent,1633,'right')
  line(267,5)
  write(d.en?'ANNUAL COMMUNIQUÉ':'年度授奖公报',359,39,sans)
  write(d.date+'    /    10:00 UTC',359,36,sans,accent,1633,'right')
  write(d.heading,553,77)
  let y=paragraph(d.declaration,703,44)
  line(y+31)
  y=paragraph('“'+d.citation+'”',y+142,52,1330,220,accent)
  line(y+15)
  write(d.subject,y+138,54)
  y+=245
  for(const note of d.notes)y=paragraph(note,y,42)+34
  write(d.council,2180,46,serif,accent,1633,'right')
  line(2260)
  write(d.footer,2350,32,sans,'#5b6068')
  write('1 / 1',2350,32,sans,accent,1633,'right')
  const data=atob(canvas.toDataURL('image/jpeg',.95).split(',')[1])
  const jpeg=Uint8Array.from(data,ch=>ch.charCodeAt(0))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(pdfImage(jpeg,canvas.width,canvas.height))
  a.download=d.reference.replaceAll('/','-')+(d.en?'-en':'-zh')+'.pdf'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
