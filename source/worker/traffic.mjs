const trafficDay=(now=Date.now())=>new Date(now+28800000).toISOString().slice(0,10)
const trafficPrefix='traffic/v1/'
const blankStats=()=>({pv:0,visitors:{},sources:{},countries:{},articles:{}})
let articles
function trafficArticles(){
 if(!articles){
  const seed=readingData()
  articles=new Map([...baseData.news,...baseData.archive,...seed.voices,...baseData.editions,...baseData.trending,...baseData.repos,...baseData.launch,...baseData.models,...seed.media].map(x=>[readingPath(x),localizedPage(baseData,x,false,seed).title]))
  for(const item of topicList(baseData))articles.set(item.key,item.short[0])
 }
 return articles
}
function increment(map,k){map[k]=(Object.hasOwn(map,k)?map[k]:0)+1}
async function recordTraffic(req,env){
 const h=req.headers,ua=h.get('user-agent')||'',bot=req.cf?.botManagement
 const skip=()=>new Response(null,{status:204})
 if(req.method!=='POST'||h.get('origin')!==new URL(req.url).origin)return new Response(null,{status:403})
 if(h.get('dnt')==='1'||h.get('sec-gpc')==='1'||bot?.verifiedBot||bot?.score<30||
 !/Mozilla\//i.test(ua)||/bot|crawl|spider|headless|automated|lighthouse|preview|monitor|dataprovider|cms-checker|defaultsExposed|scanner|slurp|facebookexternalhit/i.test(ua))return skip()
 const v=await req.json()
 if(!v||!(/^[a-f0-9]{32}$/.test(v.id))||typeof v.id!=='string'||typeof v.article!=='string'||typeof v.source!=='string')return new Response(null,{status:400})
 const source=/^(?=.{1,100}$)(?:[a-z0-9-]+\.)+[a-z]{2,24}$/.test(v.source)?v.source:'direct'
 const code=req.cf?.country||h.get('cf-ipcountry')||''
 const country=/^[A-Z]{2}$/.test(code)&&!['XX','ZZ','EU','UN'].includes(code)?code:'XX'
 const day=trafficDay(),key=trafficPrefix+day,b=env.TRAFFIC
 if(!b)return new Response(null,{status:503})
 for(let i=0;i<6;i++){
  const old=await b.get(key),d=old?await old.json():blankStats()
  d.pv++
  // Flag a browser once per day if it viewed any page from outside mainland China.
  const outside=country!=='CN'&&country!=='XX'
  d.visitors[v.id]=outside?2:(d.visitors[v.id]||1)
  d.languages??={}
  increment(d.languages,['en','zh'].includes(v.lang)?v.lang:'unknown')
  increment(d.sources,Object.keys(d.sources).length>=500&&!Object.hasOwn(d.sources,source)?'other':source)
  increment(d.countries,country)
  if(v.article&&trafficArticles().has(v.article))increment(d.articles,v.article)
  if(await b.put(key,JSON.stringify(d),{onlyIf:old?{etagMatches:old.etag}:{etagDoesNotMatch:'*'}})){
   if(!old){
    const cutoff=trafficPrefix+trafficDay(Date.now()-29*86400000)
    const stale=(await b.list({prefix:trafficPrefix})).objects.filter(x=>x.key<cutoff).map(x=>x.key)
    if(stale.length)await b.delete(stale)
   }
   return skip()
  }
 }
 return new Response(null,{status:503})
}
async function trafficReport(req,env){
 if(req.method!=='GET'||!env.TRAFFIC_KEY||env.TRAFFIC_KEY.length<32||req.headers.get('authorization')!=='Bearer '+env.TRAFFIC_KEY)return new Response(null,{status:404})
 const day=new URL(req.url).searchParams.get('day')||trafficDay()
 if(!Array.from({length:30},(_,i)=>trafficDay(Date.now()-i*86400000)).includes(day))return json({error:'date'},400)
 if(!env.TRAFFIC)return new Response(null,{status:503})
 const obj=await env.TRAFFIC.get(trafficPrefix+day)
 const d=obj?await obj.json():blankStats()
 const rank=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,20)
 const unknown=d.countries.XX||0
 const overseasPV=d.pv-(d.countries.CN||0)-unknown
 const overseasUV=Object.values(d.visitors).filter(flag=>flag===2).length
 return json({day,overseasPV,overseasUV,unknown,languages:rank(d.languages||{}),pv:d.pv,uv:Object.keys(d.visitors).length,sources:rank(d.sources),countries:rank(d.countries),articles:rank(d.articles).map(([path,n])=>[trafficArticles().get(path)||path,n,path])})
}
