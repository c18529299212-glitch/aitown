import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

export const groups={
 OpenAI:['thsottiaux','sama','OpenAI','OpenAIDevs','ChatGPT'],
 Claude:['bcherny','AnthropicAI','claudeai','ClaudeDevs'],
 Google:['joshwoodward','demishassabis','GeminiApp','GoogleDeepMind','antigravity','_mohansolo'],
 Grok:['elonmusk','xai','grok','bot','alexmichael']
}
const keywords={
 OpenAI:'(Codex OR ChatGPT) (reset OR banked OR "usage limit")',
 Claude:'("Claude Code" OR Claude) (reset OR quota OR "usage limit")',
 Google:'(Gemini OR Antigravity OR Flow) (quota OR reset OR "usage limit")',
 Grok:'(Grok OR "Grok Bot") (reset OR quota OR "usage limit")'
}
const sections=['posts','replies','quotes']
const post=/^https:\/\/(?:www\.)?(?:x|twitter)\.com\/([\w]{1,15})\/status\/(\d{14,22})(?:[/?#].*)?$/i
function parse(url){
 const match=typeof url==='string' && post.exec(url)
 return match?{account:match[1].toLowerCase(),id:match[2],url:'https://x.com/'+match[1]+'/status/'+match[2]}:null
}
const date=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value)

export function evaluate({since,until,receipts=[],searches={},lists={},heartbeat}){
 if(!date(since)||!date(until)||since>=until)throw Error('Expected ISO dates and an exclusive end date')
 const verified=new Set()
 for(const receipt of receipts){
  if(receipt.coverage!=='explicit-posts-only')throw Error('Unexpected receipt coverage')
  for(const row of receipt.result){
   const link=parse(row.input)
   if(link&&row.status==='verified-post')verified.add(link.account+'/'+link.id)
  }
 }
 const accounts=[]
 const candidates=new Map()
 for(const [provider,handles] of Object.entries(groups)){
  for(const handle of handles){
   const account=handle.toLowerCase()
   const search=searches[account]
   const state=search?.state||'not-attempted'
   if(!['ok','failed','not-attempted'].includes(state))throw Error('Invalid search state for '+handle)
   const hits=new Map()
   if(state==='ok'){
    for(const url of search.urls||[]){
     const link=parse(url)
     if(link?.account===account)hits.set(link.id,link.url)
    }
   }
   for(const [id,url] of hits)if(!verified.has(account+'/'+id))candidates.set(account+'/'+id,url)
   const gaps=sections.filter(section=>{
    const list=lists[account]?.[section]
    return !(list?.complete===true&&list.since===since&&list.until===until&&typeof list.evidence==='string'&&list.evidence.trim())
   })
   const alerts=[]
   if(state==='failed')alerts.push('search-transport-failed')
   if(state==='not-attempted')alerts.push('search-not-attempted')
   if(gaps.length)alerts.push('list-coverage-incomplete')
   const known=[...verified].filter(key=>key.startsWith(account+'/')).length
   accounts.push({handle,provider,query:'site:x.com/'+handle+'/status '+keywords[provider]+' after:'+since+' before:'+until,
    knownLinksVerified:known,searchState:state,searchHits:hits.size,
    gapReason:gaps.length?(lists[account]?.reason||'No timestamped complete list evidence for the requested range'):null,
    gaps,alerts})
  }
 }
 const receiptForHeartbeat=heartbeat?.startedAt&&receipts.some(receipt=>receipt.result.some(row=>{
  const attempted=Date.parse(row.attemptedAt)
  return attempted>=Date.parse(heartbeat.startedAt)&&attempted<=Date.parse(heartbeat.checkedAt)
 }))
 const heartbeatAlert=heartbeat&&Date.parse(heartbeat.checkedAt)>=Date.parse(heartbeat.deadline)
  ?(!heartbeat.startedAt?'heartbeat-not-started':!heartbeat.completedAt?'heartbeat-incomplete':
    !receiptForHeartbeat?'post-receipt-missing':null):null
 return {since,until,accounts,candidates:[...candidates.values()],heartbeatAlert,
  incomplete:accounts.filter(row=>row.alerts.length).length}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const input=JSON.parse(readFileSync(process.argv[2],'utf8'))
 const result=evaluate(input)
 console.log(JSON.stringify(result,null,2))
 if(result.incomplete||result.heartbeatAlert)process.exitCode=2
}
