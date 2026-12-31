// Best-effort controls within a single Worker isolate. Authentication and
// authorization belong to the route handler, including all service writes.
const edgeClients = new Map()
const maxClients = 2048
let edgeKey
function limiterKey(){
 return edgeKey??=crypto.subtle.importKey('raw',crypto.getRandomValues(new Uint8Array(32)),
  {name:'HMAC',hash:'SHA-256'},false,['sign'])
}
const edgeEncoder=new TextEncoder()
const perMinute = {read:240, heavy:72, write:10, visit:60}
const heavyPath = /^(?:\/(?:api\/)?(?:export|download|snapshot)s?(?:\/|$)|\/(?:data|projects|voices|models|trending)\.js$)|\.(?:webp|avif|png|zip|gz|csv|json|pdf)$/i
// Match explicit crawler product names only. curl, urllib and hosted agents
// may legitimately use service endpoints. User-Agent is not an identity.
const crawler = /\b(?:googlebot|bingbot|baiduspider|yandexbot|petalbot|bytespider|ccbot|ahrefsbot|semrushbot|dotbot|mj12bot|gptbot|claudebot|oai-searchbot|claude-searchbot|perplexitybot|scrapy|amazonbot|applebot|meta-externalagent)\b/i
const maxJson = 64 * 1024
const appPolicy = [
 "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
 "img-src 'self' data:", "connect-src 'self'", "base-uri 'none'",
 "object-src 'none'", "form-action 'self'",
 "frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com https://*.chatgpt.site"
].join('; ')

async function edgeDelay(request, kind){
 // Cloudflare supplies CF-Connecting-IP. Never use client-supplied X-Forwarded-For.
 const addr=request.headers.get('cf-connecting-ip')
 // Keep a keyed identifier limited to this isolate and its rate limiter.
 const key=addr && /^[a-f0-9:.]{2,45}$/i.test(addr)?
  btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',await limiterKey(),edgeEncoder.encode(addr.toLowerCase()))))):'unknown'
 const now=Date.now()
 const client=edgeClients.get(key)||{}
 edgeClients.delete(key)
 if(edgeClients.size>=maxClients)edgeClients.delete(edgeClients.keys().next().value)
 edgeClients.set(key,client)
 const cap=perMinute[kind]
 const bucket=client[kind]??={at:now,tokens:cap}
 bucket.tokens=Math.min(cap,bucket.tokens+Math.max(now-bucket.at,0)*cap/60000)
 bucket.at=now
 if(bucket.tokens<1)return Math.max(1,Math.ceil((1-bucket.tokens)*60/cap))
 bucket.tokens--
 return 0
}

function badOrigin(request, origin){
 const site=request.headers.get('sec-fetch-site')
 const from=request.headers.get('origin')
 if(site!==null && site!=='same-origin')return true
 if(from!==null)return from!==origin
 const ref=request.headers.get('referer')
 if(ref!==null){
  try{return new URL(ref).origin!==origin}catch{return true}
 }
 // No Origin, Referer or Fetch Metadata is normal for server-to-server calls.
 return false
}

async function inspectWrite(request, path){
 const allowEmpty=path==='/api/refresh' && request.method==='POST'
 const mime=request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
 if(!(allowEmpty && mime===undefined) && mime!=='application/json')return 415
 if(Number(request.headers.get('content-length'))>maxJson)return 413
 if(request.body===null)return allowEmpty?0:400
 // Read only a bounded copy so handlers can still consume their own request body.
 const reader=request.clone().body.getReader()
 const data=new Uint8Array(maxJson)
 let n=0
 try{
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if(n+value.length>maxJson){
    // The second tee branch belongs to the handler. Do not await its closure.
    reader.cancel().catch(()=>{})
    return 413
   }
   data.set(value,n)
   n+=value.length
  }
  if(!n && allowEmpty)return 0
  if(!mime)return 415
  JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(0,n)))
  return 0
 }catch{return 400}
 finally{reader.releaseLock()}
}

function edgeHeaders(response,path,discoverable=false){
 // Preserve authentication handoffs. Frame ancestors are controlled by Sites.
 if(response.status>=300 && response.status<400)return response
 const headers=new Headers(response.headers)
 headers.set('X-Content-Type-Options','nosniff')
 headers.set('Referrer-Policy','no-referrer')
 headers.set('X-Robots-Tag',discoverable?'index, follow':'noindex, nofollow, noarchive')
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()')
 headers.append('Content-Security-Policy',appPolicy)
 if(path.startsWith('/api/') || response.status>=400)headers.set('Cache-Control','private, no-store')
 if(path.endsWith('.js'))headers.set('Cross-Origin-Resource-Policy','same-origin')
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
}

export async function secure(request, handler,allowIndex=false){
 const {pathname:path, origin}=new URL(request.url)
 // Leave platform-owned authentication surfaces and challenge pages alone.
 if(/^\/(?:\.well-known|cdn-cgi|\.auth|(?:api\/)?(?:login|logout|auth|oauth))(?:\/|$)/.test(path))return handler(request)
 function reject(status,error,retry){
  const headers=new Headers({'Content-Type':'application/json; charset=utf-8'})
  if(retry)headers.set('Retry-After',String(retry))
  return edgeHeaders(new Response(request.method==='HEAD'?null:JSON.stringify({error}),{status,headers}),path)
 }
 const readable=allowIndex&&['GET','HEAD'].includes(request.method)
 const searchAsset=readable&&/^\/[a-z0-9.-]+\.(?:js|css)$/.test(path)&&Object.hasOwn(files,path)
 const discoverable=readable && (path==='/' || /^\/(?:(?:zh|en)(?:$|\/)|sitemap\.xml$|robots\.txt$|llms\.txt$|feed-(?:zh|en)\.xml$|art\/|style\.css$|growth\.css$)/.test(path))
 const agent=request.headers.get('user-agent')||''
 // The only additional crawler route proves site ownership. Keep the key out of the source.
 const key=readable && origin==='https://aitown.work' && request.url===origin+path &&
  /^\/(indexnow-[a-f0-9]{64})\.txt$/.exec(path)?.[1]
 const proof=key && Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),
  x=>x.toString(16).padStart(2,'0')).join('')==='632da167de97a46c679e43ce9c06827854374fe2ea78943607bc946cb7c4dd60'
 if(!proof&&crawler.test(agent)&&!((discoverable||searchAsset)&&/\b(?:googlebot|bingbot|baiduspider|applebot|oai-searchbot|claude-searchbot|perplexitybot)\b/i.test(agent)))return reject(403,'Automated crawling is disabled')
 const write=!['GET','HEAD','OPTIONS'].includes(request.method)
 const wait=await edgeDelay(request,write?(path==='/api/visit'?'visit':'write'):heavyPath.test(path)?'heavy':'read')
 if(wait)return reject(429,'Too many requests',wait)
 if(proof)return edgeHeaders(new Response(request.method==='HEAD'?null:key,{
  headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
 }),path)
 if(write){
  if(badOrigin(request,origin))return reject(403,'Cross-origin write refused')
  const status=await inspectWrite(request,path)
  if(status)return reject(status,({400:'Invalid JSON',413:'Body too large',415:'Expected application/json'})[status])
 }
 const reply=await handler(request)
 return edgeHeaders(reply,path,discoverable&&reply.ok)
}
