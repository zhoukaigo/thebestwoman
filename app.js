import {institute} from './institute.js'
import {cinema} from './cinema.js'
import {rail} from './rail.js'
import {radio} from './radio.js'
import {portrait} from './portrait.js'
import {whale} from './whale.js'
import {$, overlay, stage} from './core.js'
import {bloom} from './award.js'
import {cover,post} from './letters.js'
import {stars} from './stars.js'
import {capsule} from './capsule.js'

// The ceremony is the public homepage. Older bookmarks keep their own routes.
const routes = [
  {id:'gala',title:'年度颁授典礼',mount:()=>institute('gala'),color:'#191833'},
  {id:'council',title:'理事会公告',mount:()=>institute('council'),color:'#581129'},
  {id:'jury',title:'评审委员会年报',mount:()=>institute('jury'),color:'#f5f8f2'},
  {id:'register',title:'数字档案馆',mount:()=>institute('register'),color:'#fcfaf4'},
  {id:'media',title:'新闻中心',mount:()=>institute('media'),color:'#fff'},
  {id:'cinema',title:'镜头以外',mount:cinema,color:'#261211'},
  {id:'rail',title:'通往昨天的列车',mount:rail,color:'#f6f3e7'},
  {id:'radio',title:'失物招领电台',mount:radio,color:'#563327'},
  {id:'portrait',title:'未完成的肖像',mount:portrait,color:'#f2eee6'},
  {id:'whale',title:'鲸鱼借走了星期一',mount:whale,color:'#f7eacb'},
  {id:'bloom',title:'世界最优秀女性奖',mount:bloom,color:'#fff9f4'},
  {id:'cover',title:'封面人物',mount:cover,color:'#edf6fb'},
  {id:'stars',title:'家璐星座',mount:stars,color:'#081735'},
  {id:'post',title:'海风邮局',mount:post,color:'#f3efe0'},
  {id:'capsule',title:'偏心扭蛋社',mount:capsule,color:'#ffecae'},
]

let leave
function route() {
  overlay.close()
  leave?.()
  const id = location.hash.slice(1).split('/')[0]
  const page = routes.find(entry => entry.id === id) || routes[0]
  document.body.className = page.id
  document.title = page.title + ' · THE BEST WOMAN'
  $('meta[name="theme-color"]').content = page.color
  stage.replaceChildren()
  stage.className = ''
  leave = page.mount()
  window.scrollTo(0, 0)
}

window.addEventListener('hashchange', route)
route()
