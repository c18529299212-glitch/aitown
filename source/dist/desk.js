'use strict'
const taskName=id=>modelTasks.find(r=>r[0]===id)?.[en?2:1]||id
const modelRoutes={
 models:'llm','models/video':'video','models/audio':'audio',
 'models/transcription':'audio','models/music':'audio','models/image':'text-to-image'
}
function modelSwitcher(task){
 const audio=['models/audio','models/transcription','models/music']
 const inAudio=audio.some(key=>modelRoutes[key]===task)
 const choice=(key,label,selected)=>`<a href="#${key}"${selected?' aria-current="page"':''}>${label}</a>`
 const main=[
  choice('models',t('文本推理大模型','Text & reasoning'),task==='llm'),
  choice('models/video',t('视频模型','Video models'),task==='video'),
  choice('models/audio',t('语音模型','Speech models'),inAudio),
  choice('models/image',t('图像模型','Image models'),task==='text-to-image')
 ]
 return '<div class="model-switch"><div class="desk-tabs">'+main.join('')+'</div></div>'
}
function mediaTrendRows(task){
 return window.MEDIA_MODELS.rows.filter(x=>task==='video'?['text-to-video','image-to-video'].includes(x.task):task==='audio'?['text-to-speech','automatic-speech-recognition','text-to-audio'].includes(x.task):x.task===task)
}
function mediaDescription(task,rows){
 return (task==='video'?t('视频生成','Video generation'):task==='audio'?t('语音模型（含语音合成、语音转文字、音乐生成，每条简介标注所属类别）','Speech models (synthesis, transcription and music; each listing states its category)'):taskName(task))+' · Hugging Face · '+window.MEDIA_MODELS.asof.slice(0,10)+' UTC · '+rows.length+t(' 个公开条目。按任务标签抽样，筛除受限和部分非目标条目。排序只反映样本热度，点击模型查看试用建议。',' public listings. Filtered by task and availability. Rankings measure interest within this sample. Open a model for a suggested test.')
}

let newsFilter='all',newsCompany='OpenAI',newsItems=null,newsError=false
const deskTabs=(type,items,value)=>'<div class="desk-tabs">'+items.map(([key,label])=>'<button data-desk="'+type+'" data-key="'+key+'" aria-pressed="'+(value===key)+'">'+label+'</button>').join('')+'</div>'
function deskAction(k){
 if(k.desk==='rating'){ratingView=k.key;boardExpanded=false;if(ratingView==='hf')sortModel=1;if(window.history)history.replaceState(history.state,'',ratingView==='hf'?'#models/downloads':'#models')}
 if(k.desk==='company')newsCompany=k.key
 if(k.desk==='news')newsFilter=k.key
 if(k.desk==='read-all')unreadResets().forEach(markResetRead)
 if(k.desk==='refresh')refreshNews()
}
function planStrip(){
 const count=planBook.personal.length
 const price=planUSD(Math.min(...planBook.personal.map(p=>p.month)))
 return '<a class="ar-strip" href="#arena"><b>'+t('订阅对比','Subscriptions')+'</b><span>'+t(count+' 档个人套餐 · '+price+'/月起',count+' personal plans · from '+price+'/mo')+'</span><i><s></s><s></s><s></s></i></a>'
}
function planPage(){
 const locale=en?'en':'zh'
 return '<div class="desk pricing" id="arena"><div class="desk-top"><h1>'+t('订阅对比','Subscriptions')+'</h1><div class="sp-nav">'+
   '<a class="link" href="#api">'+t('API 成本','API costs')+'</a><a class="link" href="#resets">'+t('额度重置','Usage resets')+'</a></div></div>'+
   '<div class="sp-intro"><span>'+t('官网核对','Prices checked')+' · '+planChecked+'</span></div>'+
   subscriptionsUI.html(en)+arenaUI.quickPage()+'</div>'
}
const resetPrefix='aitown.reset.read.'
const readCache=new Map()
const resetVersion=r=>JSON.stringify([r.date,r.updatedAt,r.kind,r.source,r.start,r.end,r.announcement?.date,r.followUp?.date,r.url])
function resetUnread(r){
 if(resetState(r)==='past'||!(r.source==='official'||resetState(r)==='soon'||r.announcement||r.followUp))return false
 let seen=readCache.get(r.id)
 if(!seen)try{seen=localStorage.getItem(resetPrefix+r.id)}catch{}
 return seen!==resetVersion(r)
}
const unreadResets=()=> (newsItems||[]).filter(resetUnread)
function markResetRead(r){
 const version=resetVersion(r)
 try{localStorage.setItem(resetPrefix+r.id,version);readCache.delete(r.id)}
 catch{readCache.set(r.id,version)}
}
let resetObserver
function paintResetDots(){
 if(!document.querySelectorAll)return
 const unread=unreadResets()
 function dot(el,on){
  if(!el)return
  el.classList.toggle('reset-unread',on)
  if(on)el.setAttribute('aria-description',t('有未读额度消息','Unread usage updates'))
  else el.removeAttribute('aria-description')
 }
 for(const el of document.querySelectorAll('nav a[href="#resets"],.reset-strip b,#expandNav'))dot(el,!!unread.length)
 for(const el of document.querySelectorAll('[data-desk="company"]'))dot(el,unread.some(r=>resetCompany(r.brand)===el.dataset.key))
 for(const el of document.querySelectorAll('[data-reset-id]'))dot(el,unread.some(r=>r.id===el.dataset.resetId))
 const button=document.querySelector('[data-desk="read-all"]')
 if(button)button.disabled=!unread.length
}
function watchResetNews(){
 resetObserver?.disconnect()
 paintResetDots()
 if(page()!=='resets'||document.hidden||typeof IntersectionObserver==='undefined')return
 resetObserver=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(!e.isIntersecting||e.intersectionRatio<0.6||document.hidden||!e.target.isConnected)continue
   const r=newsItems?.find(item=>item.id===e.target.dataset.resetId)
   if(r&&resetUnread(r))markResetRead(r)
  }
  paintResetDots()
 },{threshold:0.6})
 for(const heading of document.querySelectorAll('[data-reset-id].reset-unread'))resetObserver.observe(heading)
}
function resetStrip(){
 const item=unreadResets()[0]||newsItems?.find(r=>resetState(r)!=='past')
 return '<a class="box reset-strip" data-provider="'+(item?resetCompany(item.brand):'OpenAI')+'" href="#resets"><b>'+t('额度重置','Usage resets')+'</b><span>'+esc(item?[resetDisplay(item,resetState(item)).phase?.[en?1:0],resetDisplay(item,resetState(item)).title[en?1:0]].filter(Boolean).join(" · "):t('查询厂商公告、管理层预告与刷新规则','Announcements, leadership posts and renewal rules'))+'</span></a>'
}
function resetPage(){
 const labels={manual:t('手动重置','Manual reset'),auto:t('自动重置','Automatic reset'),notice:t('预告','Preview'),boost:t('临时加量','Boost'),change:t('规则调整','Rule change')}
 const filtered=(newsItems||[]).filter(r=>newsFilter==='all'||newsFilter===r.source||newsFilter==='soon'&&resetState(r)==='soon')
 const matches=brand=>resetCompany(brand)===newsCompany
 const entries=filtered.filter(r=>matches(r.brand)).sort(quotaOrder)
 const companies=resetCompanies.map(([name])=>[name,name])
 if(newsCompany==='other'||newsItems?.some(r=>resetCompany(r.brand)==='other'))companies.push(['other',t('其他','Others')])
 const date=s=>s.length===10?s:china(s).slice(0,10)
 const china=s=>new Date(Date.parse(s)+8*3600000).toISOString().slice(0,16).replace('T',' ')
 const rules=renewalRules(t).filter(([name])=>matches(name))
 const card=r=>{
  const state=resetState(r),i=en?1:0
  r=resetDisplay(r,state)
  const guide=resetReadingPath(d.news,r,t('zh','en'))
  return `<article class="box notice-card ${state}">
   <div class="notice-line">${state==='past'&&!r.phase?'<strong class="expired-label">'+(r.archived&&!r.end&&!r.expired?t('已归档','Archived'):t('已过期','Expired'))+'</strong>':''}<b>${esc(r.brand)}</b><span>${r.source==='leader'?esc(r.author)+' · '+esc(r.role[i]):t('官方公告','Official')}</span><time>${esc(quotaStamp(r,en?'en':'zh'))}</time></div>
   <h2 data-reset-id="${esc(r.id)}">${esc(r.title[i])}</h2>
   <div class="notice-tags">${r.phase?'':'<strong>'+labels[r.kind]+'</strong>'}${r.phase?'<strong>'+esc(r.phase[i])+'</strong>':state==='soon'?t('预告 · 待确认','Preview · unconfirmed'):''}
   ${r.start?t('开始 ','Starts ')+china(r.start):''} ${r.end&&!r.approx?t('结束 ','Ends ')+china(r.end):''}</div>
   ${quotaDetails(r,en?'en':'zh',esc)}${resetTimeline(r,en?'en':'zh',esc)}<p class="notice-tip"><b>${t('怎么看','Our take')}</b> ${esc(r.tip[i])}</p>
   ${guide?'<a class="out" href="'+esc(guide)+'">'+(r.phase?t('回顾第二轮 Plus 重置','Earlier Plus reset in round two'):t('查看资格与算例','Eligibility and examples'))+'</a>':''}
   ${external(r.url,t('查看原文','Original source'))} ${r.estimate?external(r.estimate.url,t('预告时间依据','Original target')):''} ${r.identity?external(r.identity,t('身份依据','Role source')):''}</article>`
 }
 return `<div class="desk"><div class="desk-top"><div><small>Aitown &nbsp; / &nbsp; ${t('用量动态','UPDATES')}</small><h1>${t('AI 工具额度何时重置？','When do AI usage limits reset?')}</h1></div><a href="#arena" class="link">${t('对比订阅套餐','Compare plans')}</a></div>
 ${subscribeModule('resets')}
 ${promotionSlot('sponsor')}
 <reset-calendar lang="${en?'en':'zh'}"></reset-calendar>
 ${announcementStream(en?'en':'zh',esc)}
 <details class="archive-fold" id="reset-filter-panel"${document.getElementById?.('reset-filter-panel')?.open?' open':''}><summary>${t('筛选公告与查看历史','Filter notices and browse history')}</summary>
 <p><a href="/${en?'en':'zh'}/usage-resets/#archive">${t('完整历史与证据','All historical records and sources')}</a> · <a href="/${en?'en':'zh'}/usage-resets/#quota-overview-title">${t('近期重置进度','Recent reset updates')}</a></p>
 <p class="desk-meta">${t('按美西事件日排列，发帖时间对照北京时间。预告不代表已到账，个人剩余额度及刷新时间以账户用量页为准。','Events use Pacific dates. Post times include Beijing time. Announcements do not guarantee a grant. Check your own account for remaining usage and refresh times.')} <a class="guide-open" href="/${en?'en':'zh'}/usage-resets/">${t('各家重置时间及公告','Reset times and announcements')}</a></p>
 <div class="company-filter" role="group" aria-label="${t('按公司筛选','Filter by provider')}">${deskTabs('company',companies,newsCompany)}</div>
 <div class="desk-controls">${deskTabs('news',[['all',t('全部','All')],['official',t('官方公告','Official')],['leader',t('管理层社媒','Leadership')],['soon',t('预告','Upcoming')]],newsFilter)}
 <button class="link" data-desk="read-all">${t('全部标为已读','Mark all as read')}</button>
 <button class="link" data-desk="refresh">${t('刷新列表','Reload')}</button></div>
 <div class="notice-grid${rules.length?'':' no-rules'}"><div>
 ${newsError?descLine(t('刷新失败，保留上次记录。','Refresh failed. Showing previous records.')):''}
 ${entries.map(card).join('')||'<div class="box empty">'+(!newsItems&&!newsError?t('正在加载…','Loading…'):t('暂无可核实的该类消息。','No verified updates in this category.'))+'</div>'}</div>
 ${rules.length?`<aside class="box renewal"><h2>${t('常规额度多久恢复？','Regular refresh windows')}</h2><small>${t('规则核对','Checked')} · ${rulesChecked}</small>
 ${rules.map(([name,desc,url])=>`<section><b>${name}</b><p>${desc}</p>${external(url,t('官方说明','Official guide'))}</section>`).join('')}</aside>`:''}</div></details></div>`
}
let lastResetContent=''
async function refreshNews(){
 try{
  const res=await fetch('/reset-news.json',{cache:'no-store'})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(!Array.isArray(data)||!data.every(r=>r.id&&r.title&&r.body&&r.tip&&Number.isFinite(Date.parse(r.date))))throw Error()
  const firstLoad=!newsItems
  newsItems=[...new Map(data.map(row=>[row.id,row])).values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
  if(firstLoad&&page()==='resets'&&newsItems.length)newsCompany=resetCompany((unreadResets()[0]||newsItems.find(r=>resetState(r)!=='past')||newsItems[0]).brand)
  newsError=false
 }catch{newsError=true}
 if($('query').value){paintResetDots();return}
 // A refresh from a visibility change must not detach a link under the pointer.
 // Include clock-driven transitions even when the feed bytes are unchanged.
 const version=JSON.stringify([newsError,newsItems,newsItems?.map(r=>resetState(r))])
 if(page()==='resets'){
  document.querySelector('reset-calendar')?.reload?.()
  if(version!==lastResetContent){
   const calendar=document.querySelector('reset-calendar')
   const focused=calendar?.contains(document.activeElement)?document.activeElement:null
   $('body').innerHTML=resetPage()
   if(calendar){
    document.querySelector('reset-calendar').replaceWith(calendar)
    if(focused?.isConnected)focused.focus({preventScroll:true})
   }
  }
 }else if(page()==='home'&&version!==lastResetContent){
  const strip=document.querySelector('.reset-strip')
  if(strip)strip.outerHTML=resetStrip()
 }
 lastResetContent=version
 watchResetNews()
}
