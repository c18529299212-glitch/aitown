import {readFileSync} from 'node:fs'
const expansions=JSON.parse(readFileSync(new URL('expansions.json',import.meta.url),'utf8'))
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
  if(!t)continue
  // Homepage cards link to standalone news pages, which render translations
  // sections. Replace short legacy sections with the expanded detailed body +
  // explicit viewpoint so the first batch is visible there, not only in editions.
  const existing=(t.sections||[]).reduce((n,s)=>n+(s.body||'').length,0)
  if(existing<(e.body||'').length+(e.why||'').length)
   t.sections=[{heading:'详细解读',headingEn:'In detail',body:e.body,bodyEn:e.bodyEn},{heading:'观点与结论',headingEn:'Our view',body:e.why,bodyEn:e.whyEn}]
 }
 return data
}
