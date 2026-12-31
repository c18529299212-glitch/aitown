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
  const statements=[
   "CREATE TABLE IF NOT EXISTS readership(day TEXT NOT NULL,dimension TEXT NOT NULL CHECK(dimension IN ('browser','country','language','page','source')),label TEXT NOT NULL,n INTEGER NOT NULL DEFAULT 1,PRIMARY KEY(day,dimension,label)) WITHOUT ROWID",
   "CREATE TABLE IF NOT EXISTS readership_hourly(day TEXT NOT NULL,hour INTEGER NOT NULL CHECK(hour BETWEEN 0 AND 23),dimension TEXT NOT NULL CHECK(dimension IN ('eligible','suspected_bot','confirmed_bot','exposure','click','read')),label TEXT NOT NULL,n INTEGER NOT NULL DEFAULT 1,PRIMARY KEY(day,hour,dimension,label)) WITHOUT ROWID",
   'CREATE TABLE IF NOT EXISTS readership_hourly_browsers(day TEXT NOT NULL,hour INTEGER NOT NULL CHECK(hour BETWEEN 0 AND 23),browser TEXT NOT NULL,PRIMARY KEY(day,hour,browser)) WITHOUT ROWID',
   "CREATE TABLE IF NOT EXISTS readership_receipts(day TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('view','exposure','click','read')),event TEXT NOT NULL,writer TEXT NOT NULL,PRIMARY KEY(day,kind,event),UNIQUE(kind,event)) WITHOUT ROWID"
  ].map(sql=>db.prepare(sql))
  statements.push(...['readership','readership_hourly','readership_hourly_browsers','readership_receipts'].map(table=>
   db.prepare('DELETE FROM '+table+' WHERE day < ?').bind(cutoff)))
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
// Protected read-only traffic report. Requires STATS_KEY Worker secret (>=32 chars);
// without it the route is indistinguishable from a missing page.
async function readershipReport(req,env){
 const key=env.STATS_KEY
 if(req.method!=='GET'||!key||key.length<32||req.headers.get('authorization')!=='Bearer '+key)
  return new Response(null,{status:404})
 const db=env.READERSHIP
 if(!db)return new Response(null,{status:503})
 const url=new URL(req.url)
 const days=Math.min(30,Math.max(1,Number(url.searchParams.get('days'))||1))
 const today=readershipDay(Date.now())
 const from=readershipDay(Date.now()-(days-1)*86400000)
 try{
  const rows=(await db.prepare(
   "SELECT day,dimension,label,n FROM readership WHERE day>=? AND day<=? AND dimension!='browser' ORDER BY day,dimension,n DESC"
  ).bind(from,today).all()).results||[]
  const uvRows=(await db.prepare(
   "SELECT day,COUNT(*) AS uv FROM readership WHERE day>=? AND day<=? AND dimension='browser' GROUP BY day"
  ).bind(from,today).all()).results||[]
  const hourly=(await db.prepare(
   "SELECT day,hour,SUM(n) AS n FROM readership_hourly WHERE day>=? AND day<=? AND dimension='eligible' GROUP BY day,hour ORDER BY day,hour"
  ).bind(from,today).all()).results||[]
  const uv=Object.fromEntries(uvRows.map(r=>[r.day,r.uv]))
  const byDay={}
  for(const r of rows){
   const d=byDay[r.day]??={day:r.day,pv:0,uv:uv[r.day]||0,pages:[],sources:[],countries:[],languages:[]}
   if(r.dimension==='page'){d.pv+=r.n;if(d.pages.length<20)d.pages.push([r.label,r.n])}
   else if(r.dimension==='source'&&d.sources.length<20)d.sources.push([r.label,r.n])
   else if(r.dimension==='country'&&d.countries.length<20)d.countries.push([r.label,r.n])
   else if(r.dimension==='language')d.languages.push([r.label,r.n])
  }
  for(const day of Object.keys(uv))byDay[day]??={day,pv:0,uv:uv[day],pages:[],sources:[],countries:[],languages:[]}
  const hours={}
  for(const r of hourly)(hours[r.day]??=[]).push([r.hour,r.n])
  const report=Object.values(byDay).sort((a,b)=>a.day<b.day?-1:1)
   .map(d=>({...d,hourly:hours[d.day]||[]}))
  return json({from,to:today,days:report})
 }catch{return new Response(null,{status:503})}
}
