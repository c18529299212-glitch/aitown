import {publicationDates} from './publication-dates.mjs'
import {githubChanges} from './worker/collect.mjs'
import {isDeepStrictEqual} from 'node:util'
import {buildPulse} from './pulse-history.mjs'
import {holidayStage} from './holiday-stage.mjs'
import {supplement} from "./digest.mjs"
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {extname} from 'node:path'
const files={}
for (const f of await readdir('dist',{recursive:true,withFileTypes:true})){
 if(!f.isFile())continue
 const path=f.parentPath+'/'+f.name,ext=extname(path)
 const mime={'.json':'application/json; charset=utf-8','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.txt':'text/plain; charset=utf-8'}[ext]
 if(!mime)throw Error(path)
 files[path.slice(4).replaceAll('\\','/')]=[mime,(await readFile(path)).toString(mime.startsWith('image/')?'base64':'utf8')]
}
const prefix="window.SNAPSHOT="
const snapshot=JSON.parse(files['/data.js'][1].slice(prefix.length))
// P0-01 ranking guard: a titled board must be stored in the order its title
// promises. Rendering also sorts defensively, but a scrambled snapshot must
// fail the build instead of silently shipping. Missing metrics go last.
{
 const assertBoard=(name,rows,key,dir)=>{
  let prev=null,missing=0
  for(const row of rows||[]){
   const value=key(row)
   if(value==null||!Number.isFinite(value)){missing++;continue}
   if(missing)throw Error(name+': ranked row after missing metric')
   if(prev!==null&&(dir==='asc'?value<prev:value>prev))
    throw Error(name+': not monotonic ('+dir+') at '+value+' after '+prev)
   prev=value
  }
  if(missing)console.warn(name+':',missing,'rows without metric, placed last')
 }
 assertBoard('arena price ranking',snapshot.arena?.models,m=>m.input*.75+m.output*.25,'asc')
 assertBoard('open models by downloads',snapshot.models,x=>x.downloads,'desc')
 assertBoard('github trending today',snapshot.trending,x=>x.today,'desc')
 assertBoard('github most-starred',snapshot.repos,x=>x.stars,'desc')
 assertBoard('github new projects',snapshot.launch,x=>x.stars,'desc')
 assertBoard('github 24h growth',snapshot.growth,x=>x.gain,'desc')
}
// A reader build must reproduce the reviewed snapshot without consulting the live queue.
// Growth may be sampled after the editorial asof (surgical chart refresh);
// validate against the growth sample time, not the edition timestamp.
const growthSnapshot=snapshot.growthAsOf?{...snapshot,asof:snapshot.growthAsOf,
 reports:snapshot.reports.map(r=>['repos','launch'].includes(r.key)?{...r,at:snapshot.growthAsOf}:r)}:snapshot
const expected=githubChanges(growthSnapshot,snapshot.history||[])
if(!isDeepStrictEqual(snapshot.growth,expected.growth)||snapshot.growthStatus&&
   ['growthStatus','growthBase','growthCompared','hours'].some(k=>snapshot[k]!==expected[k]))
 throw Error('GitHub growth does not match the reviewed samples')
files["/data.js"][1]=prefix+JSON.stringify(supplement(snapshot))
const snapshotForPulse=runInNewContext(files['/paths.js'][1]+'\npublicNewsSnapshot(data)',{data:JSON.parse(files['/data.js'][1].slice(prefix.length))})
const releaseTopics=await buildPulse({...files,'/data.js':[files['/data.js'][0],prefix+JSON.stringify(snapshotForPulse)]})
const dir='build/dist'
await mkdir(dir+'/server',{recursive:true})
const guides={}
for (const name of ['trending','models','projects']){
 const obj=JSON.parse(files['/'+name+'.js'][1].split(/^[^=]+=/)[1].trim().replace(/;$/,''))
 for(const id in obj)guides[(name==='models'?'https://huggingface.co/':'https://github.com/')+id]=true
}
const seeds={guides,publications:publicationDates(),news:JSON.parse(await readFile('worker/news-seed.json','utf8'))}
const parts=await Promise.all(['security','collect','editor','arena','mailing','growth','topics','discover','prints','site'].map(name=>readFile('worker/'+name+'.mjs','utf8')))
const worker='const files='+JSON.stringify(files)+';\nconst baseData=JSON.parse(files["/data.js"][1].slice("window.SNAPSHOT=".length));\nconst seeds='+JSON.stringify(seeds)+';\n'+'const releaseTopics='+JSON.stringify(releaseTopics)+';\n'+files['/costs.js'][1]+'\n'+files['/plans.js'][1]+'\n'+files['/reset-context.js'][1]+'\n'+'\n'+files['/paths.js'][1]+files['/analysis.js'][1]+files['/oversight.js'][1]+files['/project-guide.js'][1]+files['/modalities.js'][1]+holidayStage.toString()+'\n'+parts.join('\n')
await writeFile(dir+'/server/index.js',worker)
console.log('Bundled',Object.keys(files).length,'static files. Worker bytes:',Buffer.byteLength(worker))
