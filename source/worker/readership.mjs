// Keep aggregate dimensions, hourly browser membership, and anonymous retry receipts separate.
const readershipDay=now=>new Date(now+28800000).toISOString().slice(0,10)
let pageNames
function visitPage(article,section){
 if(!pageNames){
  const seed=readingData()
  pageNames=new Set([...baseData.news,...baseData.archive,...seed.voices,...baseData.editions,
   ...baseData.trending,...baseData.repos,...baseData.launch,...baseData.models,...seed.media].map(readingPath))
  for(const t of topicList(baseData))pageNames.add(t.key)
 }
 if(article&&pageNames.has(article))return article
 const sections=['home','pulse','editions','github','models','arena','resets','topics','subscribe','api','reader','story','voice','model','project','topic']
 return sections.includes(section)?'#'+section:'other'
}
const visitTypes=['view','exposure','click','read']
const visitToken=value=>typeof value==='string'&&/^[0-9a-f]{32}$/.test(value)
function trafficClass(req){
 const ua=req.headers.get('user-agent')||'',bot=req.cf?.botManagement
 if(bot?.verifiedBot)return 'confirmed_bot'
 if((Number.isFinite(bot?.score)&&bot.score<30)||!/Mozilla\//i.test(ua)||
    /bot|crawl|spider|headless|automated|lighthouse|playwright|puppeteer|selenium|webpagetest|pagespeed|preview|monitor|scanner|slurp|facebookexternalhit/i.test(ua))return 'suspected_bot'
 return 'eligible'
}
async function recordVisit(req,env){
 const empty=status=>new Response(null,{status})
 if(req.method!=='POST')return empty(404)
 const url=new URL(req.url),h=req.headers
 if(h.get('origin')!==url.origin)return empty(403)
 if(h.get('x-aitown-internal')==='1'||url.searchParams.get('aitown_internal')==='1'||
    /(?:^|;\s*)__Host-aitown-exclude=1(?:;|$)/.test(h.get('cookie')||'')||
    /\b(?:prefetch|prerender)\b/i.test((h.get('sec-purpose')||'')+' '+(h.get('purpose')||''))||
    h.get('dnt')==='1'||h.get('sec-gpc')==='1')return empty(204)
 if(Number(h.get('content-length'))>2048)return empty(413)
 let data
 try{
  const reader=req.body?.getReader()
  if(!reader)return empty(400)
  const decoder=new TextDecoder()
  let size=0,text=''
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   size+=value.byteLength
   if(size>2048){await reader.cancel();return empty(413)}
   text+=decoder.decode(value,{stream:true})
  }
  data=JSON.parse(text+decoder.decode())
 }catch{return empty(400)}
 const kind=data?.kind??'view'
 if(!data||!visitTypes.includes(kind)||!visitToken(data.id)||
    (data.event!==undefined&&!visitToken(data.event))||
    !['en','zh'].includes(data.lang)||typeof data.article!=='string'||typeof data.source!=='string'||
    data.article.length>512||data.source.length>253)return empty(400)
 const page=visitPage(data.article,data.section)
 const referral=kind!=='view'
 if(referral&&(!data.event||!page.startsWith('news/')||typeof data.from!=='string'||
    !data.from.startsWith('news/')||!pageNames.has(data.from)||data.from===page))return empty(400)
 const now=Date.now(),day=readershipDay(now),cutoff=readershipDay(now-29*86400000)
 const hour=new Date(now+28800000).getUTCHours(),classification=trafficClass(req)
 if(referral&&classification!=='eligible')return empty(204)
 const source=/^(?=.{1,100}$)(?:[a-z0-9-]+\.)+[a-z]{2,24}$/.test(data.source)?data.source:
  data.internal===true?'onsite':'direct'
 const code=req.cf?.country||''
 const country=/^[A-Z]{2}$/.test(code)?code:'XX'
 try{
  const db=env.READERSHIP
  if(!db)return empty(503)
  const event=data.event||crypto.randomUUID().replaceAll('-',''),write=crypto.randomUUID()
  // Every statement runs in the same D1 batch transaction. Only the winner of
  // the receipt insert has the write marker, including under concurrent retries.
  const guard=' WHERE EXISTS(SELECT 1 FROM readership_receipts WHERE day=? AND kind=? AND event=? AND writer=?)'
  const guarded=(sql,args=[],suffix='')=>db.prepare(sql+guard+suffix).bind(...args,day,kind,event,write)
  const statements=['readership','readership_hourly','readership_hourly_browsers','readership_receipts'].map(table=>
   db.prepare('DELETE FROM '+table+' WHERE day < ?').bind(cutoff))
  const receipt='INSERT OR IGNORE INTO readership_receipts SELECT ?,?,?,?'
  statements.push(kind==='read'
   ?db.prepare(receipt+" WHERE EXISTS(SELECT 1 FROM readership_receipts WHERE kind='click' AND event=?)").bind(day,kind,event,write,event)
   :db.prepare(receipt).bind(day,kind,event,write))
  {
   const dimension=referral?kind:classification
   const label=referral?data.from+' > '+page:'all'
   statements.push(guarded('INSERT INTO readership_hourly(day,hour,dimension,label,n) SELECT ?,?,?,?,1',
    [day,hour,dimension,label],' ON CONFLICT(day,hour,dimension,label) DO UPDATE SET n=n+1'))
  }
  if(!referral&&classification==='eligible'){
   statements.push(guarded('INSERT OR IGNORE INTO readership_hourly_browsers SELECT ?,?,?',[day,hour,data.id]))
   statements.push(guarded("INSERT OR IGNORE INTO readership(day,dimension,label) SELECT ?,'browser',?",[day,data.id]))
   for(const [dimension,label] of [['page',page],['language',data.lang],['country',country],['source',source]]){
    statements.push(guarded('INSERT INTO readership(day,dimension,label) SELECT ?,?,?',[day,dimension,label],
     ' ON CONFLICT(day,dimension,label) DO UPDATE SET n=n+1'))
   }
  }
  const result=await db.batch(statements)
  return empty(result.every(x=>x.success)?204:503)
 }catch{return empty(503)}
}
