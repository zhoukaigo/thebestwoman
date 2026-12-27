import {start} from './core.js'
import {bloom} from './award.js'
import {cover,post} from './letters.js'
import {stars} from './stars.js'
import {capsule} from './capsule.js'

start('THE BEST WOMAN','https://thebestwoman.top/',[
  {id:'bloom',title:'世界最优秀女性奖',desc:'水晶花典礼 · 拆开提名信',mount:bloom,color:'#fff9f4',pos:'91%'},
  {id:'cover',title:'封面人物',desc:'翻阅一本只为她出版的杂志',mount:cover,color:'#edf6fb'},
  {id:'stars',title:'家璐星座',desc:'点亮夜空 · 保存一张私人星图',mount:stars,color:'#081735'},
  {id:'post',title:'海风邮局',desc:'拆开来自不同年份的三封信',mount:post,color:'#f3efe0'},
  {id:'capsule',title:'偏心扭蛋社',desc:'转动旋钮 · 集齐六份偏心特权',mount:capsule,color:'#ffecae',art:'svg'}
])
