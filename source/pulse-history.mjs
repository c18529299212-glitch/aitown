// Only published snapshots can become comparison points. Never roll from a preview.
import {readFile,writeFile,readdir} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const sha=x=>createHash('sha256').update(x).digest('hex')
const json=async file=>JSON.parse(await readFile(file,'utf8'))
const analyzer=code=>runInNewContext(code+'\nsignalPulse.analyze',{document:{addEventListener(){}}})
const version=code=>sha(code.slice(code.indexOf('const DAY'),code.indexOf(' // The 24h chart'))).slice(0,16)
function snapshot(data,rows,code,hash){
 return {asof:data.asof,version:version(code),hash,ranking:rows.map(e=>[e.key,e.score])}
}
export function priorOf(all,current){
 const time=Date.parse(current.asof)
 return all.filter(s=>s?.version===current.version&&s.ranking?.length&&s.ranking.every(([k,v])=>typeof k==='string'&&Number.isFinite(v))&&
   Date.parse(s.asof)<time&&time-Date.parse(s.asof)<7*86400000).sort((a,b)=>Date.parse(b.asof)-Date.parse(a.asof))[0]||null
}
function verified(receipt,hash){
 return !receipt.failures?.length&&receipt.checks?.some(x=>x.p==='/data.js'&&x.ok&&x.status===200&&x.sha===hash.slice(0,16))
}
export async function buildPulse(files){
 const [mime,raw]=files['/data.js']
 if(mime!=='text/javascript; charset=utf-8'||!raw.startsWith('window.SNAPSHOT='))
  throw Error('Invalid public news script for pulse history')
 const code=files['/pulse.js'][1],data=JSON.parse(raw.slice(16))
 const rows=analyzer(code)(data),current=snapshot(data,rows,code,sha(raw))
 const history=await json('pulse-history.json')
 // Standard Cloudflare releases keep the export beside the production verification receipt.
 for(const dir of await readdir('../cloudflare',{withFileTypes:true}).catch(()=>[])){
  if(!dir.isDirectory())continue
  const base='../cloudflare/'+dir.name
  const saved=await json(base+'/source/build/pulse-snapshot.json').catch(()=>null)
  if(!saved||!saved.hash)continue
  const report=await json(base+'/build/production-verify.json').catch(()=>null)
  if(report&&verified(report,saved.hash))history.push(saved)
 }
 const previous=priorOf(history,current)
 files['/pulse.js'][1]+='\nconst pulseReference='+JSON.stringify(previous)+';\n'
 return {asof:data.asof,topics:rows.map(r=>[r.key,r.matches.map(x=>x.id)])}
}
// Reader overlays and public sanitization affect /data.js. Fingerprint the
// actual final response, which is what a publication receipt will attest to.
export async function saveReaderPulse(reader){
 const response=await reader.fetch(new Request('https://aitown.work/data.js',{headers:{'X-Aitown-Internal':'1'}}))
 if(!response.ok)throw Error('Missing public reader snapshot')
 const raw=await response.text(),data=JSON.parse(raw.slice(16))
 const code=await readFile('dist/pulse.js','utf8')
 const current=snapshot(data,analyzer(code)(data),code,sha(raw))
 await writeFile('build/pulse-snapshot.json',JSON.stringify(current)+'\n')
}
// Explicit archival import for older release directories before pulse-snapshot.json existed.
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const code=await readFile('dist/pulse.js','utf8'),analyze=analyzer(code)
 const all=await json('pulse-history.json')
 for(const name of process.argv.slice(2)){
  if(!/^[a-z0-9-]+$/.test(name))throw Error('Expected a local Cloudflare release name')
  const base='../cloudflare/'+name+'/build/'
  const file=base+'d1.mjs'
  if(sha(await readFile(file))!==(await readFile(base+'release.sha256','utf8')).trim())throw Error('Release hash mismatch')
  const worker=(await import(pathToFileURL(resolve(file)))).default
  const raw=await (await worker.fetch(new Request('https://aitown.work/data.js',{headers:{'X-Aitown-Internal':'1'}}))).text()
  if(!verified(await json(base+'production-verify.json'),sha(raw)))throw Error('Missing production verification')
  const data=JSON.parse(raw.slice(16)),entry=snapshot(data,analyze(data),code,sha(raw))
  if(!all.some(x=>x.hash===entry.hash&&x.version===entry.version))all.push(entry)
  console.log(name,entry.asof,entry.ranking.length,entry.hash)
 }
 await writeFile('pulse-history.json',JSON.stringify(all.slice(-16))+'\n')
}
