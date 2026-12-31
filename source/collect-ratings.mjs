import {readFile,writeFile,rename} from 'node:fs/promises'
// Refresh dist/ratings.js textRatings from Arena's official Hugging Face
// dataset (lmarena-ai/leaderboard-dataset, text_style_control, latest split,
// overall category). Selection: overall top 15 plus the curated extras below.
// Rank spread uses CI overlap: best = 1 + models whose rating_lower exceeds
// this rating_upper; worst = models whose rating_upper exceeds this
// rating_lower. This reproduces the spreads arena.ai displays.
// The board publish date is Arena's, often a few days old; never relabel it
// as today. Model detail URLs are preserved by name from the current file.
const EXTRAS=['MiMo-V2.6-Pro','Muse Ember 1.0 (Max)','DeepSeek-V4-Pro','Gemma 4 31B',
 'MiMo-V2.6-Flash','DeepSeek-V4-Flash','Qwen3.8-27B','Granite 4.1 8B']
const LABS={openai:'OpenAI',google:'Google',anthropic:'Anthropic',meta:'Meta',
 xiaomi:'Xiaomi',deepseek:'DeepSeek',alibaba:'Alibaba',ibm:'IBM'}
async function fetchBoard(){
 const rows=[];let offset=0,total=Infinity
 while(offset<total){
  const u=new URL('https://datasets-server.huggingface.co/filter')
  u.searchParams.set('dataset','lmarena-ai/leaderboard-dataset')
  u.searchParams.set('config','text_style_control')
  u.searchParams.set('split','latest')
  u.searchParams.set('where',`"category"='overall'`)
  u.searchParams.set('offset',String(offset));u.searchParams.set('length','100')
  let j,lastErr
  for(let attempt=0;attempt<3&&!j;attempt++){
   try{
    const r=await fetch(u,{signal:AbortSignal.timeout(90000)})
    if(!r.ok)throw Error('HTTP '+r.status)
    j=await r.json()
   }catch(e){lastErr=e}
  }
  if(!j)throw lastErr
  total=j.num_rows_total
  rows.push(...j.rows.map(x=>x.row));offset+=j.rows.length
  if(!j.rows.length)break
 }
 return rows
}
const board=await fetchBoard()
const dates=[...new Set(board.map(r=>r.leaderboard_publish_date))]
if(board.length<300||dates.length!==1)throw Error('Unexpected board: '+board.length+' rows, dates '+dates)
const date=dates[0]
const byName=new Map()
for(const r of board){
 const old=byName.get(r.model_name)
 if(!old||r.vote_count>old.vote_count)byName.set(r.model_name,r)
}
const picked=[...board.filter(r=>r.rank<=15)]
for(const name of EXTRAS){
 const row=byName.get(name)
 if(!row)throw Error('Curated model missing from board: '+name)
 if(!picked.includes(row))picked.push(row)
}
picked.sort((a,b)=>a.rank-b.rank)
const url=new URL('./dist/ratings.js',import.meta.url)
let source=await readFile(url,'utf8')
const urls=new Map([...source.matchAll(/\[(\d+),"([^"]+)","[^"]+","[^"]+","[^"]+","[^"]+","([^"]+)"\]/g)]
 .map(m=>[m[2],m[3]]))
const rows=picked.map(m=>{
 const best=1+board.filter(o=>o!==m&&o.rating_lower>m.rating_upper).length
 const worst=board.filter(o=>o.rating_upper>m.rating_lower).length
 const score=Math.round(m.rating).toLocaleString('en-US')+'± '+Math.round((m.rating_upper-m.rating_lower)/2)
 const lab=LABS[m.organization]||m.organization
 if(!LABS[m.organization])console.log('unmapped organization',m.organization)
 const link=urls.get(m.model_name)||'https://arena.ai/leaderboard/chat/text'
 if(!urls.has(m.model_name))console.log('no preserved detail URL for',m.model_name)
 return [m.rank,m.model_name,lab,m.license,score,best+' – '+worst,link]
})
const block='const textRatings=[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]'
if(!/const textRatings=\[[\s\S]*?\n\]/.test(source))throw Error('textRatings block not found')
source=source.replace(/const textRatings=\[[\s\S]*?\n\]/,block)
source=source.replace(/^\/\/ Arena Text, [\d-]+/,'// Arena Text, '+date)
const en=new Date(date+'T00:00:00Z').toLocaleDateString('en-US',
 {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
source=source.replace(/'\d{4}-\d{2}-\d{2} · 选录 \d+ 款模型/,
 `'`+date+' · 选录 '+rows.length+' 款模型')
source=source.replace(/'[A-Z][a-z]{2} \d{1,2}, \d{4} · \d+ selected models/,
 `'`+en+' · '+rows.length+' selected models')
if(!source.includes(date+' · 选录 '+rows.length))throw Error('meta line not updated')
await writeFile(new URL('./dist/ratings.js.tmp',import.meta.url),source)
await rename(new URL('./dist/ratings.js.tmp',import.meta.url),url)
console.log('Arena Text',date,'board',board.length,'selected',rows.length)
for(const r of rows)console.log(r[0],r[1],r[4],r[5])
