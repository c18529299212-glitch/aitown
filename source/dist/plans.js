'use strict'
const rulesChecked='2026-12-24'
const planChecked='2026-12-31'
// USD list prices, in integer cents. Annual totals and 12-month commitments
// are distinct from a monthly subscription. A missing price is never zero.
const planBook=(()=>{
 const brands={
  chat:['ChatGPT','https://chatgpt.com/pricing/'],
  claude:['Claude','https://claude.com/pricing'],
  google:['Google AI','https://gemini.google/us/subscriptions/'],
  grok:['Grok','https://grok.com/pricing']
 }
 const sources={
  pro:'https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers',
  business:'https://help.openai.com/en/articles/8792536-managing-billing-and-seats-in-chatgpt-business',
  enterprise:'https://openai.com/business/chatgpt-pricing/',
  edu:'https://learn.chatgpt.com/docs/enterprise/education-plans',
  health:'https://chatgpt.com/plans/healthcare/',
  nonprofit:'https://help.openai.com/en/articles/9359041-openai-for-nonprofits',
  claude:brands.claude[1],
  ce:'https://support.claude.com/en/articles/9797531-what-is-the-enterprise-plan',
  cn:'https://claude.com/solutions/nonprofits',
  one:'https://one.google.com/about/plans',
  gemini:'https://cloud.google.com/gemini/pricing',
  antigravity:'https://antigravity.google/pricing/?tab=business',
  workspace:'https://workspace.google.com/pricing?hl=en_us',
  education:'https://edu.google.com/workspace-for-education/editions/compare-editions/',
  gn:'https://www.google.com/intl/en-us/nonprofits/offerings/workspace/',
  x:'https://docs.grok.com/x-subscription/pricing',
  teams:'https://docs.grok.com/build/agents-window/account/teams/pricing'
 }
 const personal=[]
 function individual(brand,key,name,month,year,zh,en,url=brands[brand][1]){
  personal.push({brand,key,name,month,year,info:[zh,en],url})
 }
 individual('chat','go','Go',800,null,'增加消息、上传与图片生成量，可能显示广告。','More messages, uploads and images. Ads may appear.')
 individual('chat','plus','Plus',2000,null,'进阶推理和深度研究，支持 Codex。','Advanced reasoning, deep research and Codex.')
 individual('chat','pro100','Pro 100',10000,null,'ChatGPT 与 Codex 共用周额度，不设五小时上限。','Weekly allowance shared with Codex, with no five-hour cap.',sources.pro)
 individual('chat','pro200','Pro 200',20000,null,'比 Pro 100 有更多周额度，支持部分模型的 Ultrafast。','More weekly usage than Pro 100, with limited Ultrafast access.',sources.pro)
 individual('chat','pro500','Pro 500',50000,null,'Pro 中周额度最高，更多模型支持 Ultrafast。','Highest Pro weekly allowance and broader Ultrafast access.',sources.pro)
 individual('claude','cpro','Pro',2000,20000,'包含 Claude Code，按五小时和每周用量管理。','Claude Code with five-hour and weekly limits.')
 individual('claude','max','Max',10000,null,'五小时和每周用量均为 Pro 的 5 倍。','5× Pro usage per five hours and per week.')
 individual('claude','cultra','Ultra',20000,null,'原 Max 20x。每周用量为 Pro 的 10 倍，已验证账户免五小时上限。','Formerly Max 20x. 10× Pro weekly usage, with no five-hour cap for verified accounts.')
 individual('google','plus400','Plus · 400 GB',499,4999,'Gemini Helium 和 Gmail 助手，含 400 GB 存储。','Gemini Helium and help in Gmail with 400 GB of storage.',sources.one)
 individual('google','plus2','Plus · 2 TB',999,9999,'保留 Plus 的 AI 功能，存储增至 2 TB。','Plus AI features with storage increased to 2 TB.',sources.one)
 individual('google','pro5','Pro · 5 TB',1999,19999,'Gemini Neon、深度研究和更高的 Antigravity 限额。','Gemini Neon, Deep Research and higher Antigravity limits.',sources.one)
 individual('google','pro10','Pro · 10 TB',4999,null,'Pro 功能和 Antigravity 提额，存储增至 10 TB。','Pro features and higher Antigravity limits with 10 TB of storage.',sources.one)
 individual('google','ultra5','Ultra · 5×',9999,null,'Gemini 用量为 Pro 的 5 倍，含 20 TB 和更高的 Antigravity 限额。','5× Pro usage in Gemini, 20 TB and higher Antigravity limits.',sources.one)
 individual('google','ultra20','Ultra · 20×',19999,null,'Gemini 用量为 Pro 的 20 倍，含 30 TB 和最高档 Antigravity 限额。','20× Pro usage in Gemini, 30 TB and the highest Antigravity limits.',sources.one)
 individual('grok','xplus','Plus',800,8000,'X 订阅，Grok Chat 与 Grok Build 共用额度。','The X Subscription with shared Grok Chat and Grok Build usage.',sources.x)
 individual('grok','xpremium','Premium',3000,30000,'用量为 Plus 的 4 倍，含 Grok Bot 和图像、视频生成。','4× Plus usage with Grok Bot, image and video generation.',sources.x)
 individual('grok','xsuper','Super',10000,100000,'用量为 Plus 的 15 倍，高峰期响应更快。','15× Plus usage and faster responses at peak times.',sources.x)
 individual('grok','xultra','Ultra',20000,200000,'用量为 Plus 的 50 倍，享高峰期优先访问。','50× Plus usage and priority access at peak times.',sources.x)

 // Per-seat monthly and annual-commitment monthly rates, never whole-workspace totals.
 const organization=[]
 function seat(group,brand,name,month,commit,src,zh,en,from=false){
  const key=group+'-'+brand+'-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  organization.push({key,group,brand,name,month,commit,url:sources[src],info:[zh,en],from})
 }
 seat('team','chat','Business Standard',2500,2000,'business','新工作区 1 席起。共享五小时和每周限额。','New workspaces start at one seat. Five-hour and weekly limits.')
 seat('team','chat','Business Premium',12500,10000,'business','新工作区 1 席起。周额度更高，无五小时限额。','One seat for a new workspace. Higher weekly usage, no five-hour cap.')
 seat('team','chat','Enterprise',null,null,'enterprise','按企业规模和服务条款报价。','Custom terms based on organizational needs.')
 seat('team','claude','Team Standard',2500,2000,'claude','2 至 150 席，集中管理和结算。','2–150 seats with centralized administration and billing.')
 seat('team','claude','Team Premium',12500,10000,'claude','2 至 150 席，用量为 Standard 的 5 倍。','2–150 seats with 5× Standard usage.')
 seat('team','claude','Enterprise',null,2000,'claude','仅年付，自助 20 席起，销售协助 50 席起。模型用量另计。','Annual only. Minimum 20 seats self-serve or 50 via sales. Model usage is extra.')
 seat('team','google','Gemini Team Standard',2500,2000,'gemini','最多 200 席，按席位分配用量。','Up to 200 seats. Individual usage limits per seat.',true)
 seat('team','google','Gemini Team Premium',12500,10000,'gemini','最多 200 席，用量为 Standard 的 5 倍。','Up to 200 seats with 5× Standard usage.',true)
 seat('team','google','Gemini Enterprise',null,3000,'antigravity','年约起价，含共享额度。具体版本向销售询价。','Annual starting rate with pooled quotas. Ask sales for edition pricing.',true)
 seat('team','grok','Teams Premium',3000,null,'teams','按月，可混配席位。个人 Plus 用量的 4 倍。','Monthly. Mix seat types. 4× personal Plus usage.')
 seat('team','grok','Teams Super',10000,null,'teams','按月，可混配席位。个人 Plus 用量的 15 倍。','Monthly. Mix seat types. 15× personal Plus usage.')
 seat('team','grok','Teams Ultra',20000,null,'teams','按月，可混配席位。个人 Plus 用量的 50 倍。','Monthly. Mix seat types. 50× personal Plus usage.')
 seat('team','grok','Enterprise',null,null,'teams','合同价，企业用量池和管理功能。','Contract terms with pooled usage and enterprise controls.')
 seat('bundle','google','Workspace Business Starter',840,700,'workspace','最多 300 人，含 Gmail 助手与 30 GB 存储。','Up to 300 users. Gemini in Gmail and 30 GB per user.')
 seat('bundle','google','Workspace Business Standard',1680,1400,'workspace','最多 300 人，含多款办公应用的 Gemini 与 2 TB 存储。','Up to 300 users. Gemini across Workspace apps and 2 TB per user.')
 seat('bundle','google','Workspace Business Plus',2640,2200,'workspace','最多 300 人，含 5 TB 存储及高级管理功能。','Up to 300 users. 5 TB per user and advanced controls.')
 seat('bundle','google','Workspace Enterprise',null,null,'workspace','按企业需求选择版本与管理功能。','Edition and controls depend on the contract.')
 seat('special','chat','Edu',null,null,'edu','教育机构合同，按工作区点数计量。','Institutional pricing with workspace credits.')
 seat('special','chat','Edu Plus',null,null,'edu','院校签约，含套餐用量，可增购点数。','Institutional agreement with included usage and optional credits.')
 seat('special','chat','Edu Pro',null,null,'edu','院校签约，使用额度按协议。','Institutional agreement. Usage follows plan terms.')
 seat('special','chat','Healthcare',null,null,'health','医疗机构，基于 Enterprise 单独报价。','Enterprise-based pricing for healthcare organizations.')
 seat('special','chat','Nonprofit · Business Standard',1000,800,'nonprofit','须认证。仅 Standard 席位享受此价格。','Verification required. Applies to Standard seats only.')
 seat('special','chat','Nonprofit · Enterprise',null,null,'nonprofit','经审核的非营利组织可申请折扣。','Eligible organizations can request a discount.')
 seat('special','claude','Education',null,null,'claude','面向院校的全校方案，含师生访问。','Campus-wide access for students and faculty.')
 seat('special','claude','Nonprofit Standard',800,null,'cn','认证组织 2 至 150 席。','Verified organizations with 2–150 seats.')
 seat('special','claude','Nonprofit Access',300,null,'cn','仅限指定中低收入国家的认证组织，2 至 150 席。','Only in eligible low- and middle-income countries. 2–150 seats.')
 seat('special','claude','Nonprofit Enterprise',null,null,'cn','大型非营利组织向销售询价。','Contact sales for a larger nonprofit deployment.')
 seat('special','google','AI Pro for Education',2400,2000,'education','教育版附加订阅，需符合机构资格。','An add-on for eligible education customers.')
 seat('special','google','Nonprofit · Workspace Standard',420,350,'gn','认证非营利组织的 Workspace 办公套装。','Workspace bundle for verified nonprofits.')
 seat('special','google','Nonprofit · Workspace Plus',740,616,'gn','认证非营利组织的 Workspace 办公套装。','Workspace bundle for verified nonprofits.')
 seat('special','google','Nonprofit · Workspace Enterprise',null,null,'gn','企业版 Standard 与 Plus 依合约折扣。','Contract discounts on Enterprise Standard and Plus.')
 return {brands,sources,personal,organization}
})()

// The app and both crawlable guides use the same markup, currency math and catalogue.
function planUSD(cents){
 if(!Number.isSafeInteger(cents)||cents<0)throw new RangeError('Expected a price in cents')
 return '$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})
}
function planComparison(keys){
 const catalogue=[...planBook.personal,...planBook.organization]
 const list=[...new Set(keys)].map(key=>catalogue.find(p=>p.key===key)).filter(Boolean)
 if(!list.length||list.length>4||new Set(list.map(p=>p.group||'personal')).size!==1)return null
 // A seat rate is not an invoice. It may be a minimum, an annual commitment or a negotiated quote.
 if(list[0].group)return {list,sum:null,range:null}
 const prices=list.map(p=>p.month)
 const sum=new Set(list.map(p=>p.brand)).size===list.length?prices.reduce((a,b)=>a+b,0):null
 const range=Math.max(...prices)-Math.min(...prices)
 return {list,sum,range}
}
function renderPlans(en,state={}){
 const t=(zh,eng)=>en?eng:zh
 const {brands,sources,personal,organization}=planBook
 const {brand='all',group:requestedGroup='all',sort='brand',keys=[],selections={},active=false}=state
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const link=(url,label)=>'<a class="sp-official" target="_blank" rel="noopener noreferrer" href="'+safe(url)+'">'+safe(label)+' <span aria-hidden="true">↗</span></a>'
 const rate=n=>n==null?'—':planUSD(n)
 const sections={personal:t('个人','Personal'),team:t('团队与企业','Teams & enterprise')}
 const group=Object.hasOwn(sections,requestedGroup)?requestedGroup:'all'
 const filter=x=>brand==='all'||x.brand===brand
 const groups=Object.keys(sections)
 const brandName=item=>brands[item.brand][0]
 const labelFor=item=>brandName(item)+' '+item.name
 const rows={personal:personal.filter(filter),team:organization.filter(p=>p.group==='team'&&filter(p))}
 const counts=Object.fromEntries(groups.map(k=>[k,rows[k].length]))
 const total=Object.values(counts).reduce((a,b)=>a+b,0)
 const enabled=key=>group==='all'||group===key
 const option=(key,name,pick)=>'<option value="'+key+'"'+(key===pick?' selected':'')+'>'+safe(name)+'</option>'
 const chosen={}
 for(const k of groups){
  const plans=k==='personal'?personal:organization.filter(p=>p.group===k)
  chosen[k]=[...new Set(selections[k]||keys)].filter(id=>plans.some(p=>p.key===id)).slice(0,4)
 }
 const pickAttrs=(p,k)=>{
  const picked=chosen[k].includes(p.key)
  return ' type="button" data-sp-section="'+k+'" data-sp-pick="'+p.key+'" aria-pressed="'+picked+'"'+(!picked&&chosen[k].length===4?' aria-disabled="true"':'')
 }
 const heading=(title,count)=>'<h2>'+title+' <small>'+count+'</small></h2>'
 const controls=!active?'':'<div class="sp-options">'+
  '<div class="sp-types" role="group" aria-label="'+t('选择套餐类型','Plan type')+'">'+
   ['all',...groups].map(k=>'<button type="button" data-sp-group="'+k+'" aria-pressed="'+(k===group)+'">'+(k==='all'?t('全部','All'):sections[k])+' <span>'+(k==='all'?total:counts[k])+'</span></button>').join('')+
  '</div><div class="sp-filters"><select data-sp-select="brand" aria-label="'+t('按品牌筛选','Filter by provider')+'">'+option('all',t('全部品牌','All providers'),brand)+Object.entries(brands).map(([id,[name]])=>option(id,name,brand)).join('')+'</select>'+
  '<select data-sp-select="sort" aria-label="'+t('价格排序','Price order')+'">'+option('brand',t('按品牌','By provider'),sort)+option('asc',t('月价从低到高','Lowest monthly price'),sort)+option('desc',t('月价从高到低','Highest monthly price'),sort)+'</select></div></div>'
 const byPrice=(a,b)=>{
   // Always put quote-only offers and annual-only rates after published monthly prices.
   const rank=x=>x.month!=null?0:x.commit!=null?1:2
   return rank(a)-rank(b)||((a.month??a.commit??0)-(b.month??b.commit??0))*(sort==='asc'?1:-1)
 }
 function yearLine(p){
   return p.year?t('年付 '+rate(p.year),rate(p.year)+'/yr'):t('按月','Monthly')
 }
 function annualValue(p){
   return p.year?t('约 '+rate(Math.round(p.year/12))+'/月',rate(Math.round(p.year/12))+'/mo avg.'):''
 }
 function planChoice(p,wide=false){
   const k=p.group||'personal'
   const picked=chosen[k].includes(p.key)
   const tag=active?'button':'div'
   const attrs=active?pickAttrs(p,k):''
   const check=active?'<i aria-hidden="true">'+(picked?'✓':'+')+'</i>':''
   const head='<span class="sp-name">'+(wide?'<small>'+brandName(p)+'</small>':'')+safe(p.name)+'</span>'
   if(k==='team'){
     const ask=t('需询价','Get a quote')
     const monthly=t('月付','Monthly'),annual=t('年约折月','Annual/mo')
     const prices=quoteOnly(p)?'<b class="sp-ask">'+ask+'</b>':
       '<span>'+monthly+' <b>'+seatPrice(p,p.month)+'</b></span> <span>'+annual+' <b>'+seatPrice(p,p.commit)+'</b></span>'
     const terms=safe(t(...p.info))
     const label=safe(labelFor(p)+' · '+(quoteOnly(p)?ask:t('每席每月 ','Per seat per month ')+monthly+' '+seatPrice(p,p.month)+' · '+annual+' '+seatPrice(p,p.commit)))
     return '<'+tag+' class="sp-choice" data-offer="'+p.key+'"'+attrs+' aria-label="'+label+' · '+terms+'">'+head+check+
       '<span class="sp-seat-rates">'+prices+'</span><span class="sp-info">'+terms+'</span></'+tag+'>'
   }
   const quick={
    go:t('更多上传和图片','More uploads and images'),
    plus:t('进阶推理与 Codex','Reasoning and Codex'),
    pro100:t('共享周额度','Shared weekly limit'),
    pro200:t('周额度高于 Pro 100','More than Pro 100'),
    pro500:t('最高档周额度','Highest weekly limit'),
    max:t('周额度为 Pro 的 5 倍','5× Pro weekly usage'),
    cultra:t('周额度为 Pro 的 10 倍','10× Pro weekly usage'),
    pro10:t('Pro 权益 · 10 TB','Pro features · 10 TB'),
    ultra5:t('含 20 TB 存储','20 TB storage'),
    ultra20:t('含 30 TB 存储','30 TB storage')
   }
   const detail=p.year?yearLine(p)+' · '+annualValue(p):wide?yearLine(p):quick[p.key]||yearLine(p)
   const extra=wide?'<span class="sp-info">'+safe(t(...p.info))+'</span>':''
   return '<'+tag+' class="sp-choice" data-offer="'+p.key+'"'+attrs+' aria-label="'+safe(labelFor(p)+' · '+rate(p.month)+t(' 每月',' monthly')+(p.year?' · '+yearLine(p):''))+'">'+
     head+'<b>'+rate(p.month)+'</b>'+check+
     '<span class="sp-year">'+detail+'</span>'+extra+'</'+tag+'>'
 }
 function sourcesFor(k,id,url,items){
   const official=t('官网定价','Official prices')
   if(k==='team'){
     const labels={[sources.business]:'Business',[sources.enterprise]:'Enterprise',[sources.gemini]:'Gemini Team',[sources.antigravity]:'Enterprise'}
     return [...new Set(items.map(p=>p.url))].map(src=>link(src,labels[src]||official)).join('')
   }
   const more={chat:[sources.pro,t('Pro 分档','Pro tiers')],google:[sources.one,t('容量与年付','Storage & billing')],grok:[sources.x,t('X 订阅','X plans')]}[id]
   return link(url,official)+(more?link(...more):'')
 }
 function panel(k,items){
   const panels=Object.entries(brands).filter(([id])=>items.some(p=>p.brand===id))
   const single=panels.length===1
   const unit=k==='personal'?t('美元/月','USD/mo'):t('美元/席/月','USD/seat/mo')
   return '<div class="sp-panels'+(single?' sp-single':'')+'" data-sp-panels="'+k+'"'+(single?'':' tabindex="0" role="region" aria-label="'+sections[k]+'"')+'>'+panels.map(([id,[name,url]])=>{
     const offers=items.filter(p=>p.brand===id)
     return '<section class="tg-plan" data-sp-brand="'+id+'"><h3>'+name+'<small>'+unit+'</small></h3>'+
       '<div class="sp-list">'+offers.map(p=>planChoice(p,single)).join('')+'</div>'+
       '<div class="sp-links">'+sourcesFor(k,id,url,offers)+'</div></section>'
   }).join('')+'</div>'
 }
 const quoteOnly=p=>p.month==null&&p.commit==null
 const seatPrice=(p,n)=>n==null?'—':rate(n)+(p.from?t(' 起','+'):'' )
 function comparison(k){
   const compare=planComparison(chosen[k])
   if(!compare)return ''
   const {list}=compare
   const individual=k==='personal'
   const name=sections[k]+t('价格对比',' price comparison')
   const title=t('已选 ','Selected ')+list.length+'/4'
   const amounts=[]
   if(individual&&list.length>1){
    amounts.push(t('月价差 ','Monthly spread ')+'<b>'+rate(compare.range)+'</b>')
    if(compare.sum!=null)amounts.push(t('合计 ','Together ')+'<b>'+rate(compare.sum)+'</b>'+t('/月','/mo'))
   }
   const hint=list.length===1?t('再选一档并排看','Choose another to compare'):
     list.length===4?t('已选满，移除一档后可更换','Remove a plan to choose another'):''
   const actions=active?'<span class="sp-pick-actions"><button type="button" data-sp-section="'+k+'" data-sp-clear>'+t('清空','Clear')+'</button>'+
      '<button type="button" data-sp-section="'+k+'" data-sp-jump aria-expanded="false" aria-controls="sp-prices-'+k+'"><span>'+t('查看对比','Compare')+'</span><span>'+t('返回选择','Back to plans')+'</span></button></span>':''
   const status='<div class="sp-total" aria-live="polite"><strong>'+title+'</strong>'+actions+
     (amounts.length?'<span class="sp-amounts">'+amounts.join(' · ')+'</span>':'')+
     (hint?'<span class="sp-hint">'+hint+'</span>':'')+'</div>'
   const headings=list.map(p=>'<th scope="col" data-sp-brand="'+p.brand+'" data-sp-key="'+p.key+'"><small class="sp-provider">'+safe(brandName(p))+'</small><span class="sp-tier">'+safe(p.name)+'</span>'+
    (active?'<button class="sp-remove" type="button" data-sp-section="'+k+'" data-sp-remove="'+p.key+'" aria-label="'+safe(t('移除 ','Remove ')+labelFor(p))+'">×</button>':'')+'</th>').join('')
   const row=(id,label,content)=>'<tr data-sp-row="'+id+'"><th scope="row">'+label+'</th>'+
    list.map(p=>'<td data-sp-brand="'+p.brand+'">'+content(p)+'</td>').join('')+'</tr>'
   function price(p,n){
    if(quoteOnly(p))return '<span class="sp-ask">'+t('需询价','Get a quote')+'</span>'
    return n==null?'—':'<b class="sp-rate">'+seatPrice(p,n)+'</b>'
   }
   const month=row('month',t('月付','Monthly'),p=>price(p,p.month))
   const annual=row('annual',individual?t('年付折月','Annual / mo'):t('年约折月','Annual / mo'),p=>price(p,individual?(p.year?Math.round(p.year/12):null):p.commit))
   const yearly=individual?row('year',t('年付总额','Yearly total'),p=>p.year?
    rate(p.year)+'<small class="sp-save">'+t('年省 ','Save ')+rate(12*p.month-p.year)+'</small>':'—'):''
   const unit=row('unit',t('计费单位','Billed per'),p=>individual?t('个人','Person'):quoteOnly(p)?t('按合同','By contract'):t('每席','Seat'))
   const terms=row('terms',individual?t('主要权益','Features'):t('门槛与条件','Terms'),p=>safe(t(...p.info)))
   const source=row('source',t('官网','Source'),p=>link(p.url,t('查看定价','View pricing')))
   return '<section class="sp-result" data-sp-compare="'+k+'" data-sp-mode="selected" tabindex="-1" aria-label="'+name+'">'+status+
    '<div class="sp-matrix-scroll" id="sp-prices-'+k+'"'+(active?' hidden':'')+' tabindex="0" role="region" aria-label="'+name+'"><table class="sp-matrix" data-sp-cols="'+list.length+'" aria-label="'+name+'">'+
    '<thead><tr><th class="sp-axis" scope="col">'+t('套餐','Plan')+'</th>'+headings+'</tr></thead><tbody>'+
    month+annual+yearly+unit+terms+source+'</tbody></table></div></section>'
 }
 function shortcuts(k,items){
   if(!active||sort!=='brand'||brand!=='all')return ''
   const buttons=Object.entries(brands).map(([id,[name]])=>{
     const selected=items.filter(p=>p.brand===id&&chosen[k].includes(p.key)).length
     const label=t('滑到 ','Scroll to ')+name+(selected?t('，已选 ',' · selected ')+selected:'')
     return '<button type="button" data-sp-to="'+id+'" data-sp-brand="'+id+'" aria-label="'+safe(label)+'">'+name+(selected?'<i aria-hidden="true">✓</i>':'')+'</button>'
   })
   return '<div class="sp-shortcuts" role="group" aria-label="'+t('横向切换品牌','Browse providers')+'">'+buttons.join('')+'</div>'
 }
 function section(k){
   if(!enabled(k)||!counts[k])return ''
   const items=rows[k]
   const title=k==='personal'?t('个人套餐','Personal plans'):sections[k]
   const hint=sort==='brand'?t('最多选 4 档','Pick up to 4'):k==='personal'?t('美元/月','USD/mo'):t('美元/席/月','USD/seat/mo')
   const content=sort==='brand'?panel(k,items):
     '<div class="sp-byprice">'+items.sort(byPrice).map(p=>'<div data-sp-brand="'+p.brand+'">'+planChoice(p,true)+link(p.url,t('官网','Source'))+'</div>').join('')+'</div>'
   return '<section class="'+(k==='personal'?'sp-personal':'sp-seats')+'"><div class="sp-caption">'+heading(title,items.length)+
     (active&&(sort!=='brand'||!chosen[k].length)?'<p>'+hint+'</p>':'')+'</div>'+comparison(k)+'<div class="sp-picker">'+shortcuts(k,items)+content+'</div></section>'
 }
 const foot='<details class="sp-method"><summary>'+t('价格说明与官方依据','How prices are compared')+'</summary>'+
    '<p>'+t('个人、团队与企业套餐采用四家美国官网美元常规价。税费、试用、限时优惠、停售旧版和单独按用量结算的 API 不计入月价。','Personal, team and enterprise plans use US list prices in USD. Excludes tax, trials, promotions, legacy plans and separately metered API charges.')+'</p>'+
    '<p>'+t('个人年付按总额除以 12，四舍五入到美分。团队年约列出每席每月的合同单价，实际扣款周期取决于合同。横线表示本次未见该周期单独标价。起价、用量加收及资格以各家官网为准。','Annual personal prices are divided by 12 and rounded to cents. Annual contracts show the monthly unit rate per seat. Payment schedules vary. A dash means no separate price was listed for that term. Verify minimums, usage fees and eligibility with each provider.')+'</p>'+
    '<p>'+t('月价差取所选个人套餐的最高和最低月价之差。每个品牌只选一档时也会合计月费。不同品牌的用量倍数不能直接换算。','Monthly spread is the highest minus the lowest selected price. A combined total appears when you pick one plan per provider. Usage multipliers are specific to each provider.')+'</p>'+
    '<div class="sp-links">'+[...Object.values(brands).map(([brand,url])=>link(url,brand)),link(sources.pro,'ChatGPT Pro'),link(sources.ce,'Claude Enterprise'),link(sources.one,'Google One'),link(sources.x,'The X Subscription')].join('')+'</div></details>'
 return '<div class="subscription-board" data-sp-lang="'+t('zh','en')+'"'+(active?'':' data-static')+'>'+controls+
   '<p class="sp-basis">'+t('美国官网常规价 · 未含税费或限时优惠 · 年约显示每月单价','US list prices · Excludes tax and promotions · Annual contracts shown per month')+'</p>'+
   groups.map(section).join('')+foot+'</div>'
}
function resetState(r,now=Date.now()){
 const event=typeof quotaEvent==='function'?quotaEvent(r):r.calendar
 if(r.expired||r.archived||r.end&&now>=Date.parse(r.end))return 'past'
 if(event?.status==='started')return 'latest'
 if(event?.status==='announced'&&event.when){
  const value=event.when
  const ended=value.length===10?new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(now)>value:now>=Date.parse(value)
  return ended?'past':'soon'
 }
 if(r.kind==='notice'||r.start&&Date.parse(r.start)>now)return 'soon'
 return 'latest'
}
function resetDisplay(r,state){
 if(typeof quotaCopy==='function')r=quotaCopy(r,state==='past')
 if(r.id==='openai-tibo-christmas-2026-round-2')return {...r,phase:['仅 Plus 已确认','Plus confirmed']}
 if(r.id==='openai-tibo-christmas-2026')return {...r,phase:['大部分生效','Mostly applied']}
 if(r.calendar?.status==='started')return {...r,phase:['已宣告启动，完成未核实','Launch reported, completion unknown']}
 if(r.calendar?.status==='announced'&&state==='past')return {...r,phase:['预告已过，完成未核实','Target passed, unconfirmed']}
 if(state!=='past'||r.id!=='claude-holiday-reset-2026')return r
 return {...r,
  title:['Claude 节日手动重置已结束','Claude’s one-time holiday reset has ended'],
  body:['最后使用时间为北京时间 2026 年 12 月 25 日 15:59。未使用的机会已失效，原定刷新时间不变。','Unused resets expired after December 24, 2026 at 11:59 p.m. Pacific. The regular reset schedule stayed the same.'],
  tip:['安排批量任务时，请按账户当前剩余用量估算。用量折半是另一项活动，截止时间为北京时间 2027 年 1 月 4 日 08:00。','Plan batch jobs around the remaining usage shown in your account. The separate half-rate promotion has a January 3, 2027 deadline of 4 p.m. Pacific.']}
}
function resetReadingPath(news,r,locale){
 const item=news.find(x=>x.resetIds?.includes(r.id)||x.resetId&&x.resetId===r.id||x.url===r.url&&['business-fast-weekly','skydive-trial-clock'].includes(x.id))
 return item?'/'+locale+'/'+readingPath(item):''
}
const resetCompanies=[
 ['OpenAI',/openai|chatgpt|codex/i],
 ['Anthropic',/anthropic|claude/i],
 ['Google',/google|gemini|deepmind/i],
 ['Grok',/grok|x\.?ai\b/i]
]
function resetCompany(brand){
 return resetCompanies.find(([,pattern])=>pattern.test(brand))?.[0]||'other'
}
function renewalRules(t){
 return [
  ['ChatGPT / Codex',t('已启用共享额度的 Plus 同时受五小时和每周额度限制，任一用完都可能需要等待。Pro 的共享额度按周计算。到「设置 → 用量」看下次时间，部分功能另计。','Shared Plus usage requires both five-hour and weekly capacity. Pro shared usage is weekly. See Settings → Usage and any feature-specific notices.'),'https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits'],
  ['Claude Pro',t('五小时会话和每周用量分开计算。先查看「设置 → 用量」，确认触发的是哪一项限制。','Session limits renew every five hours. Weekly caps are separate. Check Settings → Usage to see which one applies.'),'https://support.claude.com/en/articles/9797557-usage-limit-best-practices'],
  ['Gemini',t('个人账户的计算额度每五小时刷新，达到周上限后需等周额度恢复。复杂任务消耗更多。','Personal accounts refresh every five hours until the weekly limit is reached. Complex tasks consume more capacity.'),'https://support.google.com/gemini/answer/16275805?hl=en'],
  ['Google Flow',t('订阅内的月度积分随账单周期刷新，当月未用完的部分不结转。与 Gemini 对话额度分开看。','Monthly subscription credits refresh with the billing cycle and do not carry over. Track them separately from Gemini chat.'),'https://support.google.com/flow/answer/16526234?hl=en'],
  ['Grok / Grok Build',t('X 订阅付费席位的适用自有模型共享周额度。用量页显示下次刷新日期。Grok Build 中的第三方模型另计。','Eligible first-party use in Grok and Grok Build shares a weekly pool on paid X subscriptions. Check Usage for the next reset. Third-party models are billed separately.'),'https://docs.grok.com/x-subscription/usage-limits']
 ]
}
