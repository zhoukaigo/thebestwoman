import {$,$$,icon,stage,show,story,certificate,original,scrollToSection} from './core.js'
const print=()=>certificate({
  name:'邹家璐',english:'ZOU JIALU',title:'世界最优秀女性奖',origin:'四月一日特别会议',
  reason:'献给邹家璐。世界很大，我把这张选票，投给具体的你。',
  seal:'永远偏心',edition:'FIFTH EDITION',ink:'#572c32',accent:'#b58260',paper:'#fff7f2',brand:'THE BEST WOMAN'
})

const nomination=[
  ['第五届评委会决议','经审议，委员会决定把本届世界最优秀女性奖授予邹家璐。\n鉴于本届评审出现了一项程序问题，现随函公开原件。','查看原始提名信'],
  ['致评委会','“我想提名邹家璐。\n理由见附件。”\n\n附件是一条空白消息。提名人解释，他打了很多字，觉得哪一句都不像当面要说的话。','听听他怎么说'],
  ['家璐，','当年我怕你不信我有多好，特意给自己做了个网站。轮到写你的时候，我才发现，原来认真喜欢一个人，连夸她都会有点不好意思。','翻到信的背面'],
  ['还有一句。','如果你今天什么都没做好，累了，想早点睡，也照样是我心里最好的那一个。\n\n提名人　周凯','收下这张证书']
]
const chapters=[
 ['2022','一份临时动议','那年四月，世界最优秀男人奖已经颁了很多次。某位得主终于发现，这个世界上最应该拿奖的人，连个报名入口都没有。于是他连夜又买了一个域名。','看首届证书'],
 ['2023','一次匿名评审','为消除偏见，评审组把候选人的姓名改成代号。代号是“那个我想把好消息第一个告诉她的人”。三秒后，匿名工作宣告失败。','查看评委名单'],
 ['2024','一条新增条款','候选人无需每天保持优秀。睡懒觉、说不想出门、把事情留给明天，均不影响获奖资格。提名人须负责把闹钟关掉。','查看表决记录'],
 ['2025','一场预算听证','预算委员会要求在鲜花和颁奖晚宴之间二选一。提名人宣布自费，并试图把回家的路延长十五分钟。','调取晚宴菜单'],
 ['2026','一朵不会谢的花','第五届奖座以盛开的花为原型。最初设计了五个花瓣，第六个被临时加上。理由是明年还想再送她一朵。','查看授奖词']
]
function notes(i){
  if(!i)return original()
  if(i===4)return story(nomination,print)
  const data=[
    ['评委名单','周凯。\n\n独立评委招募失败。报名的人看完提名信，都说这事还是让他自己说比较好。'],
    ['全票通过','赞成一票，反对零票。\n现场有一位应到人员正在睡懒觉，委员会一致认为不宜叫醒她。'],
    ['两人份晚宴','前菜　你先尝一口\n主菜　我们还是吃上次那家吧\n甜点　我只吃一口\n餐后　那我再去买一份']
  ][i-1]
  show(`<div class="micro">THE BEST WOMAN · ${chapters[i][0]}</div><h2 id="dialog-title">${data[0]}</h2><p class="prose">${data[1]}</p>`)
}
export function bloom(){
  stage.innerHTML=`
  <header class="w-head line">
    <button class="w-brand line" data-go="stage"><img src="assets/emblem.svg" alt=""><span>The Best Woman</span></button>
    <nav class="line"><button data-go="stage">年度大奖</button><button data-go="archive">历届典藏</button><button id="letter">提名信</button><button id="awards">关于奖项</button></nav>
  </header>
  <section class="w-hero">
    <div class="w-art"></div>
    <div class="petals" aria-hidden="true">${Array.from({length:6},(_,i)=>`<i style="--l:${[8,48,55,86,90,78][i]}%;--d:-${3.8*i}s;--s:${11+i*.9}s"></i>`).join('')}</div>
    <div class="w-copy appear">
      <div class="w-date line"><i></i>THE 2026 AWARD</div>
      <h1>世界最优秀女性奖</h1>
      <p class="w-sub">第五届年度大奖 · 隆重授予</p>
      <div class="w-recipient line"><h2>邹家璐</h2><em>Zou Jialu</em></div>
      <div class="w-actions line">
        <button id="citation" class="center">${icon('mail')}启封授奖词</button>
        <button id="print" class="center">${icon('prize')}荣誉证书</button>
      </div>
    </div>
  </section>
  <section class="w-archive" id="archive">
    <div class="spread w-titles"><h2>历届典藏 <em>Archives</em></h2>
      <nav class="line">${chapters.map(([year])=>`<button>${year}</button>`).join('')}</nav>
    </div>
    <div class="w-entry" aria-live="polite"></div>
  </section>
  <footer class="w-foot spread"><span>THE BEST WOMAN　·　四月一日特别企划</span><a href="https://thebestwoman.top/">2022 原版</a></footer>`
  $('#citation').onclick=()=>story(nomination,print)
  $('#letter').onclick=()=>story(nomination,print,1)
  $('#print').onclick=print
  $('#awards').onclick=()=>{
    show(`<div class="micro">THE BEST WOMAN　/　SINCE 2022</div><h2 id="dialog-title">关于这个奖</h2>
      <p class="prose">世界最优秀女性奖创设于 2022 年 4 月 1 日。创办时，评委会将宗旨写成了“发现并表彰全世界最优秀的女性”。\n\n初稿里其实只有七个字。\n\n“想让邹家璐开心。”</p>
      <button class="dialog-action" id="first">首届证书</button>`)
    $('#first').onclick=original
  }
  $$('[data-go]').forEach(b=>b.onclick=()=>scrollToSection(b.dataset.go))
  const tabs=$$('.w-titles button')
  const select=i=>{
    tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===i))
    const [year,name,body,label]=chapters[i]
    $('.w-entry').innerHTML=`<div class="w-year">${year}</div><article class="appear"><h3>${name}</h3><p>${body}</p><button>${label}</button></article>`
    $('.w-entry button').onclick=()=>notes(i)
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>select(i))
  select(0)
}
