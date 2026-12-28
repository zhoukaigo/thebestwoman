import {institute} from './institute.js'
import {archive} from './epilogue.js'
import {cinema} from './cinema.js'
import {rail} from './rail.js'
import {radio} from './radio.js'
import {portrait} from './portrait.js'
import {whale} from './whale.js'
import {start} from './core.js'
import {bloom} from './award.js'
import {cover,post} from './letters.js'
import {stars} from './stars.js'
import {capsule} from './capsule.js'

start('THE BEST WOMAN','https://thebestwoman.top/',[
  {id:'gala',title:'年度颁授典礼',desc:'配乐影集、评审档案与双语纪念册',alt:'Award ceremony',altDesc:'Photo essay, jury file and ceremony book',mount:()=>institute('gala'),color:'#191833',art:'jpg',pos:'50%'},
  {id:'council',title:'理事会公告',desc:'年度决定、授奖词及奖项沿革',alt:'Prize council',altDesc:'Announcement, citation and prize history',mount:()=>institute('council'),color:'#581129',art:'jpg',pos:'83%'},
  {id:'jury',title:'评审委员会年报',desc:'调阅评委意见与审议日程',alt:'Jury review',altDesc:'Findings, resolutions and voting procedure',mount:()=>institute('jury'),color:'#f5f8f2',art:'jpg',pos:'50%'},
  {id:'register',title:'数字档案馆',desc:'检索历届名录与原始证书',alt:'Digital archive',altDesc:'Annual files and the original diploma',mount:()=>institute('register'),color:'#fcfaf4',art:'jpg',pos:'50%'},
  {id:'media',title:'新闻中心',desc:'报道资料、媒体问答与图片下载',alt:'Press office',altDesc:'Statements, press notes and images',mount:()=>institute('media'),color:'#fff',art:'jpg',pos:'50%'},
  {id:'cinema',title:'镜头以外',desc:'一位零出镜的影后，三种剪辑结局',mount:cinema,color:'#261211',pos:'73%'},
  {id:'rail',title:'通往昨天的列车',desc:'买一张没有售票日期的车票',mount:rail,color:'#f6f3e7'},
  {id:'radio',title:'失物招领电台',desc:'调频辨声，拼出一段遗失的录音',mount:radio,color:'#563327',pos:'50%',art:'svg'},
  {id:'portrait',title:'未完成的肖像',desc:'亲手修复画布，查找底下的字',mount:portrait,color:'#f2eee6'},
  {id:'whale',title:'鲸鱼借走了星期一',desc:'一本由你改写结局的图画书',mount:whale,color:'#f7eacb'},
  {id:'bloom',title:'世界最优秀女性奖',desc:'水晶花典礼 · 拆开提名信',mount:bloom,color:'#fff9f4',pos:'91%'},
  {id:'cover',title:'封面人物',desc:'翻阅一本只为她出版的杂志',mount:cover,color:'#edf6fb'},
  {id:'stars',title:'家璐星座',desc:'点亮夜空 · 保存一张私人星图',mount:stars,color:'#081735'},
  {id:'post',title:'海风邮局',desc:'拆开来自不同年份的三封信',mount:post,color:'#f3efe0'},
  {id:'capsule',title:'偏心扭蛋社',desc:'转动旋钮 · 集齐六份偏心特权',mount:capsule,color:'#ffecae',art:'svg'}
],archive)
