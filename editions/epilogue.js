import {$,$$,read,save,show,overlay,icon} from './core.js'
const pieces = {
  cinema:['18:00','检票员的存根','邹家璐的票没有检过。她从侧门进来，把最中间的位置让给了一束花。'],
  rail:['18:02','车长的补票簿','那把黄伞自己坐了一站。伞柄上贴着纸条，“到站叫醒我，我还要接一个人”。'],
  radio:['18:03','被盖过的半句话','去除雨声之后，听见一个女声说，“留两个位置吧，万一他真敢来呢。”'],
  portrait:['18:05','画框后面的字','他在画廊的人群里找她。她靠着墙看他一幅一幅找过去，忍了整整两分钟才笑出声。'],
  whale:['18:07','鲸鱼吐出来的便签','她接过奖杯，把它倒了过来。原来金灿灿的底座上写着一句很小的话，“今晚能一起走吗？”']
}
const storyTitles={"cinema":"镜头以外","rail":"通往昨天的列车","radio":"失物招领电台","portrait":"未完成的肖像","whale":"鲸鱼借走了星期一"}
const storage='seven.minutes.'+Object.keys(pieces)[0]
const found=new Set(read(storage,[]).filter(id=>Object.prototype.hasOwnProperty.call(pieces,id)))
export const archive={
  count:()=>found.size,
  open:()=>viewNote([...found].at(-1))
}
export function unlock(id){
  found.add(id)
  save(storage,[...found])
  return `<button class="evidence-link line" id="recovered">${icon('mail')} 失落片段　${pieces[id][0]}　·　${found.size}/5</button>`
}
export function bindNote(id){
  $('#recovered').onclick=()=>viewNote(id)
}
function viewNote(id){
  const [time,source,text]=pieces[id]
  show(`<div class="micro">消失的七分钟　/　${time}</div><h2 id="dialog-title">${source}</h2><p class="prose">${text}</p>
    <div class="note-list">${Object.entries(pieces).map(([key,[t,label]])=>`<${found.has(key)?'button':'a'} data-piece="${key}" ${found.has(key)?'':'href="#'+key+'"'} class="spread"><time>${t}</time><span>${found.has(key)?label:'前往「'+storyTitles[key]+'」'}</span></${found.has(key)?'button':'a'}>`).join('')}</div>
    <button class="dialog-action" id="bonus">第六幕　/　侧门的两个人</button><button class="quiet-action" id="truth">谁改了标题？</button>`,'note-dialog')
  $$('.note-list button').forEach(b=>b.onclick=()=>viewNote(b.dataset.piece))
  $$('.note-list a').forEach(a=>a.onclick=()=>overlay.close())
  $('#truth').onclick=truth
  $('#bonus').onclick=()=>finalScene(id)
}
export function truth(){
  show(`<div class="micro">原始记录　/　北京时间</div><h2 id="dialog-title">那半小时，是真的。</h2>
    <p class="prose">2022 年 4 月 8 日凌晨，女版网站第一次提交。正文已经把奖颁给邹家璐，网页标签上却还写着男版的名字。</p>
    <div class="real-diff"><p>02:49:26　THE BEST MAN</p><p>03:19:35　THE BEST <mark>WO</mark>MAN</p></div>
    <p class="prose">两次提交，间隔 30 分 09 秒。\n\n那七分钟是我们编的。留下来的这两行代码倒很像一句情书。一个人想把全世界最好的头衔送给另一个人，只好把自己的名字先从上面挪开。</p>
    <a target="_blank" rel="noopener" href="https://github.com/zhoukaigo/thebestwoman/commit/0229d09682c434cadd423f5620e6bc6b31761af4" class="dialog-action">查看那次真实修改</a>`,'note-dialog')
}


export function quarter(image,i){
  return `background-image:url('assets/${image}.webp');background-position:${i%2*100}% ${Math.floor(i/2)*100}%`
}
export const leaf=`<svg viewBox="0 0 69 68" fill="currentColor" width="64" aria-hidden="true">${Array.from({length:2},(_,j)=>`<g transform="${j?'translate(69) scale(-1 1)':''}"><path d="M38 64Q-7 47 18 10Q-4 47 39 63Z"/>${Array.from({length:6},(_,i)=>`<g transform="rotate(${i*19-56} 35 32)"><path d="M10 34Q4 29 3 21Q11 24 10 34M10 34Q10 25 18 23Q17 29 10 34Z"/></g>`).join('')}</g>`).join('')}<path d="M35 15 39 26 51 26 41 33 45 45 35 38 25 45 29 33 19 26 31 26Z"/></svg>`



// The two sites exchange no data. The phrases can also be exchanged aloud.
const password='一起走吧'
const counterword='七排中间'
function finalScene(id){
 const collected=found.size===5
 const unlocked=collected||crossOpen||read(storage+'.side-door',false)
 const side='她'
 show(`<div class="micro">18:07　/　第六幕</div><h2 id="dialog-title">侧门的两个人</h2>
  <p class="prose">她把伞靠在外墙上。门里有个人也在开门。两个人一个往里拉，一个往外拉。这扇门比想象中固执。</p>
  <div class="real-diff">${side}的暗号　<strong>${password}</strong></div>
  ${unlocked?`<p class="prose">${side==='他'?'他的':'她的'}那半句，终于等到了回音。</p>
  <div id="two-lines"><p>她　票买在哪儿了？</p><p>他　七排中间。</p>
  <p>她　怎么只有一张？</p><p>他　还有一张，在我手里。</p>
  <p>她　那你倒是把手松开啊。</p></div>
  <p class="prose">门边的保安终于看不下去了。他从里面走过来，把门往左一推。<br><br>是扇移门。<br><br>“一起走吧。”</p>
  <button class="dialog-action" id="last-scene">片尾 · 看真实的两行代码</button>`:
  `<p class="prose">两人还在门的两边用力。集齐本站五个片段，或者在这里写下另一站第六幕的暗号，就能打开这扇门。</p>
   <form id="pass" class="line"><input id="response" maxlength="8" required placeholder="另一半的四个字" aria-label="另一站暗号" autocomplete="off"><button class="dialog-action">开门</button></form>
   <p role="status" id="response-status"></p>
   <button id="turn-page" class="quiet-action">继续收集　${found.size}/5</button>`}`)
 if(unlocked){$('#last-scene').onclick=truth;return}
 $('#turn-page').onclick=()=>viewNote(id)
 $('#pass').onsubmit=e=>{
   e.preventDefault()
   if($('#response').value.replace(/[，。！\s]/g,'')!==counterword){
     $('#response-status').textContent='门还是纹丝不动。去另一站的任意一个故事结尾，点开失落片段，再看第六幕。'
     return
   }
   crossOpen=true
   save(storage+'.side-door',true)
   finalScene(id)
 }
}
let crossOpen=false
