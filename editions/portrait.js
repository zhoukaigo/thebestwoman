import {$,$$,stage,show} from './core.js'
import {unlock,bindNote,truth} from './epilogue.js'
const marks=[
 ['伞沿','画布之下有另一把伞。第一稿画的是伞内侧，角落留着一只扶伞的手。后来画家站远了，只画她一个人，握伞的手却一直舍不得擦。'],
 ['裙边','十九层白色里有两粒金粉。检验员在同年的奖杯上找到一模一样的划痕。捐赠人勉强承认，他曾想把一整座奖磨进去。'],
 ['海面','帆船的倒影中有两根桅杆，水面以上却只有一根。修复师调转画框，发现多出来的一根是字母 W 的最后一笔。']
]
export function portrait(){
  let amount=0,uncovered=false,xray=false,seen=new Set()
  stage.innerHTML=`<header class="second-head"><svg width="38" height="40" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 38V18a17 17 0 0 1 34 0v20ZM9 38V18a11 11 0 0 1 22 0v20ZM15 38V18a5 5 0 0 1 10 0v20Z"/></svg><h1>四月美术馆</h1><small>THE APRIL MUSEUM</small></header>
  <div class="atelier"><section><figure id="oil">
  <img src="assets/portrait.webp" alt="海滨花丛中的邹家璐，白色衣裙，手持浅黄的伞">
  <canvas width="480" height="600" id="dust" aria-label="轻擦画面，清理旧清漆"></canvas>
  <div id="hidden-word" hidden>THE BEST <i>WO</i>MAN</div>
  ${marks.map(([t],i)=>`<button data-mark="${i}" aria-label="查看${t}" hidden>0${i+1}</button>`).join('')}</figure></section>
  <article id="curator"><div class="eyebrow">馆藏研究　/　NO. 2022.0408</div><h2>未完成的肖像</h2>
  <p class="credit">佚名　·　布面油画　·　私人借展</p><div id="label" aria-live="polite"></div></article></div>`
  const canvas=$('#dust'),ctx=canvas.getContext('2d',{willReadFrequently:true})
  const g=ctx.createLinearGradient(0,0,460,530)
  g.addColorStop(0,'#422a10ae');g.addColorStop(.56,'#ab77298f');g.addColorStop(1,'#492008ad')
  ctx.fillStyle=g;ctx.fillRect(0,0,480,600)
  for(let i=0;i<18000;i++){
    ctx.fillStyle=i%2?'#24150738':'#e9cf9c2e'
    ctx.fillRect(Math.random()*480,Math.random()*600,Math.random()*3,1)
  }
  ctx.globalCompositeOperation='destination-out'
  function brush(x,y){
   const gradient=ctx.createRadialGradient(x,y,31,x,y,63)
   gradient.addColorStop(0,'#000');gradient.addColorStop(1,'#0000')
   ctx.fillStyle=gradient;ctx.fillRect(x-64,y-64,128,128)
  }
  function check(){
   const data=ctx.getImageData(0,0,480,600).data
   let clear=0
   for(let k=3;k<data.length;k+=52)if(data[k]<45)clear++
   amount=Math.min(100,Math.round(100*clear/(data.length/52*.43)))
   uncovered=amount>=100
   if(uncovered){canvas.hidden=true;render()}
   else $('#dust-meter').textContent=amount+'%'
  }
  function wipe(e){
   const r=canvas.getBoundingClientRect()
   brush(480*(e.clientX-r.left)/r.width,600*(e.clientY-r.top)/r.height)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);wipe(e)}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))wipe(e)}
  canvas.onlostpointercapture=check
  function render(){
   $('#oil').classList.toggle('infra',xray)
   $('#hidden-word').hidden=!xray||seen.size<3
   $$('[data-mark]').forEach((b,i)=>{
    b.hidden=!xray;b.classList.toggle('visited',seen.has(i))
    b.onclick=()=>{seen.add(i);render();show(`<div class="micro">红外成像　/　0${i+1}</div><h2 id="dialog-title">${marks[i][0]}</h2><p class="prose">${marks[i][1]}</p>`)}
   })
   $('#label').innerHTML=!uncovered?`<p>借展人只提了一个条件。展出前，请弄清楚为什么一幅名为《世界最优秀男人》的画里，站着一位女士。</p>
   <div class="spread"><b>01　清理发黄的清漆</b><span id="dust-meter">${amount}%</span></div>
   <p>用手指或鼠标擦拭画面，松开查看进度。也可交给修复师完成。</p>
   <button id="clean" class="dialog-action">请修复师协助</button>`:
   `<div class="spread"><b>02　检查画布底稿</b><span>${seen.size} / 3</span></div>
   <p>${seen.size===3?'补上的两个字母终于浮现。画中人是邹家璐。藏品卡上最早的标题，恰好也存在于一个真实网页的第一份代码里。':xray?'点击画中的三个编号，检查伞沿、裙边与海上的帆船。':'清漆之下浮现出金色的粉末。切换到模拟红外模式，寻找第一次落笔的位置。'}</p>
   <div class="action-group"><button id="xray" class="dialog-action">${xray?'查看原色':'模拟红外成像'}</button>${seen.size===3?'<button class="quiet-action" id="real">查看真实修改</button>':''}</div>
   ${seen.size===3?unlock('portrait')+'<button class="quiet-action" id="new-oil">重新修复</button>':''}`
   if(!uncovered)$('#clean').onclick=()=>{ctx.clearRect(0,0,480,600);check()}
   else $('#xray').onclick=()=>{xray=!xray;render()}
   if(seen.size===3){bindNote('portrait');$('#real').onclick=truth;$('#new-oil').onclick=portrait}
  }
  render()
}
