import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const file=new URL('./dist/reset-news.json',import.meta.url)
export async function resetFeed(path=file){
 const rows=JSON.parse(await readFile(path,'utf8'))
 const seen=new Set()
 if(!Array.isArray(rows)||!rows.length)throw Error('No reset news')
 for(const r of rows){
  const url=new URL(r.url)
  if(!/^[a-zA-Z0-9-]+$/.test(r.id)||seen.has(r.id)||!r.brand||!['official','leader'].includes(r.source)||
   !['manual','auto','boost','notice','change'].includes(r.kind)||url.protocol!=='https:'||url.username||url.password||
   (r.source==='leader'&&(!r.author||!r.role||!r.identity||!r.identity.startsWith('https://')))||
   ![r.title,r.body,r.tip].every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(s=>typeof s==='string'&&s.trim()))||
   !Number.isFinite(Date.parse(r.date))||[r.start,r.end].some(s=>s&&!Number.isFinite(Date.parse(s)))||
   (r.start&&r.end&&Date.parse(r.start)>=Date.parse(r.end)))throw Error('Invalid reset news: '+r.id)
  seen.add(r.id)
 }
 return JSON.stringify(rows)
}
export async function sendResetFeed(res,method){
 try{
  const data=await resetFeed()
  res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(method==='HEAD'?null:data)
 }catch{res.writeHead(503).end()}
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.parse(await resetFeed(process.argv[2])).length,'reset news items validated')
