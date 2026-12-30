import '../overseas/route-newsroom.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFile,writeFile} from 'node:fs/promises'
import {collect} from '../worker/collect.mjs'
import {collectArena} from '../worker/arena.mjs'
import {pending,keepArticles} from '../worker/editor.mjs'
import {readdir} from 'node:fs/promises'
import {withGithubHistory} from '../github-history.mjs'
const run=promisify(execFile)
const previous=JSON.parse((await readFile('build/audit/previous.js','utf8')).slice(16))
const dir='build/audit/latest/'
async function read(k,url){
 const file=dir+k
 try{return await readFile(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
 if(Date.now()-now>=300000)throw Error('Expired capture; cannot add fresh rows to an older cache')
 const {stdout}=await run('curl',['--proto','=https','--proto-redir','=https','-LfsS','--compressed','--max-time','24','--retry','1','--user-agent','Aitown/2.0',url],{maxBuffer:15*1024*1024})
 await writeFile(file,stdout)
 return stdout
}
const startFile=dir+'capture-time'
const existing=await readdir(dir)
if(!existing.length)await writeFile(startFile,String(Date.now()),{flag:'wx'})
else if(!existing.includes('capture-time'))throw Error('Cache has no capture time')
const now=Number(await readFile(startFile))
if(!Number.isSafeInteger(now)||now>Date.now()||now<Date.parse(previous.asof))throw Error('Invalid capture time')
const baseline=await withGithubHistory(previous,now)
const [d,arena]=await Promise.all([collect(baseline,read,now),collectArena(previous.arena,read,now)])
const data=keepArticles(previous,d)
data.arena=arena
const seeds={news:JSON.parse(await readFile('worker/news-seed.json','utf8')),guides:{}}
for(const k of ['models','projects','trending']){
 for(const id of Object.keys(JSON.parse((await readFile('dist/'+k+'.js','utf8')).replace(/^[^=]+=/,'').trim().replace(/;$/,''))))seeds.guides[(k==='models'?'https://huggingface.co/':'https://github.com/')+id]=true
}
const q=pending(data,seeds)
console.log(data.asof,'news',data.news.length,'failed',data.reports.filter(r=>!r.ok).map(r=>r.key),'price',arena.ok,arena.models.length,q.key,q.translate.length,q.projects.length)
await writeFile('build/audit/current.json',JSON.stringify(data))
await writeFile('build/audit/pending.json',JSON.stringify({q,seeds}))
