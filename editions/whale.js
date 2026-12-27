import {$,$$,stage,show} from './core.js'
import {quarter,unlock,bindNote} from './epilogue.js'
const chapters=[
 ['鲸鱼借走了<br>星期一','星期天晚上，邹家璐在屋顶碰到一条蓝鲸。它飞得很低，打了个喷嚏，整个镇子的床单都干了。','“可以借我一个星期一吗？海里的小鱼上了六天学，还没有见过自己的爸爸。”',['写张借条再借','连闹钟也借给它']],
 ['钟表肚子里的海','她钻进鲸鱼肚子。失踪的星期一都挂在这里，有些还穿着校服，有些在等公交车。最里面蜷着一个没睡醒的清晨。','“它为什么这么小？”“有个人整个晚上都在做一件礼物，没舍得让天亮。”',['把清晨叫醒','再让它睡七分钟']],
 ['捞太阳的人','要把星期一送回海里，得先捞一颗太阳。家璐在船边捡到一张皱巴巴的证书，上面有她的名字。','纸上写着，世界最优秀女性奖。鲸鱼说，“那个没睡觉的人来过。他拿三十三个金灿灿的东西，换了一张纸。”',['用证书折一条船','把证书挂到天上']]
]
const extra=[
 ['借条被海水泡了。还债日期原本是明天，现在只剩一个“天”。','闹钟打了个滚。它第一次没有叫人起床，开心得一分钟走了两遍。'],
 ['清晨一醒，镇上的面包就开始膨胀。一个男生趴在键盘上，他的脸上印着两排小方块。','这七分钟被好好装进了一只果酱瓶。打开它，就能闻到周日傍晚晒过的被子。']
]
export function whale(){
 let pages=[]
 function paint(){
  const n=pages.length
  const [clock,sleep,sail]=pages
  const last=sail===0?
   (sleep?['送给他的七分钟','纸船载着那瓶七分钟，晃晃悠悠漂到了他窗前。他终于睡着了。','后来他每次熬夜，家璐就把那张获奖证书铺平，折成一床小被子，盖住电脑的回车键。']:['两张纸船票','太阳钻进纸船，把它烘成了一只胖面包。他醒来第一件事，就是去找家璐，问她要不要分一半。','那是世界上最短的一场颁奖礼。奖杯没了，船也被吃了，桌上留下两张写着“下次我请”的纸条。']):
   (clock?['多出来的星期八','闹钟发现天上多了一颗太阳，就给这一天取名叫星期八。这天所有的门铃都只会响给你想见的人听。','整个小镇的门铃都在唱歌。只有一扇门很安静。那两个人从天亮起就坐在同一边的台阶上。']:['鲸鱼还清了债','证书升成了第二个月亮。鲸鱼把“天”字往上一贴，周一就变成了一整天的假。','家璐在纸背面签上“收到”。鲸鱼看了半天，问旁边的人，“周凯，你哭什么呀？你又不用上学。”'])
  const [title,body,quote,choices]=n===3?last:chapters[n]
  const note=n===1||n===2?extra[n-1][pages[n-1]]:''
  stage.innerHTML=`<header class="second-head"><svg width="46" viewBox="0 0 66 37" fill="currentColor" aria-hidden="true"><path d="M6 14Q10 3 29 7T53 18Q52 9 64 5Q66 20 55 23Q38 39 13 31Q0 26 6 14"/><circle cx="16" cy="17" r="2" fill="#fff3dc"/><path d="M23 5Q14 4 14 0Q21 0 23 5M25 5Q28 0 33 1Q30 5 25 5"/></svg><h1>半颗太阳绘本社</h1></header>
  <div class="open-book">
    <figure class="quarter appear" style="${quarter('whale',n)}" aria-label="${['屋顶上方的蓝鲸','时钟森林','打捞一颗太阳','骑鲸看日落'][n]}"></figure>
    <article class="appear"><div class="eyebrow">${n===3?'第四页　·　完':['第一页','第二页','第三页'][n]}　 /　 APRIL 01</div><h2>${title}</h2>
    ${note?`<p class="little-note">${note}</p>`:''}<p>${body}</p><p>${quote}</p>
    ${n===3?`<div class="line book-actions"><button id="bind-book">翻阅我的故事 ↗</button><button id="reread">从头再读</button></div>${unlock('whale')}`:
    `<div class="page-choices">${choices.map((s,i)=>`<button data-page="${i}" class="spread">${s}<span>→</span></button>`).join('')}</div>`}
    </article>
  </div>
  <div class="spread binding"><button id="back" ${n?'':'disabled'}>← 上一页</button><div class="line">${[0,1,2,3].map(i=>`<i class="${i===n?'now':''}"></i>`).join('')}</div><span>邹家璐的大冒险</span></div>`
  const turn=()=>{paint();window.scrollTo(0,0)}
  $('#back').onclick=()=>{pages.pop();turn()}
  $$('[data-page]').forEach((b,i)=>b.onclick=()=>{pages.push(i);turn()})
  if(n===3){
   bindNote('whale')
   $('#reread').onclick=()=>{pages=[];turn()}
   $('#bind-book').onclick=()=>show(`<div class="micro">私人藏本　/　邹家璐</div><h2 id="dialog-title">鲸鱼借走了星期一</h2>${[...chapters,last].map((c,i)=>`<div class="mini-print quarter" style="${quarter('whale',i)}"></div><p class="prose">${i===1||i===2?extra[i-1][pages[i-1]]+'<br><br>':''}${c[1]}<br><br>${c[2]}</p>${i<3?'✧　'+c[3][pages[i]]:''}`).join('')}`)
  }
 }
 paint()
}
