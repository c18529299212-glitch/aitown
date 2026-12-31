import {dirname} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const sha=data=>createHash('sha256').update(data).digest('hex')

for(const mode of ['off','d1']){
 execFileSync(process.execPath,['reader-build.mjs',mode==='off'?'--no-analytics':'--d1-readership'],{cwd:'source',stdio:'inherit'})
 const source=readFileSync('source/build/reader/dist/server/index.mjs','utf8')
 const split=source.indexOf(';\nconst baseData=')
 const files=JSON.parse(source.slice(12,split))
 const images={}
 for(const [path,[type,body]] of Object.entries(files)){
  if(!type.startsWith('image/'))continue
  images[path]=sha(Buffer.from(body,'base64'))
  assert(/^\/art\/[a-zA-Z0-9_/-]+\.(webp|jpg|jpeg|avif|png)$/.test(path),path)
  const output='build/images'+path
  mkdirSync(dirname(output),{recursive:true})
  writeFileSync(output,Buffer.from(body,'base64'))
  assert.equal(images[path],sha(readFileSync(output)))
  files[path]=[type,null]
 }
 writeFileSync('build/images.json',JSON.stringify(images))
 const anchor="if(!['GET','HEAD'].includes(r.method))return new Response(null,{status:405})"
 const body=source.slice(split)
 assert.equal(body.split(anchor).length,2)
 const reader='const files='+JSON.stringify(files)+body.replace(anchor,anchor+`
   if(Object.hasOwn(files,path)&&files[path][1]===null){
    const asset=await env.ASSETS.fetch(new Request(r.url,{method:r.method}))
    if(!asset.ok)return new Response(null,{status:404})
    const headers=new Headers(asset.headers)
    headers.set('Content-Type',files[path][0])
    headers.set('Cache-Control','public, max-age=2592000, immutable')
    return new Response(asset.body,{headers})
   }`)
 mkdirSync('build',{recursive:true})
 writeFileSync('build/'+mode+'.mjs',reader)
 console.log(mode,sha(reader))
}
