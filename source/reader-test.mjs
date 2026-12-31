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
