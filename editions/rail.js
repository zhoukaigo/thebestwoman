import {$,$$,stage,picture,icon} from './core.js'
import {quarter,bindNote,unlock} from './epilogue.js'
const years=[
 ['2022','第一次颁奖那天','年轻一点的自己正在车窗玻璃上练习签名。她在等一个网址打开。列车穿过隧道，信号断了。','告诉她得奖了','递给她一张纸','她“哇”了一声，给他发了七条消息，撤回六条。最后留下一个问号。','她没用纸写字。她折了一只小船，装了颗梅子糖，说要给那个熬夜做网站的人。'],
 ['2026','典礼开场前一刻','广播念到邹家璐的名字，说她有一件行李落在颁奖礼。车长拖来一只箱子，里面装着他练坏的三十二份开场白。','翻最上面一张','翻箱底那张','“尊敬的各位来宾。” 这张纸上他已经把“各位”划掉了。','底稿没有抬头，只有“想见你”三个大字。上面摞了三十二次不好意思。'],
 ['2056','第三十一次重逢','卖饮料的人推着小车停在她面前。车上卖着三十年后早已绝版的东西，纸车票、耳机线，还有多出来的一个下午。','买一张纸车票','买一个下午','她摸到票背面凸起的圆珠笔字迹。“别把这张也洗了。上次那张，我拼了一晚上。”','她拎着沉甸甸的下午下车。他在检票口递给她一根快化的冰棍，和三十年前一样。']
]
const seats=['01A','01B','01C','01D','02A','02B','02C','02D']
export function rail(){
 let year=0,seat=4,part=0,choice=0
 const windowSeat=()=>[0,3,4,7].includes(seat)
 function run(){
  const yr=years[year]
  const exit=windowSeat()?'列车员在起雾的窗上画了一颗心。外面骑车的人看见，连追了两站。':'过道里有人喊“借过”。一把湿漉漉的黄伞自己踮着脚，走到了她旁边。'
  const destination=choice===0?'原路返回':'再坐一站'
  stage.innerHTML=`<header class="second-head"><b class="rr-monogram">R</b><div><h1>汐见海岸铁道</h1><small>SHIOMI COAST RAILWAY</small></div></header>
  <section class="rail-grid"><div class="track-art quarter" style="${quarter('rail',part)}"><span>海 岸 急 行　 04 01</span></div>
  <div class="rail-body appear"><div class="eyebrow">${['乗車券　/　单程票','01　/　离开本站','02　/　黄昏停靠','03　/　抵达昨天'][part]}</div>
  <h2>${['开往昨天的列车',yr[0]+' 年的她','晚霞站，停七分钟','邹家璐，到站了。'][part]}</h2>
  ${part===0?`<p>请选择抵达的年份。每张世界最优秀女性奖证书，可兑换一次回程。</p>
   <div class="years">${years.map(([num,title],i)=>`<button aria-pressed="${year===i}" data-y="${i}">${num}<small>${title}</small></button>`).join('')}</div>
   <div class="spread seat-label"><b>选择座位　·　${seats[seat]} ${windowSeat()?'靠窗':'过道'}</b><small>灰色已售</small></div>
   <div class="seats">${seats.map((s,i)=>`<button data-seat="${i}" ${[1,3,6].includes(i)?'disabled':''} aria-pressed="${seat===i}">${s}</button>`).join('')}</div>
   <button class="dialog-action" id="board">检票上车　→</button>`:
   `<article>${[null,yr[2],yr[5+choice]+'\n\n'+exit,'站台上的大钟只走了七分钟。'+(choice===0?'他居然还在原地，手里有两杯刚买的热茶。':'下一站没有站名，只有一个撑伞的人冲她挥手。')+'\n\n“这趟车怎么这么慢？”\n“我在等你选一个愿意让我出现的年份。”'][part]}</article>
   <div class="action-group">${part===3?`<button class="dialog-action" id="ticket">${icon('scroll')}保存纪念车票</button><button class="quiet-action" id="ride">再乘一次</button>`:part===1?yr.slice(3,5).map((s,i)=>`<button data-act="${i}" class="story-btn ${i?'':'major'}">${s}</button>`).join(''):`<button class="dialog-action" id="alight">${destination}　→</button>`}</div>${part===3?unlock('rail'):''}`}</div></section>
   <div class="rail-line">${['今天 18:00','海风站','晚霞站','昨天 18:07'].map((s,i)=>`<span class="${part>=i?'arrived':''}">${s}</span>`).join('')}</div>`
  const go=()=>{part++;run();window.scrollTo(0,0)}
  $$('[data-y]').forEach((b,i)=>b.onclick=()=>{year=i;run()})
  $$('[data-seat]').forEach((b,i)=>b.onclick=()=>{seat=i;run()})
  $$('[data-act]').forEach((b,i)=>b.onclick=()=>{choice=i;go()})
  if(!part)$('#board').onclick=go
  if(part===2)$('#alight').onclick=go
  if(part===3){bindNote('rail');$('#ticket').onclick=ticket;$('#ride').onclick=rail}
 }
 function ticket(){
  const c=document.createElement('canvas');c.width=1440;c.height=720
  const g=c.getContext('2d')
  const ink='#153c4a',red='#b44732'
  g.fillStyle='#fcf5de';g.fillRect(0,0,1440,720)
  for(let y=0;y<720;y+=22){g.beginPath();for(let x=0;x<=1440;x+=4)g.lineTo(x,y+8*Math.sin((x+y)/23));g.strokeStyle='#46887b30';g.stroke()}
  g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(24,24,1392,672)
  function text(s,x,y,size,color=ink){g.fillStyle=color;g.font=size+'px AwardSong,serif';g.fillText(s,x,y)}
  text('汐 见 海 岸 铁 道　/　纪念乘车券',80,120,43)
  text('No. 04 01 18 07',1060,118,36,red)
  text('今天　 ⟶　 昨天',76,310,102)
  text(years[year][0]+' 年 4 月 1 日　　　18:00 至 18:07',82,410,44)
  text('邹家璐　　 01 车 '+seats[seat]+' 号　　'+(windowSeat()?'靠窗':'过道'),82,552,45)
  text('凭此票可携带一位想念的人　·　虚构纪念票',80,639,32)
  g.translate(1190,424);g.rotate(-.22);g.strokeStyle=red;g.lineWidth=6;g.beginPath();g.arc(0,0,171,0,Math.PI*2);g.stroke()
  text('已检票',-100,4,64,red);text(choice?'再坐一站':'原路返回',-76,68,38,red)
  picture('汐见海岸 · 乘车纪念',c.toDataURL(),'04-01-'+years[year][0])
 }
 run()
}
