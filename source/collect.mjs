import './overseas/route-newsroom.mjs'
import {readFile,writeFile,rename} from 'node:fs/promises'
import {keepArticles} from './worker/editor.mjs'
import {collectArena} from './worker/arena.mjs'
import {collect} from './worker/collect.mjs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {withGithubHistory} from './github-history.mjs'
const dest=fileURLToPath(new URL('./dist/data.js',import.meta.url))
const previous=JSON.parse((await readFile(dest,'utf8')).slice('window.SNAPSHOT='.length))
const cache=process.argv[2]
const read=async(key,url)=>{
 if(cache)return readFile(path.join(cache,key+(['models','repos','launch','hn','hn3','arena'].includes(key)||key.startsWith('endpoint-')?'.json':['anthropic','trending'].includes(key)?'.html':'.xml')),'utf8')
 const r=await fetch(url,{headers:{'User-Agent':'Aitown/2.0'},signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('HTTP '+r.status)
 return r.text()
}
const cached=previous.arena||JSON.parse((await readFile(new URL('./dist/arena-data.js',import.meta.url),'utf8')).split('window.ARENA_SEED=')[1])
const now=cache?Number(await readFile(path.join(cache,'capture-time'),'utf8')):Date.now()
if(!Number.isSafeInteger(now)||now>Date.now()||now<Date.parse(previous.asof))throw Error('Invalid capture time')
const baseline=await withGithubHistory(previous,now)
const data=keepArticles(previous,await collect(baseline,read,now))
data.arena=await collectArena(cached,read,Date.parse(data.asof))
console.log('Arena',data.arena.models.length,data.arena.ok?'updated':'cached')
console.log(data.reports.map(r=>r.key+' '+r.count+(r.ok?'':' cached')).join(', '))
await writeFile(dest+'.tmp','window.SNAPSHOT='+JSON.stringify(data))
await rename(dest+'.tmp',dest)
