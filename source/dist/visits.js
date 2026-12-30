// A non-identifying opt-out is shared with the Worker. Never set a cookie for counted readers.
let visitExcludedHere=false
function visitCookieOff(){
 try{return /(?:^|;\s*)__Host-aitown-exclude=1(?:;|$)/.test(document.cookie||'')}catch{return false}
}
function visitOptOut(){
 try{return visitExcludedHere||localStorage.signalistPrivacy==='off'||visitCookieOff()||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true}catch{return true}
}
function setVisitExclusion(exclude){
 visitExcludedHere=exclude
 try{
  localStorage.signalistPrivacy=exclude?'off':'on'
  if(exclude){
   localStorage.removeItem('aitownDaily')
   if(typeof sessionStorage!=='undefined')sessionStorage.removeItem('aitownRecommendation')
  }
 }catch{}
 if(location.protocol==='https:'){
  try{document.cookie='__Host-aitown-exclude='+(exclude?'1':'')+'; Path=/; Secure; SameSite=Lax; Max-Age='+(exclude?31536000:0)}catch{}
 }
}
function applyVisitExclusion(){
 const url=location.href?new URL(location.href):null
 const marker=location.hash==='#exclude-me'||url?.searchParams.get('aitown_internal')==='1'
 if(!marker){
  // Carry existing browser opt-outs forward, even across an old and a new tab.
  try{
   const off=localStorage.signalistPrivacy==='off'
   if(off!==visitCookieOff())setVisitExclusion(true)
  }catch{}
  return
 }
 setVisitExclusion(true)
 if(!url)return
 url.searchParams.delete('aitown_internal')
 if(url.hash==='#exclude-me')url.hash=url.pathname==='/'?'#home':''
 // A shared URL must not opt a reader out. Keep the language, route and article.
 try{history.replaceState(history.state,'',url.href)}catch{}
}
applyVisitExclusion()
if(typeof window!=='undefined')window.addEventListener?.('hashchange',()=>{
 if(location.hash==='#exclude-me')applyVisitExclusion()
})
const recommendationTracking=false
const visitRandom=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
let hasCountedView=false,recommendationTimer,currentArticle=''
function visitSend(section,article,fields={}){
 if(!/^https?:$/.test(location.protocol)||visitOptOut()||navigator.webdriver||document.prerendering)return
 try{
  const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
  let [stamp,id]=(localStorage.aitownDaily||'').split(':')
  if(stamp!==day||!id){
   id=visitRandom()
   localStorage.aitownDaily=day+':'+id
  }
  let source='',internal=hasCountedView
  if(!hasCountedView&&document.referrer){
   const u=new URL(document.referrer)
   internal=u.origin===location.origin
   if(!internal)source=u.hostname.replace(/^www\./,'')
  }
  fetch('/api/visit',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({id,source,internal,article,section,lang:document.documentElement.lang==='en'?'en':'zh',event:fields.event||visitRandom(),...fields}),keepalive:true}).catch(()=>{})
 }catch{}
}
function countSection(section){
 let article=''
 if(section==='reader')article=document.documentElement.dataset.article||location.pathname.slice(4)
 else if(section==='editions'&&page().includes('/'))article='edition/'+page().split('/')[1]
 else if(['story','voice','topic','model','project'].includes(section)){
  const x=all.find(x=>route(x)===page())
  if(x)article=readingPath(x)
 }
 visitSend(section,article)
 hasCountedView=true
 currentArticle=article
 if(recommendationTracking)continueRecommendation(article)
}
function recommendationEvent(kind,article,from,event){
 visitSend('reader',article,{kind,from,event})
}
function continueRecommendation(article){
 if(recommendationTimer!==undefined)clearTimeout(recommendationTimer)
 if(!article||visitOptOut()||document.hidden)return
 try{
  const saved=JSON.parse(sessionStorage.aitownRecommendation||'null')
  if(!saved)return
  if(saved.article!==article||Date.now()-saved.at>120000){
   sessionStorage.removeItem('aitownRecommendation')
   return
  }
  recommendationTimer=setTimeout(()=>{
   if(document.hidden||sessionStorage.aitownRecommendation!==JSON.stringify(saved))return
   sessionStorage.removeItem('aitownRecommendation')
   recommendationEvent('read',article,saved.from,saved.event)
  },10000)
 }catch{}
}
// A history entry can be redrawn or revisited by Back/Forward. Keep one
// receipt per source/target interaction in that entry across those redraws.
function firstRecommendationInteraction(kind,from,to){
 const state=history.state||{}
 const field=kind==='click'?'recommendationClicked':'recommendationSeen'
 const entries=state[field]||{}
 const key=from+'>'+to
 if(Object.hasOwn(entries,key))return false
 history.replaceState({...state,[field]:{...entries,[key]:true}},'')
 return true
}
let recommendationObserver
function observeRecommendations(){
 if(!recommendationTracking||visitOptOut()||typeof IntersectionObserver==='undefined')return
 recommendationObserver??=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.intersectionRatio<0.5||document.hidden||!entry.target.isConnected)continue
   recommendationObserver.unobserve(entry.target)
   const {recommendation,recommendationFrom}=entry.target.dataset
   if(!firstRecommendationInteraction('exposure',recommendationFrom,recommendation))continue
   recommendationEvent('exposure',recommendation,recommendationFrom,visitRandom())
  }
 },{threshold:0.5})
 recommendationObserver.disconnect()
 for(const item of document.querySelectorAll('[data-recommendation]'))recommendationObserver.observe(item)
}
if(recommendationTracking){
 document.addEventListener?.('click',e=>{
  const item=e.target.closest('[data-recommendation]')
  if(!item||e.defaultPrevented||visitOptOut())return
  const {recommendation:article,recommendationFrom:from}=item.dataset
  if(!firstRecommendationInteraction('click',from,article))return
  const event=visitRandom()
  recommendationEvent('click',article,from,event)
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
   try{sessionStorage.aitownRecommendation=JSON.stringify({article,from,event,at:Date.now()})}catch{}
  }
 })
 document.addEventListener?.('visibilitychange',()=>{
  continueRecommendation(currentArticle)
  if(!document.hidden)observeRecommendations()
 })
 window.addEventListener?.('pagehide',()=>clearTimeout(recommendationTimer))
 window.addEventListener?.('pageshow',observeRecommendations)
}
if(document.documentElement.dataset?.reader){
 const button=document.getElementById('reader-privacy')
 if(button){
  button.title=document.documentElement.lang==='en'?'Daily browser count, page views, language, country and referring domain. 30 days, cleaned on new visits. DNT and GPC honored.':'统计每日浏览器数、浏览量、语言、地区与来源域名。新访问时清理 30 天窗口外的数据，尊重 DNT 和 GPC。'
  const update=()=>{button.textContent=document.documentElement.lang==='en'?(visitOptOut()?'Analytics off':'Turn off analytics'):(visitOptOut()?'统计已关闭':'关闭统计')}
  button.onclick=()=>{
   setVisitExclusion(!visitOptOut())
   update()
  }
  update()
 }
 countSection('reader')
 observeRecommendations()
}
