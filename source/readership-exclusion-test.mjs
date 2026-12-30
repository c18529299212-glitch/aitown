// node readership-exclusion-test.mjs [path/to/cloudflare/build/d1.mjs]
// Runs against the packaged Worker, with no network or production binding.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {runInNewContext} from 'node:vm'
const {default:site}=await import(pathToFileURL(resolve(process.argv[2]||'build/reader/dist/server/index.mjs')))
const origin='https://aitown.work'
async function read(path){
 const r=await site.fetch(new Request(origin+path))
 assert.equal(r.status,200,path)
 return r.text()
}
const script=await read('/visits.js')
const js=(await read('/')).match(/src="(\/reader-[a-f0-9]+\.js)"/)[1]
assert((await read(js)).includes(script))
assert((await read('/zh/usage-resets/')).includes('/visits.js'))
assert(script.includes('aitown_internal'))
function browser(){
 const storage={removeItem(key){delete this[key]}}
 let cookie='',time=Date.parse('2026-12-27T15:59:59Z')
 const sent=[]
 function open(path,options={}){
  const location=new URL(path,origin)
  const button={},events={}
  const ctx={URL,location,navigator:{},crypto,localStorage:storage,
   window:{addEventListener(name,fn){events[name]=fn}},
   history:{replaceState(_s,_t,value){location.href=value}},
   Date:class extends Date{static now(){return time}},
   document:{
    referrer:'',documentElement:{lang:'en',dataset:options.home?{}:{reader:true}},
    getElementById(){return button},
    get cookie(){return cookie},
    set cookie(value){cookie=value.split(';')[0]}
   },
   fetch:async(p,opt)=>sent.push([p,JSON.parse(opt.body)]),
   ...options}
  runInNewContext(script,ctx)
  if(options.home)ctx.countSection('home')
  return {ctx,button,events}
 }
 return {open,storage,sent,get cookie(){return cookie},midnight(){time+=1000}}
}
const internal=browser()
internal.storage.aitownDaily='old'
const first=internal.open('/?lang=zh&aitown_internal=1#resets',{home:true})
assert.equal(first.ctx.location.href,origin+'/?lang=zh#resets')
assert.equal(internal.storage.aitownDaily,undefined)
assert.equal(internal.cookie,'__Host-aitown-exclude=1')
first.ctx.countSection('pulse')
internal.midnight()
const article=internal.open('/zh/usage-resets/?aitown_internal=1#exclude-me')
assert.equal(article.ctx.location.href,origin+'/zh/usage-resets/')
assert.equal(article.button.textContent,'Analytics off')
delete internal.storage.signalistPrivacy
const second=internal.open('/en/usage-resets/')
assert.equal(internal.storage.signalistPrivacy,'off')
assert.equal(internal.sent.length,0)
second.button.onclick()
assert.equal(second.button.textContent,'Turn off analytics')
internal.open('/zh/usage-resets/')
assert.equal(internal.sent.length,1)
for(const path of ['/#exclude-me','/?aitown_internal=1#exclude-me','/en/usage-resets/?aitown_internal=1']){
 const fresh=browser()
 fresh.open(path,{home:path.startsWith('/?')})
 fresh.open('/zh/usage-resets/')
 assert.equal(fresh.sent.length,0,path)
}
const opted=browser()
opted.storage.signalistPrivacy='off'
opted.open('/zh/usage-resets/')
assert.equal(opted.cookie,'__Host-aitown-exclude=1')
assert.equal(opted.sent.length,0)
const blocked=browser()
blocked.open('/zh/usage-resets/',{localStorage:null})
for(const navigator of [{doNotTrack:'1'},{globalPrivacyControl:true},{webdriver:true}])blocked.open('/zh/usage-resets/',{navigator})
assert.equal(blocked.cookie,'')
assert.equal(blocked.sent.length,0)
const external=browser()
const initial=external.open('/?aitown_internal=0',{home:true})
external.open('/zh/usage-resets/')
assert.equal(external.cookie,'')
assert.equal(external.sent.length,2)
assert.equal(external.sent[0][1].id,external.sent[1][1].id)
initial.ctx.location.hash='#exclude-me'
initial.events.hashchange()
initial.ctx.countSection('home')
assert.equal(external.sent.length,2)
console.log('Client: first hit, old opt-outs, article, query/hash cleanup, midnight, cookie fallback, reset, blocked storage, GPC/DNT, WebDriver, ordinary browser passed')
let calls=0
const env={get READERSHIP(){calls++;return undefined}}
async function post(headers={},suffix=''){
 const request=new Request(origin+'/api/visit'+suffix,{method:'POST',headers:{origin,'content-type':'application/json','user-agent':'Mozilla/5.0',...headers},body:JSON.stringify(external.sent[0][1])})
 return (await site.fetch(request,env)).status
}
for(const header of [{cookie:'other=1; __Host-aitown-exclude=1; last=1'},{'x-aitown-internal':'1'},{'sec-purpose':'prefetch;prerender'},{purpose:'prefetch'}])assert.equal(await post(header),204)
assert.equal(await post({},'?aitown_internal=1'),204)
assert.equal(await post({'x-aitown-internal':'1',origin:'https://other.invalid'}),403)
assert.equal(calls,0)
for(const cookie of ['other__Host-aitown-exclude=1','__Host-aitown-exclude=10','__Host-aitown-exclude=0',''])assert.equal(await post({cookie}),503)
assert.equal(await post({'user-agent':'Mozilla/5.0 Playwright'}),503)
assert.equal(calls,5)
console.log('Worker: Internal, prefetch and cross-origin requests never access D1. Ordinary and suspected bot requests reach separate aggregates.')
