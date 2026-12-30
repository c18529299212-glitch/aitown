import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {realpath,readFile,copyFile,symlink,mkdir,mkdtemp,rm} from 'node:fs/promises'
import {join,dirname} from 'node:path'
import {withGithubHistory} from '../source/github-history.mjs'
import {collect} from '../source/worker/collect.mjs'

const run=promisify(execFile)
const parent=fileURLToPath(new URL('../',import.meta.url))
const env={PATH:'/usr/bin:/bin:/usr/sbin:/sbin', LANG:'en_US.UTF-8', GIT_OPTIONAL_LOCKS:'0'}
export const previous=async()=>JSON.parse((await readFile(join(parent,'source/dist/data.js'),'utf8')).slice(16))

// Run the pinned, unmodified Horizon adapter with a private output tree.
async function horizon(root) {
  const temp=await mkdtemp(join(root,'.horizon-'))
  try {
    const file=join(temp,'job/overseas/collect.py')
    await mkdir(join(temp,'job/overseas'),{recursive:true})
    await symlink(join(parent,'horizon-upstream-1227'),join(temp,'horizon-upstream-1227'))
    await copyFile(join(parent,'source/overseas/collect.py'),file)
    try {
      await run(join(parent,'.horizon-env-1227/bin/python'),['-I','-B',file],{env,timeout:105000})
    } catch (error) {
      // The upstream adapter also exits nonzero when every feed failed.
      if(error.code!==1) throw error
    }
    return JSON.parse(await readFile(join(temp,'job/build/audit/horizon.json'),'utf8'))
  } finally { await rm(temp,{recursive:true,force:true}) }
}
async function readSource(key,url) {
  const {stdout}=await run('/usr/bin/curl',['-q','--proto','=https','--proto-redir','=https','-Lfs',
    '--compressed','--max-time','24','--retry','1','--user-agent','Aitown/2.0',url],
    {env,timeout:55000,maxBuffer:15*1024*1024})
  return stdout
}
export async function capturePrimary(root,base,started,read=readSource) {
  // Only the real scheduled directory can supply previous shifts. Test and
  // replay folders remain independent, even when this file is called directly.
  if(await realpath(dirname(root))===join(parent,'newsroom/local/queue'))base=await withGithubHistory(base,started)
  return collect(base,read,started)
}
export async function capture(root,base) {
  const started=Date.now()
  const [main,supplement]=await Promise.allSettled([capturePrimary(root,base,started),horizon(root)])
  const h=supplement.value || {captured:new Date(started).toISOString(),feeds:{},error:'Horizon unavailable: check pinned revision, environment and network'}
  const primary=main.value || {asof:new Date(started).toISOString(),reports:[],news:[],trending:[],repos:[],models:[],launch:[],error:'Primary collection unavailable'}
  return {primary,h}
}
