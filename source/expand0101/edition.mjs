import {readFileSync} from 'node:fs'
const expansions=JSON.parse(readFileSync(new URL('expansions.json',import.meta.url),'utf8'))
const batch2=JSON.parse(readFileSync(new URL('batch2.json',import.meta.url),'utf8'))
// Batch 2 (2027-01-01): 50 most recent non-edition news/archive articles;
// replaces their short translation sections with detailed body + viewpoint.
// 2027-01-01 article expansion batch 1: detailed body + explicit viewpoint for
// 2027-01-01-am, 2026-12-31 am/pm and all 10 older editions in the snapshot.
// Keyed by source URL; duplicate URLs across editions may carry a #<edition-key> suffix.
export function applyExpansions(data){
 for(const edition of data.editions||[]){
  for(const item of edition.items||[]){
   const e=expansions[`${item.url}#${edition.key}`]||expansions[item.url]
   if(e)Object.assign(item,e)
  }
 }
 for(const [url,e] of Object.entries(expansions)){
  const clean=url.split('#2026-')[0]
  const t=data.translations?.[clean]
  if(t&&!t.sections?.length)t.sections=[{heading:'详细解读',headingEn:'In detail',body:e.body,bodyEn:e.bodyEn},{heading:'观点与结论',headingEn:'Our view',body:e.why,bodyEn:e.whyEn}]
 }
 for(const [url,e] of Object.entries(batch2)){
  const t=data.translations?.[url]
  if(t)t.sections=[{heading:'详细解读',headingEn:'In detail',body:e.body,bodyEn:e.bodyEn},{heading:'观点与结论',headingEn:'Our view',body:e.why,bodyEn:e.whyEn}]
 }
 return data
}
