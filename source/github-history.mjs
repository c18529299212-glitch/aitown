// Node-only bridge. Read immutable completed captures, never editorial candidates,
// the Horizon feed, cached fallback rows, or another batch's inherited history.
import {createHash} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {githubSample} from './worker/collect.mjs'

const queue=fileURLToPath(new URL('../newsroom/local/queue/',import.meta.url))
const read=async p=>JSON.parse(await readFile(p,'utf8'))
const hour=3600000

export async function withGithubHistory(base,now,root=queue){
 const history=[...(base.history||[])]
 let entries
 try{entries=await readdir(root,{withFileTypes:true})}
 catch(e){if(e.code==='ENOENT')return base;throw e}
 for(const entry of entries){
  const run=entry.name
  if(!entry.isDirectory()||!/^20\d\d-\d\d-\d\d-(08|14|20)$/.test(run))continue
  const slot=run.slice(-2)
  const start=Date.parse(run.slice(0,10)+'T'+slot+':00:00+08:00')
  const end=start+(slot==='20'?4:6)*hour
  if(!(start<now&&end>now-72*hour))continue
  try{
   const m=await read(join(root,run,'manifest.json'))
   if(m.mode!=='scheduled'||m.slot!==slot||m.run!==run||
      m.status!==(slot==='14'?'CANDIDATES_ONLY':'DRAFT_REVIEW_REQUIRED'))continue
   const captured=Date.parse(m.primaryCaptured),began=Date.parse(m.asof)
   if(!(began>=start&&began<end&&captured>=start&&captured<end&&Math.abs(captured-began)<300000&&
        captured<now&&captured>now-72*hour))continue
   const data=await read(join(root,run,'capture.json'))
   const digest=createHash('sha256').update(JSON.stringify(data)).digest('hex')
   if(digest!==m.artifacts?.capture||data.primary?.asof!==m.primaryCaptured)throw Error('Invalid capture')
   if(m.failures?.some(key=>key==='launch'||key==='repos'))continue
   const sample=githubSample(data.primary)
   if(sample)history.push(sample)
  }catch{console.warn('Skipped invalid GitHub history:',run)}
 }
 return {...base,history}
}
