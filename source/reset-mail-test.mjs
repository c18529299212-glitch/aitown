import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {dispatchResetMail,mailingRoute} from './worker/mailing.mjs'

const db=new DatabaseSync(':memory:')
const READERSHIP={prepare(sql){
 const stmt=db.prepare(sql)
 let args=[]
 return {
  bind(...params){args=params;return this},
  first(){return stmt.get(...args)},
  all(){return {results:stmt.all(...args)}},
  run(){return {meta:stmt.run(...args)}}
 }
}}
const origin='https://aitown.work'
const env={READERSHIP,MAIL_ORIGIN:origin,MAIL_ENABLED:'true',MAIL_FROM:'briefing@aitown.work',RESEND_API_KEY:'dummy'}
db.exec('CREATE TABLE mail_kv(k TEXT PRIMARY KEY,v TEXT,etag TEXT)')
const hex=n=>String(n).padStart(64,'0')
const member=(n,email,active)=>db.prepare('INSERT INTO mail_kv(k,v,etag) VALUES(?,?,?)')
 .run('mail/v1/subscriber/'+hex(n),JSON.stringify({email,remove:hex(100+n),...(active?{active}:{})}),'e'+n)
member(1,'zh-resets@example.org',{lang:'zh',frequency:'none',topics:['resets']})
member(2,'en-resets@example.org',{lang:'en',frequency:'am',topics:['am','resets']})
member(3,'zh-am@example.org',{lang:'zh',frequency:'am',topics:['am']})
member(4,'pending@example.org',null)
const now=Date.parse('2026-12-31T09:00:00Z'),hour=3600000
const event=(id,status,ageHours,kind='notice')=>({id,brand:'OpenAI',kind,
 url:'https://x.com/example/status/1',date:new Date(now-ageHours*hour).toISOString(),
 title:['重置标题 '+id,'Reset title '+id],body:['正文','Body'],tip:['提示','Tip'],
 calendar:{status,when:'2026-12-31',product:['Codex','Codex'],scope:['范围未公布','Scope unspecified']}})
const sent=[]
const original=globalThis.fetch
try{
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'https://api.resend.com/emails')
  sent.push(JSON.parse(options.body))
  return Response.json({id:'mock-'+sent.length})
 }
 // First run seeds history: only the fresh preview queues, the 3-day-old
 // started round and the boost item never alert.
 const feed=[event('fresh','announced',2),event('old','started',72),
  {...event('boost','announced',1,'boost'),calendar:undefined}]
 let report=await dispatchResetMail(env,feed,{now})
 assert.equal(report.seededNow,true)
 assert.deepEqual(report.queued,['fresh|announced'])
 assert.equal(report.accepted,2)
 assert.deepEqual(sent.map(x=>x.to[0]).sort(),['en-resets@example.org','zh-resets@example.org'])
 assert.ok(sent.some(x=>x.subject.includes('重置预告')&&x.html.includes('/zh/usage-resets/')))
 assert.ok(sent.some(x=>x.subject.includes('Reset preview')&&x.html.includes('/en/usage-resets/')))
 assert.ok(sent.every(x=>x.html.includes('#subscribe/delete/')&&x.text.includes('#subscribe/delete/')))
 // Same feed again: no duplicates.
 report=await dispatchResetMail(env,feed,{now:now+900000})
 assert.equal(report.accepted,0)
 assert.equal(sent.length,2)
 // Phase transition alerts once more; a newly added historical entry does not.
 const landed=[event('fresh','started',2),event('ancient','confirmed',24*10)]
 report=await dispatchResetMail(env,landed,{now:now+1800000})
 assert.deepEqual(report.queued,['fresh|started'])
 assert.equal(report.accepted,2)
 report=await dispatchResetMail(env,landed,{now:now+2700000})
 assert.equal(report.accepted,0)
 // Dry run reports recipients without sending or persisting the queue.
 const next=[event('next','announced',0)]
 report=await dispatchResetMail(env,next,{now:now+3600000,dryRun:true})
 assert.equal(report.wouldSend,2)
 assert.equal(sent.length,4)
 // Per-run cap leaves the rest queued for the next cron, still no duplicates.
 report=await dispatchResetMail(env,next,{now:now+3600000,perRun:1})
 assert.equal(report.accepted,1)
 assert.equal(report.pending,1)
 report=await dispatchResetMail(env,next,{now:now+4500000,perRun:1})
 assert.equal(report.accepted,1)
 assert.equal(report.pending,0)
 assert.equal(new Set(sent.slice(4).map(x=>x.to[0])).size,2)
 // Status endpoint exposes aggregate state only.
 const status=await (await mailingRoute(new Request(origin+'/api/mail/reset-status'),env)).json()
 assert.equal(status.enabled,true)
 assert.equal(status.seeded,true)
 assert.deepEqual(status.pending,[])
 assert.equal(status.sentToday,6)
 console.log('Reset alert seeding, dedupe, language, caps and status OK')
}finally{globalThis.fetch=original;db.close()}
