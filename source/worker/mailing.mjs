// Namespaced because build.mjs concatenates Worker modules into one file.
const signalistMail=(()=>{
 const prefix='mail/v1/', people=prefix+'subscriber/', hour=3600000
 const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
 const fail=(code,status=400)=>reply({error:code},status)
 const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')
 const nonce=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
 const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))))
 const address=s=>typeof s==='string'&&s.length<=254&&/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(s)&&s.indexOf('@')<=64
 const ready=env=>{
  if(env.MAIL_ENABLED!=='true'||!store(env)||!env.RESEND_API_KEY?.trim()||!address(env.MAIL_FROM))return false
  try{const u=new URL(env.MAIL_ORIGIN);return u.protocol==='https:'&&u.origin===env.MAIL_ORIGIN}catch{return false}
 }

 // Storage: R2 BUCKET if bound, else D1 READERSHIP key-value table (reader build).
 function store(env){
  if(env.BUCKET?.put)return env.BUCKET
  const db=env.READERSHIP
  if(!db?.prepare)return null
  const ready=()=>db.prepare('CREATE TABLE IF NOT EXISTS mail_kv(k TEXT PRIMARY KEY,v TEXT,etag TEXT)').run()
  return {
   async get(key){await ready();const row=await db.prepare('SELECT v,etag FROM mail_kv WHERE k=?').bind(key).first()
    return row?{json:async()=>JSON.parse(row.v),etag:row.etag}:null},
   async put(key,value,opts={}){
    await ready();const etag=nonce(),cond=opts.onlyIf||{}
    let sql,binds
    if(cond.etagMatches){sql='UPDATE mail_kv SET v=?,etag=? WHERE k=? AND etag=?';binds=[value,etag,key,cond.etagMatches]}
    else if(cond.etagDoesNotMatch){sql='INSERT OR IGNORE INTO mail_kv(k,v,etag) VALUES(?,?,?)';binds=[key,value,etag]}
    else{sql='INSERT INTO mail_kv(k,v,etag) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v,etag=excluded.etag';binds=[key,value,etag]}
    const r=await db.prepare(sql).bind(...binds).run()
    return r.meta?.changes?{etag}:null},
   async delete(key){await ready();await db.prepare('DELETE FROM mail_kv WHERE k=?').bind(key).run()},
   async list({prefix:pfx,limit=18,startAfter}={}){await ready()
    const rows=await db.prepare('SELECT k FROM mail_kv WHERE k LIKE ? AND k>? ORDER BY k LIMIT ?').bind(pfx+'%',startAfter||'',limit+1).all()
    const objects=(rows.results||[]).slice(0,limit).map(r=>({key:r.k}))
    return {objects,truncated:(rows.results||[]).length>limit}}
  }
 }
 const get=async (b,key)=>{
  const obj=await b.get(key)
  return obj?{value:await obj.json(),etag:obj.etag}:{value:null}
 }
 const put=(b,key,value,etag)=>b.put(key,JSON.stringify(value),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}})
 async function salt(b){
  const key=prefix+'salt',prev=await get(b,key)
  if(prev.value)return prev.value
  const secret=nonce()
  if(await put(b,key,secret))return secret
  const saved=(await get(b,key)).value
  if(!saved)throw Error('Unavailable')
  return saved
 }
 // One shared hourly budget, with only short-lived opaque sender keys.
 async function allowance(b,addr,now){
  const key=prefix+'limits',slot=Math.floor(now/hour)
  for(let n=0;n<3;n++){
   const row=await get(b,key),counts=row.value?.slot===slot?row.value:{slot,total:0,ips:{}}
   if(counts.total>=25||counts.ips[addr]>=5)return false
   counts.total++
   counts.ips[addr]=(counts.ips[addr]||0)+1
   if(await put(b,key,counts,row.etag))return true
  }
  return false
 }
 const pick=(issue,name,lang)=>String((lang==='en'?issue[name+'En']:issue[name])||issue[name]||'')
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 function source(x){
  try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?esc(u.href):''}catch{return ''}
 }
 function frame(lang,title,content){
  return '<!doctype html><html lang="'+(lang==='en'?'en':'zh-CN')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+esc(title)+'</title></head>'+
   '<body style="margin:0;background:#091016;font:16px/1.7 Arial,sans-serif;color:#e9f4f5"><div style="background:#101922;max-width:660px;margin:auto;padding:24px;overflow-wrap:anywhere">'+
   '<b style="font-size:21px;color:#5cf3db">Aitown</b><h1 style="font-size:25px;line-height:1.35">'+esc(title)+'</h1>'+content+'</div></body></html>'
 }
 const anchor=(url,label)=>'<a style="color:#62e6d0" target="_blank" rel="noopener noreferrer" href="'+url+'">'+esc(label)+'</a>'
 const latest=d=>(d?.editions||[]).filter(x=>/^\d{4}-\d{2}-\d{2}-(am|pm)$/.test(x.key)&&x.items?.length).sort((a,b)=>b.key.localeCompare(a.key))[0]
 function issueBody(issue,lang,manage=''){
  const en=lang==='en',text=(x,k)=>esc(pick(x,k,lang))
  const edition=issue.key.slice(0,10)+' · '+(issue.key.endsWith('pm')?(en?'Evening':'晚报'):(en?'Morning':'早报'))
  const sections=issue.items.map(x=>{
   const link=source(x.url)
   return '<section style="border-top:1px solid #374450;padding:20px 0"><small style="color:#aabbca">'+esc(x.source)+'</small><h2 style="font-size:20px;line-height:1.4;margin:6px 0">'+text(x,'title')+'</h2>'+paragraphHtml(text(x,'body'),v=>v)+'<div style="color:#b9d9df"><b>'+(en?'Why it matters':'为什么值得关注')+'</b>'+paragraphHtml(text(x,'why'),v=>v)+'</div>'+(link?anchor(link,en?'Original source':'查看原文'):'')+'</section>'
  }).join('')
  const footer=manage?anchor(esc(manage),en?'Unsubscribe and delete my data':'退订并删除我的订阅资料'):(en?'Preview only · no subscriber data':'预览版 · 不包含订阅者信息')
  return frame(lang,pick(issue,'title',lang),'<small>'+edition+'</small><p>'+text(issue,'lead')+'</p>'+sections+'<p style="background:#173239;padding:16px;border-radius:10px">'+text(issue,'takeaway')+'</p><p style="font-size:14px;color:#b4c2d0">'+footer+'</p>')
 }
 async function send(env,email,subject,html,key,text){
  if(!ready(env))return false
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),9000)
  try{
   const response=await fetch('https://api.resend.com/emails',{
    method:'POST',redirect:'manual',signal:controller.signal,
    headers:{'User-Agent':'Aitown/1.0 (+https://aitown.work)',Authorization:'Bearer '+env.RESEND_API_KEY.trim(),'Content-Type':'application/json','Idempotency-Key':key},
    body:JSON.stringify({from:'Aitown <'+env.MAIL_FROM+'>',to:[email],subject:subject.replace(/[\r\n]/g,' '),html,...(text?{text}:{})})
   })
   if(!response.ok){
    console.warn('Resend request failed',response.status)
    return false
   }
   return !!(await response.json()).id
  }catch{
   console.warn('Resend request failed',controller.signal.aborted?'timeout':'transport or response')
   return false
  }finally{clearTimeout(timer)}
 }
 const management=(origin,id,row)=>origin+'/#subscribe/delete/'+id+'.'+row.remove
 async function subscribe(env,request,form){
  const email=typeof form.email==='string'?form.email.trim().toLowerCase():''
  const topics=Array.isArray(form.topics)?[...new Set(form.topics.filter(x=>['am','pm','resets'].includes(x)))]
   :form.frequency==='both'?['am','pm']:['am','pm'].includes(form.frequency)?[form.frequency]:[]
  const frequency=topics.includes('am')&&topics.includes('pm')?'both':topics.includes('am')?'am':topics.includes('pm')?'pm':'none'
  if(!address(email)||!topics.length||!['zh','en'].includes(form.lang)||form.consent!==true)return fail('invalid')
  const now=Date.now(),b=store(env),secret=await salt(b)
  const ip=await hash(secret+'|sender|'+(request.headers.get('cf-connecting-ip')||'unknown'))
  if(!await allowance(b,ip,now))return fail('limited',429)
  const id=await hash(secret+'|member|'+email),key=people+id
  const {value,etag}=await get(b,key)
  const response=()=>reply({state:'requested'},202)
  // Existing users keep their current preferences until they approve the new request.
  if(value?.erased)return fail('retry',409)
  // Legacy pending rows have no delivery marker. Allow recovery after a short cooldown.
  if(value&&now-value.requested<hour){
   if(!value.pending||value.pending.accepted)return response()
   if(now-value.requested<60000)return fail('retry',409)
  }
  const row=value||{email,remove:nonce()},token=nonce()
  row.requested=now
  row.pending={digest:await hash(token),lang:form.lang,frequency,topics,expires:now+24*hour}
  const reservation=await put(b,key,row,etag)
  if(!reservation)return fail('retry',409)
  const en=form.lang==='en'
  const title=en?'Confirm your Aitown subscription':'确认 Aitown 邮件订阅'
  const labels={am:['早报','Morning briefing'],pm:['晚报','Evening briefing'],resets:['额度重置提醒','Usage reset alerts']}
  const choice=topics.map(x=>labels[x][+en]).join(en?', ':'、')
  const body=frame(form.lang,title,'<p>'+choice+' · '+(en?'English':'简体中文')+'</p><p>'+
   (en?'Open the link and confirm within 24 hours. If you did not request this, ignore this email.':'请在 24 小时内打开链接并确认。若非本人操作，请忽略这封邮件。')+'</p><p>'+
   anchor(env.MAIL_ORIGIN+'/#subscribe/confirm/'+id+'.'+token,en?'Review and confirm':'查看并确认')+'</p><p>'+
   anchor(management(env.MAIL_ORIGIN,id,row),en?'Unsubscribe and delete my data':'退订并删除我的订阅资料')+'</p>')
  if(!await send(env,email,title,body,'confirm-'+row.pending.digest))return fail('unavailable',503)
  // Never overwrite concurrent confirmation, deletion or a newer request.
  row.pending.accepted=true
  await put(b,key,row,reservation.etag)
  return response()
 }
 async function change(env,action,token){
  if(typeof token!=='string'||!/^([a-f0-9]{64})\.([a-f0-9]{64})$/.test(token))return fail('invalid_link',410)
  const [id,code]=token.split('.'),b=store(env),key=people+id
  for(let n=0;n<3;n++){
   const {value:row,etag}=await get(b,key)
   if(action==='delete'){
    if(!row||row.erased)return reply({state:'deleted'})
    if(row.remove!==code)return fail('invalid_link',410)
    // Compare-and-swap to a PII-free tombstone before removal. A concurrent
    // dispatch cannot write an obsolete record back after deletion.
    if(!await put(b,key,{erased:true},etag))continue
    await b.delete(key)
    return reply({state:'deleted'})
   }
   const pending=row?.pending
   if(!pending||pending.expires<=Date.now()||pending.digest!==await hash(code))return fail('invalid_link',410)
   row.active={lang:pending.lang,frequency:pending.frequency,topics:pending.topics||(pending.frequency==='both'?['am','pm']:[pending.frequency]),consentAt:row.requested,confirmedAt:Date.now()}
   delete row.pending
   if(await put(b,key,row,etag))return reply({state:'confirmed'})
  }
  return fail('retry',409)
 }
 async function route(request,env,data){
  const url=new URL(request.url),op=url.pathname.slice('/api/mail/'.length),enabled=ready(env)
  if(!url.pathname.startsWith('/api/mail/'))return fail('missing',404)
  if(request.method==='GET'){
   if(op==='status')return reply({enabled})
   if(op==='reset-status'){
    const b=store(env),state=b?(await get(b,prefix+'reset-state')).value:null
    const day=new Date().toISOString().slice(0,10)
    return reply({enabled,seeded:!!state,pending:(state?.queue||[]).map(x=>x.key),
     sentToday:state?.day===day?state.sentToday||0:0,last:state?.last||null})
   }
   if(op==='preview'){
    const edition=latest(data),lang=url.searchParams.get('lang')==='en'?'en':'zh'
    return edition?reply({key:edition.key,lang,html:issueBody(edition,lang)}):fail('no_issue',404)
   }
  }
  if(!['subscribe','confirm','delete'].includes(op))return fail('missing',404)
  if(request.method!=='POST')return fail('post_only',405)
  if(!store(env)||(!enabled&&op!=='delete'))return fail('disabled',503)
  if(request.headers.get('origin')!==url.origin||(op!=='delete'&&url.origin!==env.MAIL_ORIGIN))return fail('origin',403)
  if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail('json_required',415)
  const raw=await request.text()
  if(raw.length>2048)return fail('too_large',413)
  let form
  try{form=JSON.parse(raw)}catch{return fail('invalid')}
  if(!form||typeof form!=='object')return fail('invalid')
  return op==='subscribe'?subscribe(env,request,form):change(env,op,form.token)
 }
 async function dispatch(env,data){
  if(!ready(env))return {enabled:false}
  const issue=latest(data),b=store(env),now=Date.now()
  const recent=issue&&Date.parse(issue.asof)<=now&&Date.parse(issue.asof)>now-24*hour
  const report={enabled:true,issue:recent?issue.key:null,checked:0,accepted:0,failed:0,expired:0,more:false}
  const cursorKey=prefix+'cursor',cursor=await get(b,cursorKey)
  const list=await b.list({prefix:people,limit:18,...(cursor.value?{startAfter:cursor.value}:{})})
  let after=null
  for(const obj of list.objects){
   const key=obj.key
   let {value:row,etag}=await get(b,key)
   report.checked++
   after=key
   if(!row)continue
   if(row.erased||row.pending?.expires<=now){
    delete row.pending
    const state=await put(b,key,row.active?row:{erased:true},etag)
    if(!state)continue
    report.expired++
    if(!row.active){await b.delete(key);continue}
    etag=state.etag
   }
   if(!recent||!row.active||row.last>=issue.key||row.lease?.until>now)continue
   const {frequency,lang}=row.active
   if(frequency!=='both'&&!issue.key.endsWith('-'+frequency))continue
   row.lease={until:now+5*60000,issue:issue.key}
   const reservation=await put(b,key,row,etag)
   if(!reservation)continue
   const id=key.slice(people.length)
   const ok=await send(env,row.email,'Aitown · '+pick(issue,'title',lang),issueBody(issue,lang,management(env.MAIL_ORIGIN,id,row)),'brief-'+id+'-'+issue.key)
   if(ok)report.accepted++
   else report.failed++
   for(let retry=0;retry<2;retry++){
    const member=await get(b,key)
    if(!member.value||member.value.lease?.issue!==issue.key||member.value.remove!==row.remove)break
    delete member.value.lease
    if(ok)member.value.last=issue.key
    if(await put(b,key,member.value,member.etag))break
   }
   if(!ok||report.accepted>=5)break
   await new Promise(resolve=>setTimeout(resolve,550))
  }
  report.more=!!list.truncated||report.checked<list.objects.length
  await put(b,cursorKey,report.more?after:null,cursor.etag)
  return report
 }
 // Usage-reset alerts. The Worker cron (every 15 minutes) compares the
 // bundled reset-news feed with D1 state, so the quota patrol only has to
 // publish reset-news.json as usual: same event id, calendar.status moving
 // announced -> started -> confirmed. Each event id + phase is queued once
 // (rank guard), each subscriber row records the keys already sent, and
 // Resend idempotency keys cover ambiguous retries. Boost/change items are
 // not resets and never alert. Caps keep the Resend free tier (100/day for
 // confirmations + briefings + alerts) from being exhausted by alerts.
 const resetRanks={announced:1,banked:2,started:2,confirmed:3}
 const resetPhase=r=>{
  if(!r||r.archived||r.expired||typeof r.id!=='string'||!r.id)return null
  if(Object.hasOwn(resetRanks,r.calendar?.status))return r.calendar.status
  if(r.kind==='notice')return 'announced'
  if(r.kind==='auto'||r.kind==='manual')return 'started'
  return null
 }
 const bi=(v,lang)=>Array.isArray(v)?String(v[lang==='en'?1:0]||v[0]||''):String(v||'')
 const clip=(v,n=4000)=>typeof v==='string'?v.slice(0,n):v
 function resetSnapshot(r,phase){
  const pair=v=>Array.isArray(v)?v.slice(0,2).map(x=>clip(String(x||''),1000)):undefined
  return {id:r.id,phase,brand:clip(String(r.brand||''),80),url:clip(String(r.url||''),500),
   date:clip(String(r.date||''),40),title:pair(r.title),body:pair(r.body),tip:pair(r.tip),
   calendar:r.calendar?{status:r.calendar.status,when:clip(String(r.calendar.when||''),40),
    product:pair(r.calendar.product),scope:pair(r.calendar.scope)}:undefined}
 }
 function resetBody(env,event,lang,manage){
  const en=lang==='en'
  const label={announced:en?'Reset preview':'重置预告',started:en?'Reset started':'重置已启动',
   confirmed:en?'Reset confirmed':'重置已确认',banked:en?'Reset grant available':'重置资格已到账'}[event.phase]
  const title=bi(event.title,lang)||label
  const product=bi(event.calendar?.product,lang),scope=bi(event.calendar?.scope,lang)
  const when=event.calendar?.when||''
  const meta=[event.brand,product,when&&(en?'When: ':'时间：')+when,scope].filter(Boolean)
  const page=env.MAIL_ORIGIN+'/'+(en?'en':'zh')+'/usage-resets/'
  const link=source(event.url)
  const html=frame(lang,label+' · '+title,
   '<small>'+esc(meta.join(' · '))+'</small><p>'+esc(bi(event.body,lang))+'</p>'+
   (bi(event.tip,lang)?'<p style="background:#173239;padding:16px;border-radius:10px">'+esc(bi(event.tip,lang))+'</p>':'')+
   '<p>'+anchor(esc(page),en?'All usage resets on Aitown':'Aitown 额度重置总览')+
   (link?' · '+anchor(link,en?'Original source':'查看原文'):'')+'</p>'+
   '<p style="font-size:14px;color:#b4c2d0">'+anchor(esc(manage),en?'Unsubscribe and delete my data':'退订并删除我的订阅资料')+'</p>')
  const text=[label+' · '+title,meta.join(' · '),bi(event.body,lang),bi(event.tip,lang),
   (en?'All usage resets: ':'额度重置总览：')+page,
   ...(link?[(en?'Original source: ':'原文：')+event.url]:[]),
   (en?'Unsubscribe and delete my data: ':'退订并删除我的订阅资料：')+manage].filter(Boolean).join('\n\n')
  return {subject:'Aitown · '+label+' · '+(event.brand?event.brand+' · ':'')+title,html,text}
 }
 async function dispatchReset(env,events,opts={}){
  if(!ready(env))return {enabled:false}
  const now=opts.now||Date.now(),perRun=opts.perRun??10,dailyCap=opts.dailyCap??60,dry=!!opts.dryRun
  const day=new Date(now).toISOString().slice(0,10),b=store(env),stateKey=prefix+'reset-state'
  const saved=await get(b,stateKey)
  let state=saved.value,etag=saved.etag
  const report={enabled:true,seeded:!!state,seededNow:false,queued:[],accepted:0,failed:0,pending:0,wouldSend:0}
  const feed=[...new Map((Array.isArray(events)?events:[]).map(r=>[r?.id,r])).values()]
   .map(r=>({r,phase:resetPhase(r)})).filter(x=>x.phase)
  if(!state){
   // First run: baseline everything already published so old rounds never
   // blast, but still queue fresh (<=24h) events subscribers opted in for.
   state={seededAt:now,ranks:{},queue:[],done:{},day,sentToday:0,last:null}
   report.seededNow=true
  }
  if(state.day!==day){state.day=day;state.sentToday=0}
  for(const {r,phase} of feed){
   const rank=resetRanks[phase]
   if(rank<=(state.ranks[r.id]||0))continue
   state.ranks[r.id]=rank
   const key=r.id+'|'+phase,age=now-Date.parse(r.date)
   const fresh=report.seededNow?age>=0&&age<=24*hour:!(age>7*24*hour)
   if(!fresh||state.done[key]||state.queue.some(x=>x.key===key))continue
   state.queue.push({key,event:resetSnapshot(r,phase),queuedAt:now,cursor:null,accepted:0,failures:{}})
   report.queued.push(key)
  }
  const eligible=row=>!!row?.active&&Array.isArray(row.active.topics)&&row.active.topics.includes('resets')
  if(dry){
   const item=state.queue[0]
   if(item){
    let after=null
    for(let page=0;page<20;page++){
     const list=await b.list({prefix:people,limit:100,...(after?{startAfter:after}:{})})
     for(const obj of list.objects){
      after=obj.key
      const {value:row}=await get(b,obj.key)
      if(eligible(row)&&!(row.resetSent||[]).includes(item.key))report.wouldSend++
     }
     if(!list.truncated)break
    }
   }
   report.pending=state.queue.length
   return report
  }
  const persist=async()=>{
   const next=await put(b,stateKey,state,etag)
   if(!next)return false
   etag=next.etag
   return true
  }
  if(!await persist())return {...report,busy:true,pending:state.queue.length}
  while(state.queue.length&&report.accepted<perRun&&state.sentToday<dailyCap){
   const item=state.queue[0]
   const list=await b.list({prefix:people,limit:50,...(item.cursor?{startAfter:item.cursor}:{})})
   let blocked=false,exhausted=!list.truncated
   for(const obj of list.objects){
    const key=obj.key
    const {value:row,etag:rowEtag}=await get(b,key)
    if(!eligible(row)||(row.resetSent||[]).includes(item.key)){item.cursor=key;continue}
    if(report.accepted>=perRun||state.sentToday>=dailyCap){exhausted=false;break}
    if(row.lease?.until>now){blocked=true;exhausted=false;break}
    row.lease={until:now+5*60000,issue:'reset:'+item.key}
    if(!await put(b,key,row,rowEtag)){blocked=true;exhausted=false;break}
    const id=key.slice(people.length),lang=row.active.lang==='en'?'en':'zh'
    const mail=resetBody(env,item.event,lang,management(env.MAIL_ORIGIN,id,row))
    const ok=await send(env,row.email,mail.subject,mail.html,
     'reset-'+id+'-'+await hash(item.key),mail.text)
    for(let retry=0;retry<2;retry++){
     const member=await get(b,key)
     if(!member.value||member.value.lease?.issue!=='reset:'+item.key||member.value.remove!==row.remove)break
     delete member.value.lease
     if(ok)member.value.resetSent=[...(member.value.resetSent||[]),item.key].slice(-12)
     if(await put(b,key,member.value,member.etag))break
    }
    if(ok){
     report.accepted++;item.accepted++;state.sentToday++;item.cursor=key
     if(report.accepted<perRun&&state.sentToday<dailyCap)
      await new Promise(resolve=>setTimeout(resolve,550))
    }else{
     report.failed++
     item.failures[id]=(item.failures[id]||0)+1
     // A permanently rejected address must not block the queue forever.
     if(item.failures[id]>=3)item.cursor=key
     else{blocked=true;exhausted=false;break}
    }
   }
   if(exhausted){
    state.queue.shift()
    state.done[item.key]={at:now,accepted:item.accepted}
    const doneKeys=Object.keys(state.done)
    for(const old of doneKeys.slice(0,Math.max(0,doneKeys.length-100)))delete state.done[old]
   }
   if(!await persist())return {...report,busy:true,pending:state.queue.length}
   if(blocked||!exhausted)break
  }
  report.pending=state.queue.length
  state.last={at:now,accepted:report.accepted,failed:report.failed,pending:report.pending,
   queued:report.queued,sentToday:state.sentToday}
  await persist()
  return report
 }
 return {route,dispatch,dispatchReset,ready}
})()
export function mailingEnabled(env){return signalistMail.ready(env)}
export async function mailingRoute(request,env,data){
 try{return await signalistMail.route(request,env,data)}
 catch{return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
export async function dispatchMail(env,data){
 try{return await signalistMail.dispatch(env,data)}
 catch{return {error:'unavailable'}}
}
export async function dispatchResetMail(env,events,opts){
 try{return await signalistMail.dispatchReset(env,events,opts)}
 catch{return {error:'unavailable'}}
}
