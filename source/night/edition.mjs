import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'
export const items=Array.from({length:11},(_,i)=>JSON.parse(readFileSync(new URL('./items/'+String(i+1).padStart(2,'0')+'.json',import.meta.url))))
const stories={
 '01':'claude-cloud-files-dec27','02':'custom-search-json-transition','03':'copilot-prompt-retirement',
 '04':'expired-tired-wired-ai-home-manufacturing','07':'refineicl-license-scope','08':'hn-51072023'
}
// GitHub all languages, daily chart, Horizon at 12:02:33 UTC. Never replace the site's ranking with this observation.
const repos={
 '05':[10,1297,46,'MIT','agent'],'09':[3,125762,1925,'MIT','media'],
 '10':[11,7760,208,'Apache-2.0','dev'],'11':[9,13051,1465,'MIT','dev']
}
const sections=(z,e)=>z.sections.map(([heading,body],i)=>({heading,body,headingEn:e.sections[i][0],bodyEn:e.sections[i][1]}))
const fmt=n=>n.toLocaleString('en-US')
export function addNight(d){
 const additions=[]
 for(const {number:n,zh:z,en:e,source,date,links} of items){
  const url=links[0][2],refs=links.slice(1).map(([cn,en,u])=>[u,cn,en])
  if(repos[n]){
   const [rank,stars,today,license,category]=repos[n],title=url.slice('https://github.com/'.length)
   const prior=d.eveningGuides[url]
   if(prior?.night===n)continue
   const existing=[...d.selectedProjects,...d.trending,...d.repos,...d.launch,...d.archive].filter(x=>!x.source&&x.title.toLowerCase()===title.toLowerCase())
   if(prior||existing.some(x=>x.url!==url))throw Error('Check repository '+title)
   if(!existing.length)d.selectedProjects.push({title,url,license,stars,selected:true,desc:e.summary})
   const snapshot=[
    '北京时间 12 月 27 日 20:02:33，GitHub 全语言日榜第 '+rank+'，共 '+fmt(stars)+' 星，榜示今日新增 '+fmt(today)+' 星。日榜数字反映采样时的关注度，不代表逐时净增或使用量。',
    'GitHub Trending across all languages at 12:02:33 UTC on December 27 showed rank '+rank+', '+fmt(stars)+' stars and '+fmt(today)+' stars today. This chart reading measures attention. It gives neither rolling 24-hour growth nor usage.'
   ]
   d.eveningGuides[url]={night:n,selected:!existing.length,license,category,snapshot,headlines:[z.title,e.title],parts:[z.sections,e.sections],credit:[z.credit,e.credit],intro:z.summary,en:e.summary,links:refs}
   continue
  }
  const matches=d.news.filter(x=>sourceKey(x.url)===sourceKey(url)),prior=matches[0]
  if(prior?.night===n)continue
  const raw=n==='04'||n==='08'
  if(matches.length>1||(!raw&&matches.length!==Number(n==='06'))||
    (raw&&prior&&(prior.id!==stories[n]||prior.url!==url||prior.source!==source||
      (n==='08'&&prior.original!==refs[0][0]))))throw Error('Check permalink '+n)
  if(n==='06'){
   if(prior.noon!=='bailian')throw Error('Expected December 26 Model Studio guide')
   prior.night=n
   continue
  }
  const x={url,id:stories[n],source,channel:source.toLowerCase(),time:date,checked:'2026-12-27',dateBasis:[z.credit,e.credit],kind:'company',night:n,title:e.title,summary:e.summary}
  if(n==='04')x.kind='media'
  if(n==='08')Object.assign(x,{kind:'community',channel:'hn',points:prior?.points??132,comments:prior?.comments??83,original:refs[0][0]})
  const row={original:e.title,title:z.title,titleEn:e.title,summary:z.summary,summaryEn:e.summary,sections:sections(z,e),links:refs}
  if(n==='04')row.sourceInfo={author:['Paresh Dave'],published:'2026-12-27',publishedUtc:'11:00'}
  if(n==='08')row.links=refs.slice(1)
  d.translations[url]=row
  if(prior)Object.assign(prior,x)
  else additions.push(x)
 }
 d.news.splice(3,0,...additions)
 return d
}
