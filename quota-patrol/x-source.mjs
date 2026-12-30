import {readFile, writeFile, mkdir, link, unlink, mkdtemp} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {archiveReceipt, settle} from './settle.mjs'

const statusPattern=/^https:\/\/x\.com\/([\w]{1,15})\/status\/(\d{14,22})(?:[?#].*)?$/i
const accountPattern=/^https:\/\/x\.com\/([\w]{1,15})\/?$/i
const embedEndpoint='https://publish.x.com/oembed'
const digest=value=>createHash('sha256').update(value).digest('hex')
const transientCodes=new Set(['EAI_AGAIN','ECONNRESET','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET'])
const networkCode=error=>{
 const code=error?.cause?.code || error?.code
 return typeof code==='string' && /^[A-Z][A-Z0-9_]{1,39}$/.test(code)?code:''
}
async function requestEmbed(endpoint,fetcher){
 for(let attempt=0;attempt<2;attempt++){
  try{return await fetcher(endpoint,{redirect:'error',signal:AbortSignal.timeout(12000)})}
  catch(error){
   const code=networkCode(error)
   if(attempt===0&&transientCodes.has(code)){
    await new Promise(resolve=>setTimeout(resolve,300))
    continue
   }
   throw Error(code?'X embed request failed ('+code+')':String(error?.message || 'X embed request failed'),{cause:error})
  }
 }
}

export async function verifyPost(input, fetcher=fetch){
 const match=statusPattern.exec(input)
 if(!match) throw Error('Expected an X post URL')
 const [,handle,id]=match
 const endpoint=new URL(embedEndpoint)
 endpoint.search=new URLSearchParams({url:'https://x.com/'+handle+'/status/'+id,omit_script:'true'})
 const response=await requestEmbed(endpoint,fetcher)
 if(!response.ok) throw Error('HTTP '+response.status)
 const {url,author_url,html}=await response.json()
 const canonical=statusPattern.exec(url)
 const author=accountPattern.exec(author_url)
 if(!canonical || canonical[2]!==id || !author ||
    canonical[1].toLowerCase()!==handle.toLowerCase() || author[1].toLowerCase()!==handle.toLowerCase()){
  throw Error('Canonical post or author mismatch: '+(canonical?.[1]||'unavailable'))
 }
 const body=typeof html==='string' && html.match(/<p\b[^>]*>([\s\S]+?)<\/p>/i)?.[1]
 if(!body?.replace(/<[^>]*>/g,'').trim()) throw Error('Original post text unavailable')
 // Store source HTML as escaped JSON, never render it.
 return {url:'https://x.com/'+canonical[1]+'/status/'+id,author:author[1],html,sha256:digest(html)}
}

export async function checkPosts(inputs, logDir, fetcher=fetch){
 const records=new Map()
 for(const input of inputs){
  const match=statusPattern.exec(input)
  if(!match) throw Error('Expected an X post URL: '+input)
  // Retain distinct claimed authors until X adjudicates each attribution.
  records.set(match[1].toLowerCase()+'/'+match[2],'https://x.com/'+match[1]+'/status/'+match[2])
 }
 const evidenceDir=join(logDir,'evidence')
 await mkdir(evidenceDir,{recursive:true,mode:0o700})
 const runDir=await mkdtemp(join(logDir,'run-'))
 const result=[]
 for(const input of records.values()){
  const attemptedAt=new Date().toISOString()
  try{
   const post=await verifyPost(input,fetcher)
   const artifact=join('evidence',post.sha256+'.json')
   const temporary=join(runDir,post.sha256+'.tmp')
   const saved=JSON.stringify(post,null,2)+'\n'
   await writeFile(temporary,saved,{flag:'wx',mode:0o600})
   try{await link(temporary,join(logDir,artifact))}
   catch(error){
    if(error.code!=='EEXIST' || await readFile(join(logDir,artifact),'utf8')!==saved)throw error
   }finally{await unlink(temporary)}
   result.push({input,attemptedAt,status:'verified-post',artifact})
  }catch(error){
   result.push({input,attemptedAt,status:'unverified',reason:error.message})
  }
 }
 const audit={coverage:'explicit-posts-only',result}
 await writeFile(join(runDir,'audit.json'),JSON.stringify(audit,null,2)+'\n',{flag:'wx',mode:0o600})
 return {runDir,...audit}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [logDir,...args]=process.argv.slice(2)
 const observation=args[0]==='--observation'?args.splice(0,2)[1]:undefined
 if(!logDir || !args.length) throw Error('Usage: node quota-patrol/x-source.mjs LOG_DIRECTORY [--observation FILE] X_POST_URL...')
 const inputs=args
 const receipt=await checkPosts(inputs,logDir)
 const coverage=await settle({observation,current:receipt})
 await writeFile(join(receipt.runDir,'coverage.json'),JSON.stringify(coverage,null,2)+'\n',{flag:'wx',mode:0o600})
 await archiveReceipt(receipt)
 console.log(JSON.stringify({...receipt,coverageFile:join(receipt.runDir,'coverage.json'),coverageAlerts:coverage.alerts},null,2))
 if(receipt.result.some(row=>row.status==='unverified')) process.exitCode=1
}
