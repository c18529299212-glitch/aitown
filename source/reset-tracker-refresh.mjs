import {readFile, writeFile, rename, mkdir, open, unlink} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'

export const providers={
 claude:['Anthropic','Claude Code','https://claude-reset.com'],
 gemini:['Google','Antigravity · Gemini','https://gemini-resets.com'],
 codex:['OpenAI','Codex','https://gpt-resets.com'],
 kimi:['Moonshot AI','Kimi Code','https://kimi-resets.com'],
 qwen:['Alibaba','Qwen Token Plan','https://qwen-resets.com'],
 glm:['Z.ai','GLM Coding Plan','https://glm-resets.com'],
 musecode:['Muse Code','Muse Code','https://musecode-resets.com'],
 grok:['xAI','Grok','https://grok.si-resets.com']
}
const directory='https://si-resets.com/api/v1/trackers'
const secondary='https://whenaireset.com/api/v1/latest.json'
const defaultCache='.reset-tracker-cache'
const defaultOut='dist/reset-tracker-history.json'
const defaultLockMaxAgeMs=300000
export const endpoints=Object.fromEntries([['directory',directory],...Object.entries(providers).map(
 ([id,[,,site]])=>[id,site+(id==='codex'?'/data/resets.json':'/api/v1/resets')]),['when',secondary]])
const read=async path=>{
 try{return JSON.parse(await readFile(path,'utf8'))}
 catch(error){if(error.code!=='ENOENT')throw error}
}
const save=async (path,data)=>{
 const tmp=path+'.tmp.'+process.pid
 await writeFile(tmp,JSON.stringify(data,null,2)+'\n')
 await rename(tmp,path)
}
const isPidAlive=pid=>{
 if(!Number.isInteger(pid)||pid<=0)return false
 try{process.kill(pid,0);return true}
 catch(error){return error.code==='EPERM'}
}
export async function acquireLock(lockPath,{now=()=>Date.now(),maxAgeMs=defaultLockMaxAgeMs}={}){
 for(let attempt=0;attempt<2;attempt++){
  const token={pid:process.pid,startedAt:now()}
  try{
   const handle=await open(lockPath,'wx')
   try{await handle.writeFile(JSON.stringify(token)+'\n')}
   finally{await handle.close()}
   return {
    token,
    reclaimed:attempt>0,
    release:async()=>{
     const current=await read(lockPath).catch(()=>null)
     if(current&&current.pid===token.pid&&current.startedAt===token.startedAt)await unlink(lockPath).catch(()=>{})
     else if(!current)return
    }
   }
  }catch(error){
   if(error.code!=='EEXIST')throw error
   const existing=await read(lockPath).catch(()=>null)
   const age=existing&&Number.isFinite(existing.startedAt)?now()-existing.startedAt:Infinity
   const dead=existing?Number.isInteger(existing.pid)&&!isPidAlive(existing.pid):true
   if(attempt===0&&(dead||age>maxAgeMs)){
    await unlink(lockPath).catch(()=>{})
    continue
   }
   throw Error('Tracker refresh already running (lock active)')
  }
 }
}
export function validate(id, payload){
 if(id==='when'){
  if(!payload?.providers||!Number.isFinite(Date.parse(payload.data_updated_at)))throw Error('Invalid When AI Reset snapshot')
  return
 }
 if(!Number.isFinite(Date.parse(payload?.meta?.generated_at))||!Array.isArray(payload.data)||!payload.data.length||
    !payload.data.every(row=>typeof row.id==='string'&&(id==='directory'?typeof row.url==='string':typeof row.kind==='string'&&Number.isFinite(Date.parse(row.announced_at)))))
  throw Error('Invalid SI Resets snapshot')
}
export async function refresh(id, url, {get=fetch, now=()=>Date.now(), seed, cacheDir=defaultCache}={}){
 const path=cacheDir+'/'+id+'.json'
 const prior=await read(path)||{}
 const at=now()
 if(!seed && at-(prior.attemptedAt??-Infinity)<60000)return prior
 await save(path,{...prior,attemptedAt:at})
 let next
 try{
  const payload=seed || await (async()=>{
   const response=await get(url,{redirect:'error',signal:AbortSignal.timeout(12000)})
   if(!response.ok)throw Error('HTTP '+response.status)
   return response.json()
  })()
  validate(id,payload)
  next={attemptedAt:at,checkedAt:new Date(at).toISOString(),payload}
 }catch(error){next={...prior,attemptedAt:at,error:error.message}}
 await save(path,next)
 return next
}
const sourceKey=url=>{
 try{
  const u=new URL(url)
  if(u.protocol!=='https:')return ''
  const id=u.pathname.match(/\/status\/(\d+)/)?.[1]
  return id?'x:'+id:u.origin+u.pathname.replace(/\/$/,'')
 }catch{return ''}
}
const duplicates=new Set(['landed-codex-20261228T000500Z','landed-codex-20261227T042500Z','2136950463580999714'])
export function collect(states){
 const coverage={}
 const records=[]
 const upcoming=[]
 for(const [id,[company,product,site]] of Object.entries(providers)){
  const state=states[id]||{}
  const scheduled=states.directory?.payload?.data.find(r=>r.id===id)?.scheduled_reset
  if(scheduled&&['pending','awaiting_confirmation'].includes(scheduled.status)&&
     typeof scheduled.scheduled_for==='string'&&/(Z|[+-]\d{2}:\d{2})$/.test(scheduled.scheduled_for)&&
     Number.isFinite(Date.parse(scheduled.scheduled_for))&&sourceKey(scheduled.tweet_url)){
   upcoming.push({id:'target-'+id+'-'+sourceKey(scheduled.tweet_url).slice(2),product,site,url:scheduled.tweet_url,when:scheduled.scheduled_for})
  }
  const seen=new Set()
  const data=state.payload?.data||[]
  coverage[id]={company,product,site,checkedAt:state.checkedAt,generatedAt:state.payload?.meta?.generated_at,error:state.error,received:data.length}
  for(const row of data){
   if(id==='codex'&&duplicates.has(row.id))continue
   const key=sourceKey(row.source?.url)
   if(key.startsWith('x:')&&seen.has(key))continue
   if(key.startsWith('x:'))seen.add(key)
   records.push({provider:id,id:'tracker-'+id+'-'+row.id,company,product,site,url:key?row.source.url:null,
    kind:row.kind,type:row.reset_type,verification:row.verification,reported:row.announced_at,
    usableUntil:row.usable_until})
  }
 }
 const when=states.when
 const matches=Object.values(when?.payload?.providers||{}).flatMap(({latest_event:e})=>{
  const key=sourceKey(e?.source_url)
  return key&&sourceKey(e?.url)&&e.type==='regular'?[{key,url:e.url}]:[]
 })
 const supplementLinks=Object.fromEntries(matches.map(({key,url})=>[key,url]))
 for(const row of records)row.supplement=supplementLinks[sourceKey(row.url)]
 return {coverage,records,upcoming,supplementLinks,directory:{generatedAt:states.directory?.payload?.meta?.generated_at,error:states.directory?.error},
  when:{checkedAt:when?.checkedAt,updatedAt:when?.payload?.data_updated_at,error:when?.error}}
}
export async function runRefresh({cacheDir=defaultCache,outPath=defaultOut,fixture,get=fetch,now=()=>Date.now(),lockMaxAgeMs=defaultLockMaxAgeMs}={}){
 await mkdir(cacheDir,{recursive:true})
 const lock=await acquireLock(cacheDir+'/lock',{now,maxAgeMs:lockMaxAgeMs})
 try{
  const states={}
  for(const [id,url] of Object.entries(endpoints)){
   const name=id==='when'?'when-latest':id==='directory'?'si-trackers':id==='codex'?'si-codex-full':'si-'+id
   const seed=fixture?await read(fixture+'/'+name+'.json'):undefined
   if(fixture&&!seed)throw Error('Missing local snapshot '+name)
   states[id]=await refresh(id,url,{get,now,seed,cacheDir})
  }
  const snapshot=collect(states)
  await save(outPath,snapshot)
  return {snapshot,reclaimedLock:lock.reclaimed}
 }finally{
  await lock.release()
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const args=process.argv.slice(2)
 let fixture,cacheDir=defaultCache,outPath=defaultOut,lockMaxAgeMs=defaultLockMaxAgeMs
 for(let i=0;i<args.length;i++){
  if(args[i]==='--cache-dir')cacheDir=args[++i]
  else if(args[i]==='--out')outPath=args[++i]
  else if(args[i]==='--lock-max-age-ms')lockMaxAgeMs=Number(args[++i])
  else if(args[i]==='--fixture')fixture=args[++i]
  else if(!args[i].startsWith('--')&&!fixture)fixture=args[i]
  else throw Error('Unknown argument: '+args[i])
 }
 const result=await runRefresh({cacheDir,outPath,fixture,lockMaxAgeMs})
 if(result.reclaimedLock)console.log('Reclaimed stale tracker lock')
}
