import {$,$$,stage,show,overlay,icon,read,save,reduced} from './core.js'

const gifts=[
  ['晚睡豁免券','今晚可以再讲一个故事。讲到睡着也没关系，明天会从你睡着的那句话重新开始。','月亮值班室'],
  ['最后一口券','最后一口甜点归你。如果你说“你吃吧”，周凯需要再确认一次。','甜点分配处'],
  ['碎碎念畅听券','无论这件事你已经讲了多少遍，听众都得把手机扣过来，认真听到结尾。','周凯左耳与右耳'],
  ['免做决定券','今天吃什么、去哪儿、走哪条路，都交给周凯。你保留无限次否决权。','选择困难互助会'],
  ['坏天气特权券','下雨时伞向你倾斜，天冷时口袋优先借你。天晴时，以上待遇照旧。','局部天气研究所'],
  ['无理由抱抱券','不需要解释，不需要先开心起来。你张开手，就可以使用。','一个随时有空的怀抱']
]
const balls=[
  [3,72,0,11],[23,73,1,-16],[43,74,2,31],[63,71,3,-9],[79,64,4,22],
  [-2,50,3,-37],[15,50,5,27],[37,54,4,6],[58,49,0,-18],[77,42,1,22],
  [5,29,2,16],[30,30,3,-35],[51,26,1,25],[70,23,5,-19],[22,11,0,-14],[46,7,4,25]
]
function ball([x,y,n,angle],i){
  return `<i class="ball c${n}" style="left:${x}%;top:${y}%;--tilt:${angle}deg;--delay:-${i*.15}s"><b>${['★','♥','✿','★','♥','✿'][n]}</b></i>`
}
function burst(){
  return `<div class="burst" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i class="c${i%6}" style="--a:${i*360/26}deg;--r:${100+(i*17)%103}px;--d:${i%6*.04}s"></i>`).join('')}</div>`
}
export function capsule(){
  let timer
  const key='thebestwoman.collection'
  const collection=new Set(read(key,[]))
  stage.innerHTML=`<header class="toy-brand">LUCKY DAYS　✦</header>
    <section class="toy-grid">
      <div class="machine">
        <div class="toy-lid"><span>JIALU</span></div>
        <div class="tank">${balls.map(ball).join('')}</div>
        <div class="toy-bottom">
          <div class="toy-badge">BEST<br>WOMAN</div>
          <button id="knob" aria-label="转动扭蛋旋钮"><span></span></button>
          <div class="toy-price">♡<br>FREE</div>
          <div class="toy-hole"><div class="output"></div></div>
        </div>
        <div class="toy-feet"></div>
      </div>
      <article class="toy-copy"><div class="toy-label">邹家璐限定发行</div>
        <h1>偏心扭蛋社</h1><p>每一颗都是周凯欠你的一个小承诺。</p>
        <button id="spin">扭一颗</button>
        <button id="album" class="center">${icon('heart')}<span></span></button>
        <div class="toy-collection"></div>
      </article>
    </section>`
  const spin=$('#spin'),knob=$('#knob'),machine=$('.machine')
  function sync(){
    $('#album span').textContent=`我的收藏　${collection.size} / ${gifts.length}`
    $('.toy-collection').innerHTML=gifts.map(([name],i)=>`<button class="mini c${i}" aria-label="${collection.has(i)?name:'尚未收集'}" ${collection.has(i)?'':'disabled'}>${collection.has(i)?['☾','♥','✿','★','☀','♥'][i]:'?'}</button>`).join('')
    $$('.mini').forEach((el,i)=>el.onclick=()=>ticket(i))
  }
  function ticket(i){
    const [title,copy,issuer]=gifts[i]
    show(`<div class="ticket c${i}">${burst()}<div class="micro">LUCKY DAYS　/　${i+1} OF 6</div>
      <h2 id="dialog-title">${title}</h2><p>${copy}</p>
      <div class="ticket-issuer">签发单位　${issuer}</div>
      <div class="ticket-owner">持有人　邹家璐　·　长期有效</div>
      <button class="dialog-action" id="collect">${collection.size===gifts.length?'打开全套收藏':'收好，再扭一颗'}</button></div>`,'gift-modal')
    $('#collect').onclick=()=>{
      if(collection.size===gifts.length)return album()
      overlay.close();turn()
    }
  }
  function album(){
    const full=collection.size===gifts.length
    show(`<div class="micro">已收集　${collection.size} / 6</div><h2 id="dialog-title">偏心收藏册</h2>
      <div class="collection-list">${gifts.map(([title],i)=>`<button class="spread c${i}" ${collection.has(i)?'':'disabled'}><span>${collection.has(i)?title:'尚未拆开'}</span>${collection.has(i)?icon('heart'):''}</button>`).join('')}</div>
      ${full?'<p>隐藏款已解锁。凭本册可要求周凯，再为你做一个网站。</p>':'<p>集齐六张券，即可解锁隐藏款。</p>'}`)
    $$('.collection-list button').forEach((b,i)=>b.onclick=()=>ticket(i))
  }
  function turn(){
    if(timer)return
    const pool=gifts.map((_,i)=>i).filter(i=>!collection.has(i))
    const i=pool.length?pool[Math.floor(Math.random()*pool.length)]:Math.floor(Math.random()*gifts.length)
    spin.disabled=knob.disabled=$('#album').disabled=true
    spin.textContent='咔哒咔哒…'
    machine.classList.add('spinning')
    $('.output').innerHTML=ball([0,0,i,10],1)
    timer=setTimeout(()=>{
      timer=null
      spin.disabled=knob.disabled=$('#album').disabled=false
      spin.textContent='再扭一颗'
      machine.classList.remove('spinning')
      collection.add(i);save(key,[...collection]);sync()
      if(!overlay.open)ticket(i)
    },reduced.matches?40:1350)
  }
  $('#album').onclick=album
  knob.onclick=spin.onclick=turn
  sync()
  return ()=>clearTimeout(timer)
}
