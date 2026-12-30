// Add editorial copy after the signed-off edition. Feed records, chart ranks and quota cards stay intact.
import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'
const key=n=>String(n).padStart(2,'0')
export const items=Array.from({length:17},(_,i)=>({
 number:key(i+1),...JSON.parse(readFileSync(new URL('./items/'+key(i+1)+'.json',import.meta.url)))
}))
const day='2026-12-26'
const storyIds={
 '01':'ling-33-flash','02':'china-token-volume-november','03':'ling-ming-december-retirements',
 '04':'hunyuan-workbuddy-token-plan','05':'rsibench-held-out-results','06':'kimi-k3-2-flash',
 '07':'export-controls-response','08':'business-winback-credits','09':'ultrafast-62-rates',
 '14':'dec25-qwen','17':'dec25-orca'
}
const resetIds={'08':'chatgpt-business-winback-credits-dec-2026','09':'chatgpt-pro-ultrafast-62-credits-2026'}
const previous={
 '06':['原发布说明 · 12 月 22 日','Original announcement · December 22'],
 '07':['此前的立法进展 · 12 月 22 至 24 日','Earlier developments · December 22–24'],
 '14':['回顾 0.31.1 · 会话与队列','Previously in 0.31.1 · Sessions and queues'],
 '17':['项目背景 · 12 月 25 日上午的日榜快照','Project background · December 25 morning chart']
}
const historicalSources={
 '06':['Kimi K3.2 Flash 原发布说明 · 12 月 22 日','Kimi K3.2 Flash announcement · December 22'],
 '07':['商务部关于国会通过法案的答问 · 12 月 22 日','MOFCOM on congressional passage · December 22'],
 '14':['Qwen Code 0.31.1 发布说明','Qwen Code 0.31.1 release notes'],
 '17':['Orca 仓库 · 12 月 25 日项目背景','Orca repository · December 25 background']
}
const dates={
 '01':['发布者 inclusionAI · 托管平台 蚂蚁百灵 · 2026-12-26','Released by inclusionAI · Hosted on Ant Ling · December 26, 2026'],
 '02':['新华社记者唐诗凝、高亢 · 2026-12-26 15:38 北京时间','Tang Shining and Gao Kang, Xinhua · December 26, 2026 at 15:38 Beijing time'],
 '03':['百灵下架页更新于 2026-12-26，具体停服及调价时间以公告为准。','Ling updated its retirement page on December 26, 2026. Deadlines are subject to revision.'],
 '04':['混元更新日志 · 2026-12-24。另核腾讯云个人版活动条款。','Hunyuan release notes · December 24, 2026. Personal plan terms checked separately.'],
 '05':['Yuxuan Zhang 等 · arXiv v1，2026-12-24 18:59 UTC，预印本','Yuxuan Zhang et al. · arXiv v1 preprint, December 24, 2026 at 18:59 UTC'],
 '06':['Kimi 周报 · 2026-12-25','Kimi weekly update · December 25, 2026'],
 '07':['商务部新闻办公室 · 2026-12-25 19:51 北京时间','MOFCOM press office · December 25, 2026 at 19:51 Beijing time'],
 '14':['QwenLM · 0.32.0 发布于 2026-12-26','QwenLM · Version 0.32.0 released December 26, 2026'],
 '17':['Stably · 1.4.323 发布于 2026-12-25','Stably · Version 1.4.323 released December 25, 2026']
}
const heroes={
 '01':[['百灵开放新权重<br>托管版能看视频吗？','Ling opens its weights.<br>What can the API see?'],['模型卡列出视频能力。托管版暂时只接收文字和图片。','The model card lists video. The hosted API accepts text and images.']],
 '02':[['中国日均词元用量<br>超过 1200 万亿','China passes 1.2 quadrillion<br>AI tokens a day'],['国家数据局披露 11 月底用量。怎样看出每张单据的处理效率？','The November figure measures usage. How much work did those tokens buy?']],
 '03':[['百灵三个模型 ID<br>计划年底停用','Three model IDs face<br>a December cutoff'],['12 月 31 日零点是计划停服时间。视频任务另有迁移路线。','The scheduled stop is midnight as Dec 31 begins in Beijing. Video has a separate migration path.']]
}
const repos={
 '10':['inclusionAI/Ling-Harness',66,7,'MIT','agent'],
 '11':['opendatalab/MinerU',85794,null,'MinerU Open Source License','data'],
 '12':['future-agi/future-agi',6120,null,'Apache-2.0 / Enterprise','dev'],
 '13':['anthropics/claude-code-action',10848,null,'MIT','dev'],
 '15':['vllm-project/vllm'],'16':['alibaba/open-code-review']
}
const urls=r=>r.links.map(([cn,en,url])=>[url,cn,en])
function addProject(d,r){
 const [title,stars,forks,license,category]=repos[r.number]
 const url='https://github.com/'+title
 const existing=[...d.repos,...d.launch,...d.trending,...d.archive].find(x=>!x.source&&x.title.toLowerCase()===title.toLowerCase())
 if(!existing){
  if(stars==null)throw Error('Missing prior guide '+title)
  d.selectedProjects.push({title,url,stars,forks,license,desc:r.en.summary,selected:true})
 }
 const entry={number:r.number,selected:!existing,...(existing?{}:{category,license}),intro:r.zh.summary,en:r.en.summary,
   headlines:[r.zh.title,r.en.title],parts:[r.zh.sections,r.en.sections],links:urls(r).filter(([href])=>href!==url)}
 if(r.number==='16'){
  const chart=d.trending.find(x=>x.url===url)
  const stamp=d.reports.find(x=>x.key==='trending'&&x.ok)?.at
  // A former Trending row retains its own observation time, never today's stamp.
  const archived=d.archive.find(x=>x.url===url&&!x.source)
  const row=chart||archived, observed=chart?stamp:archived?.lastSeen
  if(Number.isFinite(Date.parse(observed))&&Number.isSafeInteger(row?.stars)&&Number.isSafeInteger(row.today)){
   const time=new Date(Date.parse(observed)+8*3600000).toISOString().slice(0,16).replace('T',' ')
   const count=row.stars.toLocaleString('en-US')
   entry.snapshot=[`GitHub 日榜快照 · 北京时间 ${time} · ${count} 星，当日新增 ${row.today} 星`,
    `GitHub Trending · ${time} Beijing time · ${count} stars, up ${row.today} that day`]
  }
 }
 d.eveningGuides[existing?.url||url]=entry
}
export function addEvening(d){
 const additions=[]
 d.selectedProjects=[]
 d.eveningGuides={}
 for(const r of items){
  const n=r.number
  if(repos[n]){addProject(d,r);continue}
  const id=storyIds[n], primary=r.links[0][2]
  const matches=d.news.filter(x=>x.id===id||sourceKey(x.url)===sourceKey(primary))
  if(matches.length>1||(!matches.length&&previous[n]))throw Error('Check source and permalink '+id)
  const prior=matches[0],url=prior?.url||(n==='04'?r.links[1][2]:primary)
  if(prior?.evening===n)continue
  const source=prior?.source||({'01':'Ant Ling','02':'Xinhua','03':'Ant Ling','04':'Tencent','05':'arXiv'})[n]||r.source
  const article={...prior,id:prior?.id||id,url,source,channel:source.toLowerCase(),kind:'company',
   title:r.en.title,summary:r.en.summary,time:r.date||day,checked:day,evening:n,
   dateBasis:dates[n]||['OpenAI 帮助中心未标明首发日，以上日期为核对日。','OpenAI lists no original publication date. The date above records our check.']}
  if(heroes[n])[article.focus,article.deck]=heroes[n]
  if(resetIds[n])article.resetId=resetIds[n]
  const sections=r.zh.sections.map(([heading,body],i)=>({heading,body,headingEn:r.en.sections[i][0],bodyEn:r.en.sections[i][1]}))
  const row=d.translations[url]
  if(prior){
   const old=structuredClone(row.sections)
   if(previous[n]){
    old[0].heading=previous[n][0]+' · '+old[0].heading
    old[0].headingEn=previous[n][1]+' · '+old[0].headingEn
   }
   sections.push(...old)
   Object.assign(prior,article)
  }else additions.push(article)
  // The two legacy stories already have their platform and wire links in releaseLinks and the source bar.
  const links=[...(row?.links||[]),...urls(r)].filter(([href])=>href!==url&&href!==primary&&!(n==='06'&&href.includes('platform.kimi.com'))&&!(n==='07'&&href.includes('apnews.com')))
  // The original URL is the permalink and translation key, independent of the current source.
  if(prior&&historicalSources[n]&&url!==primary){
   Object.assign(prior,{primarySource:primary,primaryLabel:r.links[0].slice(0,2)})
   links.push([url,...historicalSources[n]])
  }
  d.translations[url]={...row,original:r.en.title,title:r.zh.title,titleEn:r.en.title,summary:r.zh.summary,summaryEn:r.en.summary,sections,links}
 }
 d.news.unshift(...additions)
 return d
}
