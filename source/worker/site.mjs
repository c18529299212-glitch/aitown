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
 const file=path==='/'?'/index.html':path
 if(!Object.hasOwn(files,file))return new Response('Not found',{status:404})
 const [mime,bytes]=files[file]
 let body=bytes
 if(file==='/data.js'){
  try{body='window.SNAPSHOT='+JSON.stringify(await current(env))}catch{if(env.PUBLIC_READ_ONLY==='true')return json({error:'Public snapshot unavailable'},503);body=bytes}
 }
 if(mime.startsWith('image/'))body=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))
 const headers={'Content-Type':mime,'Cache-Control':/^\/reader-[a-f0-9]{16}\.(js|css)$/.test(file)?'public, max-age=31536000, immutable':mime.startsWith('image/')?'private, max-age=86400':'private, no-store'}
 return new Response(request.method==='HEAD'?null:body,{headers})
}
export default {
 async fetch(request,env){
  return secure(request,async r=>{
   try{return await serve(r,env)}catch{return json({error:'Update or storage unavailable. Retry later.'},503)}
  },indexAllowed(env))
 }
}
