import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'
export const items=Array.from({length:24},(_,i)=>JSON.parse(readFileSync(new URL('./items/'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const existing={'01':'codex-plus-dec27','02':'claude-cloud-files-dec27','04':'dec25-orca','06':'export-controls-response','08':'kimi-k3-2-flash','11':'custom-search-json-transition'}
const fresh={'03':'kimi-code-delegation','05':'perplexity-coding-offer','07':'ark-plan-retirements','09':'seedance-flash-discount','10':'self-serve-fine-tuning-closed','12':'perplexity-checkpoint-retirement','13':'mercor-caption-judges','14':'hn-51073598','15':'hn-51078365'}
const projects=[
 [9511,'MIT','dev',11,200],[165592,'Apache-2.0 / MIT','dev'],[632,'AGPL-3.0-only','media'],[2952,'AGPL-3.0-only','agent'],[2484,'AGPL-3.0-only','agent'],[10359,'MITNC-1.0','agent'],[8947,'MIT','media',2,770],[151262,'MIT','dev'],[45401,'MIT','agent']
]
const pairs=(z,e)=>z.sections.map(([heading,body],i)=>({heading,body,headingEn:e.sections[i][0],bodyEn:e.sections[i][1]}))
const unique=a=>Array.from(new Map(a.map(row=>[row[0],row])).values())
export function addDawn(d){
 const additions=[]
 for(const {number:n,zh:z,en:e,source,date,links} of items){
  const [cn,eng,primary]=links[0],refs=links.slice(1).map(([a,b,url])=>[url,a,b])
  if(+n>=16){
   const matches=[...d.repos,...d.launch,...d.trending,...d.selectedProjects,...d.archive].filter(x=>!x.source&&x.title.toLowerCase()===source.toLowerCase())
   if(!matches.length||matches.some(x=>x.url!==primary))throw Error('Check repository '+source)
   const prev=d.eveningGuides[primary]
   if(prev?.dawn===n)continue
   const [stars,license,category,rank,today]=projects[+n-16],count=stars.toLocaleString('en-US')
   const snapshot=[
    (n==='18'?'12 月 28 日早班仓库页':'12 月 28 日北京时间 08:00:43 GitHub 快照')+'，累计 '+count+' 星。'+(rank?'全语言日榜第 '+rank+'，榜示今日 '+today+' 星。今日数不代表滚动 24 小时净增。':'')+'许可见 '+license+'。',
    (n==='18'?'Repository page on December 28':'GitHub snapshot at 00:00:43 UTC on December 28')+' · '+count+' total stars. '+(rank?'Trending across all languages at #'+rank+' with '+today+' stars today, a chart reading distinct from rolling 24-hour growth. ':'')+'License reference · '+license+'.'
   ]
   const parts=[z,e].map((a,i)=>prev?[...a.sections,[prev.headlines[i],prev.credit[i]],...prev.parts[i]]:a.sections)
   d.eveningGuides[primary]={...prev,dawn:n,license,category,snapshot,headlines:[z.title,e.title],parts,credit:[z.credit,e.credit],intro:z.summary,en:e.summary,links:unique([...refs,...(prev?.links||[])])}
   continue
  }
  const id=existing[n]||fresh[n],prior=d.news.find(x=>x.id===id)
  if(prior?.dawn===n)continue
  const discussion=n==='14'||n==='15'
  if(discussion&&prior){
   if(prior.channel!=='hn'||prior.url!==primary||prior.original!==refs[0]?.[0]||prior.source!==source)
    throw Error('Check HN source '+id)
  }else if(!!prior!==!!existing[n])throw Error('Check story '+id)
  const url=prior?.url||primary
  if([...d.news,...d.archive,...additions].some(y=>y!==prior&&y.source&&sourceKey(y.url)===sourceKey(url)))throw Error('Duplicate '+url)
  const x=prior||{url,id,source,channel:source.toLowerCase(),kind:'company'}
  const old=d.translations[url]
  const history=['01','04','06','08','11'].includes(n)
  const sections=pairs(z,e)
  if(history){
   const rest=structuredClone(old.sections)
   if(n==='01')rest.splice(3,2)
   if(n!=='11'){
    rest[0].heading='此前记录 · '+x.dateBasis[0]+' · '+rest[0].heading
    rest[0].headingEn='Earlier coverage · '+x.dateBasis[1]+' · '+rest[0].headingEn
   }
   sections.push(...rest)
  }
  if(x.primarySource&&x.primarySource!==primary)refs.push([x.primarySource,...x.primaryLabel])
  if(primary!==url){x.primarySource=primary;x.primaryLabel=[cn,eng];x.source=source}
  if(n==='01'){
   x.focus=['Codex 节日重置进展','Codex holiday reset updates']
   x.deck=[z.summary,e.summary]
   x.resetIds=[x.resetId,'openai-tibo-christmas-2026-daily','openai-tibo-christmas-2026-round-4','openai-tibo-christmas-2026-round-5']
  }
  if(discussion){
   const [original]=refs.shift()
   Object.assign(x,{kind:'community',channel:'hn',points:prior?.points??(n==='14'?338:53),comments:prior?.comments??(n==='14'?265:45),original})
  }
  Object.assign(x,{time:date,checked:n==='01'?'2026-12-29':'2026-12-28',dateBasis:[z.credit,e.credit],dawn:n,title:e.title,summary:e.summary})
  d.translations[url]={original:e.title,title:z.title,titleEn:e.title,summary:z.summary,summaryEn:e.summary,sections,links:unique([...refs,...(old?.links||[])])}
  if(!prior)additions.push(x)
 }
 d.news.push(...additions)
 return d
}
