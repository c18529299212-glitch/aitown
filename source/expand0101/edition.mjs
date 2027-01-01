import {readFileSync} from 'node:fs'
const expansions=JSON.parse(readFileSync(new URL('expansions.json',import.meta.url),'utf8'))
const batch2=JSON.parse(readFileSync(new URL('batch2.json',import.meta.url),'utf8'))
const batch3=JSON.parse(readFileSync(new URL('batch3.json',import.meta.url),'utf8'))
const batch4=JSON.parse(readFileSync(new URL('batch4.json',import.meta.url),'utf8'))
const batch5=JSON.parse(readFileSync(new URL('batch5.json',import.meta.url),'utf8'))
const batch6=JSON.parse(readFileSync(new URL('batch6.json',import.meta.url),'utf8'))
const batch7=JSON.parse(readFileSync(new URL('batch7.json',import.meta.url),'utf8'))
const batch8=JSON.parse(readFileSync(new URL('batch8.json',import.meta.url),'utf8'))
// Batch 8 (2027-01-01): final 35 non-edition short articles; backlog cleared.
// Batch 7 (2027-01-01): next 50 non-edition short articles.
// Batch 6 (2027-01-01): next 50 non-edition short articles.
// Batch 5 (2027-01-01): next 50 non-edition short articles, new writing standard.
const rewrite0101=JSON.parse(readFileSync(new URL('rewrite0101.json',import.meta.url),'utf8'))
// Homepage rewrite (2027-01-01, Tencent News benchmark): 7 items of
// 2027-01-01-am rewritten data-first; applied LAST, unconditional replace.
// Batch 4 (2027-01-01): next 50 non-edition articles (2026-12-17 to 12-22), new writing standard.
// Batch 3 (2027-01-01): next 50 non-edition articles (2026-12-22 to 12-24).
// Batch 2 (2027-01-01): 50 most recent non-edition news/archive articles;
// replaces their short translation sections with detailed body + viewpoint.
// 2027-01-01 article expansion batch 1: detailed body + explicit viewpoint for
// 2027-01-01-am, 2026-12-31 am/pm and all 10 older editions in the snapshot.
// Keyed by source URL; duplicate URLs across editions may carry a #<edition-key> suffix.
//
// De-duplication (2027-01-01, user feedback: lead summary repeated in body):
// articles with detailed sections keep only a 1-2 sentence lead summary, so
// the masthead lead no longer repeats the detailed body below it. The same
// shortening applies when a section body is verbatim the summary. Articles
// without detailed/duplicated sections keep their original summary.
function shortLead(text,en){
 if(!text)return text
 const clean=String(text).trim()
 const parts=clean.match(/[^。！？.!?]+[。！？.!?]+["”’)]?|[^。！？.!?]+$/g)?.map(s=>s.trim()).filter(Boolean)||[clean]
 if(parts.length<=1)return clean
 let lead=parts[0]
 // Chinese: one sentence, plus a second only when the first is very short.
 // English: up to two sentences while the lead stays compact.
 if(en){if(lead.length<180&&parts[1])lead+=' '+parts[1]}
 else if(lead.length<40&&parts[1])lead+=parts[1]
 return lead.length<clean.length?lead:clean
}
const detailedSections=e=>[{heading:'详细解读',headingEn:'In detail',body:e.body,bodyEn:e.bodyEn},{heading:'观点与结论',headingEn:'Our view',body:e.why,bodyEn:e.whyEn}]
export function applyExpansions(data){
 for(const edition of data.editions||[]){
  for(const item of edition.items||[]){
   const e=expansions[`${item.url}#${edition.key}`]||expansions[item.url]
   if(e)Object.assign(item,e)
  }
 }
 const detailed=new Set()
 for(const [url,e] of Object.entries(expansions)){
  const clean=url.split('#2026-')[0]
  const t=data.translations?.[clean]
  // Always replace: batch 1 articles already carry short sections whose
  // first body repeats the summary verbatim.
  if(t){t.sections=detailedSections(e);detailed.add(clean)}
 }
 for(const [url,e] of Object.entries({...batch2,...batch3,...batch4,...batch5,...batch6,...batch7,...batch8})){
  const t=data.translations?.[url]
  if(t){t.sections=detailedSections(e);detailed.add(url)}
 }
 // Rewrite last, unconditional: overrides earlier expansion of same URLs.
 for(const edition of data.editions||[]){
  for(const item of edition.items||[]){
   const e=rewrite0101[item.url]
   if(e)Object.assign(item,e)
  }
 }
 for(const [url,e] of Object.entries(rewrite0101)){
  const t=data.translations?.[url]
  if(t){t.sections=detailedSections(e);detailed.add(url)}
 }
 for(const [url,t] of Object.entries(data.translations||{})){
  if(!t.sections?.length)continue
  const dupZh=t.summary&&t.sections.some(s=>(s.body||'').trim()===t.summary.trim())
  const dupEn=t.summaryEn&&t.sections.some(s=>(s.bodyEn||'').trim()===t.summaryEn.trim())
  if(detailed.has(url)||dupZh)t.summary=shortLead(t.summary,false)
  if(detailed.has(url)||dupEn)t.summaryEn=shortLead(t.summaryEn,true)
 }
 return data
}
