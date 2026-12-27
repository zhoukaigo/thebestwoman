import {$,$$,stage,picture,toast} from './core.js'

const points=[[50,28],[70,10],[89,31],[80,61],[50,91],[20,61],[11,31],[30,10]]
const words=['从地球出发。','经过第一句「在吗」。','经过一条删掉又重写的消息。','绕开一场过于隆重的颁奖礼。','等一颗路过的流星。','把没好意思说的话带上。','再靠近一点。','到啦。这里离你的心，刚好一颗星。']
const diamond='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 0Q26 21 48 24Q26 27 24 48Q21 27 0 24Q21 21 24 0Z"/></svg>'
function makeMap(photo){
  const c=document.createElement('canvas')
  c.width=1560;c.height=1060
  const g=c.getContext('2d')
  if(!photo.naturalWidth)return toast('星空还在加载，请再试一次')
  const w=1060*photo.naturalWidth/photo.naturalHeight
  g.drawImage(photo,(1560-w)/2,0,w,1060)
  g.strokeStyle='#fff1c0';g.fillStyle='#fff2ca';g.lineWidth=2.5
  g.strokeRect(28,28,1504,1004)
  g.textAlign='center';g.font='54px AwardSong, serif'
  g.fillText('家 璐 星 座',780,134)
  g.font='24px Georgia, serif';g.fillText('J I A L U    /    0 4 . 0 1 . 2 0 2 6',780,186)
  g.translate(780,440)
  const coords=points.map(([x,y])=>[(x-50)*7,(y-50)*4.5])
  g.beginPath()
  coords.forEach(([x,y])=>g.lineTo(x,y))
  g.closePath();g.stroke()
  g.shadowColor='#ffe499';g.shadowBlur=20
  for(const [x,y] of coords){
    g.save();g.translate(x,y);g.beginPath()
    for(let i=0;i<8;i++){
      const r=i%2?5:19
      g.lineTo(r*Math.cos(i*Math.PI/4),r*Math.sin(i*Math.PI/4))
    }
    g.closePath();g.fill();g.restore()
  }
  g.shadowBlur=4;g.shadowColor='#102244'
  g.fillStyle='#fff5d9';g.font='34px AwardSong, serif'
  g.fillText('全宇宙只有一个人会认这个星座。也够了。',0,308)
  g.font='22px Georgia, serif';g.fillText('THE BEST WOMAN     /     FOR ZOU JIALU',0,556)
  picture('邹家璐的私人星图',c.toDataURL('image/png'),'家璐星座')
}
export function stars(){
  stage.innerHTML=`<section class="sky">
    <img class="sky-art" src="assets/stars.webp" alt="银河下的湖岸，两个人并肩坐在草地上">
    <div class="fireflies" aria-hidden="true">${Array.from({length:50},(_,i)=>`<i style="left:${(i*41)%100}%;top:${(i*31)%86}%;animation-delay:-${i%17*.22}s"></i>`).join('')}</div>
    <span class="meteor"></span><span class="meteor second"></span>
    <header class="sky-mark line">${diamond} JIALU　/　天文台</header>
    <div class="sky-heading"><h1>为你连一片星空</h1><p id="prompt">轻触八颗星，看看它们藏着什么。</p></div>
    <div class="constellation">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="connections" aria-hidden="true"></svg>
      ${points.map(([x,y],i)=>`<button class="star" aria-label="点亮第${i+1}颗星" aria-pressed="false" style="left:${x}%;top:${y}%;--delay:-${i*.54}s">${diamond}</button>`).join('')}
    </div>
    <footer class="star-status" aria-live="polite"><p>已点亮　0 / 8</p>
      <div class="center"><button id="auto">自动连星</button><button id="map" hidden>保存星图</button><button id="clear" hidden>再来一次</button></div>
    </footer>
  </section>`
  const buttons=$$('.star'), chart=$('.connections'), lit=new Set()
  let timer
  const stop=()=>{clearInterval(timer);timer=null}
  function draw(){
    const done=lit.size===points.length
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',lit.has(i)))
    const linked=[...lit].sort((a,b)=>a-b).map(i=>points[i].join(',')).join(' ')
    chart.innerHTML=`<polyline points="${linked}${done?' '+points[0].join(','):''}" fill="none" stroke="#ffeabc" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`
    $('.sky-heading h1').textContent=done?'家璐星座':'为你连一片星空'
    $('#prompt').textContent=done?'全宇宙只有一个人会认这个星座。也够了。':'轻触八颗星，看看它们藏着什么。'
    $('.star-status p').textContent=lit.size?words[lit.size-1]+(done?'':'　'+lit.size+'/8'):'已点亮　0 / 8'
    $('#auto').hidden=done
    $('#clear').hidden=$('#map').hidden=!done
    if(done)stop()
  }
  buttons.forEach((button,i)=>button.onclick=()=>{lit.add(i);draw()})
  $('#auto').onclick=()=>{
    const next=()=>{
      const index=points.findIndex((_,i)=>!lit.has(i))
      if(index!==-1)lit.add(index)
      draw()
    }
    if(timer){stop();$('#auto').textContent='继续连星';return}
    $('#auto').textContent='暂停'
    timer=setInterval(next,800);next()
  }
  $('#map').onclick=()=>makeMap($('.sky-art'))
  $('#clear').onclick=()=>{stop();lit.clear();$('#auto').textContent='自动连星';draw()}
  return stop
}
