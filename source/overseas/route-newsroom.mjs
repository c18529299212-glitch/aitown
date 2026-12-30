// Keep manual release preparation independent of the scheduled editorial queue.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const args=process.argv.slice(2)
if(args[0]==='--manual')process.argv.splice(2,1)
else if(['--scheduled','--test'].includes(args[0])||
        process.env.CODEX_THREAD_ID===(process.env.AITOWN_LEGACY_THREAD||'__disabled__')){
  const script=fileURLToPath(new URL('./discover.sh',import.meta.url))
  const child=spawnSync('/bin/bash',[script,...args],{stdio:'inherit'})
  if(child.error)throw child.error
  process.exit(child.status??1)
}
