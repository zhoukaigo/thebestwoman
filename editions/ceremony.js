import { $, $$, stage, show, overlay } from './core.js'
import { record as prize } from './records.js'
import { evening } from './ceremony-data.js'
import { bindFilm, filmPage } from './film.js'

const fifth = prize.code === 'TBW'
const frames = ['evening-0','gala','evening-1','council','evening-2','evening-3']
const timecode = ['19:00','19:25','19:30','19:50','20:00','20:15']
const marks = fifth ? [0,9,18,28,37,49] : [0,10,21,29,39,49]
const playIcon = '<svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4 2 18 10 4 18Z"/></svg>'
const path = id => 'assets/'+id+'.jpg'
const pic = (id,alt,hot=false) => `<img src="${path(id)}" alt="${alt}" ${hot?'fetchpriority="high"':'loading="lazy"'}>`

// The printed proceedings and the web pages use the same bilingual copy.
export function proceedings(en) {
  const lang=Number(en), t=(zh,eng)=>en?eng:zh
  const tr=pair=>pair[lang]
  const title=tr(prize.prize), name=tr(prize.name), medal=tr(prize.medal)
  const music=tr(evening.work), ensemble=tr(evening.forces)
  const programme=[
    ['18:00',t('公布获奖决定','Announcement'),t('新闻办公室发布中英文公报，公开评审意见。','The press office releases the bilingual communiqué and jury report.'),'2026'],
    ['19:00',t('来宾入场','Doors open'),fifth?t('前厅分发第五届节目册，来宾由两侧廊桥入席。','Fifth-edition programmes are distributed in the foyer. Guests enter from both galleries.'):t('池座及楼座开放，节目册随席放置。','The stalls and balconies open. A programme is placed at each seat.'),'album'],
    ['19:30',t('开场曲','Prelude'),t(`《${music}》· ${ensemble}`,`${music} · ${ensemble}`),'music'],
    ['19:38',t('宣读颁授辞','Presentation address'),t('评审委员会主席介绍本届评议过程并宣读授奖词。','The jury chair presents the findings and reads the citation.'),'opening'],
    ['19:50',t('颁授奖章及证书','Investiture'),t(`${name}上台接受${medal}与年度证书。`,`${name} receives the ${medal} and diploma.`),'medal'],
    ['20:00',t('获奖者答辞','Acceptance speech'),t(`${name} · 《${tr(evening.speechTitle)}》`,`${name} · ${tr(evening.speechTitle)}`),'speech'],
    ['20:15',t('礼成','Close of ceremony'),t('获奖者向来宾致意。演奏者谢幕。','The laureate acknowledges the guests. The musicians take a final bow.'),'album']
  ]
  const presentation=[
    t('各位来宾，晚上好。','Distinguished guests, good evening.'),
    tr(evening.preamble),tr(evening.readings[1]),tr(evening.readings[2]),tr(evening.finding),
    t('我谨代表评审委员会，宣读本年度授奖词。','On behalf of the jury, I shall read this year’s citation.'),
    '“'+prize.years[0][3+lang]+'”',
    t(`${name}，请接受我们诚挚的祝贺。我谨代表${tr(prize.council)}，向你颁授 2026 年度${title}。`,`${name}, please accept our congratulations. On behalf of the ${tr(prize.council)}, I present to you ${title} 2026.`)
  ]
  return {programme,presentation,speech:evening.response.map(tr)}
}

export function ceremony(ctx) {
  const {en,t,tr,prize:award,name,medal,current,labels,nth,link,markup,chapter,newsroom,download,yearRows,paper,timeNote}=ctx
  const {programme,presentation,speech}=proceedings(en)
  const hall=tr(evening.hall)
  const bookRef=prize.code+'-2026-ceremony.pdf'
  const book=`<a class="i-link" href="assets/${bookRef}" download="${bookRef}">${t('下载典礼纪念册','Download the ceremony book')} <span>PDF</span></a>`
  const screen=(seconds=0,label=t('播放典礼视频','Watch ceremony'))=>`<button type="button" class="i-btn ev-play" data-screen="${seconds}">${playIcon}${label}${seconds?'':'<small>01:00</small>'}</button>`
  const playerButton=(i=0,label=t('播放典礼影集','Play photo essay'))=>`<button class="i-btn ev-play" data-film="${i}">${playIcon}${label}<small>01:00</small></button>`
  const eveningPic=(i,title='')=>`<button class="ev-plate" data-film="${i}" aria-label="${t('查看照片','View photograph')} ${timecode[i]} · ${tr(evening.caption[i])}">${pic(frames[i],tr(evening.caption[i]))}<span>${title||timecode[i]}</span></button>`
  const photos=()=>`<div class="ev-gallery">${frames.map((id,i)=>`<figure>${eveningPic(i)}<figcaption>${tr(evening.caption[i])}</figcaption>
    <a class="i-link" href="${path(id)}" download="${prize.code}-2026-${timecode[i].replace(':','')}.jpg">${t('下载照片','Download image')} · JPG</a></figure>`).join('')}</div>`
  const album=()=>`<div class="i-width i-page"><div class="i-crumb">${link('',t('首页','Home'))} / ${hall} / 2026</div>
    <h1>${labels.album}</h1><div class="i-actions">${screen()}${playerButton()}${link('music',labels.music)}${book}</div>${photos()}</div>`
  const score=()=>`<section class="i-width i-section ev-music">
    <figure>${eveningPic(2,t('演奏现场','Performance'))}</figure>
    <div><div class="i-kicker">${t('开场曲','Opening music')} &nbsp; / &nbsp; 19:30</div>
    <h2>${tr(evening.work)}</h2><div class="ev-meta">${tr(evening.forces)}</div><p>${tr(evening.extract)}</p>
    <audio controls preload="none" aria-label="${tr(evening.work)}" src="assets/prelude.mp3"></audio>
    ${link('music',labels.music)}</div></section>`
  const timeline=()=>`<div class="ev-rows">${programme.map(([time,event,note,p])=>`<a href="${ctx.href(p)}"><time>${time}</time><div><h3>${event}</h3><p>${note}</p></div><span>${labels[p]||t('年度公报','Communiqué')}</span></a>`).join('')}</div>`
  const journal=()=>`<section class="ev-story"><div class="i-width">
      <div class="ev-text"><div class="i-kicker">${t('评审档案选读','From the jury files')}</div>
      <h2>${tr(evening.feature)}</h2><p>${tr(evening.topic)}</p>
      <p>${tr(evening.readings[0])}</p>${link('dossier',t('查阅复核材料','Explore the jury file'))}</div>
      ${annex(t,tr)}</div></section>`
  const laureate=()=>`<section class="i-width ev-laureate i-section">
      <div><div class="i-kicker">${t('2026 年度获奖者','2026 Laureate')}</div><h2>${name}</h2>
      <p class="ev-meta">${nth(2026)}</p></div>
      <div><blockquote>“${current.citation}”</blockquote><div class="i-actions">${link('2026',t('阅读授奖公报','Prize announcement'))}${ctx.diploma}${download()}</div></div>
    </section>`
  const address=()=>`<section class="ev-address"><div class="i-width">
    ${pic('evening-2',tr(evening.caption[4]))}
    <div><div class="i-kicker">${name} &nbsp; / &nbsp; ${labels.speech}</div>
    <blockquote>“${speech[evening.quote]}”</blockquote><div class="i-actions">${screen(35.96,t('观看获奖感言','Watch the speech'))}${link('speech',t('阅读致辞全文','Read the speech'))}</div></div>
    </div></section>`
  const assets=()=>`<section class="i-width i-section ev-pair">
    <div>${pic('council',medal)}<div class="i-kicker">${t('颁授物','Insignia')}</div><h2>${medal}</h2><p>${tr(evening.detail)}</p><div class="i-actions">${link('medal',labels.medal)}${ctx.printDiploma}</div></div>
    <div>${pic('evening-0',t('典礼节目册','Printed programme'))}<div class="i-kicker">${t('出版物','Publications')}</div><h2>${t('典礼纪念册','Ceremony book')}</h2><p>${t('本届中英双语合订本，收录典礼程序、评审委员会颁授辞、获奖者答辞、开场曲导赏及典礼照片。','This bilingual edition includes the programme, the presentation and acceptance speeches, music notes and photographs from the ceremony.')}</p>${book}</div>
    </section>`
  const hero=()=>`<section class="i-stage ev-stage">${markup('gala',true)}<div class="i-gala-copy i-width">
    <div class="i-kicker">${t('2026 年度','2026')} &nbsp; · &nbsp; ${hall}</div>
    <h1>${award}<br><em>${t('颁授典礼','Award Ceremony')}</em></h1>
    <p>${t('2026 年 4 月 1 日','1 April 2026')} &nbsp; / &nbsp; 19:30</p>
    <div class="i-actions">${screen()}${link('programme',t('查阅典礼程序','View programme'))}</div>
    </div></section>`
  const highlights=()=>chapter(t('影像档案','Photographs'),labels.album,`<div class="ev-strip">${(fifth?[0,1,5]:[0,2,5]).map(i=>eveningPic(i)).join('')}</div><div class="i-actions">${link('album',t('浏览全部照片','Explore the photographs'))}${link('photos',labels.photos)}</div>`)
  const agenda=()=>chapter(t('4 月 1 日 · 北京时间','1 April · Beijing time'),t('典礼程序','Programme'),timeline()+book,'ev-agenda')
  const archive=()=>chapter(t('获奖名录','Laureates'),t('近五年授奖记录','The last five awards'),`<div class="ev-archive">${yearRows()}</div>${link('archive',t('查阅完整名录','Browse the register'))}`)
  const home=()=>hero()+laureate()+(fifth?address()+journal()+agenda():agenda()+journal()+address())+
      score()+highlights()+assets()+archive()+chapter(t('新闻办公室','Press office'),t('典礼报道','Ceremony coverage'),newsroom()+link('press',labels.press),'i-split')
  const paragraphs=lines=>lines.map(line=>`<p>${line}</p>`).join('')
  const pages={
    film:()=>filmPage(ctx),
    programme:()=>`<div class="i-width i-page ev-program"><div class="i-crumb">${link('',t('首页','Home'))} / ${hall}</div>
      <h1>${labels.programme}</h1><div class="ev-meta">${timeNote}</div><div class="i-actions">${screen()}${book}</div>${timeline()}</div>${score()}`,
    opening:()=>paper(timeNote+' / 19:38',`<div class="i-dateline">${t('评审委员会主席','Chair of the jury')} · ${hall}</div>${paragraphs(presentation)}${book}`,['speech','dossier','programme','report']),
    speech:()=>paper(timeNote+' / 20:00',`${pic('evening-2',tr(evening.caption[4]),true)}<h2>${tr(evening.speechTitle)}</h2>
      <div class="i-dateline">${name} &nbsp; · &nbsp; ${hall}</div>${screen(35.96,t('观看获奖感言','Watch the speech'))}${paragraphs(speech)}${book}`,['opening','album','programme','2026']),
    music:()=>paper(timeNote+' / 19:30',`${pic('evening-1',tr(evening.caption[2]),true)}<h2>${tr(evening.work)}</h2>
      <div class="ev-meta">${tr(evening.forces)} · 01:00</div>
      <audio controls preload="metadata" aria-label="${tr(evening.work)}" src="assets/prelude.mp3"></audio>
      <p>${tr(evening.extract)}</p><div class="i-actions">${playerButton()}<a class="i-link" download="${prize.code}-prelude.mp3" href="assets/prelude.mp3">${t('下载开场曲','Download prelude')} · MP3</a></div>`,['album','programme','speech']),
    dossier:()=>paper(evening.catalogue,`<h2>${tr(evening.feature)}</h2><p>${tr(evening.readings[0])}</p>${annex(t,tr)}
      <p>${tr(evening.readings[1])}</p><p>${tr(evening.readings[2])}</p><blockquote>${tr(evening.finding)}</blockquote>${link('report',labels.report)}`,['opening','report','2026']),
    album
  }
  return { home,pages }
}

// Both plates retain the order of the original entries when the reader changes views.
function annex(t,tr){
  const tabs=fifth?[t('步行路线','Walk'),t('叠加返程图','Add return routes')]:[t('原定行程','Original plan'),t('修订记录','Amendments')]
  const head=`<div class="ev-file"><div class="ev-index">${evening.catalogue}</div><h3>${tr(evening.archive)}</h3>
    <div class="ev-tabs">${tabs.map((label,i)=>`<button aria-pressed="${!i}" data-layer="${i}">${label}</button>`).join('')}</div>`
  const end=`<p>${tr(evening.source)}</p></div>`
  if(!fifth){
    const table=lines=>lines.map(([time,entry])=>`<div><time>${time}</time><span>${entry}</span></div>`).join('')
    const before=[['09.13',t('周六 · 下午行程','Saturday · afternoon')],['13:40',t('在站前钟楼下会合','Meet beneath the station clock')],['14:00',t('乘车出发','Train departs')]]
    const after=[['13:20',t('本日行程取消','Journey cancelled')],['20:17',t('已另送 9 月 20 日、27 日车次','Options sent for 20 and 27 Sep')],['09.16',t('确定改期至 9 月 27 日','Rescheduled for 27 Sep')]]
    return head+`<div class="ev-log" data-plane="0">${table(before)}</div><div class="ev-log" hidden data-plane="1">${table(after)}</div>`+end
  }
  const stops=t(['桥头','书店','河岸','花园'],['Bridge','Bookshop','Riverbank','Garden'])
  return head+`<svg class="ev-map" viewBox="0 0 400 194" role="img" aria-label="${stops.join(' · ')}">
    <path d="M-8 19Q54 38 90 95T180 133Q215 126 277 135T410 96" stroke="#c1d6d7" stroke-width="18" fill="none"/>
    <path d="M42 80 L144 103 L254 54 L358 77" fill="none" stroke="#113d58" stroke-width="3"/>
    ${[[42,80],[144,103],[254,54],[358,77]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" stroke="#113d58" stroke-width="3" fill="#fff"/>
      <text x="${x}" y="${y-18}" text-anchor="middle">${stops[i]}${i===3?'*':''}</text>
      <g class="ev-transfer"><path d="M${x} ${y+9}V150" stroke-dasharray="4 4" stroke="#993b21" stroke-width="2"/>
        <rect x="${x-5}" y="150" width="10" height="10" fill="#993b21"/>
        <text x="${x}" y="181" text-anchor="middle">${[12,17,22,28][i]} min</text></g>`).join('')}</svg>
    <div class="ev-mapkey" data-plane="0">${t('14:00 出发 · * 17:00 末班渡船','14:00 departure · * 17:00 last ferry')}</div>
    <div class="ev-mapkey" data-plane="1" hidden>${t('各站返家用时（分钟）','Journey time home (minutes)')}</div>`+end
}

// The audio position is the single clock for captions, seeking and image changes.
export function bindEvening(en){
  const tr=v=>v[Number(en)], t=(a,b)=>en?b:a
  $$('.ev-file',stage).forEach(file=>{
    const tabs=$$('[data-layer]',file)
    tabs.forEach(tab=>tab.onclick=()=>{
      tabs.forEach(other=>other.setAttribute('aria-pressed',String(other===tab)))
      $$('[data-plane]',file).forEach(el=>el.hidden=el.dataset.plane!==tab.dataset.layer)
      file.classList.toggle('ev-expose',tab.dataset.layer==='1')
    })
  })
  let release=()=>{}
  const inline=$('audio',stage)
  const detachFilm=bindFilm(en,()=>{release();inline?.pause()})
  $$('[data-film]',stage).forEach(button=>{
    button.onclick=()=>{
      inline?.pause()
      release()
      const first=Number(button.dataset.film)
      const autoplay=button.classList.contains('ev-play')
      const time=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0')
      const photo=i=>tr(evening.caption[i])
      show(`<div class="ev-topline"><h2 id="dialog-title">${t('典礼影集','Ceremony album')}</h2><small>${tr(prize.prize)} · 2026</small></div>
        <div class="ev-view">${frames.map((id,i)=>`<img src="${path(id)}" alt="${photo(i)}" ${i===first?'':'hidden'}>`).join('')}</div>
        <div class="ev-caption"><time></time><p></p></div>
        <div class="ev-thumbs">${frames.map((id,i)=>`<button aria-label="${timecode[i]} · ${photo(i)}" title="${timecode[i]}" data-idx="${i}"><img src="${path(id)}" alt=""></button>`).join('')}</div>
        <div class="ev-controls"><button class="ev-run" type="button"></button><span class="ev-clock"></span><input class="ev-range" aria-label="${t('播放进度','Playback position')}" type="range" min="0" max="60" step="0.1" value="0">
          <span>01:00</span><button class="ev-mute" type="button"></button></div>
        <div class="ev-credit">${t('开场曲','Prelude')} &nbsp; / &nbsp; ${tr(evening.work)} &nbsp; · &nbsp; ${tr(evening.forces)}</div>
        <div role="status" class="ev-status"></div>
        <audio preload="auto" src="assets/prelude.mp3"></audio>`,'ev-player')
      const audio=$('audio',overlay)
      const images=$$('.ev-view img',overlay)
      const keys=$$('.ev-thumbs button',overlay)
      const play=$('.ev-run',overlay), mute=$('.ev-mute',overlay), range=$('.ev-range',overlay)
      const status=$('.ev-status',overlay)
      const sync=()=>{
        play.innerHTML=audio.paused?playIcon:'<svg viewBox="0 0 20 20" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M4 3H8V17H4ZM12 3H16V17H12Z"/></svg>'
        play.setAttribute('aria-label',audio.paused?t('播放','Play'):t('暂停','Pause'))
        mute.textContent=audio.muted?t('开声','Unmute'):t('静音','Mute')
      }
      let active=-1
      const draw=position=>{
        if(!overlay.open||!overlay.contains(audio))return
        const pos=Math.max(0,Math.min(position,60))
        $('.ev-clock',overlay).textContent=time(pos)
        range.value=pos
        range.setAttribute('aria-valuetext',time(pos))
        const index=marks.filter(start=>start<=pos).length-1
        if(index===active)return
        active=index
        $('.ev-caption time',overlay).textContent=timecode[index]
        $('.ev-caption p',overlay).textContent=photo(index)
        images.forEach((img,i)=>{
          img.hidden=i!==index
          keys[i].setAttribute('aria-pressed',String(i===index))
        })
      }
      const seek=seconds=>{
        draw(seconds)
        if(!audio.error)audio.currentTime=seconds
      }
      const resume=()=>{
        if(audio.ended||audio.currentTime>=59.99)seek(0)
        audio.play().catch(err=>{
          if(err.name!=='AbortError')status.textContent=t('音频暂不可用，仍可点选照片。','Audio unavailable. Use the thumbnails to browse.')
          sync()
        })
      }
      keys.forEach((key,i)=>key.onclick=()=>seek(marks[i]))
      play.onclick=()=>audio.paused?resume():audio.pause()
      mute.onclick=()=>{audio.muted=!audio.muted;sync()}
      range.oninput=()=>seek(Number(range.value))
      audio.ontimeupdate=()=>draw(audio.currentTime)
      audio.onplay=audio.onpause=audio.onended=sync
      const onKey=ev=>{
        if(ev.target===range||!['ArrowLeft','ArrowRight'].includes(ev.key))return
        ev.preventDefault()
        seek(marks[(active+(ev.key==='ArrowLeft'?5:1))%6])
      }
      overlay.addEventListener('keydown',onKey)
      release=()=>{
        audio.ontimeupdate=audio.onplay=audio.onpause=audio.onended=null
        audio.pause()
        overlay.removeEventListener('keydown',onKey)
        overlay.removeEventListener('close',release)
        release=()=>{}
      }
      overlay.addEventListener('close',release)
      seek(marks[first]);sync()
      if(autoplay)resume()
    }
  })
  return ()=>{detachFilm();release();inline?.pause()}
}
