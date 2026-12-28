export const $ = (selector, root = document) => root.querySelector(selector)
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
export const stage = $('#stage')
export const overlay = $('#overlay')
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const switcher = $('#switch'), notice = $('#notice')
const paths = {
  switch: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  link: '<path d="M10 14l4-4m-6 2-2 2a4 4 0 0 0 6 6l4-4a4 4 0 0 0 0-6m0 2 2-2a4 4 0 0 0-6-6L8 8a4 4 0 0 0 0 6"/>',
  heart: '<path d="M12 21S2 15 2 8.5A5.5 5.5 0 0 1 12 5.6a5.5 5.5 0 0 1 10 2.9C22 15 12 21 12 21Z"/>',
  prize: '<circle cx="12" cy="9" r="6.7"/><path d="M8 14.5 6 22l6-3 6 3-2-7.5"/><circle cx="12" cy="9" r="3.5"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="1.8"/><path d="m3 6 9 7 9-7"/>',
  scroll: '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M7 9h10M7 13h7M7 16h4"/>',
  play: '<circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M10 7.6v8.8l7-4.4z"/>',
  sound: '<path d="M3 10h4l5-5v14l-5-5H3Zm13-2a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  trophy:'<path d="M6 3h12v5c0 5-3 7-6 7s-6-2-6-7zM6 5H2c0 5 2 7 5 7m11-7h4c0 5-2 7-5 7m-5 3v5m-5 1h10"/>'
}
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`
export function toast(message) {
  ;(overlay.open ? overlay : document.body).append(notice)
  notice.textContent = message
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => { notice.textContent = '' }, 2200)
}
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch {return fallback}
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch {
    toast('浏览器未允许保存，仅本次有效')
    return false
  }
}
export function show(content, kind = '') {
  overlay.className = kind
  overlay.innerHTML = `<button class="close" aria-label="${document.documentElement.lang==='en'?'Close':'关闭'}">${icon('close')}</button><div class="modal-inner">${content}</div>`
  $('.close',overlay).onclick = () => overlay.close()
  if (!overlay.open) overlay.showModal()
  else $('.close',overlay).focus({preventScroll:true})
  overlay.scrollTop = 0
}
overlay.addEventListener('click',event => {
  if(event.target !== overlay) return
  const r = overlay.getBoundingClientRect()
  if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) overlay.close()
})
overlay.addEventListener('close',()=>{ if (!overlay.open) overlay.replaceChildren() })

// Each edition owns its listeners, animation frames and timers until navigation.
export function start(brand, home, editions, archive) {
  const key = home + '.saved'
  let current, leave, page=0
  const favorites = new Set(read(key, []))
  const route = () => {
    overlay.close()
    leave?.()
    current = editions.find(e => e.id === location.hash.slice(1).split("/")[0]) || editions[0]
    page=Math.floor(editions.indexOf(current)/5)
    document.body.className = current.id
    document.title = current.title + ' · ' + brand
    $('meta[name="theme-color"]').content = current.color
    stage.replaceChildren()
    stage.className = ''
    leave = current.mount()
    const label=isEnglish()?'Editions':'切换版本'
    switcher.title=label
    switcher.setAttribute('aria-label',label)
    switcher.innerHTML = icon('switch') + (current.id==='gala'?'':label)
    window.scrollTo(0, 0)
  }
  const isEnglish = () => document.documentElement.lang==='en'
  switcher.onclick = () => {
    page=Math.floor(editions.indexOf(current)/5)
    openMenu()
  }
  function openMenu() {
    const en=isEnglish()
    show(`<div class="micro">${brand}</div><h2 id="dialog-title">${en?'Choose an edition':'选择版本'}</h2><div class="volume">${(en?['Award','Vol. 2','Vol. 1']:['颁奖官网','第二辑','第一辑']).map((v,i)=>`<button aria-pressed="${page===i}">${v}</button>`).join('')}</div><nav>${editions.slice(page*5,page*5+5).map(e=>`
      <a class="edition" href="#${e.id}${en&&e.alt?'/en':''}" ${e===current?'aria-current="page"':''}>
      <img alt="" class="thumb" style="object-position:${e.pos||'center'}" src="assets/${e.id}.${e.art||'webp'}">
      <div><b>${en&&e.alt?e.alt:e.title}</b><small>${en&&e.alt?e.altDesc:e.desc}</small></div>${favorites.has(e.id)&&e!==current?icon('heart'):''}${e===current?icon('check'):''}</a>`).join('')}</nav>
      ${page===1&&archive.count()?'<button class="saved-notes spread"><span>已收集的失落片段</span><span>'+archive.count()+' / 5</span></button>':''}
      <div class="edition-footer">
        <a href="2022.html" target="_blank" rel="noopener">${en?'2022 original':'2022 原版'}</a>
        <button class="line" id="favorite"></button><button class="line" id="copy">${icon('link')}${en?'Copy link':'复制本版链接'}</button>
      </div>`,'chooser')
    $$('.volume button').forEach((b,i)=>b.onclick=()=>{page=i;openMenu()})
    $$('.edition').forEach(link=>link.addEventListener('click',()=>overlay.close()))
    if($('.saved-notes'))$('.saved-notes').onclick=archive.open
    const favorite=$('#favorite')
    const sync=()=>{
      const liked=favorites.has(current.id)
      favorite.classList.toggle('chosen',liked)
      favorite.setAttribute('aria-pressed', liked)
      favorite.innerHTML = icon('heart')+(en?(liked?'Saved':'Save'):(liked?'已收藏':'收藏本版'))
      const row=$('.edition[aria-current]')
      if(!row)return
      const marker=$('.marker',row)
      if(liked&&!marker) row.insertAdjacentHTML('beforeend',`<span class="marker chosen center">${icon('heart')}</span>`)
      if(!liked) marker?.remove()
    }
    sync()
    favorite.onclick = () => {
      if(favorites.has(current.id)) favorites.delete(current.id)
      else favorites.add(current.id)
      save(key,[...favorites])
      sync()
    }
    $('#copy').onclick = async () => {
      const url = new URL(location.href)
      if(!url.hash) url.hash = current.id
      try {
        await navigator.clipboard.writeText(url.href)
        toast(en?'Link copied':'已复制本版链接')
      } catch {
        const field = document.createElement('input')
        field.value=url.href
        field.readOnly=true
        field.setAttribute('aria-label','本版链接')
        field.style.cssText='display:block;width:100%;margin-top:1em;padding:8px;color:#181818'
        $('.modal-inner').append(field)
        field.select()
        toast('长按选中的地址即可复制')
      }
    }
  }
  window.addEventListener('hashchange',route)
  route()
}

export function story(chapters, finish, index=0) {
  const [title, text, label]=chapters[index]
  show(`<article class="ceremony appear"><img src="assets/emblem.svg" class="seal" alt="">
    <h2 id="dialog-title">${title}</h2><p>${text}</p><button class="dialog-action">${label}</button>
    <div aria-label="第 ${index+1} 幕，共 ${chapters.length} 幕" class="meter">${chapters.map((_,i)=>`<i class="${i<=index?'on':''}"></i>`).join('')}</div>
    </article>`,'minutes')
  $('.ceremony button').onclick = () => index < chapters.length-1 ? story(chapters,finish,index+1) : finish()
}

export function picture(title,url,filename) {
  show(`<h2 id="dialog-title">${title}</h2><img src="${url}" alt="${title}"><footer><a class="dialog-action" download="${filename}.png" href="${url}">保存图片</a><span>手机也可以长按图片保存</span></footer>`,'paperwork')
}
export const original = () => picture('2022 年原版证书 · 愚人节特刊','assets/2022.png','2022-award')

// The certificate stays entirely in the browser, including the printable image.
export async function certificate({name,english,title,origin,reason,seal,edition,ink,accent,paper,brand}) {
  const canvas = document.createElement('canvas')
  canvas.width=1680; canvas.height=1160
  const ctx=canvas.getContext('2d')
  const logo = new Image()
  logo.src='assets/emblem.svg'
  await Promise.allSettled([document.fonts.load('60px AwardSong',name),logo.decode()])
  ctx.fillStyle=paper;ctx.fillRect(0,0,1680,1160)
  ctx.strokeStyle=accent
  for (const inset of [34,44,70,75]) {
    ctx.lineWidth=inset===44 ? 5 : 1.5
    ctx.strokeRect(inset,inset,1680-inset*2,1160-inset*2)
  }
  const rose = (x,y,r,count) => {
    ctx.save();ctx.translate(x,y);ctx.lineWidth=1.35
    for(let i=0;i<count;i++) {
      ctx.rotate(Math.PI*2/count)
      ctx.beginPath();ctx.ellipse(r*.45,0,r*.55,r*.19,0,0,Math.PI*2);ctx.stroke()
    }
    ctx.restore()
  }
  for (const x of [75,1605]) for (const y of [75,1085]) rose(x,y,54,16)
  ctx.globalAlpha=.056;rose(840,540,440,68);ctx.globalAlpha=1
  ctx.textAlign='center';ctx.textBaseline='middle'
  function write(text,size,y,color=ink,font='AwardSong, serif',x=840) {
    ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(text,x,y,1430)
  }
  if(logo.naturalWidth) ctx.drawImage(logo,761,98,158,158)
  write(brand.split('').join(' '),34,280,accent,'Georgia,serif')
  write(title,68,397)
  write('二〇二六年度 · 荣誉证书',30,488,accent)
  write(name.split('').join(' '),106,631)
  write(english,33,728,accent,'Georgia,serif')
  write(reason,35,824)
  write('评审委员会  ·  '+origin,30,953,ink)
  write('01  APRIL  2026     /     '+edition,23,1012,accent,'Georgia,serif')
  ctx.save();ctx.translate(1360,933);ctx.rotate(-.15)
  ctx.strokeStyle='#ac3937';ctx.lineWidth=5
  for(const r of [92,80]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}
  write(seal.slice(0,2),41,-24,'#ac3937','AwardSong,serif',0)
  write(seal.slice(2),41,24,'#ac3937','AwardSong,serif',0)
  ctx.restore()
  picture(title+' · '+name,canvas.toDataURL('image/png'),name+'-2026')
}

export function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})
}
export function canvasLoop(canvas, draw) {
  const ctx = canvas.getContext('2d')
  let frame, w, h
  const resize = () => {
    const ratio = Math.min(2,devicePixelRatio || 1)
    w=canvas.clientWidth; h=canvas.clientHeight
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  const loop=t=>{
    if(w>0&&h>0&&!document.hidden&&!overlay.open) draw(ctx,w,h,t)
    frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
  return ()=>{cancelAnimationFrame(frame);observer.disconnect()}
}
