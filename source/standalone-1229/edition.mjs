import {readFileSync,readdirSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'

const directory=new URL('./',import.meta.url)
const items=readdirSync(directory).filter(name=>/^0[1-5]-.+\.json$/.test(name)).sort()
 .map(name=>JSON.parse(readFileSync(new URL(name,directory),'utf8')))

const morning=JSON.parse(readFileSync(new URL('briefing-r4.json',directory),'utf8'))
const errata=JSON.parse(readFileSync(new URL('am-03-errata.json',directory),'utf8'))
const original=morning.items[2]
const corrected=errata.replacementItem
if(morning.key!=='2026-12-29-am'||['url','source','kind'].some(key=>original[key]!==corrected[key]))
 throw Error('Conflicting am-03 errata identity')
morning.items[2]={...corrected,errataCompanion:true}

export function addStandalone1229(data){
 for(const item of items){
  const {id,url,zh,en,number,checked,date,channel,source,links,original,urlMapping}=item
  const key=sourceKey(url)
  if(urlMapping&&(urlMapping.canonicalUrl!==url||urlMapping.sourceKeyNormalized!==key.replace(/^https:\/\//,'')||urlMapping.lockedStableId!==id))
   throw Error('Invalid approved URL mapping: '+id)
  const prior=data.news.filter(row=>sourceKey(row.url)===key)
  if(prior.length>1||data.news.some(row=>row.id===id&&row!==prior[0])||data.archive.some(row=>sourceKey(row.url)===key))
   throw Error('Duplicate standalone identity: '+id)
  const row={...prior[0],id,url,channel,source,time:date,checked,title:en.title,summary:en.summary,
   illustration:true,standalone:true,kind:item.kind==='project'?'company':item.kind,
   ...(urlMapping?{legacyId:urlMapping.queueRawId}:{}),...(original?{original}:{})}
  if(prior.length){
   data.news[data.news.indexOf(prior[0])]=row
   if(prior[0].url!==url)delete data.translations[prior[0].url]
  }else data.news.push(row)
  if(zh.sections.length!==en.sections.length)throw Error('Unpaired approved sections: '+number)
  data.translations[url]={
   original:en.title,title:zh.title,titleEn:en.title,summary:zh.summary,summaryEn:en.summary,
   credit:[zh.credit,en.credit],
   sections:zh.sections.map(([heading,body],i)=>({heading,body,headingEn:en.sections[i][0],bodyEn:en.sections[i][1]})),
   links:links.map(([label,labelEn,href])=>[href,label,labelEn])
  }
 }
 const matches=data.editions.filter(x=>x.key===morning.key)
 if(matches.length>1||matches.length===1&&JSON.stringify(matches[0])!==JSON.stringify({...morning,snapshotOnly:true}))
  throw Error('Conflicting briefing: '+morning.key)
 if(!matches.length)data.editions.unshift({...structuredClone(morning),snapshotOnly:true})
 return data
}
