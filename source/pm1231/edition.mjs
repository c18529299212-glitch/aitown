import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'
const load=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const articles=load('articles.json')
const briefing=load('briefing.json')
// Muse takeover batch, 2026-12-31 evening. Idempotent: safe to re-run.
export function addPm1231(data){
 if(!data.editions.some(x=>x.key===briefing.key))data.editions.unshift(structuredClone(briefing))
 const additions=[]
 for(const {row,translation} of articles){
  const key=sourceKey(row.url)
  if([...data.news,...data.archive].some(x=>x.id===row.id||sourceKey(x.url)===key))continue
  additions.push({...structuredClone(row),standalone:true,illustration:true,kind:row.kind==='project'?'company':row.kind})
  data.translations[row.url]={...structuredClone(translation),credit:['Aitown 采编 · 依据来源原文核对','Aitown newsroom · checked against the source']}
 }
 data.news.unshift(...additions)
 const asof='2026-12-31T12:08:00.000Z'
 if(!data.asof||data.asof<asof)data.asof=asof
 return data
}
