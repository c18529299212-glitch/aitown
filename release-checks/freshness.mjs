// Local release check only. Never deploy this directory or supply secrets in argv.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'
const digest=s=>createHash('sha256').update(s).digest('hex')
const dayMs=86400000
export function lastSlot(now){
 const today=Math.floor(now/dayMs)*dayMs
 // 08:00, 14:00, 20:00 in Beijing.
 return [12,6,0,-12].map(h=>today+h*3600000).find(t=>t<=now)
}
export function check({now=Date.now(),status,reviewId,draft,news,resets,latestResets}){
 const issues=[]
 const asof=Date.parse(status.asof)
 if(!Number.isFinite(asof)||asof<lastSlot(now)||asof>now)issues.push('后台未完成最近一轮定时采集，或时间异常')
 if(status.persisted!==true||status.due!==false||status.unreviewed!==0||status.untranslated!==0||!status.fresh||status.failed?.length!==0)issues.push('后台有未完成编辑、采集失败或状态不完整')
 if(reviewId!==asof+'-'+digest(draft))issues.push('待发稿编号与内容不一致')
 const expected=JSON.parse(draft)
 if(!status.revision||status.revision!==(expected.editorVersion||expected.asof)||status.asof!==expected.asof||!expected.editions?.some(x=>x.key===status.key))issues.push('后台最新修订或期号与待发稿不一致')
 if(!Array.isArray(news.news)||!news.news.length||!isDeepStrictEqual(expected,news))issues.push('发布包新闻与后台最新待发稿不一致')
 if(!Array.isArray(latestResets)||!latestResets.length||!isDeepStrictEqual(resets,latestResets))issues.push('发布包额度消息与本机巡检源不一致')
 return issues
}
