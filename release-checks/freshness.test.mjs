import {check,lastSlot} from './freshness.mjs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const now=Date.parse('2026-12-23T15:00:00Z')
const asof='2026-12-23T12:06:00Z',key='2026-12-23-pm'
const news={asof,news:[{title:'article'}],editions:[{key}]}
const draft=JSON.stringify(news)
const reviewId=Date.parse(asof)+'-'+createHash('sha256').update(draft).digest('hex')
const status={asof,key,revision:asof,fresh:23,failed:[],persisted:true,due:false,unreviewed:0,untranslated:0}
const ok={now,status,reviewId,draft,news,resets:[{id:1}],latestResets:[{id:1}]}
assert.deepEqual(check(ok),[])
for(const patch of [{news:{...news,asof:'2026-12-22T15:42:26Z'}},{news:{...news,news:[{title:'older'}]}},{resets:[{id:2}]},{now:Date.parse('2026-12-24T00:00:00Z')},{reviewId:'stale'},...['untranslated','unreviewed','due','failed','revision'].map(k=>({status:{...status,[k]:1}}))])assert.ok(check({...ok,...patch}).length)
for(const [time,expected] of [['2026-12-23T23:59:59Z',12],['2026-12-23T00:00:00Z',0],['2026-12-23T06:00:00Z',6],['2026-12-23T12:00:00Z',12]])assert.equal(lastSlot(Date.parse(time)),Date.UTC(2026,11,23,expected))
console.log('Freshness regression checks passed')
