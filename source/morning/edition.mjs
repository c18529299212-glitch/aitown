import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'
export const items=Array.from({length:10},(_,i)=>JSON.parse(readFileSync(new URL('./items/'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const ids=['codex-plus-dec27','google-student-dec31','nda-training-data','microsoft-sync-agents','meta-entrepreneur-lawsuit-unredacted-quotes','tiansheng-one']
const heroes=[
 [['Plus 重置延迟已解决<br>下一轮何时到？','Plus reset complete<br>When is the next one?'],['下轮预计北京时间 28 日 08:00 前生效，适用范围待确认。','Expected by 8 a.m. Beijing time on Dec 28. Eligibility is unclear.']],
 [['学生优惠年底截止<br>验证后还要领取','Google’s student offer<br>ends December 31'],['Google 从领取日算起提供 12 个月试用。','Claim after verification. The 12 months start on redemption.']],
 [['车间数据能用来<br>训练模型吗？','Can factory data<br>train a model?'],['国家数据局公布 2027 年工作方向，具体规则待定。','China outlines plans for 2027. Detailed rules are still pending.']]
]
const meta=[
 ['opendatalab/MinerU'],['modelcontextprotocol/servers',93200,'Apache-2.0 / MIT','dev'],['QwenAudio/qwen-audio-agent',3400,'Apache-2.0','agent'],['xixihhhh/hotclip',625,'AGPL-3.0','dev']
]
export function addMorning(d){
 const additions=[]
 for(const [i,r] of items.entries()){
  const {zh:z,en:e,number:n}=r
  const links=r.links.map(([a,b,u])=>[u,a,b]),primary=links[0][0]
  if(i>=6){
   const [title,stars,license,category]=meta[i-6],url='https://github.com/'+title
   const found=[...d.trending,...d.repos,...d.launch,...d.archive,...d.selectedProjects].find(x=>!x.source&&x.title.toLowerCase()===title.toLowerCase())
   const old=d.eveningGuides[url]
   if(old?.morning===n)continue
   if((n==='07'&&!old)||(n!=='07'&&found))throw Error('Review project identity '+title)
   if(!found)d.selectedProjects.push({title,url,stars,license,desc:e.summary,selected:true})
   const history=old?.parts.map((parts,k)=>[[k?'Previously · MinerU 4.5.3 and 4.5.4':'此前版本 · MinerU 4.5.3 和 4.5.4',old.headlines[k]+' · '+(k?old.en:old.intro)],...parts])
   const all=[...links,...(old?.links||[])].filter(([href])=>href!==url)
   d.eveningGuides[url]={...old,morning:n,...(!found?{category,license,selected:true}:{}),intro:z.summary,en:e.summary,headlines:[z.title,e.title],parts:[z,e].map((a,k)=>[...a.sections,...(history?.[k]||[])]),links:all.filter(([u],k)=>all.findIndex(v=>v[0]===u)===k),credit:[z.credit,e.credit]}
   continue
  }
  const prior=d.news.find(x=>x.id===ids[i]||sourceKey(x.url)===sourceKey(primary))
  if(prior?.morning===n)continue
  if(!!prior!==(n==='05'))throw Error('Review story identity '+n)
  const url=prior?.url||primary
  const x={...prior,url,id:ids[i],kind:'company',source:r.source,channel:r.source.toLowerCase(),time:r.date,checked:'2026-12-27',dateBasis:[z.credit,e.credit],title:e.title,summary:e.summary,morning:n}
  if(heroes[i])[x.focus,x.deck]=heroes[i]
  if(n==='01'){
   x.resetId='openai-tibo-christmas-2026-round-2'
   x.resetIds=[x.resetId,'openai-tibo-christmas-2026-daily']
  }
  const sections=z.sections.map(([heading,body],k)=>({heading,body,headingEn:e.sections[k][0],bodyEn:e.sections[k][1]}))
  if(prior){
   x.primarySource=primary;x.primaryLabel=r.links[0].slice(0,2)
   const old=d.translations[url]
   const stamp=old.sourceInfo.published+' '+old.sourceInfo.publishedUtc+' UTC'
   sections.push({heading:'此前报道 · '+old.title,headingEn:'Earlier reporting · '+old.titleEn,body:stamp+' · '+old.summary,bodyEn:stamp+' · '+old.summaryEn},...old.sections)
   d.news.splice(d.news.indexOf(prior),1)
  }
  d.translations[url]={original:e.title,title:z.title,titleEn:e.title,summary:z.summary,summaryEn:e.summary,sections,links:links.slice(1)}
  additions.push(x)
 }
 d.news.unshift(...additions)
 return d
}
