// This deployment depends on Sites' owner-only boundary. A separate reader
// deployment must fail closed for all editorial and analytics read routes.
function publicReader(env){return env.PUBLIC_READ_ONLY==='true'}
function configuredOrigin(env){
 try{
  const u=new URL(env.SITE_ORIGIN)
  if(u.origin===env.SITE_ORIGIN&&u.protocol==='https:'&&u.hostname.includes('.'))return u.origin
 }catch{}
 return ''
}
function indexAllowed(env){return !!(publicReader(env)&&configuredOrigin(env)&&env.SEARCH_INDEXING==='true')}
function partnerHref(value){try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
function promos(env){
 const slots={}
 for(const kind of ['sponsor','affiliate']){
  const prefix=kind.toUpperCase()+'_'
  if(env[prefix+'ENABLED']!=='true')continue
  const href=partnerHref(env[prefix+'URL']),label=clean(env[prefix+'LABEL'],75),labelEn=clean(env[prefix+'LABEL_EN'],95)
  if(!href||!label||!labelEn||href.length>1000)continue
  slots[kind]={href,label,labelEn}
 }
 return slots
}
const visitSections=['home','pulse','editions','github','models','arena','companies','voices','topics','subscribe','project','model','story','topic','voice','sources','reader']
const visitKey='metrics/sections-v1.json'
const dayStamp=(n=0)=>new Date(Date.now()-n*86400000+8*3600000).toISOString().slice(0,10)
async function visitDays(env){
 const record=await env.BUCKET.get(visitKey)
 const previous=record?await record.json():{}
 const days={}
 for(let i=29;i>=0;i--){
  const date=dayStamp(i)
  days[date]=previous[date]||{}
 }
 return {days,etag:record?.etag}
}
async function growthRoute(request,env,path){
 const metricsOn=env.ANALYTICS_ENABLED!=='false'
 if(path==='/api/visit'){
  if(request.method!=='POST')return json({error:'POST required'},405)
  if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Same origin required'},403)
  if(!metricsOn||request.headers.get('dnt')==='1'||request.headers.get('sec-gpc')==='1')return json({counted:false})
  const event=await request.json()
  if(!event||!visitSections.includes(event.section)||Object.keys(event).length!==1)return json({error:'Unknown section'},400)
  for(let retry=0;retry<3;retry++){
   const {days,etag}=await visitDays(env)
   const currentDay=Object.values(days).at(-1)
   currentDay[event.section]=(currentDay[event.section]||0)+1
   if(await env.BUCKET.put(visitKey,JSON.stringify(days),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}}))return json({counted:true})
  }
  return json({counted:false},409)
 }
 if(!['GET','HEAD'].includes(request.method))return json({error:'Read only'},405)
 const settings={slots:promos(env),reader:publicReader(env),analytics:metricsOn}
 if(path==='/api/settings')return json(settings)
 if(publicReader(env))return json({error:'Private'},403)
 const {days}=await visitDays(env)
 return json({...settings,days,origin:configuredOrigin(env),index:indexAllowed(env),mail:mailingEnabled(env)})
}
