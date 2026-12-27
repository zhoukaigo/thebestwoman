import {$,$$,stage,icon} from './core.js'
import {unlock,bindNote} from './epilogue.js'
const broadcasts=[
 [89.3,'rain','密密的碎响落在棚顶，偶尔有水滴从伞骨滑下来。','一场雨','煎蛋的油声','天气台核实过，这场雨原定五点停。有人求它多下七分钟，给两个人一个同路的借口。','别急着撒盐。听，远处还有积水被鞋踏开的声音。'],
 [96.4,'spool','短促的咔哒声连成一片，马达慢慢停转。','一台打字机','一台放映机','影院来信，说剪下来的废片里，有个人每次喊停之后还会偷偷看摄影师两秒。','字打得再快，也总得把手从键盘上拿开一次吧？'],
 [105.2,'train','匀速滚动的低响里，车轮一对一对地越过轨道接缝。','一趟列车','一队踢踏舞演员','列车长说，七排那位乘客没下车，只把伞送下去了。他说车上的雨还小，不要紧。','舞台不太可能拐这么大的弯。上一班经过这里是昨晚六点。']
]
export function radio(){
 let disposed=false,assigned=new Set(),channel=0,caption=false,on=false,tuning=893
 const speaker=new Audio()
 speaker.loop=true
 stage.innerHTML=`<header class="second-head"><h1>FM · 失物招领电台</h1></header>
 <div class="broadcast"><div class="receiver"><div class="faceplate">
 <div class="spread radio-label"><b>JIĀLÙ</b><span>STEREO　·　FM 07</span></div>
 <div class="dial"><div class="spread">${Array.from({length:11},(_,i)=>`<span>${88+i*2}</span>`).join('')}</div><div class="freq-lines"></div><i id="needle"></i>
 <input id="fm" type="range" aria-label="调频" min="880" max="1080" value="893"></div>
 <div class="receiver-bottom"><div class="grille"></div><div><output id="freq">89.3</output> MHz<br><small id="signal"></small></div><button id="power" aria-label="播放或停止" class="knob"></button></div>
 </div></div>
 <div class="presets">${broadcasts.map(([f],i)=>`<button data-ch="${i}">${f} MHz</button>`).join('')}</div>
 <div id="radio-show" aria-live="polite"></div></div>`
 function play(){
  speaker.pause()
  if(channel<0||!on)return
  speaker.src='assets/'+broadcasts[channel][1]+'.mp3'
  speaker.play().catch(()=>{if(speaker.error&&!disposed&&stage.querySelector('#radio-show')){on=false;caption=true;render()}})
 }
 function tune(){
  tuning=+$('#fm').value
  const old=channel
  channel=broadcasts.findIndex(b=>Math.abs(b[0]*10-tuning)<=2)
  $('#needle').style.left=((tuning-880)/2)+'%'
  $('#freq').textContent=(tuning/10).toFixed(1)
  $('#fm').setAttribute('aria-valuetext',(tuning/10).toFixed(1)+' 兆赫')
  if(channel!==old){caption=false;play()}
  render()
 }
 function render(){
  const done=assigned.size===3,found=assigned.has(channel)
  const b=broadcasts[channel]
  $('#signal').textContent=channel<0?'无信号':on?'立体声　●':'已锁定　○'
  $('#power').classList.toggle('lit',on)
  $$('[data-ch]').forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',channel===i)
   btn.textContent=(assigned.has(i)?'✓ ':'')+broadcasts[i][0]+' MHz'
  })
  $('#radio-show').innerHTML=`<div class="spread"><div class="eyebrow">18:0${done?7:assigned.size*2}　 /　已认领 ${assigned.size} / 3</div><button class="line" id="sound-on">${icon('sound')} ${on?'停止':'开声收听'}</button></div>
  ${done?`<h2>寻人启事，撤销了。</h2><p>最后一条留言来自邹家璐。“导播老师，刚才找伞的、找车的、找电影票的，都是我。我其实在找那个不敢说想见我的人。”</p><p>“刚才他来接我了。麻烦片尾报一下，他获得的是世界上最值得等七分钟的人奖。”</p>${unlock('radio')}<button id="reset-fm" class="quiet-action">再听一遍</button>`:
   channel<0?'<h2>沙沙……</h2><p>拖动红针，或点上方三个预置频率，接收一件被遗忘的声音。</p>':
   found?`<h2>已认领　/　${channel===1?b[4]:b[3]}</h2><p>${b[5]}</p><button id="more" class="dialog-action">搜索下一台　→</button>`:
   `<h2>谁把声音落在了这里？</h2><p id="hint">${caption?b[2]:'这里是邹家璐的晚间专场。请辨认三卷录音，找回最后一条被盖住的留言。'}</p>
   <div class="action-group"><button class="story-btn major" id="answer-a">${b[3]}</button><button class="story-btn" id="answer-b">${b[4]}</button><button id="hint-fm" class="quiet-action">${caption?'收起文字':'看声音描述'}</button></div>`}`
  $('#sound-on').onclick=$('#power').onclick=()=>{on=!on;play();render()}
  if(done) {bindNote('radio');$('#reset-fm').onclick=()=>{assigned.clear();$('#fm').value=893;tune()}}
  else if(found)$('#more').onclick=()=>{$('#fm').value=Math.round(broadcasts.find((_,j)=>!assigned.has(j))[0]*10);tune()}
  else if(channel>=0){
    $('#hint-fm').onclick=()=>{caption=!caption;render()}
    ;['a','b'].forEach((k,i)=>$('#answer-'+k).onclick=()=>{
     if((channel===1?1:0)===i){assigned.add(channel);render();if(assigned.size===3){on=false;play();render()}}
     else $('#hint').textContent=b[6]
    })
  }
 }
 $('#fm').oninput=tune
 $$('[data-ch]').forEach((b,i)=>b.onclick=()=>{$('#fm').value=Math.round(broadcasts[i][0]*10);tune()})
 tune()
 return ()=>{disposed=true;speaker.pause();speaker.removeAttribute('src')}
}
