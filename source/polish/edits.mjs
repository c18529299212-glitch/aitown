import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8')
const sources=new Map(JSON.parse(read('sources.json')).map(x=>[x.key,x]))
// Only print verified fields. Local evidence stays in the editorial files.
const credits=new Map()
for(const name of fs.readdirSync(new URL('.',import.meta.url)).filter(n=>/^credits-[\w-]+\.json$/.test(n)).sort()){
 for(const [key,record] of Object.entries(JSON.parse(read(name)))){
  assert(sources.has(key)&&!credits.has(key)&&record.evidence?.trim(),name+' '+key)
  const info={}
  for(const k of ['author','host'])if(record[k]){
   const people=[record[k]].flat()
   assert(people.length&&people.every(s=>typeof s==='string'&&s.trim()),name+' '+key)
   info[k]=people
  }
  if(record.others&&info.author)info.others=true
  if(record.joint&&info.author)info.joint=true
  for(const k of ['published','updated','issueDate'])if(record[k]){
   const day=record[k]
   assert(/^\d{4}-\d\d-\d\d$/.test(day)&&new Date(day).toISOString().slice(0,10)===day,name+' '+key)
   info[k]=day
  }
  if(info.updated)assert(info.published&&info.updated>=info.published,key)
  if(record.publishedUtc){
   const utc=info.published+'T'+record.publishedUtc
   assert.equal(utc,sources.get(key).date.slice(0,16),key)
   info.publishedUtc=record.publishedUtc
   const beijing=new Date(Date.parse(utc+':00Z')+8*3600000).toISOString()
   if(beijing.slice(0,10)!==info.published)info.beijing=beijing.slice(0,16).replace('T',' ')
  }
  if(['028','p008','p029','p068','p088','123','124'].includes(key))info.feedTime=true
  if(Object.keys(info).length)credits.set(key,info)
 }
}
const posts={'004':'Sholto Douglas','048':'Sean Trende','211':'Eric S. Raymond'}
const restricted={
 ...Object.fromEntries(['073','083','168','190','195'].map(id=>[id,['路透社原链 · 本次未载入正文','Reuters link · full text unavailable here']])),
 '084':['金融时报 · 仅核标题','Financial Times · headline only'],
 '176':['The Intercept · 仅核社区所引标题','The Intercept · submitted headline only'],
 '179':['经济学人 · 仅核标题','The Economist · headline only'],
 '215':['Daily Mail 原链 · 本次未载入正文','Daily Mail link · full text unavailable here']
}
const edits=new Map()
for(const file of fs.readdirSync(new URL('./copy/',import.meta.url)).filter(s=>s.endsWith('.txt')).sort()){
 for(const block of read('copy/'+file).trim().split(/\n\s*\n/)){
  const [[key,title,titleEn,summary,summaryEn,...extra],...lines]=block.split('\n').map(line=>line.split('|').map(x=>x.trim()))
  const x=sources.get(key)
  assert(x&&title&&titleEn&&summary&&summaryEn&&!extra.length,file+': '+key)
  assert(!edits.has(x.url),'Duplicate '+key)
  const sections=[],links=[]
  for(const [heading,headingEn,body,bodyEn,...more] of lines){
   assert(heading&&headingEn&&body&&bodyEn&&!more.length,file+': '+key+' '+heading)
   if(heading==='+'){
    assert(headingEn.startsWith('https://')&&new URL(headingEn).hostname)
    links.push([headingEn,body,bodyEn])
   }else{
    assert(/[\u4e00-\u9fff]/.test(body)&&!/[\u4e00-\u9fff]/.test(bodyEn),key)
    sections.push({heading,headingEn,body,bodyEn})
   }
  }
  assert(sections.length>=2,'Short story '+key)
  const edit={original:x.original,title,titleEn,summary,summaryEn,sections,links}
  if(credits.has(key))edit.sourceInfo=credits.get(key)
  if(restricted[key])edit.reference=[x.ref,...restricted[key]]
  if(posts[key]){
   assert(/^https:\/\/twitter\.com\/[\w]+\/status\/\d+$/.test(x.ref))
   edit.post=[x.ref,x.ref.replace('https://twitter.com/','https://x.com/'),posts[key]+' 原帖','Original post by '+posts[key]]
  }
  edits.set(x.url,edit)
 }
}
// Use a matching source title as well as a URL. A changed story must be reviewed again.
export function applyEdits(d){
 for(const x of [...d.news,...(d.archive||[])]){
  const edit=edits.get(x.url)
  if(!x.source||edit?.original!==x.title||!edit)continue
  d.translations[x.url]={...d.translations[x.url],...edit}
 }
 return d
}
export {edits,credits}
