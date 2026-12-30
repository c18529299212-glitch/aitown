import {readFileSync} from 'node:fs'
import {sourceKey} from '../noon/edition.mjs'

const load=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const articles=load('articles.json')
const briefing=load('briefing.json')

export function addPm1229(data){
 const matches=data.editions.filter(x=>x.key===briefing.key)
 if(matches.length!==1||JSON.stringify(matches[0])!==JSON.stringify(briefing))
  throw Error('Missing or conflicting approved evening briefing')
 for(const {row,translation} of articles){
  const key=sourceKey(row.url)
  if([...data.news,...data.archive].some(x=>x.id===row.id||sourceKey(x.url)===key))
   throw Error('Conflicting evening story: '+row.id)
  data.news.push(structuredClone(row))
  data.translations[row.url]=structuredClone(translation)
 }
 return data
}
