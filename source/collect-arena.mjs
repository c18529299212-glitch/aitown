import {readFile,writeFile,rename} from 'node:fs/promises'
import {collectArena} from './worker/arena.mjs'
// Surgical API-price refresh: replace only data.js `arena` and the arena-data.js
// seed. Never run collect.mjs for this; its full rewrite conflicts with digest.
const dataUrl=new URL('./dist/data.js',import.meta.url)
const seedUrl=new URL('./dist/arena-data.js',import.meta.url)
const data=JSON.parse((await readFile(dataUrl,'utf8')).slice('window.SNAPSHOT='.length))
const previous=data.arena
const read=async(key,url)=>{
 const r=await fetch(url,{headers:{'User-Agent':'Aitown/2.0'},signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error('HTTP '+r.status+' '+url)
 return r.text()
}
const arena=await collectArena(previous,read)
if(!arena.ok||!arena.models.length){
 console.error('Arena refresh failed; keeping previous snapshot',previous?.asof)
 process.exit(1)
}
const before=new Map((previous?.models||[]).map(m=>[m.id,m]))
for(const m of arena.models){
 const old=before.get(m.id)
 if(!old)console.log('new',m.id,m.input,m.output)
 else if(old.input!==m.input||old.output!==m.output)console.log('price',m.id,old.input+'/'+old.output,'->',m.input+'/'+m.output)
}
for(const id of before.keys())if(!arena.models.some(m=>m.id===id))console.log('dropped',id)
data.arena=arena
await writeFile(new URL('./dist/data.js.tmp',import.meta.url),'window.SNAPSHOT='+JSON.stringify(data))
await rename(new URL('./dist/data.js.tmp',import.meta.url),dataUrl)
await writeFile(new URL('./dist/arena-data.js.tmp',import.meta.url),'window.ARENA_SEED='+JSON.stringify(arena))
await rename(new URL('./dist/arena-data.js.tmp',import.meta.url),seedUrl)
console.log('Arena',arena.asof,'models',arena.models.length,'speeds',arena.models.filter(m=>m.speed>0).length)
