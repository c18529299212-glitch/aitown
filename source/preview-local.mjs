import {createServer} from 'node:http'
import site from './build/reader/dist/server/index.mjs'
const news=process.argv.includes('--news')
const dawn=process.argv.includes('--dawn')
const night=process.argv.includes('--night')
const port=Number(process.env.PORT||3689)
const host='127.0.0.1:'+port
// This preview uses a fixed reader bundle. Reuse public art across viewport checks.
const art=new Map()
createServer(async(req,res)=>{
 if(req.headers.host!==host||!req.url.startsWith('/')||req.url.startsWith('//')||!['GET','HEAD'].includes(req.method))return res.writeHead(403).end()
 const cacheable=(news||dawn||night)&&req.method==='GET'&&/^\/art\/[\w/-]+\.(?:jpg|webp)$/.test(req.url)
 let asset=cacheable&&art.get(req.url)
 if(!asset){
  const r=await site.fetch(new Request('http://'+host+req.url,{method:req.method}))
  asset={status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())}
  if(cacheable&&r.ok&&r.headers.get('content-type')?.startsWith('image/'))art.set(req.url,asset)
 }
 res.writeHead(asset.status,asset.headers).end(asset.body)
}).listen(port,'127.0.0.1',()=>console.log('http://'+host+'/'))
