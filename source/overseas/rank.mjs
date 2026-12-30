import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'


const hours=3600000
const ai=/\b(ai|openai|claude|anthropic|codex|llama|qwen\w*|deepseek|machine learning|llms?|inference|agents?|gpu|models?|gemini|robotics?|worldflow|diffusion|gpt|copilot|neural|generative|transformers?)\b/i
const finance=/\b(stock|stocks|valuation|invested|share price|price rallies|IPO|trading|shares|wall street)\b/i
const correction=/\b(retract\w*|correction|corrected|postpon\w*|extended|reversed|withdrawn|rolled back|cancelled|delayed)\b/i
const rules=[
 ['agent-wedding',/openai.*wedding|wedding.*openai/i],
 ['amazon-shopping',/amazon.*(?:openai|meta).*(?:shopping|agent)|amazon.*(?:agent|shopping).*openai/i],
 ['patient-resistance',/patient.*(?:push back|resist|pressure)|medical advice.*push back/i],
 ['nvidia-models',/nvidia.*build.*ai models/i],
 ['codex-holiday',/codex.*reset.*(?:holiday|daily|december)|codex.*holiday.*reset/i]
]
export function canonical(raw){
 try{
  const u=new URL(raw)
  if(u.protocol!=='https:'||u.username||u.password)return ''
  for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid$|gclid$)/i.test(k))u.searchParams.delete(k)
  u.searchParams.sort()
  return u.host+u.pathname.replace(/\/$/,'')+u.search
 }catch{return ''}
}
const words=t=>new Set(t.toLowerCase().replace(/[^a-z0-9. ]/g,' ').split(/ +/).filter(w=>w.length>2&&!/^(and|the|for|from|with|how|its|can|says|new|why|are|that)$/.test(w)))
function similar(a,b){
 const common=[...a].filter(w=>b.has(w)).length
 return common>=5&&common/(a.size+b.size-common)>=.65
}
export function rank(d,h){
 const now=Date.parse(h.captured)
 if(!Number.isFinite(now))throw Error('Bad capture time')
 const known=new Map()
 for(const x of [...d.news,...d.trending,...d.launch,...d.repos,...d.selectedProjects||[],...d.archive||[]]){
  for(const url of [x.url,x.original].filter(Boolean)){
   const key=canonical(url)
   if(key&&!known.has(key))known.set(key,x.url)
  }
 }
 const groups=[],byUrl=new Map()
 for(const [source,f] of Object.entries(h.feeds)){
  if(f.status==='failure')continue
  for(const item of f.items){
   const k=canonical(item.url),age=(now-Date.parse(item.time))/hours
   if(!k||!Number.isFinite(age)||age>48||age<-.1)continue
   const t=item.title.replace(/ - [^-]+$/,'')
   const key=rules.find(([,re])=>re.test(t))?.[0],tokens=words(t)
   const update=correction.test(t)
   const release=source==='github'&&item.url.includes('/releases/tag/')
   const related=known.get(k)||known.get(canonical(item.discussion_url))
   const relevance=ai.test(t+' '+(item.context||''))||!!related
   const engagement=Math.min(22,Math.round(3*Math.log2(1+(item.score||item.stars_period||0))))
   const score=Math.round(32-Math.max(0,age)*.58+engagement+(relevance?25:0)+(source==='github'?8:0)
     +(update?26:0)-(finance.test(t)?42:0)-(item.prerelease?26:0))
   // Revisions and distinct release tags must survive clustering, even on the same URL.
   const id=k+'|'+update
   let group=byUrl.get(id)||(!release&&groups.find(g=>g.update===update&&g.source!=='github'&&((key&&key===g.key)||similar(g.tokens,tokens))))
   if(!group){
    group={source,key,update,tokens,title:item.title,score,related,items:[]}
    groups.push(group)
   }
   byUrl.set(id,group)
   group.related||=related
   group.score=Math.max(group.score,score)
   group.items.push({source,title:item.title,url:item.url,discussion:item.discussion_url,time:item.time,provider:item.source_name,prerelease:item.prerelease})
  }
 }
 return groups.map(({tokens,...g})=>({...g,score:g.score+Math.min(9,3*(g.items.length-1))})).sort((a,b)=>b.score-a.score)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const d=JSON.parse(read('dist/data.js','utf8').slice(16))
 const h=JSON.parse(read('build/audit/horizon.json'))
 const groups=rank(d,h)
 const report={captured:h.captured,status:Object.fromEntries(Object.entries(h.feeds).map(([k,v])=>[k,v.status])),groups}
 write('build/audit/shortlist.json',JSON.stringify(report,null,2))
 console.log(report.status,groups.length,'clusters,',groups.filter(g=>g.related).length,'already covered.',groups.filter(g=>g.items.length>1).map(g=>[g.key,g.items.length]))
 for(const g of groups.filter(x=>!x.related&&x.score>=48).slice(0,10))console.log(g.score,g.title.slice(0,90))
}
