import { $, $$, show, overlay, stage } from './core.js'
import { record } from './records.js'

const src = 'assets/ceremony.mp4'
const cover = 'assets/ceremony-poster.jpg'
const scenes = [
  [0, '开场', 'Opening'],
  [3.8, '宣布结果', 'Announcement'],
  [22.34, '走上舞台', 'Entrance'],
  [27.88, '颁授证书', 'Presentation'],
  [35.96, '获奖感言', 'Speech']
]

function player(en) {
  const t = (a, b) => en ? b : a
  const title = t('年度颁授典礼', 'Award ceremony')
  const nav = scenes.map(([time, zh, eng]) => `<button type="button" data-start="${time}">
    <time>00:${String(Math.round(time)).padStart(2, '0')}</time>${t(zh, eng)}</button>`).join('')
  const file = record.code + '-2026-ceremony.mp4'
  return `<section class="ev-film" aria-label="${title}">
    <video controls playsinline preload="none" poster="${cover}" src="${src}" width="1280" height="720" aria-label="${record.prize[Number(en)]} · 2026 · ${title}">
      <track src="assets/ceremony.en.vtt" kind="captions" label="English" srclang="en">
    </video>
    <div class="ev-scenes" role="group" aria-label="${t('视频章节','Chapters')}">${nav}</div>
    <div class="ev-filmbar">
      <span>${t('英语原声 · 中文字幕', 'English · Chinese subtitles')} &nbsp; / &nbsp; 01:00</span>
      <a href="${src}" download="${file}">${t('下载视频','Download')} · MP4</a>
    </div>
    <div class="ev-alert" role="status" hidden>${t('请点播放器中的播放按钮，或','Press play in the player or')} <a href="${src}" target="_blank" rel="noopener">${t('单独打开视频','open the video separately')}</a></div>
  </section>`
}

export function filmPage({ en, t, link, labels, timeNote, name }) {
  return `<div class="i-width i-page ev-screening">
    <div class="i-crumb">${link('', t('首页','Home'))} / ${timeNote}</div>
    <h1>${labels.film}</h1>
    ${player(en)}
    <div class="i-actions">${link('speech', name + ' · ' + labels.speech)}${link('medal',labels.medal)}${link('programme',t('典礼程序','Programme'))}${link('album',labels.album)}</div>
  </div>`
}

function connect(root) {
  const video = $('video', root)
  const buttons = $$('[data-start]', root)
  const alert = $('.ev-alert', root)
  const sync = () => {
    const current = buttons.filter(b => Number(b.dataset.start) <= video.currentTime).at(-1)
    buttons.forEach(b => {
      if (b === current) b.setAttribute('aria-current', 'step')
      else b.removeAttribute('aria-current')
    })
  }
  const play = seconds => {
    // Setting the default start position before metadata loads keeps playback
    // in the same user gesture on mobile, even on a direct jump to the speech.
    video.currentTime = seconds
    video.play().catch(err => {
      if (err.name !== 'AbortError') alert.hidden = false
    })
  }
  buttons.forEach(b => b.onclick = () => play(Number(b.dataset.start)))
  video.onplaying = () => { alert.hidden = true }
  video.onerror = () => { alert.hidden = false }
  video.ontimeupdate = video.onseeked = sync
  sync()
  return {
    play,
    stop() {
      video.onerror = video.onplaying = video.ontimeupdate = video.onseeked = null
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }
}

export function bindFilm(en, pauseAudio) {
  const t = (a,b) => en ? b : a
  const inline = $('.ev-film', stage)
  const mounted = inline && connect(inline)
  let active
  const release = () => {
    overlay.removeEventListener('close', release)
    active?.stop()
    active = null
  }
  $$('[data-screen]', stage).forEach(button => button.onclick = () => {
    pauseAudio()
    release()
    show(`<div class="ev-topline"><h2 id="dialog-title">${t('年度颁授典礼','Award ceremony')}</h2>
      <small>${record.prize[Number(en)]} · 2026</small></div>${player(en)}`, 'ev-player ev-cinema')
    active = connect(overlay)
    overlay.addEventListener('close', release)
    active.play(Number(button.dataset.screen))
  })
  return () => { release(); mounted?.stop() }
}
