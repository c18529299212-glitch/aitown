// Compare a candidate with the Mac newsroom and latest quota checks. No release action.
import {check,lastSlot} from './release-checks/freshness.mjs'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const file=process.argv[2]||'build/d1.mjs'
const text=path=>readFile(path,'utf8')
const worker=await text(file)
const files=JSON.parse(worker.slice(12,worker.indexOf(';\nconst baseData=')))
assert(worker.includes("PUBLIC_READ_ONLY:'true'")&&!files['/update.txt'])
const news=JSON.parse(files['/data.js'][1].slice(16))
const resets=JSON.parse(files['/reset-news.json'][1])
const latestResets=JSON.parse(await text(process.env.AITOWN_RESET_SOURCE || 'local/reset-news.json'))
const local=async path=>{
 const r=await fetch('http://127.0.0.1:3488/api/'+path,{redirect:'error',signal:AbortSignal.timeout(8000)})
 assert.equal(r.status,200)
 return r.text()
}
const status=JSON.parse(await local('status'))
const {state:reviewId,items}=JSON.parse(await local('review'))
assert(/^\d{13}-[0-9a-f]{64}$/.test(reviewId)&&items.includes(reviewId))
const draft=await local('review?id='+reviewId)
const issues=check({status,reviewId,draft,news,resets,latestResets})
assert(worker===await text(file))
console.log({revision:createHash('sha256').update(worker).digest('hex').slice(0,12),news:news.asof,required:new Date(lastSlot(Date.now())).toISOString(),counts:[resets.length,latestResets.length],issues})
if(issues.length)process.exitCode=1
