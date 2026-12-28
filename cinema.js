import {$,$$,stage,icon,show,overlay} from './core.js'
import {quarter,leaf,unlock,bindNote} from './epilogue.js'
const cuts=[
 [0,'01　留座','18:00。大银幕上，一束花坐在七排正中。','他说，把这里空着吧。她喜欢看字幕，看完最后一个名字才肯走。'],
 [1,'02　倒带','放映员发现，最佳女主角在成片里的出镜时长是零秒。','胶片盒底压着两截废片。第一截有声音，第二截只有雨。'],
 [2,'03　声轨','“你好，我来领……那个，世界最……”','他对着玻璃，练习了一整场颁奖词。她在摄影机后面笑，害他又忘了词。'],
 [3,'03　空镜','镜头跟着一把伞，绕着影院转了第三圈。','录音单上写着，收雨声。场记偷偷补了一行，等一个走错门的人。'],
 [1,'04　换卷','放映员有点犹豫。胶片到这里，按理说就该结束了。','银幕上的幕布开了。银幕里的观众，正对着你坐的方向鼓掌。'],
 [3,'05　返场','那天唯一拍到两人的画面，来自路边的一块积水。','她将摄影机搁在地上，跑进了自己的电影。'],
 [0,'05　字幕','摄影　邹家璐　　导演　邹家璐　　灯光　邹家璐','等最后一行滚完，她才答应了他。奖杯归她，明天的电影票归他买。'],
 [2,'05　重拍','忽然响起画外音，“周凯，这条不算，你再来一次。”','他把稿子扔了。“你明天还拍吗？我可以再来淋一天雨。”']
]
const qas=[
 ['为什么是零秒？','评委会答记者问','初审时我们按出镜时长排序，她排在一棵梧桐树和一台售票机后面。后来我们请剪辑师把由她引发的部分全部删去，放映时只剩一张版权声明。'],
 ['最难拍的是哪一场？','场记的工作日志','那束花。导演说，花不能看起来像在等人。美术组把花束摆出了十八种不同的角度。最后一个镜头，男演员自己去坐在花旁边，花立刻就不等了。'],
 ['谁是唯一提出异议的评委？','封存的反对票','邹家璐。她认为当晚在雨里来回走了二十七遍的周先生至少值得一个安慰奖。经组委会表决，决定把那张电影票报销了。']
]
export function cinema(){
 const music=new Audio('assets/score.mp3')
 music.loop=true
 let interrupted=false,elapsed=0,cut=0,running=false,last=0,timer,source=2
 const stop=()=>{clearInterval(timer);music.pause();running=false}
 function home(){
   stop()
   stage.innerHTML=`<div class="cinema-poster"><header class="second-head">${leaf}<div><h1>映海国际电影节</h1><small>YINGHAI FILM FESTIVAL</small></div><nav><button id="film-list">本届获奖名单</button><button id="after">映后对谈</button></nav></header>
   <article class="appear"><div class="eyebrow">第五届　/　主竞赛单元　·　最佳女主角</div>
   <h2>镜头以外</h2><em>Outside the Frame</em>
   <p>最佳女主角邹家璐，<br>在正片里一秒钟都没出现。</p>
   <div class="action-group"><button id="play" class="story-btn major">${icon('play')}入场放映</button><button id="note" class="story-btn">评审团手记</button></div>
   <div class="cinema-data">互动短片　 /　 约 35 秒　 /　 3 种结局</div></article></div>
   <article id="film-talk"><div class="eyebrow">IN CONVERSATION　/　01 APR 2026</div><h2>映后对谈</h2>${qas.map(([q,by,txt])=>`<details><summary>${q}</summary><b>${by}</b><p>${txt}</p></details>`).join('')}<small>映海国际电影节　·　四月一日虚构特映</small><div class="mobile-extra"><button id="awards-list">本届获奖名单</button></div></article>`
   $('#after').onclick=()=>$('#film-talk').scrollIntoView()
   $('#film-list').onclick=()=>show(`<div class="micro">OFFICIAL SELECTION　·　2026</div><h2 id="dialog-title">主竞赛单元获奖名单</h2><p class="prose">最佳影片　《镜头以外》<br>最佳女主角　邹家璐<br>最佳摄影　邹家璐<br>最佳音响　侧门外的一场雨<br>终身成就奖　七排中间那把从不折起的椅子</p>`)
   $('#note').onclick=()=>show(`<div class="micro">JURY STATEMENT　/　特别授予</div><h2 id="dialog-title">致这部电影的引力</h2><p class="prose">我们逐帧检查了整部影片。玻璃里的倒影、玻璃外的雨、每一位演员的目光，都不约而同地偏向画面右侧约十五度。<br><br>那里坐着一个人。我们决定把世界最优秀女性奖，颁给能够让一部电影朝她倾斜的邹家璐。</p><button class="dialog-action" id="from-note">开始放映</button>`)
   $('#awards-list').onclick=$('#film-list').onclick
   $('#play').onclick=play
 }
 function play(){
  overlay.close();stop();window.scrollTo(0,0)
  cut=0;source=2;music.currentTime=0;music.muted=false
  stage.innerHTML=`<div class="projector"><header class="second-head"><button id="leave">返回影展</button></header><div class="framebox"><div id="film-image"></div><div id="caption" aria-live="polite"></div></div>
   <div class="film-controls"><div id="film-track"><i></i></div><div class="spread"><button id="pause"></button><span class="eyebrow" id="reel"></span><button id="skip">下一幕</button><button aria-label="声音" id="mute"></button></div></div><div id="editing"></div></div>`
  $('#leave').onclick=home
  $('#pause').onclick=()=>{if(running){stop();$('#pause').textContent='继续'}else resume()}
  const sound=()=>$('#mute').innerHTML=music.muted?'静音':icon('sound')+' 有声'
  $('#mute').onclick=()=>{music.muted=!music.muted;sound()}
  sound()
  $('#skip').onclick=advance
  project(0)
 }
 function resume(){
   running=true;last=performance.now()
   music.play().catch(()=>{})
   $('#pause').textContent='暂停'
   timer=setInterval(()=>{
    const now=performance.now()
    if(document.hidden||overlay.open){last=now;interrupted=true;music.pause();return}
    if(interrupted){interrupted=false;music.play().catch(()=>{})}
    elapsed+=now-last;last=now
    const progress=Math.min(elapsed/7200,1)
    $('#film-track i').style.width=(100*progress)+'%'
    if(progress>.45)$('#caption').textContent=cuts[cut][3]
    if(progress===1)advance()
   },80)
 }
 function project(i){
   clearInterval(timer)
   cut=i;elapsed=0
   const [image,label,caption]=cuts[i]
   $('.film-controls').hidden=false
   $('#editing').innerHTML=''
   $('#film-image').innerHTML=`<div class="quarter" style="${quarter('reel',image)}"></div>`
   $('#reel').textContent=label
   $('#caption').textContent=caption
   $('#film-track i').style.width=0
   resume()
 }
 function advance(){
  stop()
  const edit=$('#editing')
  if(cut===0||cut===2||cut===3){project(cut===0?1:4);return}
  $('.film-controls').hidden=true
  $('#caption').textContent=cuts[cut][3]
  if(cut===1||cut===4){
   const first=cut===1
   edit.innerHTML=`<p>${first?'哪段废片要接回去？':'最后七秒，留下什么？'}</p><div class="center"><button class="story-btn major">${first?'他忘词的声音':'继续跟拍'}</button><button class="story-btn">${first?'门外的空镜':'在这里落幕'}</button></div>`
   $$('#editing button').forEach((b,i)=>b.onclick=()=>{if(first){source=i+2;project(source)}else project(i?6:source===2?7:5)})
  }else{
   edit.innerHTML=`<div class="eyebrow">终剪版 0${cut-4}　/　${['银幕之外','片尾彩蛋','再来一条'][cut-5]}</div><div class="center"><button id="recut">↺　重新剪辑</button>${unlock('cinema')}</div>`
   $('#recut').onclick=play;bindNote('cinema')
  }
 }
 function fromNote(e){if(e.target.id==='from-note')play()}
 overlay.addEventListener('click',fromNote)
 home()
 return ()=>{stop();overlay.removeEventListener('click',fromNote)}
}
