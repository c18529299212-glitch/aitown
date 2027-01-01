import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import site from './build/reader/dist/server/index.mjs'
const get=(p,method='GET')=>site.fetch(new Request('https://aitown.work'+p,{method}),new Proxy({},{get(){throw Error('unexpected binding')}}))
for(const path of ['/','/zh/','/en/','/data.js','/api/settings','/api/mail/status','/feed-en.xml'])assert.equal((await get(path)).status,200,path)
for(const path of ['/update.txt','/api/editor','/api/studio','/api/refresh','/api/dispatch','/api/mail/subscribe'])assert.equal((await get(path)).status,404,path)
for(const path of ['/api/editor','/api/visit','/api/refresh','/api/dispatch','/api/mail/subscribe'])assert.ok((await get(path,'POST')).status>=400)
assert.equal((await (await get('/api/settings')).json()).reader,true)
assert.equal((await (await get('/api/mail/status')).json()).enabled,false)
assert.doesNotMatch(await (await get('/app.js')).text(),/initStudio/)
console.log('Reader isolation OK')
for(const path of ['/api/review','/review','/review.js','/api/review?id=abc'])assert.equal((await get(path)).status,404)
assert.doesNotMatch(await (await get('/growth.js')).text(),/function studioPage/)
import {readFile} from 'node:fs/promises'
import {supplement} from './digest.mjs'
const raw=JSON.parse((await readFile('dist/data.js','utf8')).slice(16))
const dataResponse=await get('/data.js')
assert.match(dataResponse.headers.get('cache-control'),/public, max-age=60, stale-while-revalidate=300/)
const dataEtag=dataResponse.headers.get('etag')
assert.ok(dataEtag)
assert.equal((await site.fetch(new Request('https://aitown.work/data.js',{headers:{'if-none-match':dataEtag}}))).status,304)
const live=JSON.parse((await dataResponse.text()).slice(16))
import {holidayStage} from './holiday-stage.mjs'
import {gzipSync} from 'node:zlib'
const publicSnapshot=runInNewContext((await readFile('dist/paths.js','utf8'))+'\npublicNewsSnapshot',{});
const full=JSON.parse(JSON.stringify(publicSnapshot(holidayStage(supplement(raw)))))
// data.js is the partial first-paint snapshot; data-extra.json carries the
// bodies, older summaries, archive and full guides. Together they must
// reconstruct the full public snapshot exactly.
assert.equal(live.partial,true)
assert.ok(gzipSync(JSON.stringify(live)).length<150*1024,'core snapshot stays under 150KB gzip')
const extraResponse=await get('/data-extra.json')
assert.equal(extraResponse.status,200)
assert.match(extraResponse.headers.get('cache-control'),/public, max-age=60/)
const extra=await extraResponse.json()
const merged=JSON.parse(JSON.stringify(live))
for(const [url,rest] of Object.entries(extra.translations)){
 const row=merged.translations[url]||(merged.translations[url]={})
 Object.assign(row,rest);delete row.edited;delete row.hasSections
}
const byUrl=new Map(merged.news.map(x=>[x.url,x]))
for(const [url,rest] of Object.entries(extra.news))Object.assign(byUrl.get(url),rest)
merged.editions=extra.editions;merged.guides=extra.guides
merged.eveningGuides=extra.eveningGuides;merged.archive=extra.archive;merged.history=extra.history
delete merged.partial
assert.deepEqual(merged,full)
const homeResponse=await get('/')
assert.match(homeResponse.headers.get('cache-control'),/public, max-age=60, stale-while-revalidate=300/)
assert.ok(homeResponse.headers.get('etag'))
const imageResponse=await get('/art/sentinel.webp')
assert.equal(imageResponse.status,200)
assert.equal(imageResponse.headers.get('cache-control'),'public, max-age=2592000, immutable')
assert.deepEqual(await (await get('/reset-news.json')).json(),JSON.parse(await readFile('dist/reset-news.json')))
assert.equal(live.news.filter(x=>x.url.includes('openai-safety-cases-update')).length,1)
assert.ok(live.editions.slice(0,2).every(x=>x.title.startsWith('Aitown ')&&x.titleEn.startsWith('Aitown ')))
const urls=[...(await (await get('/sitemap.xml')).text()).matchAll(/<loc>https:\/\/aitown\.work([^<]+)<\/loc>/g)].map(x=>x[1])
assert.ok(urls.length>800)
for(const [i,path] of urls.entries()){
 const res=await site.fetch(new Request('https://aitown.work'+path,{headers:{'cf-connecting-ip':'192.0.2.'+(1+Math.floor(i/15))}}))
 assert.equal(res.status,200,path)
 const html=await res.text()
 assert.ok(html.includes('<title>')&&!html.includes('>undefined<'),path)
}
console.log(urls.length,'reader URLs verified',live.news.length,'stories')

// P0 regression checks (2027-01-01 fix list).
{
 const head=async p=>{const r=await get(p);return {status:r.status,loc:r.headers.get('location'),body:await r.text()}}
 // P0-03 short addresses 301 to localized pages, query preserved; alias too.
 for(const [from,to] of [['/github','/en/github/'],['/github/','/en/github/'],['/models/','/en/models/'],['/tools/','/en/tools/'],['/resets/','/en/usage-resets/'],['/en/resets/','/en/usage-resets/'],['/subscriptions','/en/subscriptions/'],['/token-counter','/en/token-counter/'],['/community','/en/community/'],['/about','/en/about/'],['/advertise','/en/advertise/'],['/usage-resets','/en/usage-resets/']]){
  const r=await head(from);assert.equal(r.status,301,from);assert.equal(r.loc,to,from)
 }
 assert.equal((await head('/github?utm_source=x')).loc,'/en/github/?utm_source=x')
 const zhRes=await site.fetch(new Request('https://aitown.work/github',{headers:{'accept-language':'zh-CN,zh;q=0.9'}}))
 assert.equal(zhRes.headers.get('location'),'/zh/github/')
 // Branded 404, real 404 status, no soft redirect.
 const nf=await head('/definitely-not-a-page')
 assert.equal(nf.status,404);assert.match(nf.body,/Aitown/);assert.match(nf.body,/wandered off/)
 assert.match(nf.body,/\/en\/models\//);assert.match(nf.body,/name="q"/)
 const nfZh=await head('/zh/definitely-not-a-page')
 assert.equal(nfZh.status,404);assert.match(nfZh.body,/走丢了/)
 // P0-01 sorted boards + sort-key labels, both languages.
 const metricColumn=(html,label)=>{
  const rows=[...html.matchAll(new RegExp('data-label="'+label+'">([^<]+)<','g'))].map(m=>Number(m[1].replace(/[^0-9.]/g,'')))
  return rows
 }
 for(const locale of ['en','zh']){
  const models=await (await get('/'+locale+'/models/')).text()
  assert.match(models,locale==='en'?/Sorted by blended API price, low to high/:/按综合 API 价格从低到高排序/)
  assert.match(models,locale==='en'?/Sorted by downloads, high to low/:/按下载量从高到低排序/)
  const blended=metricColumn(models,locale==='en'?'Blended':'综合价')
  assert.ok(blended.length>=20,'blended rows '+locale)
  assert.ok(blended.every((v,i)=>!i||v>=blended[i-1]-1e-9),'blended ascending '+locale+' '+blended.join(','))
  const downloads=metricColumn(models,locale==='en'?'Downloads':'下载量')
  assert.ok(downloads.length>=20&&downloads.every((v,i)=>!i||v<=downloads[i-1]),'downloads descending '+locale)
  const github=await (await get('/'+locale+'/github/')).text()
  assert.match(github,locale==='en'?/Sorted by stars gained today, high to low/:/按今日新增 Stars 从高到低排序/)
  const today=metricColumn(github,locale==='en'?'Stars today':'今日新增星')
  assert.ok(today.length>=10&&today.every((v,i)=>!i||v<=today[i-1]),'trending descending '+locale+' '+today.join(','))
 }
 // P0-02 tools default count in server HTML and category placement.
 for(const locale of ['en','zh']){
  const tools=await (await get('/'+locale+'/tools/')).text()
  assert.match(tools,locale==='en'?/32 of 32 tools/:/显示 32 \/ 32 个工具/)
  assert.equal((tools.match(/class="tool-card"/g)||[]).length,32,'tool cards '+locale)
  const writing=tools.slice(tools.indexOf('data-group="writing"'),tools.indexOf('data-group="coding"'))
  assert.match(writing,/Writesonic/);assert.match(writing,/Jasper/)
  const coding=tools.slice(tools.indexOf('data-group="coding"'),tools.indexOf('data-group="automation"'))
  assert.doesNotMatch(coding,/Writesonic|Jasper/)
  assert.match(tools,/id="tool-clear"/)
 }
 const toolsJs=await (await get('/tools-directory.js')).text()
 assert.doesNotMatch(toolsJs,/hi>=9999\?p>50:p<=hi\)&&/)
 assert.match(toolsJs,/allPrices/)
 // P0-04/05 home hero + converged nav live in the SPA bundle.
 const app=await (await get('/app.js')).text()
 assert.match(app,/home-hero/);assert.match(app,/twice-daily AI briefing/)
 assert.match(app,/moreNav/);assert.doesNotMatch(app,/rc-sr/)
 console.log('P0 regression checks OK')
}
