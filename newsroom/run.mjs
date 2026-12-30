import {readFileSync,writeFileSync,existsSync,mkdtempSync,renameSync,realpathSync,readdirSync} from 'node:fs'
import {join,dirname,basename,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {capture,previous} from './capture.mjs'
import {prepare,draft,validate} from './desk.mjs'

const read=p=>JSON.parse(readFileSync(p,'utf8'))
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const save=(folder,name,value)=>writeFileSync(join(folder,name+'.json'),JSON.stringify(value,null,2)+'\n',{flag:'wx'})
const beijing=at=>new Date(at+8*3600000).toISOString().slice(0,10)
const handoff={
  owner:'个人网站开发主 Bot',
  instructions:'Signalist/newsroom/README.md',
  steps:['先核当班失败与既有稿件，复用成功采集。旧桌面只读交还，不再跨会话发送或补投',
    '14 仅补采。08/20 用 manuscripts.py status 和 claim，认领后才更新 events.json 和增量稿',
    '核对历史 receipts.log，项目目录提交后由独立会话签收、分审，保留 CJ 最终发布确认'],
  orca:'Signalist/newsroom/local/manuscripts/<run>/，禁止自批、发布、发外部消息或重复制作'
}

// Observe the desktop's records on each call. A matching log line can still
// describe a failed delivery, so never turn it into an automatic acknowledgement.
function editorialEvidence(root) {
  const inbox=fileURLToPath(new URL('../editorial-inbox/',import.meta.url))
  if(!existsSync(inbox))return {warning:'Editorial inbox unavailable'}
  const batches=readdirSync(inbox).filter(f=>/^20\d\d-\d\d-\d\d-\d{4}\.md$/.test(f))
  const log=join(inbox,'receipts.log')
  const receipts=existsSync(log)?readFileSync(log,'utf8').split('\n'):[]
  const runs=readdirSync(root).filter(f=>/^20\d\d-\d\d-\d\d-(08|14|20)$/.test(f)).sort().slice(-6)
  return runs.map(run=>{
    const marker='<!-- newsroom '+run+' -->'
    const files=batches.filter(f=>f.startsWith(run.slice(0,10))&&readFileSync(join(inbox,f),'utf8').includes(marker))
    const receiptLines=receipts.flatMap((line,i)=>files.some(f=>line.startsWith(f+' |'))?[i+1]:[])
    return {run,marker,files,receiptLines}
  })
}

export function staged(root,run,mode) {
  const dir=join(root,run), m=read(join(dir,'manifest.json'))
  const slot=run.slice(-2)
  const file=name=>read(join(dir,name+'.json'))
  if(m.run!==run||m.slot!==slot||m.mode!==mode||hash(file('candidates'))!==m.candidateDigest)
    throw Error('Existing run inconsistent; preserve and inspect')
  if(slot!=='14'&&hash(file('draft'))!==m.draftDigest)throw Error('Existing draft changed; preserve it and use --check')
  for(const name of ['capture','shortlist',...(slot==='14'?[]:['evidence'])]){
    const data=file(name)
    // v1 batches predate these digests. Still require all files on disk.
    if(m.artifacts&&hash(data)!==m.artifacts[name])throw Error('Existing '+name+' changed; preserve and inspect')
  }
  return {...m,status:'ALREADY_STAGED',dir,handoff}
}

export function review(root,file,mode,slot) {
  const path=realpathSync(file), dir=dirname(path)
  if(dirname(dir)!==realpathSync(root)||!/^20\d\d-\d\d-\d\d-(08|20)$/.test(basename(dir)))throw Error('Use a copy inside its own AM/PM run directory')
  const manifest=read(join(dir,'manifest.json'))
  if(manifest.mode!==mode||manifest.run!==basename(dir)||slot!==manifest.slot)throw Error('Run mismatch')
  const records=read(join(dir,'candidates.json'))
  if(hash(records)!==manifest.candidateDigest)throw Error('Candidate file changed')
  const checked=validate(read(path),records,manifest.asof)
  const id='checked-'+hash(checked).slice(0,16)
  if(!existsSync(join(dir,id+'.json')))save(dir,id,checked)
  return {status:'STRUCTURE_VALID_REVIEW_REQUIRED',file:join(dir,id+'.json'),key:checked.key}
}

// Read sealed AM copies only. The automatic AM picks may differ from the edited issue.
export function morningItems(root,date){
  const run=date+'-08',desk=join(dirname(root),'manuscripts',run)
  if(!existsSync(desk))return []
  const rows=[]
  for(const name of readdirSync(desk).filter(n=>/^r[1-9]\d*$/.test(n))){
    const folder=join(desk,name),sub=read(join(folder,'submission.json'))
    for(const f of ['claim.json','briefing.json']){
      if(createHash('sha256').update(readFileSync(join(folder,f))).digest('hex')!==sub.files[f])
        throw Error('Changed morning packet')
    }
    const claim=read(join(folder,'claim.json')),issue=read(join(folder,'briefing.json'))
    if(claim.run!==run||'r'+claim.version!==name||issue.key!==date+'-am'||
       claim.manifest!==createHash('sha256').update(readFileSync(join(root,run,'manifest.json'))).digest('hex'))
      throw Error('Morning packet mismatch')
    rows.push(...issue.items)
  }
  return rows
}

export async function execute({root,now,slot,mode,collect=capture,base,clock=Date.now}) {
  const at=Date.parse(now),date=beijing(at),run=date+'-'+slot
  const shift=+new Date(date+'T'+slot+':00:00+08:00')
  const end=shift+(slot==='20'?4:6)*3600000
  if(!['08','14','20'].includes(slot)||!['test','replay','scheduled'].includes(mode))throw Error('Invalid mode or shift')
  if(mode==='scheduled'&&(at<shift||at>=end||Math.abs(at-clock())>60000))throw Error('Wrong Beijing shift')
  const dir=join(root,run)
  if(existsSync(dir))return staged(root,run,mode)
  const key=slot==='14'?null:date+(slot==='08'?'-am':'-pm')
  if(mode==='scheduled'&&key&&base.editions.some(e=>e.key===key))throw Error('Existing edition in site baseline. No overwrite.')
  const work=mkdtempSync(join(root,'.pending-'+run+'-'))
  try{
    const data=await collect(work,base)
    save(work,'capture',data)
    const earlier=(hour,file)=>{
      const p=join(root,date+'-'+hour)
      if(!existsSync(p))return []
      const m=read(join(p,'manifest.json')),rows=read(join(p,file+'.json'))
      if(m.mode!==mode||m.run!==date+'-'+hour||hash(rows)!==(file==='draft'?m.draftDigest:m.candidateDigest))throw Error('Invalid earlier batch')
      return rows
    }
    const noon=slot==='20'?earlier('14','candidates'):[]
    const morning=slot==='20'?[...(earlier('08','draft').items||[]),...(mode==='scheduled'?morningItems(root,date):[])]:[]
    const {primary,h}=data
    const {records,ranked,current,ok,usableH}=prepare(data,base,at,noon)
    save(work,'candidates',records)
    const shortlist={captured:h.captured,groups:ranked}
    save(work,'shortlist',shortlist)
    const artifacts={capture:hash(data),shortlist:hash(shortlist)}
    const asof=new Date(mode==='scheduled'?at:shift).toISOString()
    const failures=primary.reports.filter(r=>!r.ok).map(r=>r.key)
    if(ok.length===0)failures.push('primary unavailable')
    const feeds={}
    for(const k of ['github','google','hn','reddit']){
      const f=h.feeds[k]
      feeds[k]={status:usableH&&f?f.status:'unavailable',count:f?.items.length||0}
      if(feeds[k].status!=='success')failures.push('Horizon/'+k)
    }
    const issue=key?draft(records,base,asof,[...morning,...(base.editions[0]?.items||[])]):null
    if(issue){
      if(issue.key!==key)throw Error('Wrong issue date')
      const selected=issue.items.map(i=>records.find(r=>r.url===i.url))
      if(selected.every(x=>x.carried))throw Error('No current material for this issue')
      save(work,'draft',issue)
      save(work,'evidence',selected)
      artifacts.evidence=hash(selected)
    }
    const manifest={mode,run,slot,asof,key,artifacts,handoff,status:key?'DRAFT_REVIEW_REQUIRED':'CANDIDATES_ONLY',
      primaryCaptured:primary.asof,primaryOK:ok.length,horizonCaptured:h.captured,feeds,
      failures,clusters:ranked.length,current,noonInput:noon.length,noonAdditional:records.length-current,
      candidates:records.length,candidateDigest:hash(records),draftDigest:issue?hash(issue):null,
      horizonInDraft:issue?.items.filter(i=>records.find(x=>x.url===i.url).via.includes('Horizon')).length||0}
    if(mode==='scheduled'&&clock()>=end)throw Error('Shift ended during capture. No carry-over.')
    save(work,'manifest',manifest)
    renameSync(work,dir)
    return {...manifest,dir}
  }catch(error){
    save(work,'failed',{run,mode,error:error.message})
    throw Error(error.message+' Evidence: '+work)
  }
}

if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [root,now,slot,mode,file,reuseOnly]=process.argv.slice(2)
  if(!root||!existsSync(root)||!process.env.AITOWN_LOCKED)throw Error('Use run.py')
  try {
    let result
    if(file)result=review(root,file,mode,slot)
    else if(reuseOnly)result=staged(root,reuseOnly,mode)
    else {
      const run=beijing(Date.parse(now))+'-'+slot
      if(mode!=='replay'&&existsSync(join(root,run)))result=staged(root,run,mode)
      else {
        const base=await previous()
        const replay=mode==='replay'?read(new URL('../source/build/audit/horizon.json',import.meta.url)):null
        result=await execute({root,now:replay?base.asof:now,slot,mode,base,
          collect:replay?async()=>({primary:base,h:replay}):capture})
      }
    }
    if(mode==='scheduled'&&!file){
      result.projectDesk={run:result.run,dir:join(dirname(root),'manuscripts',result.run),
        action:process.env.CODEX_THREAD_ID===(process.env.AITOWN_LEGACY_THREAD||'__disabled__')?'DESKTOP_READ_ONLY':
               result.slot==='14'?'CANDIDATES_ONLY':'CHECK_AND_CLAIM'}
      try{result.editorialEvidence=editorialEvidence(root)}
      catch{result.editorialEvidence={warning:'Check editorial-inbox and receipts.log manually'}}
    }
    console.log(JSON.stringify(result,null,2))
  } catch(error){console.error(error.message);process.exitCode=1}
}
