'use strict'
const onServer=()=>/^https?:$/.test(location.protocol)
let siteOptions={slots:{}},lastRoute=''
function editionLinks(issue){
 return onServer()?readerActions(issue,en,esc,articleLink(issue)):''
}
function articleLink(x){
 return onServer()?'<a class="out" href="/'+t('zh','en')+'/'+esc(readingPath(x))+'">'+t('独立阅读页','Reader link')+'</a>':''
}
function promotionSlot(kind){
 const slot=siteOptions.slots[kind]
 if(!slot||safeUrl(slot.href)==='#'){
  if(kind!=='sponsor'||!onServer())return ''
  return '<aside class="partner partner-open"><small>'+t('赞助位招募','Sponsorship available')+'</small><a href="/'+t('zh','en')+'/advertise/">'+t('在 Aitown 投放赞助，触达正在比较模型与订阅价格的开发者 →','Sponsor Aitown and reach developers comparing models and subscription prices →')+'</a></aside>'
 }
 const affiliate=kind==='affiliate'
 return '<aside class="partner"><small>'+ (affiliate?t('联盟推广 · 通过链接购买可能为本站带来佣金','Affiliate link · We may earn a commission on purchases'):t('付费赞助','Paid sponsorship'))+
 '</small><a target="_blank" rel="sponsored nofollow noopener noreferrer" href="'+safeUrl(slot.href)+'">'+esc(t(slot.label,slot.labelEn))+'</a></aside>'
}
function navigationLinks(){
 const links=navLabels()
 $('ops').innerHTML=siteOptions.reader?'':'<svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true"><path d="M2 2v15h16M6 13V9m5 4V3m5 10V6"/></svg>'+links.studio
 const footer=[['#saved',t('我的收藏','Bookmarks')],['#topics',links.topics],['#subscribe',links.subscribe],['#sources',t('数据来源','Sources')]]
 if(onServer()){
  const prefix=en?'/en/':'/zh/'
  if(d.arena?.models?.length)footer.push([prefix+'api-cost/',t('API 调用成本','API costs')],[prefix+'token-counter/',t('Token 计数','Token counter')])
  footer.push([prefix+'usage-resets/',t('重置时间','Reset times')],[prefix+'subscriptions/',t('订阅价格','Plan pricing')],[prefix+'tools/',t('工具目录','Tools')],[prefix+'advertise/',t('广告合作','Advertise')],[prefix+'about/',t('关于','About')])
 }
 if(onServer())footer.push(['/'+t('zh','en')+'/',t('阅读目录','Reading index')],['/feed-'+t('zh','en')+'.xml','RSS'])
 if(!siteOptions.reader)footer.push(['#studio',links.studio])
 $('footLinks').innerHTML=footer.map(([url,label])=>'<a href="'+url+'">'+label+'</a>').join('')+'<button id="privacy">'+t('统计偏好','Privacy')+'</button>'
 $('privacy').onclick=()=>{
  setVisitExclusion(!visitOptOut())
  updatePrivacy()
 }
 function updatePrivacy(){
  $('privacy').textContent=visitOptOut()?t('统计已关闭','Analytics off'):t('关闭统计','Turn off analytics')
 }
 updatePrivacy()
 $('privacy').title=t('统计每日独立浏览器、阅读量、语言、来源域名及国家和地区，新访问时清理 30 天窗口外的数据。点击切换，尊重 DNT 和 GPC。','Daily browsers, views, language, referring domains and countries. 30 days, cleaned on new visits. Toggle analytics. DNT and GPC are honored.')
}
function renderExtras(p,q){
 $('join').innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg><span>'+t('订阅','Subscribe')+'</span>'
 if(siteOptions.reader)$('join').innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="5" cy="19" r="1.5" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg><span>RSS</span>'
 $('join').setAttribute('aria-label',navLabels().subscribe)
 navigationLinks()
 observeRecommendations()
 if(q||p===lastRoute)return
 lastRoute=p
 const section=p.split('/')[0]
 if((Object.hasOwn(navLabels(),section)||Object.hasOwn(families,section))&&section!=='studio'&&!p.startsWith('subscribe/'))countSection(section)
}
if(onServer()){
 fetch('/api/settings',{cache:'no-store'}).then(res=>res.ok?res.json():null).then(data=>{
  if(!data?.slots)return
  siteOptions=data
  navigationLinks()
  if(Object.keys(data.slots).length&&(page()==='home'||['model','project','story','voice','topic'].includes(page().split('/')[0])))render()
 }).catch(()=>{})
}
function studioPage(){
 if(siteOptions.reader)return empty()
 const online=onServer()
 return '<div class="studio" id="studio"><div class="st-header"><div><div class="kicker">Aitown / STUDIO</div><h1>'+t('运营中心','Site studio')+'</h1></div><a class="out" href="#subscribe">'+t('预览早晚报邮件','Email preview')+'</a></div>'+
 '<div class="st-panels"><section class="box st-traffic"><h2>'+t('站内阅读','Readership')+'</h2><div id="st-graph" aria-live="polite">'+descLine(online?t('正在读取站内统计…','Loading site metrics…'):t('离线快照没有访问统计。','Offline copies have no visitor metrics.'))+'</div>'+
 descLine(t('按北京时间累计浏览次数，包含自己的浏览，不计运营页、搜索和站内筛选。仅保存每日栏目合计，不记录个人身份、网址或搜索词。','Page views by China time, including your own. Search, filters and Studio are excluded. Only daily section totals are stored, without identities, URLs or search terms.'))+'</section>'+
 '<section class="box st-status"><h2>'+t('发布与收入设置','Publishing and revenue')+'</h2><div id="st-checks">'+descLine(online?t('读取配置中…','Checking configuration…'):t('仅服务器可读取状态。','Available online only.'))+'</div></section></div>'+
 '<section class="box st-goal"><h2>'+t('每周收入目标','Weekly revenue goal')+'</h2><p>'+t('用自己的广告后台数据测算，填入每千次浏览收入和汇率即可。','Enter your page RPM and exchange rate to estimate weekly traffic required.')+'</p>'+
 '<div class="st-inputs">'+[['goal',t('目标 · 人民币','Goal · CNY'),'100'],['rpm',t('每千次浏览收入 · 美元','Page RPM · USD'),''],['fx',t('每美元兑换人民币','CNY per USD'),'']].map(([id,text,value])=>'<label>'+text+'<input id="st-'+id+'" type="number" min="0.0001" step="any" inputmode="decimal" value="'+value+'"></label>').join('')+
 '<output id="st-forecast" aria-live="polite"></output></div>'+descLine(t('测算仅考虑展示广告收入，不含税费、汇损、无效流量或联盟佣金。输入只在当前页面使用。','Display ad estimate only. Excludes taxes, exchange fees, invalid traffic and commissions. Inputs stay on this page.'))+'</section></div>'
}
function studioStats({days,analytics}){
 const points=Object.entries(days),sum=v=>Object.values(v).reduce((s,n)=>s+n,0)
 const week=points.slice(-7),series=week.map(([,v])=>sum(v)),hi=Math.max(1,...series)
 const counts={}
 for(const [,row] of week)for(const [k,v] of Object.entries(row))counts[k]=(counts[k]||0)+v
 const captions={...navLabels(),reader:t('独立阅读','Reader'),project:t('项目详情','Projects'),model:t('模型详情','Model pages'),story:t('报道','Articles'),topic:t('讨论','Discussion'),voice:t('观点','Interviews'),sources:t('来源','Sources')}
 return (!analytics?descLine(t('统计已停用，仅显示历史数据。','Counting is off. Historical data only.')):'')+
 bits([[t('今天','Today'),num(series.at(-1))],[t('近 7 天','7 days'),num(sum(series))],[t('近 30 天','30 days'),num(sum(points.map(([,v])=>sum(v))))]])+
 '<div class="st-chart">'+week.map(([day,row],i)=>'<div><b>'+num(series[i])+'</b><i style="height:'+Math.round(84*series[i]/hi)+'px"></i><time>'+esc(day.slice(5))+'</time></div>').join('')+'</div>'+
 '<div class="kicker">'+t('近 7 天 · 栏目浏览量','Section views · 7 days')+'</div><div class="st-tags">'+(Object.keys(counts).length?Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<span>'+esc(captions[k]||k)+' <b>'+num(v)+'</b></span>').join(''):t('还没有记录','No views yet'))+'</div>'
}
function studioChecks(config){
 const label=t('尚未开启','Off'),yes=t('已配置','Configured')
 const rows=[
  [t('规范域名','Canonical domain'),config.origin||t('站点默认地址','Default address'),'SITE_ORIGIN',t('先绑定域名并验证 DNS 与证书，再配置 HTTPS 地址。','Verify DNS and TLS before configuring the HTTPS origin.')],
  [t('搜索引擎','Search indexing'),config.index?yes:t('禁止收录','Blocked'),'PUBLIC_READ_ONLY · SEARCH_INDEXING',t('私密版禁止索引。仅在隔离管理接口的公开阅读版启用。','Private indexing is blocked. Enable only on a separate reader site.')],
  [t('邮件','Email'),config.mail?yes:label,'MAIL_FROM · MAIL_ORIGIN · RESEND_API_KEY · MAIL_ENABLED',t('需要验证发件人、确认与退订页面。','Verify your sender, confirmation and unsubscribe pages.')],
  [t('赞助展示','Sponsorship'),config.slots.sponsor?yes:label,'SPONSOR_ENABLED · SPONSOR_LABEL · SPONSOR_LABEL_EN · SPONSOR_URL',t('显示于首页模型对比入口下方。','Displayed under the model comparison link on the home page.')],
  [t('联盟推广','Affiliate links'),config.slots.affiliate?yes:label,'AFFILIATE_ENABLED · AFFILIATE_LABEL · AFFILIATE_LABEL_EN · AFFILIATE_URL',t('详情页标明佣金关系。','Includes a commission disclosure on detail pages.')],
  [t('浏览统计','Analytics'),config.analytics?t('已开启','On'):label,'ANALYTICS_ENABLED',t('关闭后停止新增计数。','Turn off to stop new counts.')]
 ]
 return rows.map(([key,value,env,help])=>'<details><summary>'+key+' <b>'+esc(value)+'</b></summary><p>'+help+'</p><code>'+env+'</code></details>').join('')+
 '<div class="st-tags"><a href="/sitemap.xml">Sitemap</a><a href="/feed-zh.xml">中文 RSS</a><a href="/feed-en.xml">English RSS</a></div>'+
 descLine(t('在服务器环境变量中配置，本站不接收密钥。','Configure through server environment variables. Keys stay off this page.'))
}
async function initStudio(){
 const root=$('studio')
 if(!root?.isConnected)return
 const calc=()=>{
  const [goal,rpm,fx]=['goal','rpm','fx'].map(key=>Number($('st-'+key).value))
  const pv=Math.ceil(goal*1000/(rpm*fx))
  $('st-forecast').textContent=[goal,rpm,fx].every(n=>n>0)&&Number.isSafeInteger(pv)&&pv>0?t('每周约 '+num(pv)+' 次浏览','About '+num(pv)+' views/week'):t('等待填写单价与汇率','Enter RPM and FX rate')
 }
 root.addEventListener('input',calc)
 calc()
 if(!onServer())return
 try{
  const res=await fetch('/api/studio',{cache:'no-store'})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(!root.isConnected)return
  $('st-graph').innerHTML=studioStats(data)
  $('st-checks').innerHTML=studioChecks(data)
 }catch{
  if(root.isConnected)for(const key of ['st-graph','st-checks'])$(key).textContent=t('此环境暂时无法读取。','Unavailable in this environment.')
 }
}
