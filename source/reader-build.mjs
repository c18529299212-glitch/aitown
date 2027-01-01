import './build.mjs'
import {saveReaderPulse} from './pulse-history.mjs'
import {prepareReader} from './reader-assets.mjs'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const out='build/reader/dist/server'
await mkdir(out,{recursive:true})
const source=await readFile('build/dist/server/index.js','utf8')
const split=source.indexOf(';\nconst baseData=')
const files=JSON.parse(source.slice('const files='.length,split))
delete files['/update.txt']
files['/growth.js'][1]=files['/growth.js'][1].replace('siteOptions={slots:{}}','siteOptions={reader:true,slots:{}}').split('function studioPage()')[0]
files['/index.html'][1]=files['/index.html'][1].replace('<a href="#studio" id="ops"></a>','<span id="ops" hidden></span>')
files['/app.js'][1]=files['/app.js'][1].replace("$('body').innerHTML=studioPage()\n  initStudio()", "location.replace('#home')")
// Embed the untouched review and apply only the separately curated stories at runtime.
const raw=await readFile('dist/data.js','utf8')
const snapshot=JSON.parse(raw.slice(16))
const merged=JSON.parse(files['/data.js'][1].slice(16))
// Guard: a source timestamp must never be later than the edition asof (future-time bug, 2027-01-01 Reuters 17:00 UTC).
for(const x of [...merged.news,...merged.archive])if(x.time?.length>10&&Date.parse(x.time)>Date.parse(merged.asof))throw Error('Future source time: '+x.id+' '+x.time+' > asof '+merged.asof)
const overrides=merged.news.filter(x=>!snapshot.news.some(y=>JSON.stringify(x)===JSON.stringify(y)))
const translations=Object.fromEntries(Object.entries(merged.translations).filter(([url,row])=>JSON.stringify(snapshot.translations[url])!==JSON.stringify(row)))
files['/data.js'][1]=raw
// Keep the editorial order even when a previous story is promoted in place.
const rawIndex=new Map(snapshot.news.map((x,i)=>[x.url,i]))
const positions=new Map(overrides.map((x,i)=>[x.url,~i]))
const order=merged.news.map(x=>positions.get(x.url)??rawIndex.get(x.url))
if(new Set(order).size!==order.length||order.includes(undefined))throw Error('Ambiguous news order')
// Carry editorial captions into the archive without altering the newsroom snapshot.
const archivedPlates=merged.archive.filter(x=>x.illustration).map(x=>x.url)
const overlay=`
for(const x of baseData.archive)if(x.source&&${JSON.stringify(archivedPlates)}.includes(x.url))x.illustration=true
baseData.asof=${JSON.stringify(merged.asof)}
baseData.selectedProjects=${JSON.stringify(merged.selectedProjects)}
baseData.eveningGuides=${JSON.stringify(merged.eveningGuides)}
baseData.editions=${JSON.stringify(merged.editions)}
const curated=${JSON.stringify(overrides)}
baseData.news=${JSON.stringify(order)}.map(i=>i<0?curated[~i]:baseData.news[i])
Object.assign(baseData.translations,${JSON.stringify(translations)})
`
const body=source.slice(split,source.lastIndexOf('export default {')).replace('\nconst seeds=',()=>overlay+'const seeds=')
let entry=await readFile('reader-entry.txt','utf8')
if(process.argv.includes('--no-analytics')){
 // Mac-only studio. No traffic storage, visitor identifiers or analytics endpoints.
 entry=entry.replace(/^   if\(path==='\/api\/(visit|traffic)'\).*$/gm,'')
 files['/visits.js'][1]="function countSection(){};function observeRecommendations(){};document.getElementById('reader-privacy')?.remove()"
 const growth=files['/growth.js'][1]
 const start=growth.indexOf(`+'<button id="privacy">`)
 const end=growth.indexOf('\n}\nfunction renderExtras',start)
 if(start<0||end<0||/recordTraffic|trafficReport/.test(entry))throw Error('Review reader analytics changes')
 files['/growth.js'][1]=growth.slice(0,start)+growth.slice(end)
}else if(process.argv.includes('--d1-readership')){
 files['/visits.js'][1]=files['/visits.js'][1].replace('const recommendationTracking=false','const recommendationTracking=true')
 entry=entry.replace("if(path==='/api/visit')return recordTraffic(r,env)","if(path==='/api/visit')return recordVisit(r,env)")
  .replace("if(path==='/api/traffic')return trafficReport(r,env)","if(path==='/api/stats')return readershipReport(r,env)")
  .replace("ANALYTICS_ENABLED:'false'","ANALYTICS_ENABLED:'true'")
 if(!entry.includes('return recordVisit(r,env)')||/recordTraffic|trafficReport/.test(entry))throw Error('Review D1 reader routes')
 entry=(await readFile('worker/readership.mjs','utf8'))+'\n'+entry
}else entry=(await readFile('worker/traffic.mjs','utf8'))+'\n'+entry
// Finalize the scripts only after analytics opt-out and privacy controls are applied.
prepareReader(files,merged)
const worker='const files='+JSON.stringify(files)+body+entry
await writeFile(out+'/index.mjs',worker)
await writeFile(out+'/index.js',worker)
await saveReaderPulse((await import('./'+out+'/index.mjs')).default)
