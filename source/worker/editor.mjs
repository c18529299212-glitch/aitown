// No remote instructions, executable content or client-chosen source URLs are accepted.
const labels=['code','edge','reason','general','dev','agent','research','infra','learn','data','media','tool']
const deskProjects=d=>[...new Map([...d.trending,...d.models,...d.launch,...d.repos].map(x=>[x.url,x])).values()]
const storyKind=x=>x.source?(['interview','post','talk'].includes(x.kind)?'voice':x.kind):x.stars===undefined?'model':'project'
const attribution=x=>x.source||(x.stars===undefined?'Hugging Face':'GitHub')
const itemsByLink=d=>new Map([...deskProjects(d),...d.news].map(x=>[x.url,x]))
export function editionKey(timestamp){
 const time=new Date(timestamp)
 if(!Number.isFinite(+time))throw Error('Invalid snapshot')
 // China Standard Time is UTC+8. The 08:00 and 20:00 local boundaries are 00:00 and 12:00 UTC.
 return time.toISOString().slice(0,10)+(time.getUTCHours()<12?'-am':'-pm')
}
export function pending(d,seeds){
 const projects=deskProjects(d).filter(x=>!Object.hasOwn(seeds.guides,x.url)&&!d.guides?.[x.url])
 const translate=d.news.filter(x=>seeds.news[x.url]!==x.title&&d.translations?.[x.url]?.original!==x.title)
 const key=editionKey(d.asof)
 return {projects,translate,key,due:!(d.editions||[]).some(x=>x.key===key)}
}
export function editorState(d,seeds){
 const {projects,translate,key,due}=pending(d,seeds)
 return {key,due,untranslated:translate.length,unreviewed:projects.length,editions:d.editions?.length||0,revision:d.editorVersion||d.asof}
}
function compact(x){
 return {url:x.url,kind:storyKind(x),source:attribution(x),title:x.title,time:x.time,summary:x.desc||x.summary,
 stars:x.stars,today:x.today,downloads:x.downloads,score:x.score,points:x.points,comments:x.comments,lang:x.lang,tags:x.tags,license:x.license,baseModel:x.baseModel}
}
function candidates(d){
 const order=(a,b)=>b.points-a.points
 const pick=(kind,n)=>d.news.filter(x=>storyKind(x)===kind).sort(kind==='community'?order:(a,b)=>Date.parse(b.time)-Date.parse(a.time)).slice(0,n)
 return [...pick('company',10),...pick('media',6),...pick('voice',4),...d.trending.slice(0,5),...d.models.slice(0,4),...pick('community',5)].map(x=>({...compact(x),previous:(d.editions||[])[0]?.items.some(i=>i.url===x.url)||false}))
}
export async function evidence(x,request=fetch){
 if(!/^[a-zA-Z0-9_-][\w.-]*\/[a-zA-Z0-9_-][\w.-]*$/.test(x.title))return ''
 const path=storyKind(x)==='project'?'https://raw.githubusercontent.com/'+x.title+'/HEAD/README.md':'https://huggingface.co/'+x.title+'/raw/main/README.md'
 try{
  const res=await request(path,{redirect:'error',headers:{'User-Agent':'Aitown/4.0','Range':'bytes=0-16383'},signal:AbortSignal.timeout(7000)})
  if(!res.ok||!res.body)return ''
  const reader=res.body.getReader(), decoder=new TextDecoder()
  let text=''
  try{while(text.length<16000){const {done,value}=await reader.read();if(done)break;text+=decoder.decode(value.slice(0,16384),{stream:true})}}
  finally{reader.cancel().catch(()=>{})}
  return text.replace(/^---[\s\S]*?\n---/,'').replace(/<!--[\s\S]*?(?:-->|$)|```[\s\S]*?(?:```|$)|<[^>]*>|!\[[^\]]*\]\([^)]*\)|https?:\/\/\S+/gi,' ').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim().slice(0,2800)
 }catch{return ''}
}
export async function desk(d,seeds,view){
 const q=pending(d,seeds)
 const result={asof:d.asof,...editorState(d,seeds)}
 if(view==='projects')result.rows=await Promise.all(q.projects.slice(0,5).map(async x=>({...compact(x),referenceText:await evidence(x)})))
 if(view==='translate')result.rows=q.translate.slice(0,15).map(compact)
 if(view==='report')result.rows=candidates(d)
 return result
}
function expect(ok,reason){if(!ok)throw new Error(reason)}
function copyText(x,fields){
 const into={}
 for(const [k,maximum] of Object.entries(fields)){
  const v=x?.[k]
  expect(typeof v==='string'&&v.trim().length>=2&&v.length<=maximum,'Text length: '+k)
  expect(!/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]|https?:\/\//i.test(v),'Plain text required: '+k)
  expect((k==='en'||k.endsWith('En'))?/[a-zA-Z]{2}/.test(v):/[\u3400-\u9fff]/.test(v),'Check language: '+k)
  into[k]=v.trim()
 }
 return into
}
const pair=(name,n)=>({[name]:n,[name+'En']:n})
function checkEdition(report,d,q){
 expect(report.key===q.key,'Issue does not match this snapshot')
 expect(q.due,'Issue already published')
 const out={key:q.key,asof:d.asof,...copyText(report,{...pair('title',120),...pair('lead',500),...pair('takeaway',500)})}
 expect(Array.isArray(report.items)&&report.items.length>=3&&report.items.length<=8,'Expected 3–8 source records')
 const records=itemsByLink(d), used=new Set()
 out.items=report.items.map(i=>{
  const x=records.get(i.url)
  expect(x&&!used.has(i.url),'Unknown or duplicate source')
  used.add(i.url)
  return {url:x.url,kind:storyKind(x),source:attribution(x),...copyText(i,{...pair('title',120),...pair('body',600),...pair('why',360)})}
 })
 expect(new Set(out.items.map(i=>i.source)).size>=2,'Use more than one source')
 return out
}
export function publish(d,seeds,input,now=Date.now()){
 expect(input&&input.asof===d.asof,'Refresh changed the snapshot')
 expect(input.revision===(d.editorVersion||d.asof),'Editorial revision changed')
 const q=pending(d,seeds),out={...d}
 if(input.type==='report'){
  const edition=checkEdition(input.issue,d,q)
  out.editions=[edition,...(d.editions||[])].slice(0,60)
 }else{
  const guides=input.type==='projects'
  expect(guides||input.type==='translate','Invalid operation')
  const key=guides?'guides':'translations'
  const entries=guides?q.projects:q.translate
  const expected=new Map(entries.map(x=>[x.url,x]))
  expect(Array.isArray(input.rows)&&input.rows.length>0&&input.rows.length<=(guides?5:15),'Invalid batch size')
  const collection={...d[key]}
  for(const row of input.rows){
   const record=expected.get(row.url)
   expect(record,'Unknown, repeated or already edited source')
   expected.delete(row.url)
   if(guides){
    expect(labels.includes(row.category),'Invalid category')
    const text=copyText(row,{intro:180,en:320,...pair('body',1100),...pair('example',780),...pair('caution',500)})
    expect(text.body.length>=35&&text.bodyEn.length>=60&&text.example.length>=20&&text.exampleEn.length>=30,'Explanation or use case too short')
    collection[row.url]={...text,category:row.category,editedAt:new Date(now).toISOString()}
   }else{
    const extra={}
    if(row.sections!==undefined){
     expect(Array.isArray(row.sections)&&row.sections.length>=2&&row.sections.length<=5,'Expected 2–5 analysis sections')
     extra.sections=row.sections.map(section=>copyText(section,{...pair('heading',120),...pair('body',1200)}))
    }
    collection[row.url]={...extra,...copyText(row,{...pair('title',320),...pair('summary',600)}),original:record.title}
   }
  }
  out[key]=collection
 }
 out.editorVersion=new Date(Math.max(now,Date.parse(d.editorVersion||d.asof)+1)).toISOString()
 return out
}
export function keepArticles(old,next){
 const keep=new Set([...itemsByLink(next).keys(),...(next.archive||[]).map(x=>x.url)])
 const partial=key=>Object.fromEntries(Object.entries(old[key]||{}).filter(([url])=>keep.has(url)))
 return {...next,editions:old.editions||[],guides:partial('guides'),translations:partial('translations')}
}
