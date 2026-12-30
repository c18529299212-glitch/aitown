import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'
const updated={'01':'morning/items/01','07':'evening/items/04','15':'evening/items/16'}
export const items=Array.from({length:18},(_,i)=>{
 const number=String(i+1).padStart(2,'0')
 const path=updated[number]||'afternoon/items/'+number
 return {...JSON.parse(readFileSync(new URL('../'+path+'.json',import.meta.url))),number}
})
const ids={
 '12':'sk-hynix-eight-high-hbm4e','03':'gemini-flash-january-rates','05':'ark-bot-api-sunset',
 '11':'antigravity-apps-hosting','14':'tc260-office-label-drafts','13':'ubtech-production-milestone',
 '02':'kimi-prize-expiry','04':'robotics-er-streaming-prices','06':'tencent-adp-chat-retirement',
 '08':'bailian-token-plan-intro','09':'qwen-work-referral-credit','10':'trae-lite-transition'
}
const heroes={
 '12':[['HBM4E 开始量产<br>首批为何是八层？','HBM4E production<br>starts with eight layers'],['SK 海力士先推出 32GB 版本，六月送样的是十二层 48GB。','SK hynix starts at 32 GB after sampling a 48 GB stack in June.']],
 '03':[['Gemini Flash 调价<br>旧接口也要算','Gemini Flash rates<br>double on January 1'],['3.7 请求已转到 3.8。按实际模型重算文本和配音费用。','Calls to 3.7 now reach 3.8. Speech has its own rates.']],
 '05':[['方舟年底停编辑<br>旧应用还能用多久？','Ark freezes edits<br>before the API closes'],['12 月 31 日先停创建和修改，明年 2 月 24 日停调用。','Editing ends December 31. Published bots run until February 24.']]
}
const projects={
 '15':['alibaba/open-code-review',61986,'Apache-2.0','dev'],
 '16':['CoplayDev/unity-mcp',17000,'MIT','dev'],
 '17':['openclaw/openclaw',397000,'MIT','agent'],
 '18':['mksglu/context-mode',44700,'Elastic License 2.0','dev']
}
function addProject(d,r){
 const {number:n,zh:z,en:e}=r,[title,stars,license,category]=projects[n]
 const url='https://github.com/'+title,prev=d.eveningGuides[url]
 if(prev?.afternoon===n)return
 const exists=[...d.selectedProjects,...d.trending,...d.repos,...d.launch,...d.archive].some(x=>!x.source&&x.title.toLowerCase()===title.toLowerCase())
 if(exists!==(n==='15')||exists!==!!prev)throw Error('Review repository '+title)
 if(!exists)d.selectedProjects.push({title,stars,license,url,selected:true,desc:e.summary})
 const count=stars.toLocaleString('en-US')
 const snapshot=prev?[
  (prev.snapshot?.[0]?prev.snapshot[0]+'。':'')+'12 月 27 日 13:56 至 14:04 复核全语言日榜，第 8 位，61,986 星，榜示今日新增 433 星。该值不代表滚动 24 小时净增。',
  (prev.snapshot?.[1]?prev.snapshot[1]+'. ':'')+'The December 27 all-language chart at 13:56–14:04 Beijing time showed rank 8, 61,986 stars and 433 today. The latter is a chart figure, not a rolling 24-hour count.'
 ]:[
  '北京时间 12 月 27 日 13:56 至 14:04 查见约 '+count+' 星。本次全语言日榜未列，属编辑选读。',
  'About '+count+' stars at 13:56–14:04 Beijing time on December 27. An editorial pick outside that day’s all-language Trending list.'
 ]
 d.eveningGuides[url]={...prev,afternoon:n,selected:!exists,license,category,snapshot,headlines:[z.title,e.title],parts:[z.sections,e.sections],credit:[z.credit,e.credit],intro:z.summary,en:e.summary,links:r.links.filter(x=>x[2]!==url).map(([cn,en,u])=>[u,cn,en])}
}
export function addAfternoon(d){
 const additions=[]
 for(const r of items){
  const {number:n,zh:z,en:e}=r
  if(projects[n]){addProject(d,r);continue}
  const primary=r.links[0][2],old=n==='01'||n==='07'
  const matches=d.news.filter(x=>(n==='07'&&x.evening==='04')||sourceKey(x.url)===sourceKey(primary))
  const prior=matches[0]
  if(prior?.afternoon===n)continue
  if(matches.length!==Number(old))throw Error('Review permalink '+n)
  if(prior){
   prior.afternoon=n
   if(n==='07'){
    prior.checked='2026-12-27'
    prior.dateBasis=[z.credit,e.credit]
    prior.primarySource=primary
    prior.primaryLabel=r.links[0].slice(0,2)
    d.translations[prior.url].links.push([prior.url,'混元更新日志 · 12 月 24 日','Hunyuan update · December 24'])
   }
   continue
  }
  const x={url:primary,id:ids[n],source:r.source,channel:r.source.toLowerCase(),time:r.date,checked:'2026-12-27',dateBasis:[z.credit,e.credit],kind:'company',afternoon:n,title:e.title,summary:e.summary}
  if(heroes[n])[x.focus,x.deck]=heroes[n]
  const sections=z.sections.map(([heading,body],i)=>({heading,body,headingEn:e.sections[i][0],bodyEn:e.sections[i][1]}))
  d.translations[primary]={original:e.title,title:z.title,titleEn:e.title,summary:z.summary,summaryEn:e.summary,sections,links:r.links.slice(1).map(([cn,en,u])=>[u,cn,en])}
  additions.push(x)
 }
 const order=['12','03','05','11','14','13','02','04','06','08','09','10']
 d.news.unshift(...additions.sort((a,b)=>order.indexOf(a.afternoon)-order.indexOf(b.afternoon)))
 return d
}
