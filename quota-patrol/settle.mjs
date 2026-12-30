import {readFile, readdir, writeFile, mkdir, mkdtemp} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {evaluate} from './discovery.mjs'

const reports=fileURLToPath(new URL('../reports/',import.meta.url))
export const localReceipts=join(reports,'quota-patrol-local')
const history=[join(reports,'quota-patrol-1228/evidence-runs'),join(reports,'quota-patrol-1915-1228'),localReceipts]
const readJson=async path=>JSON.parse(await readFile(path,'utf8'))

export async function archiveReceipt(receipt, root=localReceipts){
 await mkdir(root,{recursive:true,mode:0o700})
 const dir=await mkdtemp(join(root,'run-'))
 await writeFile(join(dir,'audit.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx',mode:0o600})
}
// A persistent coverage gap is visible once per heartbeat, even with no news.
export function coverageNotice(accounts, alerts, previousIncomplete=false){
 const gaps=accounts.filter(row=>row.gaps.length).map(({handle,gaps})=>({handle,gaps}))
 const reasons=[...new Set(alerts)].sort()
 const recovered=previousIncomplete===true&&!reasons.length&&!gaps.length
 return {decision:reasons.length||gaps.length||recovered?'NOTIFY':null,gaps,reasons,recovered}
}

export async function settle({observation,roots=history,current,now=new Date()}={}){
 const unusable=[]
 const receipts=current?[current]:[]
 for(const root of new Set(roots)){
  let entries
  try{entries=await readdir(root,{withFileTypes:true})}
  catch(error){if(error.code!=='ENOENT')unusable.push('receipt directory unreadable');continue}
  for(const entry of entries.filter(row=>row.isDirectory()&&row.name.startsWith('run-'))){
   const file=join(root,entry.name,'audit.json')
   try{
    const receipt=await readJson(file)
    if(receipt.coverage!=='explicit-posts-only'||!Array.isArray(receipt.result)||
       receipt.result.some(row=>!row||typeof row.input!=='string'||!['unverified','verified-post'].includes(row.status))){
     throw Error('Invalid receipt')
    }
    receipts.push(receipt)
   }catch{
    unusable.push(entry.name+'/audit.json')
   }
  }
 }
 const until=new Date(now.getTime()+86400000).toISOString().slice(0,10)
 const since=new Date(now.getTime()-9*86400000).toISOString().slice(0,10)
 let input={},browser='unknown',previousIncomplete=false
 if(observation){
  try{
   const data=await readJson(observation)
   if(typeof data!=='object'||!data||Array.isArray(data))throw Error('Invalid observation')
   browser=['available','unavailable'].includes(data.browser)?data.browser:'unknown'
   previousIncomplete=data.previousIncomplete===true
   input={since:data.since??since,until:data.until??until,searches:data.searches,lists:data.lists,heartbeat:data.heartbeat}
  }catch{unusable.push('observation unreadable')}
 }
 let coverage
 try{coverage=evaluate({since,until,...input,receipts})}
 catch{
  unusable.push('observation invalid')
  browser='unknown'
  coverage=evaluate({since,until,receipts})
 }
 const alerts=[]
 if(browser!=='available')alerts.push(browser==='unavailable'?'browser-unavailable':'browser-coverage-unconfirmed')
 if(coverage.accounts.some(row=>row.gaps.length))alerts.push('list-receipts-incomplete')
 if(coverage.accounts.some(row=>row.alerts.includes('search-not-attempted')))alerts.push('search-not-observed')
 if(coverage.accounts.some(row=>row.alerts.includes('search-transport-failed')))alerts.push('search-transport-failed')
 if(unusable.length)alerts.push('receipt-unreadable')
 if(coverage.heartbeatAlert)alerts.push(coverage.heartbeatAlert)
 if(current?.result.some(row=>row.status==='unverified'))alerts.push('post-verification-failed')
 return {...coverage,browser,alerts,unusable,coverageNotice:coverageNotice(coverage.accounts,alerts,previousIncomplete)}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [observation,...roots]=process.argv.slice(2)
 const result=await settle({observation:observation==='-'?undefined:observation,roots:roots.length?roots:undefined})
 console.log(JSON.stringify(result,null,2))
 if(result.alerts.length)process.exitCode=2
}
