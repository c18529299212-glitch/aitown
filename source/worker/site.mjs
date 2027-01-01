const arenaSeed=JSON.parse(files['/arena-data.js'][1].slice('window.ARENA_SEED='.length))
const snapshotKey='daily/current-v3.json'
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
async function current(env){
 const snapshot=await env.BUCKET.get(snapshotKey)
 const data=snapshot?await snapshot.json():baseData
 return env.PUBLIC_READ_ONLY==='true'?publicNewsSnapshot(holidayStage(data)):data
}
function metrics(d){
 const arena=d.arena||arenaSeed
 return {arena:{models:arena.models.length,asof:arena.asof,fresh:!!d.arena?.ok,speeds:arena.models.filter(m=>m.speed>0).length},media:d.news.filter(x=>x.kind==='media').length,asof:d.asof,sources:d.reports.length,fresh:d.reports.filter(r=>r.ok).length,failed:d.reports.filter(r=>!r.ok).map(r=>r.key),news:d.news.length,repos:d.repos.length,models:d.models.length,trending:d.trending.length,growth:d.growth.length,history:d.history.length,...editorState(d,seeds)}
}
async function getSource(key,url){
 const r=await fetch(url,{headers:{'User-Agent':'Aitown AI Digest/6.0','Accept':'application/json, application/xml, text/xml, text/html, */*'},signal:AbortSignal.timeout(16000)})
 if(!r.ok)throw Error('Status '+r.status)
 return r.text()
}
async function commitSnapshot(env,old,updated,deliver=false){
 const saved=await env.BUCKET.put(snapshotKey,JSON.stringify(updated),{onlyIf:old?{etagMatches:old.etag}:{etagDoesNotMatch:'*'}})
 if(!saved)return json({error:'Concurrent update. Re-read status.'},409)
 let delivery
 if(deliver){
  try{delivery=await dispatchMail(env,updated)}catch{delivery={error:'Mail delivery unavailable'}}
 }
 return json({...metrics(updated),persisted:true,delivery})
}
async function refresh(env){
 const old=await env.BUCKET.get(snapshotKey)
 const prev=old?await old.json():baseData
 if(old&&prev.arena&&Date.now()-Date.parse(prev.asof)<600000)return json({...metrics(prev),reused:true})
 // Bootstrapping new feeds must not overwrite newer editorial work in storage.
 const previous={...prev,news:[...prev.news]}
 for(const row of baseData.news){
  if(row.kind==='media'&&!prev.reports.some(r=>r.key===row.channel))previous.news.push(row)
 }
 const updated=keepArticles(previous,await collect(previous,getSource))
 for(const row of updated.news){
  const copy=baseData.translations?.[row.url]
  if(copy?.original===row.title&&!updated.translations[row.url])updated.translations[row.url]=copy
 }
 const stats=metrics(updated)
 if(stats.fresh<4||!updated.reports.slice(0,4).some(x=>x.ok)){
  return json({error:'Preserved previous snapshot due to insufficient coverage',failed:stats.failed},503)
 }
 updated.arena=await collectArena(prev.arena||arenaSeed,getSource,Date.parse(updated.asof))
 return commitSnapshot(env,old,updated,!stats.due)
}
async function service(request,env,url){
 // Dispatch authenticates all access on this owner-only site. No browser write API.
 if(['origin','referer','sec-fetch-site','oai-authenticated-user-id'].some(h=>request.headers.has(h)))return json({error:'Service only'},403)
 if(url.pathname==='/api/dispatch'){
  if(request.method!=='POST')return json({error:'POST required'},405)
  if(!mailingEnabled(env))return json({enabled:false})
  const d=await current(env),issue=(await request.json())?.issue
  if(!issue||d.editions?.[0]?.key!==issue)return json({error:'Check latest issue'},409)
  return json(await dispatchMail(env,d))
 }
 if(url.pathname==='/api/refresh'){
  if(request.method!=='POST')return json({error:'POST required'},405)
  return refresh(env)
 }
 if(request.method==='GET'){
  const view=url.searchParams.get('view')||'status'
  if(!['status','projects','report','translate'].includes(view))return json({error:'Unknown queue'},400)
  return json(await desk(await current(env),seeds,view))
 }
 if(request.method!=='PUT')return json({error:'GET or PUT required'},405)
 const old=await env.BUCKET.get(snapshotKey)
 const prev=old?await old.json():baseData
 if(Date.now()-Date.parse(prev.asof)>6*3600000)return json({error:'Refresh before editing'},409)
 let updated,input
 try{input=await request.json();updated=publish(prev,seeds,input)}
 catch(e){return json({error:String(e.message).slice(0,120)},422)}
 return commitSnapshot(env,old,updated,input.type==='report')
}
// First paint needs headlines, recent summaries, edition leads and chart
// rows. Article bodies, older summaries, the archive and full guides move
// to /data-extra.json, which the client merges back after first paint.
// Core plus extra reconstruct the full snapshot exactly (reader-test).
function splitSnapshot(data){
 const keep=new Set()
 try{
  for(const x of homepageNews(data).slice(0,80))keep.add(x.url)
  for(const x of homepageCovers(data))keep.add(x.url)
 }catch{}
 for(const issue of (data.editions||[]).slice(0,2))for(const a of issue.items||[])keep.add(a.url)
 for(const x of data.news||[])if(x.standalone)keep.add(x.url)
 const titles=new Map((data.news||[]).map(x=>[x.url,x.title]))
 const extra={translations:{},news:{}}
 const translations={}
 for(const [url,row] of Object.entries(data.translations||{})){
  if(!titles.has(url)){extra.translations[url]=row;continue}
  const slim={...row},rest={}
  for(const k of ['sections','links','inline','post','reference'])
   if(k in slim){rest[k]=slim[k];delete slim[k]}
  if(rest.sections?.length)slim.hasSections=true
  if(row.original&&row.original===titles.get(url)){delete slim.original;slim.edited=true;rest.original=row.original}
  if(!keep.has(url))for(const k of ['summary','summaryEn'])
   if(k in slim){rest[k]=slim[k];delete slim[k]}
  translations[url]=slim
  if(Object.keys(rest).length)extra.translations[url]=rest
 }
 const news=(data.news||[]).map(x=>{
  if(keep.has(x.url))return x
  const slim={...x},rest={}
  for(const k of ['summary','dateBasis','extraSources'])
   if(k in slim){rest[k]=slim[k];delete slim[k]}
  if(Object.keys(rest).length)extra.news[x.url]=rest
  return slim
 })
 const editions=(data.editions||[]).map(issue=>({...issue,
  items:(issue.items||[]).map(a=>{const{body,bodyEn,why,whyEn,...rest}=a;return rest})}))
 const strip=(obj,keys)=>Object.fromEntries(Object.entries(obj||{}).map(([k,v])=>{
  const slim={...v};for(const key of keys)delete slim[key];return[k,slim]}))
 extra.editions=data.editions||[]
 extra.guides=data.guides||{}
 extra.eveningGuides=data.eveningGuides||{}
 extra.archive=data.archive||[]
 extra.history=data.history||[]
 const core={...data,news,translations,editions,
  guides:strip(data.guides,['body','bodyEn','example','exampleEn','caution','cautionEn','releaseEvidence']),
  eveningGuides:strip(data.eveningGuides,['parts','links','snapshot','credit']),
  archive:[],history:[],partial:true}
 return{core,extra}
}
// Short public caching with revalidation: readers and the edge may reuse a
// copy briefly, then refresh in the background instead of re-downloading.
const shortCache='public, max-age=60, stale-while-revalidate=300'
function weakEtag(body){
 let h=5381
 for(let i=0;i<body.length;i++)h=(Math.imul(h,33)^body.charCodeAt(i))>>>0
 return 'W/"'+body.length.toString(36)+'-'+h.toString(36)+'"'
}
function cachedText(request,body,mime,cache=shortCache){
 const etag=weakEtag(body)
 const headers={'Content-Type':mime,'Cache-Control':cache,ETag:etag}
 const offered=request.headers.get('if-none-match')
 if(offered&&offered.split(',').some(x=>x.trim()===etag||x.trim()==='*'))
  return new Response(null,{status:304,headers})
 return new Response(request.method==='HEAD'?null:body,{headers})
}
async function serve(request,env){
 const url=new URL(request.url),path=url.pathname
 if(path==='/api/refresh'||path==='/api/editor'||path==='/api/dispatch'){
  if(publicReader(env))return json({error:'Read only'},403)
  return service(request,env,url)
 }
 if(path.startsWith('/api/mail/'))return mailingRoute(request,env,await current(env))
 if(path==='/api/visit'||path==='/api/studio'||path==='/api/settings')return growthRoute(request,env,path)

 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405})
 if(path==='/api/status'){
  const snapshot=await env.BUCKET.get(snapshotKey)
  return json({...metrics(snapshot?await snapshot.json():baseData),persisted:!!snapshot})
 }
 if(path.startsWith('/art/print/'))return servePrint(path,request,await current(env))
 if(isDiscoveryPath(path))return discoveryPage(request,env,path,await current(env))
 if(path==='/data.js'||path==='/data-extra.json'){
  let data
  try{data=await current(env)}catch{
   if(env.PUBLIC_READ_ONLY==='true')return json({error:'Public snapshot unavailable'},503)
   data=JSON.parse(files['/data.js'][1].slice('window.SNAPSHOT='.length))
  }
  const{core,extra}=splitSnapshot(data)
  return path==='/data.js'
   ?cachedText(request,'window.SNAPSHOT='+JSON.stringify(core),'text/javascript; charset=utf-8')
   :cachedText(request,JSON.stringify(extra),'application/json; charset=utf-8')
 }
 const file=path==='/'?'/index.html':path
 if(!Object.hasOwn(files,file))return shortRedirect(request,path)||branded404(request,path)
 const [mime,bytes]=files[file]
 if(mime.startsWith('image/')){
  const body=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))
  return new Response(request.method==='HEAD'?null:body,
   {headers:{'Content-Type':mime,'Cache-Control':'public, max-age=2592000, immutable'}})
 }
 const cache=/^\/reader-[a-f0-9]{16}\.(js|css)$/.test(file)
  ?'public, max-age=31536000, immutable':shortCache
 return cachedText(request,bytes,mime,cache)
}
export default {
 async fetch(request,env){
  return secure(request,async r=>{
   try{return await serve(r,env)}catch{return json({error:'Update or storage unavailable. Retry later.'},503)}
  },indexAllowed(env))
 }
}
