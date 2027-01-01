const DAY=86400000
const clean = (s='',n=280)=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&(#x?[0-9a-f]+|amp|quot|apos|lt|gt|nbsp);/gi,(_,k)=>k[0]==='#'?String.fromCodePoint(Math.min(1114111,Number(k.slice(1).replace(/^x/i,'0x'))||32)):({amp:'&',apos:"'",quot:'"',lt:'<',gt:'>',nbsp:' '})[k]||' ').replace(/\s+/g,' ').trim().slice(0,n)
const address=s=>{try{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password)return '';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_'))u.searchParams.delete(k);u.hash='';return u.href}catch{return ''}}
const validName=s=>/^[\w.-]+\/[\w.-]+$/.test(s)
const ai=/\b(ai|llms?|agents?|superintelligen\w*|claude|anthropic|chatgpt|openai|transformers?|deepseek|copilot|gemini|gpt|inference|robotics?|models?|gpu|coding|language model|diffusion|nvidia|neural)\b/i
function rss(text,source,kind,filter=false){
 const rows=[]
 for(const [,item] of text.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi)){
  const field=t=>item.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>','i'))?.[1]||''
  const title=clean(field('title')),url=address(clean(field('link')||item.match(/<link[^>]+href="([^"]+)"/)?.[1],1200))
  const time=Date.parse(field('pubDate')||field('published')||field('updated'))
  if(!url||title.length<3||!Number.isFinite(time)||filter&&!ai.test(title))continue
  const id=new URL(url).pathname.split('/').filter(Boolean).pop()
  const summary=clean(field('description')||field('summary')||field('content'),240)
  rows.push({title,url,id,source,time:new Date(time).toISOString(),summary:summary===title?'':summary,kind})
  if(rows.length>= (['openai.com','huggingface.co','deepmind.google'].includes(new URL(url).hostname)?18:8))break
 }
 return rows
}
function anthropic(s){
 const out=[]
 for(const block of s.split('<time>').slice(1,9)){
  const t=Date.parse(block.split('</time>')[0]+' 00:00 UTC')
  const href=block.match(/href="(\/[^"]+)"/)?.[1], title=clean(block.match(/<h[23][^>]*>([\s\S]+?)<\/h[23]>/)?.[1]||block.match(/<img alt="([^"]+)"/)?.[1])
  if(!href||!title||!Number.isFinite(t)||/^\/news\/(announcements|policy|research|product|company)$/.test(href)||out.some(x=>x.title===title))continue
  const url=address('https://www.anthropic.com'+href)
  if(url)out.push({id:href.split('/').pop(),title,url,source:'Anthropic',kind:'company',time:new Date(t).toISOString(),summary:clean(block.match(/<p[^>]*>([\s\S]+?)<\/p>/)?.[1])})
 }
 return out
}
function github(data){
 const response=JSON.parse(data)
 if(response.incomplete_results)return []
 return response.items.filter(p=>validName(p.full_name)&&Number.isSafeInteger(p.stargazers_count)&&p.stargazers_count>=0).map(p=>({
  repoId:p.id,
  title:p.full_name,url:'https://github.com/'+p.full_name,stars:p.stargazers_count,lang:p.language||'',created:p.created_at.slice(0,10),
  pushed:p.pushed_at?.slice(0,10),forks:p.forks_count,license:p.license?.spdx_id,tags:p.topics?.slice(0,6),desc:clean(p.description)
 })).sort((a,b)=>b.stars-a.stars)
}
function trending(data){
 const items=[]
 for(const [block] of data.matchAll(/<article\b[\s\S]*?<\/article>/g)){
  const title=block.match(/href="\/([\w.-]+\/[\w.-]+)\/stargazers"/)?.[1]
  const count=path=>Number(clean(block.match(new RegExp('/'+path+'"[^>]*>([\\s\\S]*?)</a>'))?.[1]).replaceAll(',',''))
  const today=block.match(/([\d,]+) stars? today/i)?.[1]
  if(!title||!today||!count('stargazers'))continue
  items.push({title,url:'https://github.com/'+title,desc:clean(block.match(/<p\s[^>]*>([\s\S]*?)<\/p>/)?.[1]),today:Number(today.replaceAll(',','')),lang:clean(block.match(/itemprop="programmingLanguage">([^<]+)</)?.[1]),stars:count('stargazers'),forks:count('forks')})
 }
 // P0-01: the board is titled by stars gained today, so store it that way.
 return items.sort((a,b)=>b.today-a.today||b.stars-a.stars||a.title.localeCompare(b.title,'en'))
}
function models(data){
 return JSON.parse(data).filter(m=>validName(m.id)&&m.pipeline_tag==='text-generation').map(m=>{
  const fields=m.tags||[]
  return {title:m.id,url:'https://huggingface.co/'+m.id,created:m.createdAt.slice(0,10),downloads:m.downloads,likes:m.likes,score:m.trendingScore,
   license:fields.find(t=>t.startsWith('license:'))?.slice(8),baseModel:fields.filter(t=>t.startsWith('base_model:')).map(t=>t.split(':').pop()).find(validName),library:m.library_name,
   tags:fields.filter(t=>/^(safetensors|transformers|gguf|.*[fp]\d+|moe|mixture-of-experts|reasoning|agentic-coding|tool-use|conversational|custom_code|code|math|distilled|text-generation)$/i.test(t)).slice(0,8)}
 // P0-01: sample is HF trending top 30; the downloads board orders it by downloads.
 }).sort((a,b)=>(b.downloads??-1)-(a.downloads??-1)||a.title.localeCompare(b.title,'en'))
}
function community(data,now){
 return JSON.parse(data).hits.filter(x=>/^\d+$/.test(x.objectID)&&Date.parse(x.created_at)>=now-7*DAY&&x.points>0&&ai.test(x.title)).map(x=>({
  id:'hn-'+x.objectID,title:clean(x.title),source:'Hacker News',points:x.points,comments:x.num_comments||0,time:x.created_at,
  url:'https://news.ycombinator.com/item?id='+x.objectID,original:address(x.url),kind:'community'
 }))
}
export function sources(now){
 const since=new Date(now-90*DAY).toISOString().slice(0,10)
 const git='https://api.github.com/search/repositories?q=topic:llm',order='&sort=stars&order=desc&per_page=30'
 const list=[
 ['repos','GitHub · LLM',git+order,github],
 ['launch','GitHub · 90d',git+'+created:%3E'+since+order,github],
 ['models','Hugging Face · Models','https://huggingface.co/api/models?pipeline_tag=text-generation&sort=trendingScore&limit=30',models],
 ['trending','GitHub Trending','https://github.com/trending?since=daily',trending],
 ['hn','Hacker News · AI','https://hn.algolia.com/api/v1/search?query=AI&tags=story&numericFilters=created_at_i%3E'+Math.floor((now-7*DAY)/1000)+'&hitsPerPage=60',s=>community(s,now)],
 ['hn3','Hacker News · Front','https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=50',s=>community(s,now)],
 ['anthropic','Anthropic','https://www.anthropic.com/news',anthropic]
 ]
 for(const [key,name,url,kind='company',filter=false] of [
  ['techcrunch','TechCrunch','https://techcrunch.com/category/artificial-intelligence/feed/','media'],
  ['verge','The Verge','https://www.theverge.com/rss/ai-artificial-intelligence/index.xml','media'],
  ['wired','WIRED','https://www.wired.com/feed/tag/ai/latest/rss','media'],
  ['ars','Ars Technica','https://arstechnica.com/ai/feed/','media'],
  ['openai','OpenAI','https://openai.com/news/rss.xml'],
  ['deepmind','Google DeepMind','https://deepmind.google/blog/rss.xml'],
  ['hf','Hugging Face','https://huggingface.co/blog/feed.xml'],
  ['nvidia','NVIDIA','https://blogs.nvidia.com/feed/','company',true],
  ['microsoft','Microsoft Research','https://www.microsoft.com/en-us/research/feed/','company',true],
  ['github','GitHub Blog','https://github.blog/ai-and-ml/feed/','company',true],
  ['google','Google','https://blog.google/technology/ai/rss/'],
  ['lex','Lex Fridman','https://lexfridman.com/feed/podcast/','interview',true],
  ['latent','Latent Space','https://www.latent.space/feed','post'],
  ['dw','Dwarkesh Patel','https://www.dwarkesh.com/feed','interview',true],
  ['sam','Sam Altman','https://blog.samaltman.com/posts.atom','post'],
  ['simon','Simon Willison','https://simonwillison.net/atom/everything/','post',true]
 ])list.push([key,name,url,text=>rss(text,name,kind,filter)])
 return list
}
const boards=['repos','launch','models','trending']
export function retain(previous,data,now){
 const entries=s=>[...s.repos,...s.launch,...s.trending,...s.models,...s.news]
 const live=new Set(entries(data).map(x=>x.url))
 const byUrl=new Map()
 for(const x of [...(previous.archive||[]),...entries(previous)]){
  if(live.has(x.url))continue
  const lastSeen=x.lastSeen||previous.asof
  if(now-Date.parse(lastSeen)<=30*DAY)byUrl.set(x.url,{...x,lastSeen})
 }
 const saved=Array.from(byUrl.values()).sort((a,b)=>b.lastSeen.localeCompare(a.lastSeen))
 return [...saved.filter(x=>!x.source).slice(0,1000),...saved.filter(x=>x.source).slice(0,900)]
}
// Preserve the existing [Unix seconds, stars by full_name] shape for old
// captures. New ones keep millisecond precision and GitHub's stable numeric IDs.
const validStars=n=>Number.isSafeInteger(n)&&n>=0
const validRepoId=id=>Number.isSafeInteger(id)&&id>0
function uniqueRepos(rows){
 const names=new Set(),ids=new Set()
 return rows.filter(x=>{
  const key=x.title.toLowerCase()
  if(names.has(key)||ids.has(x.repoId))return false
  names.add(key)
  if(validRepoId(x.repoId))ids.add(x.repoId)
  return true
 })
}
export function githubSample(data){
 const time=Date.parse(data?.asof)
 if(!Number.isFinite(time)||!Array.isArray(data.reports))return null
 for(const key of ['repos','launch']){
  const reports=data.reports.filter(r=>r.key===key),r=reports[0],rows=data[key]
  if(reports.length!==1||r.ok!==true||r.at!==data.asof||!Array.isArray(rows)||r.count!==rows.length||
     !rows.every(x=>validName(x?.title)&&validStars(x.stars)&&(x.repoId===undefined||validRepoId(x.repoId)))||
     uniqueRepos(rows).length<10)return null
 }
 const items=uniqueRepos([...data.repos,...data.launch])
 const stars=Object.fromEntries(items.map(x=>[x.title,x.stars]))
 const ids=Object.fromEntries(items.filter(x=>x.repoId).map(x=>[x.title,x.repoId]))
 return [time/1000,stars,ids]
}
function priorStars(sample){
 if(!Array.isArray(sample))return null
 const [ts,stars,ids={}]=sample
 if(!Number.isFinite(ts)||!stars||!ids||typeof ids!=='object')return null
 const byName=new Map(),byId=new Map()
 for(const [name,value] of Object.entries(stars)){
  const key=name.toLowerCase(),id=ids[name]
  if(!validName(name)||!validStars(value)||byName.has(key))return null
  if(id!==undefined){
   if(!validRepoId(id)||byId.has(id))return null
   byId.set(id,value)
  }
  byName.set(key,{id,value})
 }
 if(byName.size<10||byName.size>60)return null
 return item=>{
  if(byId.has(item.repoId))return byId.get(item.repoId)
  const old=byName.get(item.title.toLowerCase())
  // A reused path cannot override a known, different repository ID.
  if(!old?.id||!item.repoId)return old?.value
 }
}
export function githubChanges(data,samples){
 const now=Date.parse(data.asof),current=githubSample(data)
 const byTime=new Map()
 for(const sample of samples){
  const at=Math.round(sample?.[0]*1000)
  if(!(at<now&&now-at<7*DAY)||!priorStars(sample))continue
  byTime.set(at,sample)
 }
 const history=[...byTime.values()].sort((a,b)=>a[0]-b[0])
 const result={history,growth:[],growthStatus:'failed'}
 if(!current)return result
 const distance=([ts])=>Math.abs(now-Math.round(ts*1000)-DAY)
 const candidates=history.filter(s=>{const age=now-Math.round(s[0]*1000);return age>=12*3600000&&age<=48*3600000}).sort((a,b)=>distance(a)-distance(b))
 history.push(current)
 result.growthStatus=candidates.length?'unmatched':'waiting'
 const items=uniqueRepos([...data.repos,...data.launch])
 for(const prior of candidates){
  const lookup=priorStars(prior)
  const shared=items.filter(x=>lookup(x)!==undefined)
  if(!shared.length)continue
  result.hours=+((now-Math.round(prior[0]*1000))/3600000).toFixed(2)
  result.growthBase=new Date(Math.round(prior[0]*1000)).toISOString()
  result.growthAsOf=new Date(now).toISOString()
  result.growthCompared=shared.length
  result.growth=shared.map(x=>({...x,gain:x.stars-lookup(x)})).filter(x=>x.gain>0)
   .sort((a,b)=>b.gain-a.gain||a.title.localeCompare(b.title,'en'))
  result.growthStatus=result.growth.length?'ready':'flat'
  break
 }
 return result
}
export async function collect(previous,read,now=Date.now()){
 const asof=new Date(now).toISOString(), spec=sources(now)
 const reports=await Promise.all(spec.map(async ([key,name,url,parse])=>{
  try{
   const rows=parse(await read(key,url)).filter(r=>r.url&&r.title&&(!r.time||Date.parse(r.time)<=now))
   if(rows.length >= ({repos:10,launch:10,models:10,trending:2}[key]||1))return {key,name,url,ok:true,at:asof,rows}
  }catch(e){console.warn(key,e.message.slice(0,100))}
  const rows=boards.includes(key)?previous[key]||[]:(previous.news||[]).filter(e=>e.channel===key)
  return {key,name,url,ok:false,at:previous.reports?.find(r=>r.key===key)?.at||'',rows}
 }))
 if(!reports.some(r=>r.ok))throw Error('No usable updates')
 const data={asof,reports:reports.map(({rows,...r})=>({...r,count:rows.length}))}
 const news=new Map()
 for(const {key,rows} of reports){
  if(boards.includes(key)){data[key]=rows;continue}
  for(const row of rows)if(!news.has(row.url)||(news.get(row.url).points||0)<row.points)news.set(row.url,{...row,channel:key})
 }
 data.news=[...news.values()].filter(x=>x.kind!=='community'||Date.parse(x.time)>=now-7*DAY).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))
 if(!data.news.length||!data.models.length||!data.repos.length||!data.launch.length)throw Error('Partial snapshot refused')
 const fresh=k=>reports.find(r=>r.key===k)?.ok
 data.since=fresh('launch')?new Date(now-90*DAY).toISOString().slice(0,10):previous.since
 Object.assign(data,githubChanges(data,previous.history||[]))
 data.archive=retain(previous,data,now)
 return data
}
