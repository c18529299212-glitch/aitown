import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mailingRoute} from './worker/mailing.mjs'

const db=new DatabaseSync(':memory:')
const READERSHIP={prepare(sql){
 const stmt=db.prepare(sql)
 let args=[]
 return {
  bind(...params){args=params;return this},
  first(){return stmt.get(...args)},
  run(){return {meta:stmt.run(...args)}}
 }
}}
const origin='https://aitown.work'
const env={READERSHIP,MAIL_ORIGIN:origin,MAIL_ENABLED:'true',MAIL_FROM:'briefing@aitown.work',RESEND_API_KEY:'dummy'}
const request=(action,payload)=>mailingRoute(new Request(origin+'/api/mail/'+action,{
 method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(payload)
}),env)
const subscribe=()=>request('subscribe',{email:'test@example.org',consent:true,frequency:'both',lang:'zh'})
const original=globalThis.fetch
let calls=0,token
try{
 globalThis.fetch=async(url,options)=>{
  calls++
  assert.equal(url,'https://api.resend.com/emails')
  assert.ok(options.headers['User-Agent'])
  assert.equal(options.redirect,'manual')
  if(calls===1)return new Response(null,{status:503})
  token=JSON.parse(options.body).html.match(/confirm\/([a-f0-9.]+)/)[1]
  return Response.json({id:'mock'})
 }
 assert.equal((await subscribe()).status,503)
 assert.equal((await subscribe()).status,409)
 assert.equal(calls,1)
 db.exec("UPDATE mail_kv SET v=json_set(v,'$.requested',json_extract(v,'$.requested')-61000) WHERE k LIKE 'mail/v1/subscriber/%'")
 assert.equal((await subscribe()).status,202)
 assert.equal((await subscribe()).status,202)
 assert.equal(calls,2)
 assert.equal((await request('confirm',{token})).status,200)
 assert.equal((await request('confirm',{token})).status,410)
 console.log('D1 retry, deduplication and confirmation OK')
}finally{globalThis.fetch=original;db.close()}
