import {execFileSync} from 'node:child_process'
import {writeFile,rename} from 'node:fs/promises'
// Manual, all-or-nothing HF snapshot. Never run repository code or download model weights.
const tasks=['text-to-video','image-to-video','text-to-speech','automatic-speech-recognition','text-to-image','text-to-audio']
const rows=[]
for(const task of tasks){
 const url='https://huggingface.co/api/models?pipeline_tag='+task+'&sort=trendingScore&limit=30'
 const data=JSON.parse(execFileSync('curl',['--fail','--silent','--show-error','--retry','2','--max-time','24',url],{maxBuffer:4*1024*1024}))
 const items=data.filter(x=>x.pipeline_tag===task&&!x.private&&!x.disabled&&!x.gated&&/^[\w.-]+\/[\w.-]+$/.test(x.id)&&
  !/nsfw|uncensored|18\+|explicit|porn|nude|adult|sexy|fetish|diarization|lora\b/i.test([x.id,...x.tags].join(' '))&&[x.trendingScore,x.likes,x.downloads].every(Number.isFinite))
  .slice(0,8).map(x=>({title:x.id,url:'https://huggingface.co/'+x.id,task,score:x.trendingScore,downloads:x.downloads,likes:x.likes,
   created:x.createdAt?.slice(0,10),tags:[task],library:x.library_name?.slice(0,60),license:x.tags.find(k=>k.startsWith('license:'))?.slice(8,68)}))
 if(!items.length)throw Error('Empty task: '+task)
 rows.push(...items)
 console.log(task,items.length,items[0].title)
}
const output='dist/media-models.js'
await writeFile(output+'.tmp','window.MEDIA_MODELS='+JSON.stringify({asof:new Date().toISOString(),rows},null,1)+'\n')
await rename(output+'.tmp',output)
