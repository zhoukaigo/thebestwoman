import {$,$$,stage,show,overlay,icon,read,save,picture,toast} from './core.js'

const spreads=[
  {
    photo:'cover',alt:'黄裙女孩拿着花束，站在一片临海的草地上',
    cover:'封面人物',topic:'全世界，只有这一位。',kicker:'THE COVER STORY',
    title:'邹家璐',copy:'创刊的时候，我们很认真地讨论过第二期封面该请谁。\n\n讨论持续了约两秒钟。美术总监说，换一条裙子不就好了吗？',
    credit:'创刊号 · 仅此一册',note:'本刊不接受订阅。唯一的读者已自动续订终身。'
  },{
    photo:'daisy',alt:'女孩藏在身后的一朵小雏菊',
    cover:'独家专访',topic:'一朵花的证词',kicker:'THE INTERVIEW',
    title:'“她知道吗？”',copy:'我们问周凯，给她颁一个世界级的奖，最难的部分是什么。\n\n“域名、证书、网站，其实都还好。最难的是，发给她以后，假装自己没有一直看手机。”',
    credit:'人物访谈 · 周凯',note:'采访结束后，他发来消息要求删去最后一句。编辑部已读。'
  },{
    photo:'tide',alt:'暮色中的海边，远处是女孩的背影和月亮',
    cover:'卷末语',topic:'下期见，今天也见。',kicker:'A LETTER FROM THE EDITOR',
    title:'关于永远',copy:'写封面的时候，我一直在挑一个足够大的词。世界、年度、永远。\n\n后来我觉得，还是“明天”好。今天见到了你，回去的路上，就已经在想明天了。',
    credit:'主编手记 · 四月一日',note:'本期献给邹家璐。封面插图是想象中的海边，想和你去看海这件事是真的。'
  }
]
export function cover(){
  let page=0,startX
  stage.innerHTML=`<header class="m-head line">MUSE <span>人物特刊</span></header>
    <section class="m-grid"><figure class="magazine" aria-label="左右滑动翻页"></figure>
    <article class="m-text">
      <section aria-live="polite" class="m-article"></section>
      <div class="m-controls spread"><button id="prev">上一页</button><div class="m-pages line">${spreads.map((s,i)=>`<button aria-label="${s.cover}">0${i+1}</button>`).join('')}</div><button id="next">翻开内页</button></div>
    </article></section>`
  const mag=$('.magazine'), pages=$$('.m-pages button')
  function go(i){
    page=(i+spreads.length)%spreads.length
    const s=spreads[page]
    mag.innerHTML=`<div class="m-leaf m${page}"><img alt="${s.alt}" src="assets/${s.photo}.webp">
      <div class="m-print">
       ${page===0?'<div class="spread m-line"><span>THE BEST WOMAN</span><span>APRIL　2026</span></div><strong>MUSE</strong>':'<div class="spread m-line"><span>MUSE</span><span>'+s.cover+'</span></div>'}
       <div class="m-caption"><b>${page?'0'+(page+1):'邹家璐'}</b><p>${s.topic}</p></div>
       ${page===0?'<span class="barcode" aria-hidden="true"></span>':''}
      </div></div>`
    $('.m-article').innerHTML=`<div class="appear"><div class="m-kicker">${s.kicker}</div>
      <h1>${s.title}</h1><p>${s.copy}</p>
      <button class="m-note line">${icon('plus')}${s.credit} · 编辑批注</button></div>`
    $('.m-note').onclick=()=>show(`<div class="micro">MUSE · 0${page+1}</div><h2 id="dialog-title">编辑批注</h2><p class="prose">${s.note}</p>`)
    $('#prev').disabled=page===0
    $('#next').textContent=['翻开内页','下一页','回到封面'][page]
    pages.forEach((b,j)=>b.setAttribute('aria-pressed',page===j))
  }
  pages.forEach((b,i)=>b.onclick=()=>go(i))
  $('#prev').onclick=()=>go(page-1)
  $('#next').onclick=()=>go(page+1)
  mag.onpointerdown=e=>{startX=e.clientX;mag.setPointerCapture(e.pointerId)}
  mag.onpointerup=e=>{
    if (startX==null)return
    const delta=e.clientX-startX
    go(delta>40?page-1:page+1)
    startX=null
  }
  mag.onpointercancel=()=>{startX=null}
  const onKey=e=>{
    if(overlay.open)return
    if(e.key==='ArrowLeft')go(page-1)
    if(e.key==='ArrowRight')go(page+1)
  }
  window.addEventListener('keydown',onKey)
  go(0)
  return ()=>window.removeEventListener('keydown',onKey)
}

const mail=[
  ['2022','寄给刚打开网页的你','家璐：\n\n如果你点进来了，麻烦稍微晚一点再回我。\n\n我得先把电脑上那十几个“如何把一个玩笑做得像真的一样”的搜索页面关掉。\n\n还有，今天虽然是四月一日，我说你是世界上最好的那一句，明天依然有效。','假装路过的周凯'],
  ['2026','寄给今天的你','家璐：\n\n四年前那张证书，我特地找出来看了一遍。边框有点土，英文也写得很用力。\n\n我没有舍得把它换掉。那是一个人想方设法逗你笑，又怕你看出来他有多认真的样子。\n\n这次我不怕你看出来了。','还是周凯'],
  ['2099','一封超期的平信','家璐：\n\n今天孙辈问，为什么家里总有两个网址要续费。\n\n我本来想讲一下当年的技术。你在旁边说：“他那时候喜欢我，不好意思直说。”\n\n七十多年了，你还是只用一句话，就能让我的长篇大论失去用场。','还在给域名续费的周凯']
]

async function postcard(value){
  const c=document.createElement('canvas')
  c.width=1200;c.height=880
  const ctx=c.getContext('2d')
  const photo=$('.mailbox img')
  try{await photo.decode()}catch{toast('插画还在加载，请再试一次');return}
  ctx.fillStyle='#fff9ee';ctx.fillRect(0,0,1200,880)
  ctx.strokeStyle='#bc4936';ctx.lineWidth=3;ctx.strokeRect(20,20,1160,840)
  ctx.drawImage(photo,50,50,380,504)
  ctx.font='44px AwardSong, serif';ctx.fillStyle='#29485a'
  ctx.fillText('海风邮局',70,638)
  ctx.font='26px serif';ctx.fillStyle='#b5412f';ctx.fillText('SEA BREEZE POST',70,699)
  ctx.beginPath();ctx.arc(365,718,81,0,Math.PI*2);ctx.stroke()
  ctx.font='30px AwardSong, serif';ctx.fillText('已 盖 戳',310,729)
  ctx.font='33px sans-serif';ctx.fillStyle='#253942'
  let line='',y=131
  const writeLine=()=>{ctx.fillText(line,487,y,630);line='';y+=54}
  for(const ch of value){
    if(ch==='\n'||ctx.measureText(line+ch).width>619) writeLine()
    if(ch!=='\n')line+=ch
  }
  writeLine()
  ctx.font='24px serif';ctx.fillStyle='#a9513a'
  ctx.fillText('THE BEST WOMAN   /   '+new Date().toLocaleDateString('zh-CN'),487,798)
  picture('海风邮局 · 我的回信',c.toDataURL('image/png'),'海风邮局-回信')
}
function reply(){
  show(`<div class="micro">AIR MAIL　/　海风邮局</div><h2 id="dialog-title">写一张回信明信片</h2>
    <textarea class="reply" maxlength="120" rows="5" placeholder="想对收信的人说什么？" aria-label="回信内容"></textarea>
    <p class="mail-help">最多 120 字，限 5 行。只在此设备生成图片，不会发送。</p>
    <button id="make-card" class="dialog-action">盖章并生成明信片</button>`)
  const area=$('.reply')
  $('#make-card').onclick=()=>{
    const value=area.value.trim()
    if(!value)return toast('先写一句话吧')
    if(value.split('\n').length>5)return toast('请把回信缩短到五行内')
    return postcard(value)
  }
}
export function post(){
  const key='thebestwoman.opened'
  const opened=new Set(read(key,[]))
  stage.innerHTML=`<section class="mail-scene">
    <div class="mailbox"><img src="assets/post.webp" alt="晴天海边的红色邮筒和飞向远处的纸飞机"></div>
    <article>
      <div class="post-brand line">${icon('mail')} SEA BREEZE POST</div>
      <div class="post-address"><div class="postmark">海风邮局<br><b>04.01</b><br>平信</div>
        <h1>海风邮局</h1><p>邹家璐收。这里有三封从不同年份寄来的信。</p>
      </div>
      <div class="post-list">${mail.map(([date,title])=>`<button class="line"><time>${date}</time><span>${title}</span><b></b></button>`).join('')}</div>
      <button class="post-reply line">${icon('mail')}写一张回信明信片</button>
    </article></section>`
  const letters=$$('.post-list button')
  const update=()=>letters.forEach((button,i)=>{
    $('b',button).textContent=opened.has(i)?'已读':'拆信'
  })
  function open(i){
    opened.add(i);save(key,[...opened]);update()
    const [year,title,body,sign]=mail[i]
    show(`<article class="letter-sheet appear">
      <div class="micro">${year}.04.01　/　海风邮局</div>
      <h2 id="dialog-title">${title}</h2><p class="prose">${body}</p>
      <div class="sign">${sign}</div>
      <button class="dialog-action" id="another">${i===2?'写回信':'拆下一封'}</button>
    </article>`,'mail-paper')
    $('#another').onclick=()=>i===2?reply():open(i+1)
  }
  letters.forEach((button,i)=>button.onclick=()=>open(i))
  $('.post-reply').onclick=reply;update()
}
