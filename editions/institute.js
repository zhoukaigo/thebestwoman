import { $, $$, stage, show, overlay, toast } from './core.js'
import { record as r } from './records.js'
import { saveBulletin } from './bulletin.js'

const paths = ['council','jury','gala','register','media']
const portraits = {
  council:['奖章正面','Medal, obverse'],
  jury:['评审委员会驻地','Seat of the jury'],
  gala:['年度颁奖典礼','Presentation ceremony'],
  register:['年度合订本','Bound proceedings'],
  media:['新闻发布厅','Press room']
}
const lens = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.9"/><path d="m15 15 6 6"/></svg>'
const woman = r.code==='TBW'
function insignia(){
  const repeat=(num,fn)=>Array.from({length:num},(_,i)=>`<g transform="rotate(${360*i/num})">${fn(i)}</g>`).join('')
  const flower=`<g stroke="currentColor" fill="none">${repeat(8,()=>'<path d="M0 -6C-21 -20 -3 -31 0 -32C3 -31 21 -20 0 -6Z" stroke-width="1.7"/><path d="M0 -10 Q-5 -18 0 -27"/>')}<circle r="5" fill="currentColor"/></g>`
  const bird=`<path d="M-32 -18 Q-12 -15 -3 -7 Q0 -15 4 -13 L8 -12 L5 -10 L5 -6 Q18 -17 32 -18 Q25 -7 10 -2 Q15 -3 22 -4 Q18 0 6 2 L2 10 L9 24 L0 15 L-10 25 L-3 9 L-6 3 Q-19 1 -23 -4 L-11 -2 Q-25 -7 -32 -18"/>${[-1,1].map(x=>`<g transform="scale(${x} 1)"><path stroke="currentColor" fill="none" stroke-width="1.7" d="M-5 34Q26 30 33 -3"/>${[0,1,2,3,4].map(i=>`<path transform="rotate(${i*14+3})" d="M33 6Q31 -2 28 -3Q28 2 33 6M33 6Q34 0 38 -3 Q38 2 33 6"/>`).join('')}</g>`).join('')}`
  return `<svg class="i-signet" viewBox="-48 -48 96 96" fill="currentColor" aria-hidden="true"><circle r="46" fill="none" stroke="currentColor" stroke-width="2"/><circle r="41" fill="none" stroke="currentColor" stroke-dasharray="1 3" stroke-width="2"/>${woman?flower:bird}</svg>`
}

export function issue(mode,hash) {
  const parts=hash.split('/').slice(1)
  const en=parts[0]==='en'
  if(en)parts.shift()
  const lang=Number(en)
  const t=(zh,eng)=>en?eng:zh
  const tr=a=>a[lang]
  const prize=tr(r.prize), name=tr(r.name), council=tr(r.council), medal=tr(r.medal)
  const date=(y=2026)=>t(`${y} 年 4 月 1 日`,`1 April ${y}`)
  const serial=y=>`${r.code}/${y}/01`
  const nth=y=>woman?t(`第 ${y-2021} 届`,['Inaugural edition','2nd edition','3rd edition','4th edition','5th edition'][y-2022]):t(`连续第 ${y-1993} 次获奖`,`${y-1993}${({31:'st',32:'nd',33:'rd'})[y-1993]||'th'} consecutive award`)
  const years=r.years.map(([year,...v])=>({year:String(year),title:v[lang],citation:v[2+lang],lead:v[4+lang],note:v[6+lang]}))
  const current=years[0]
  const headline=y=>t(`${name}获颁 ${y} 年度${prize}`,`${prize} ${y} goes to ${name}`)
  const about=t('奖项与章程','About the prize'), deliberations=t('评审报告','Jury report'), ceremony=t('颁奖典礼','Ceremony'), index=t('获奖名录','Laureates'), releases=t('新闻中心','Press office')
  const labels={
    charter:about, report:deliberations, programme:ceremony, archive:index, press:releases,
    speech:t('获奖致辞','Acceptance speech'), opening:t('颁授辞','Presentation address'),
    medal:t('奖章与证书','Medal & diploma'), photos:t('新闻图片','Press images'), protocol:t('评审日程','Selection calendar'),
    notes:t('编目说明','About the register')
  }
  const descriptions={
    council:t('年度授奖公告','Prize announcement'),jury:t('评审委员会年报','Jury review'),
    gala:t('年度颁授典礼','Award ceremony'),register:t('数字档案馆','Digital archive'),media:t('新闻中心','Press office')
  }
  const path=parts[0]||''
  const page=Object.hasOwn(labels,path)||years.some(a=>a.year===path)?path:''
  const href=(p,english=en)=>'#'+mode+(english?'/en':'')+(p?'/'+p:'')
  const link=(p,label,cls='i-link')=>`<a class="${cls}" href="${href(p)}">${label}</a>`
  const btn=(p,label)=>link(p,label,'i-btn')
  const markup=(id,top=false,cls='')=>`<img class="i-photo ${cls}" src="assets/${id}.jpg" alt="${tr(portraits[id])}" ${top?'fetchpriority="high"':'loading="lazy"'}>`
  const title=(label,body)=>`<div class="i-heading"><div class="i-kicker">${label}</div><h2>${body}</h2></div>`
  const more=t('阅读公报','Read communiqué'), full=t('阅读全文','Read in full')
  const download=(y='2026')=>`<button type="button" data-bulletin="${y}" class="i-link">${t('下载公报','Download communiqué')} <span lang="en">PDF</span></button>`
  const seal=insignia()
  const brand=`<a class="i-identity" href="${href('')}">${seal}<span><strong>${t(prize,r.prize[1])}</strong><small>${en?council:r.prize[1]}</small></span></a>`
  const sections={
    council:['archive','report','programme','charter','press'],
    jury:['report','protocol','charter','archive','press'],
    gala:['programme','opening','speech','medal','archive'],
    register:['archive','notes','medal','charter','press'],
    media:['press','photos','archive','report','charter']
  }
  const utilities=`<div class="i-utils"><a class="i-lang" lang="${en?'zh-CN':'en'}" href="${href(page,!en)}" aria-label="${t('English','中文')}">${t('EN','中文')}</a><button class="i-find" aria-label="${t('搜索本站','Search site')}">${lens}</button></div>`
  const header=`<header class="i-mast"><div class="i-width i-nameplate">${brand}${utilities}</div>
    <nav aria-label="${t('主导航','Main menu')}"><div class="i-width i-mainnav">${['',...sections[mode]].map(id=>`<a href="${href(id)}" ${id===page?'aria-current="page"':''}>${id?labels[id]:t('首页','Home')}</a>`).join('')}</div></nav></header>`
  const footer=`<footer class="i-end"><div class="i-width">
    <div class="i-endgrid"><div>${brand}<p>${t('创立于 ','Est. ')}${r.founded}${t(' 年','')} &nbsp; · &nbsp; ${council}</p></div>
    ${[['charter','protocol','report','archive'],['programme','opening','speech','medal'],['press','photos','2026','notes']].map(ids=>`<div>${ids.map(id=>link(id,labels[id]||t('本届公报','Communiqué'),'i-fnav')).join('')}</div>`).join('')}</div>
    <div class="i-disclosure"><span>${t('私人纪念作品。奖项、机构和评审叙事均属虚构，场景为创作配图。','A personal commemorative work. The award, institutions and proceedings are fictional. Images are illustrative.')}</span><button data-top>${t('返回顶部','Back to top')}</button></div></div></footer>`
  const yearRows=()=>years.map(a=>`<a class="i-row" href="${href(a.year)}" data-record><strong>${a.year}</strong><b>${name}</b><span>${a.title}</span><small>${serial(a.year)}</small></a>`).join('')
  const query=t('按年份、姓名或编号检索','Year, name or reference')
  const table=()=>`<div class="i-table"><label class="i-input">${lens}<input type="search" aria-label="${query}" placeholder="${query}" autocomplete="off"></label>
    <div class="i-thead"><span>${t('年度','Year')}</span><span>${t('获奖者','Laureate')}</span><span>${t('主题','Subject')}</span><span>${t('公报编号','Reference')}</span></div>
    ${yearRows()}<p role="status" class="i-matches" hidden></p></div>`
  const history=()=>`<div class="i-time">${r.history.map(([yr,...v])=>`<div><b>${yr}</b><p>${tr(v)}</p></div>`).join('')}</div>`
  const facts=(a=current)=>`<dl class="i-facts">${[[t('获奖者','Laureate'),name],[t('授奖记录','Distinction'),nth(a.year)],[t('公布日期','Announced'),date(a.year)],[t('公报编号','Reference'),serial(a.year)]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
  const cards=ids=>`<div class="i-cards">${ids.map(([id,p,label,detail])=>`<a href="${href(p)}">${markup(id)}<div class="i-kicker">${detail||tr(portraits[id])}</div><h3>${label||labels[p]}</h3></a>`).join('')}</div>`
  const chapter=(id,label,body,classes='')=>`<section class="i-width i-section ${classes}">${title(id,label)}${body}</section>`
  const quote=()=>`<div class="i-cite"><div class="i-kicker">${t('评审委员会授奖词','Citation of the jury')} &nbsp; / &nbsp; 2026</div><blockquote>“${current.citation}”</blockquote>${link('report',t('查阅完整评审意见','Read the jury’s findings'))}</div>`
  const copy=a=>`<p>${a.lead}</p><p>${a.note}</p>`
  const reportText=()=>r.review.map(([cn,eng,zh,english],i)=>`<section class="i-review"><div>0${i+1}</div><div><h3>${t(cn,eng)}</h3><p>${t(zh,english)}</p></div></section>`).join('')
  const stages=[
    ['2025.10.01',t('提名开放','Nominations open'),t('秘书处向提名人发出本届规则及陈述格式。','The secretariat circulates the regulations and the statement form.')],
    ['2026.01.15',t('材料截止','Closing date'),t('受理截至 18 时的提名。逾期补充材料单独登记。','Files close at 18:00. Late additions are logged separately.')],
    ['2026.02.18',t('独立评阅','Independent review'),t('评委分阅匿名摘要，分别提交事实核对清单。','Jurors read anonymised summaries and submit individual lists of facts to verify.')],
    ['2026.03.12',t('复核会议','Review session'),t('核对原件与补充证词，记录未采纳的材料及理由。','The panel examines originals and testimony and notes exclusions with reasons.')],
    ['2026.03.26',t('终审表决','Final ballot'),t('以无记名方式表决，核定中文授奖词并封存议事录。','The jury votes by secret ballot, approves the Chinese citation and seals the minutes.')],
    ['2026.04.01',t('公报发布','Publication'),t('10:00 UTC 同步发布中英文公报。典礼于当日稍后举行。','The Chinese and English communiqués appear at 10:00 UTC. The ceremony follows later that day.')]
  ]
  const timeline=arr=>`<div class="i-calendar">${arr.map(([when,event,info,p])=>`<div><time>${when}</time><div><h3>${event}</h3><p>${info}</p>${p?link(p,labels[p]):''}</div></div>`).join('')}</div>`
  const timeNote=t('2026 年 4 月 1 日 · 北京时间（UTC+8）','1 April 2026 · Beijing time (UTC+8)')
  const hall=woman?t('室内乐厅','Chamber Hall'):t('大礼堂','Grand Auditorium')
  const programme=[
    ['18:00',t('公布获奖决定','Announcement'),t('新闻办公室宣读年度公报，同时开放年度卷宗。','The press office reads the communiqué and opens the annual file.')],
    ['19:30',t('典礼开幕','Opening'),t('序奏。评审团及获奖者依次入席。','Instrumental prelude. The jury and laureate take their seats.')],
    ['19:38',t('宣读评审意见','Statement of the jury'),t('评审委员会主席代表全体委员说明授奖依据。','The chair presents the jury’s findings on behalf of the members.'),'opening'],
    ['19:50',t('授予奖章及证书','Presentation'),t(`向${name}颁授${medal}及本届署名证书。`,`Presentation of the medal and signed diploma to ${name}.`),'medal'],
    ['20:00',t('获奖者答辞','Response'),t(`${name}致辞，现场提供英文传译。`,`Remarks by ${name}, with interpretation into English.`),'speech'],
    ['20:15',t('礼成','Close'),t('终曲。获奖者与评委代表合影。','Postlude and formal photographs with the jury delegation.')]
  ]
  const photoSet=(ids=paths)=>`<div class="i-pictures">${ids.map((id,i)=>`<figure>${markup(id)}<figcaption><small>${r.code} / ${id.toUpperCase()} / 26</small><h3>${tr(portraits[id])}</h3><a class="i-link" download="${r.code}-${id}-2026.jpg" href="assets/${id}.jpg">${t('下载图片','Download image')} · JPG</a></figcaption></figure>`).join('')}</div>`
  const diploma=`<button class="i-link" data-diploma>${t('查看 2022 年证书原件','View the 2022 diploma')}</button>`
  const gallery=()=>`<section class="i-width i-section i-feature">${markup('council')}<div>${title(t('藏品说明','Collection note'),medal)}<p>${tr(r.design)}</p>${link('medal',labels.medal)}</div></section>`


  const rules=[
    [t('奖项目的','Purpose'),t(`${prize}每年颁授一次，表彰在日常生活中体现卓越品格与实践能力的人。评审以可具体描述的行为、行为持续的时间及其对他人的影响为依据。`,`${prize} honours outstanding character and practical ability in everyday life. Decisions rest on specific actions, their duration and their effect on others.`)],
    [t('提名资格','Eligibility'),t('提名由直接了解有关事例的个人提出，须附日期、事实陈述及可供复核的材料。本人不得自荐。评审不设国籍限制。','A person with first-hand knowledge may nominate a candidate, providing dates, an account and supporting material. Self-nominations are excluded. There is no nationality restriction.')],
    [t('回避与保密','Independence and confidentiality'),t('与被提名人有亲属或直接利益关系的委员应在阅卷前回避。未经许可的私人通信及第三人身份不随评审意见公开。','Jurors with family ties or a direct interest withdraw before reading the files. Private correspondence and third-party identities are withheld unless authorised for publication.')],
    [t('决议与空缺','Decision and vacancy'),t('每届至多授予一人。候选人须获得出席且有表决权委员三分之二以上的赞成票。两轮表决仍未达到要求时，当届奖项空缺。','At most one laureate is selected each year. A two-thirds majority of voting members present is required. After two inconclusive ballots the prize remains vacant.')],
    [t('再次获奖','Repeat awards'),t('历届获奖者可凭新的事例再次获提名。各年度分别审议，过往获奖次数不得计入当年评议。','A previous laureate may be nominated for new work. Each year is assessed independently and earlier distinctions carry no weight.')],
    [t('公告与勘误','Publication and corrections'),t('获奖决定以四月一日的中文公报为准。译文与原文使用同一编号。公布后如有文字勘误，须在相应年度条目下列明修订日期及原文。','The Chinese communiqué of 1 April is the text of record. Translations bear the same reference. Any correction must identify the original wording and revision date in the annual entry.')]
  ]
  const faq=[
    [t('应如何写出获奖者的姓名？','How should the name be styled?'),t(`中文请使用“${r.name[0]}”。英文署名为 ${r.name[1]}，姓在前，名在后。简写及图注同此规范。`,`Use “${r.name[1]}”, family name first, and “${r.name[0]}” in Chinese. The same spelling applies in captions.`)],
    [t('本届奖项怎样计数？','How should this year’s award be counted?'),woman?t('2022 年为首届，2026 年为第五届。邹家璐获颁了创设以来的全部五届奖项。','The inaugural award was presented in 2022. Zou Jialu has received all five awards through 2026.'):t('1893 年为设奖年份。周凯于 1994 年首次获奖，截至 2026 年已连续 33 次获奖。33 为个人获奖次数。','The prize dates to 1893. Zhou Kai first received it in 1994. The figure 33 counts his consecutive awards through 2026.')],
    [t('哪个时间为正式公布时间？','What is the official time of publication?'),t('2026 年 4 月 1 日世界协调时 10 时，即北京时间 18 时。典礼开始时间为北京时间 19 时 30 分。','10:00 UTC on 1 April 2026, corresponding to 18:00 in Beijing. The ceremony began at 19:30 Beijing time.')],
    [t('引述授奖词时可否删节？','May the citation be shortened?'),t(`引用请保留授奖词全文，注明评审委员会及公报编号 ${serial(2026)}。节选评审报告时请另标“评审意见”。`,`Quote the complete citation, credit the jury and include reference ${serial(2026)}. Label extracts from the report as jury commentary.`)]
  ]
  const questions=()=>`<div class="i-faq">${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`
  const news=[
    ['04.02','photos',t('发布','Releases'),t('颁奖典礼及奖章图片现已开放下载','Ceremony and medal photographs released')],
    ['04.01','speech',t('讲话','Speeches'),t(`${name}在颁授典礼上的答辞全文`,`Acceptance speech by ${name}`)],
    ['04.01','opening',t('讲话','Speeches'),t('评审委员会主席宣读颁授辞','Presentation address by the jury chair')],
    ['04.01','2026',t('发布','Releases'),headline(2026)],
    ['04.01','report',t('发布','Releases'),t('评审委员会公布本届授奖依据','Jury publishes its reasons for the award')],
    ['03.27','programme',t('会务','Events'),t('四月一日颁奖典礼日程确认','Programme confirmed for 1 April')],
    ['01.16','protocol',t('会务','Events'),t('提名期结束，独立评审工作启动','Nominations closed as independent review begins')]
  ]
  const newsroom=()=>`<div class="i-list"><div class="i-tabs">${[t('全部','All'),...new Set(news.map(v=>v[2]))].map((category,i)=>`<button aria-pressed="${!i}" data-filter="${i?category:''}">${category}</button>`).join('')}</div>
    ${news.map(([d,p,cat,label])=>`<a data-type="${cat}" href="${href(p)}"><time>2026.${d}</time><small>${cat}</small><span>${label}</span></a>`).join('')}</div>`
  const reportIntro=()=>`<section class="i-width i-section i-feature i-reverse">${markup('jury')}<div>${title(t('本届评审','Jury findings'),current.title)}<p>${current.lead}</p>${link('report',full)}</div></section>`
  const releaseBar=()=>`<div class="i-actions">${btn('2026',more)}${download()}</div>`
  const annual=()=>chapter(t('历届获奖者','Previous recipients'),t('年度档案','Annual files'),table()+link('notes',labels.notes))
  const historySection=()=>chapter(t('沿革','Milestones'),t('奖项历史','History of the prize'),history()+link('charter',t('查阅章程','Read the statutes')),'i-split')
  const pressIntro=()=>`<div class="i-stamp">${date()} &nbsp; · &nbsp; 10:00 UTC</div><h2>${headline(2026)}</h2><p>${current.citation}</p>${releaseBar()}`
  const agendaHeading=t('典礼程序','Order of proceedings')
  const view={
    council:()=>`<section class="i-lead">${markup('council',true)}<div class="i-width i-ann"><div class="i-kicker">${t('年度授奖公告','Prize announcement')} &nbsp; · &nbsp; ${date()}</div>
        <h1>${en?`${r.prize[1]} 2026<br><em>${name}</em>`:woman?'邹家璐<small>获颁 2026 年度<br>世界最优秀女性奖</small>':'周凯获颁 2026 年度<br>世界最优秀男人奖'}</h1>
        ${!en?`<div class="i-latin" lang="en">${r.prize[1]} 2026</div>`:''}${releaseBar()}</div></section>
        <div class="i-width">${facts()}${quote()}</div>
        ${reportIntro()}
        ${chapter(t('本届资料','Explore the award'),t('颁奖典礼与馆藏','Ceremony and collections'),cards([['gala','programme',t('典礼程序与演讲','Programme and speeches')],['council','medal',medal],['register','archive',t('历年获奖者名录','Register of laureates')]]))}
        ${historySection()}
        ${chapter(t('新闻办公室','Press office'),t('近期发布','Recent releases'),newsroom()+link('press',releases))}`,
    jury:()=>`<section class="i-width i-journal"><div class="i-cover"><h1>${descriptions.jury}</h1><strong>2026</strong></div>
        <div class="i-columns">${markup('jury',true)}<div class="i-foreword"><div class="i-kicker">${t('授奖理由','Grounds for the award')} &nbsp; / &nbsp; ${serial(2026)}</div><h2>${current.title}</h2><div class="i-by">${name} &nbsp; · &nbsp; ${nth(2026)}</div><p>${current.citation}</p>${btn('report',t('阅读年度报告','Read jury report'))}</div></div></section>
        ${chapter(t('评审委员会','From the jury'),t('决议摘要','Summary of findings'),`<div>${copy(current)}${releaseBar()}</div>`,'i-split')}
        ${chapter(t('卷一','Part one'),t('评议摘录','Deliberations'),reportText())}
        ${chapter(t('卷二','Part two'),labels.protocol,timeline(stages)+link('charter',t('评议规则及表决方式','Statutes and voting procedure')),'i-split')}
        ${chapter(t('附录','Appendix'),t('相关出版物','Related publications'),cards([['register','archive'],['gala','opening'],['media','press']]))}`,
    gala:()=>`<section class="i-stage">${markup('gala',true)}<div class="i-gala-copy i-width"><div class="i-kicker">${t('2026 年度','2026')} &nbsp; · &nbsp; ${hall}</div><h1>${prize}<br><em>${t('颁授典礼','Award Ceremony')}</em></h1>
        <p>${date()} &nbsp; / &nbsp; 19:30</p><div class="i-actions">${btn('programme',t('查阅典礼程序','View programme'))}${link('speech',t(`${name}获奖致辞`,'Acceptance speech'))}</div></div></section>
        <div class="i-width i-laureate"><div>${title(t('本届获奖者','Laureate'),name)}${link('2026',more)}</div>${quote()}</div>
        ${chapter(timeNote,agendaHeading,timeline(programme),'i-split')}
        <section class="i-voice"><div class="i-width">${seal}<blockquote>“${tr(r.address[1])}”</blockquote><p>${name} &nbsp; / &nbsp; ${labels.speech}</p>${link('speech',full)}</div></section>
        ${gallery()}${chapter(t('文献','Documents'),t('典礼资料','Ceremony resources'),cards([['jury','opening'],['gala','photos'],['register','archive']]))}`,
    register:()=>`<section class="i-library"><div class="i-width"><div class="i-book">
        <div class="i-kicker">${t('馆藏目录','Collection catalogue')} &nbsp; · &nbsp; ${r.code} / A</div><h1>${t('获奖者名录','Laureate register')}</h1><p>${t('数字馆藏','Digital collection')} &nbsp; 2022 – 2026</p>${link('notes',labels.notes)}</div>${markup('register',true)}</div></section>
        <section class="i-width i-section i-searchbox">${table()}</section>
        <section class="i-width i-section i-feature i-original"><div class="i-frame"><img loading="lazy" src="assets/2022.png" alt="${t('2022 年原版证书','2022 diploma')}"></div><div>${title(`${r.code} / D / 2022`,t('2022 年授奖证书','The 2022 diploma'))}<p>${years[4].lead}</p><div class="i-actions">${diploma}${link('2022',t('年度条目','Annual entry'))}</div></div></section>
        ${historySection()}${gallery()}
        ${chapter(t('参考资料','References'),t('档案使用说明','Using the archive'),questions())}`,
    media:()=>`<section class="i-width i-newslead"><div class="i-sectionname"><h1>${releases}</h1><span>${t('媒体资料','Media resources')} &nbsp; / &nbsp; 2026</span></div>
        <div class="i-newsblock">${markup('media',true)}<div>${pressIntro()}</div></div></section>
        ${chapter(t('新闻稿及发言','Bulletins and remarks'),t('新闻动态','News desk'),newsroom(),'i-split')}
        ${chapter(t('媒体资料','Media resources'),t('图片资料库','Image library'),photoSet(['council','gala','jury'])+link('photos',t('浏览全部图片','All images')))}
        ${chapter(t('编辑参考','Notes to editors'),t('常见问题','Questions and answers'),questions(),'i-split')}
        ${annual()}`
  }


  const record=years.find(a=>a.year===page)
  const heading=record?headline(record.year):labels[page]||descriptions[mode]
  const general=t('年度公报','Annual communiqué')
  const paper=(eyebrow,body,side=[])=>`<article class="i-width i-page"><div class="i-crumb">${link('',descriptions[mode])} <span>/</span> ${eyebrow}</div>
    <h1>${heading}</h1><div class="i-reading"><div class="i-body">${body}</div>
    <aside><div class="i-kicker">${t('相关资料','Related material')}</div>${side.map(p=>link(p,labels[p]||(p+' · '+general),'i-related')).join('')}${download(record?.year)}</aside></div></article>`
  const announcement=a=>t(`${council}于 ${date(a.year)}宣布，决定将 ${a.year} 年度${prize}授予${name}。`,`On ${date(a.year)} the ${council} announced the award of ${r.prize[1]} ${a.year} to ${name}.`)
  const bulletin=a=>paper(general+' · '+serial(a.year),`<div class="i-dateline">${date(a.year)} &nbsp; / &nbsp; 10:00 UTC &nbsp; / &nbsp; ${nth(a.year)}</div>
    <p class="i-intro">${announcement(a)}</p><h2>${t('授奖词','Citation')}</h2><blockquote>“${a.citation}”</blockquote>
    <h2>${a.title}</h2>${copy(a)}<div class="i-actions">${download(a.year)}${a.year==='2022'?diploma:link('archive',index)}</div>
    <nav class="i-yearnav">${years.map(o=>`<a href="${href(o.year)}" ${o===a?'aria-current="page"':''}>${o.year}</a>`).join('')}</nav>`,a===current?['report','speech','archive','charter']:['archive','notes','charter'])
  const articles={
    report:()=>paper(`${r.code}/J/26 &nbsp; · &nbsp; ${date()}`,`${markup('jury',true)}<h2>${current.title}</h2>${copy(current)}${reportText()}<h2>${t('终审决定','Resolution')}</h2><p>${announcement(current)}</p><blockquote>${current.citation}</blockquote>`,['2026','protocol','charter','opening']),
    charter:()=>paper(`${council} &nbsp; · &nbsp; ${t('2026 年适用文本','2026 edition')}`,`${rules.map(([h,p],i)=>`<h2>${t(`第 ${i+1} 条`,`Art. ${i+1}`)} &nbsp; ${h}</h2><p>${p}</p>`).join('')}<h2>${t('奖项沿革','Prize history')}</h2>${history()}`,['protocol','report','archive']),
    protocol:()=>paper(`${t('秘书处','Secretariat')} / 2025–26`,`<p>${t('本届考察期自 2025 年 1 月 1 日至 12 月 31 日。下列时间均为北京时间，另有标明的除外。','Work undertaken between 1 January and 31 December 2025 was considered. All times are Beijing time unless otherwise stated.')}</p>${timeline(stages)}`,['charter','report','2026']),
    archive:()=>`<div class="i-width i-page"><div class="i-crumb">${link('',descriptions[mode])} / 2022–2026</div><h1>${index}</h1>${table()}${link('notes',labels.notes)}</div>${historySection()}`,
    notes:()=>paper(`${t('档案室','Archives')} / 2026`,`${markup('register',true)}<h2>${t('收录范围','Coverage')}</h2>
      <p>${(woman?t('本目录覆盖自 2022 年创设以来的五届奖项。','The catalogue covers all five editions since the award was established in 2022.'):t('本奖设于 1893 年。线上逐年目录自 2022 年起开放。1994 至 2021 年的连续获奖记录归入沿革摘要，不设单独的线上公报。','Founded in 1893, the prize has a year-by-year online catalogue from 2022. Awards from 1994 to 2021 are summarised in the chronology. Separate bulletins for those years are outside this online collection.'))}</p>
      <h2>${t('著录规则','References')}</h2><p>${t(`以 ${serial(2026)} 为例，首段为奖项代码，中段为颁授年，末段为当年公报序号。证书另编入 D 类。每一年度的中文原文与英文译文归入同一条目。`,`In ${serial(2026)} the prize code is followed by the year of presentation and the sequence number of the communiqué. Diplomas are filed separately under D. Chinese and English texts share an entry.`)}</p>
      <h2>${t('引用格式','Suggested citation')}</h2><p>${council} · ${headline(2026)} · ${serial(2026)} · ${date()}</p>${diploma}`,['archive','2022','charter']),
    medal:()=>paper(`${t('馆藏','Collection')} / ${r.code} / D`,`${markup('council',true)}<h2>${medal}</h2><p>${tr(r.design)}</p>
      <h2>${t('证书原件','Original diploma')}</h2><p>${years[4].lead}</p><button class="i-mat" data-diploma><img src="assets/2022.png" alt="${t('放大证书','Enlarge diploma')}"></button>${diploma}`,['2022','photos','notes']),
    programme:()=>paper(hall+' / 2026',`${markup('gala',true)}<h2>${timeNote}</h2>${timeline(programme)}`,['opening','speech','medal','photos']),
    speech:()=>paper(`${timeNote} / 20:00`,`<div class="i-dateline">${name} &nbsp; · &nbsp; ${hall}</div>${r.address.map(a=>`<p class="i-orator">${tr(a)}</p>`).join('')}<p>${t('（据现场发言整理）','Translated from the spoken Chinese.')}</p>`,['opening','programme','2026']),
    opening:()=>paper(`${timeNote} / 19:38`,`<div class="i-dateline">${t('评审委员会主席','Chair of the jury')} &nbsp; · &nbsp; ${hall}</div><p>${t('各位来宾，晚上好。','Distinguished guests, good evening.')}</p>
      <p>${woman?t('今晚，请各位想象两张摊在一起的地图。第一张告诉我们，一个人想去什么地方。第二张却让我们看见，她为身边那个人考虑了什么。','Tonight, picture two maps laid out side by side. One tells us where a person hoped to go. The other shows what she considered on behalf of the person beside her.'):t('今晚，我想从日历上被划掉的那一天讲起。若一项评选只记录抵达，那一天将是一片空白。我们决定先读一读那天晚上的记录。','I want to begin with a date crossed out on a calendar. In a record of arrivals, that day would be blank. We chose to begin with the record of that evening.')}</p>
      <p>${tr(r.review[1].slice(2))}</p><p>${current.note}</p>
      <p>${t(`${name}，请接受我们诚挚的祝贺。我谨代表${council}，向你颁授 2026 年度${prize}。`,`${name}, please accept our warm congratulations. On behalf of the ${council}, I present to you ${prize} 2026.`)}</p>`,['speech','programme','report']),
    press:()=>`<div class="i-width i-page"><div class="i-crumb">${link('',descriptions[mode])} / 2026</div><h1>${releases}</h1>${newsroom()}${releaseBar()}</div>${chapter(t('图库','Image library'),labels.photos,photoSet(['media','gala','council'])+link('photos',t('查看全部','View all')))}${chapter(t('出版规范','Editorial guide'),t('资料引用','Using the material'),questions(),'i-split')}`,
    photos:()=>`<div class="i-width i-page"><div class="i-crumb">${link('press',releases)} / 2026</div><h1>${labels.photos}</h1>
      <p>${t('用于本纪念项目的场景创作图。引用请保留图片编号及图注。','Illustrations created for this commemorative project. Please retain the image reference and caption.')}</p>${photoSet()}${link('press',releases)}</div>`
  }
  const body=record?bulletin(record):page?articles[page]():view[mode]()
  const empty=t('没有匹配记录，请尝试姓名、年份或编号。','No results. Try a name, year or reference number.')
  const entries=[...years.map(a=>[a.year,headline(a.year),serial(a.year)+' '+a.title+' '+a.citation+' '+r.name.join(' ')]),...Object.entries(labels).map(([id,label])=>[id,label,({report:current.lead,programme:hall,speech:name,medal,press:releases,protocol:stages.map(a=>a[1]).join(' '),charter:rules.map(a=>a[0]).join(' '),archive:index})[id]||''])]
  const search=`<h2 id="dialog-title">${t('站内检索','Search the site')}</h2><label class="i-input">${lens}<input type="search" placeholder="${query}" aria-label="${query}"></label><div class="i-hits">${entries.map(([id,label])=>link(id,label,'i-related')).join('')}</div><p role="status" hidden>${empty}</p>`
  const pdfData=y=>{
    const a=years.find(o=>o.year===y)
    return {en,woman,prize,brand:r.prize[1],reference:serial(y),date:date(y),heading:headline(y),declaration:announcement(a),name,citation:a.citation,subject:a.title,notes:[a.lead,a.note],council,footer:t('私人纪念作品 · 虚构奖项','Private commemorative work · Fictional prize')}
  }
  return {en,search,entries,empty,heading,prize,pdfData,html:header+body+footer}
}

export function institute(mode){
  const model=issue(mode,location.hash)
  const t=(a,b)=>model.en?b:a
  document.body.classList.add('institution',woman?'i-w':'i-m')
  document.documentElement.lang=t('zh-CN','en')
  document.title=model.heading+' · '+model.prize
  stage.innerHTML=model.html
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s.\/·-]+/g,'')
  const input=$('.i-table input',stage)
  if(input)input.oninput=()=>{
    const q=normalize(input.value)
    let count=0
    $$('[data-record]',stage).forEach((a,i)=>{
      const record=r.years[i]
      a.hidden=!normalize([a.textContent,...r.name,record[1],record[2]].join(' ')).includes(q)
      if(!a.hidden)count++
    })
    const status=$('.i-matches',stage)
    status.hidden=!q
    status.textContent=count?t(`共 ${count} 条记录`,`${count} record(s)`):model.empty
  }
  $('.i-find',stage).onclick=()=>{
    show(model.search,'i-search')
    const box=$('input',overlay)
    box.oninput=()=>{
      const q=normalize(box.value)
      let count=0
      $$('.i-hits a',overlay).forEach((a,i)=>{
        a.hidden=!normalize(model.entries[i].join(' ')).includes(q)
        if(!a.hidden)count++
      })
      $('[role="status"]',overlay).hidden=!!count
    }
    $$('.i-hits a',overlay).forEach(a=>a.onclick=()=>overlay.close())
    box.focus()
  }
  $$('[data-filter]',stage).forEach(b=>b.onclick=()=>{
    $$('[data-filter]',stage).forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
    $$('[data-type]',stage).forEach(a=>a.hidden=!!b.dataset.filter&&a.dataset.type!==b.dataset.filter)
  })
  $$('[data-diploma]',stage).forEach(b=>b.onclick=()=>{
    show(`<h2 id="dialog-title">${t('2022 年证书原件','Original diploma · 2022')}</h2><img src="assets/2022.png" alt="${model.prize}"><footer><a class="dialog-action" href="assets/2022.png" download="${r.code}-D-2022.png">${t('保存证书','Save diploma')} · PNG</a></footer>`,'paperwork')
  })
  $$('[data-bulletin]',stage).forEach(b=>b.onclick=()=>{
    try{saveBulletin(model.pdfData(b.dataset.bulletin))}
    catch{toast(t('请在浏览器中选择打印并另存为 PDF','Please use Print and save as PDF'))}
  })
  $('[data-top]',stage).onclick=()=>window.scrollTo(0,0)
  return ()=>{document.documentElement.lang='zh-CN'}
}
