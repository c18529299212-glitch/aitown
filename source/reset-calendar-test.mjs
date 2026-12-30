import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const module={exports:{}}
runInNewContext(readFileSync(new URL('./dist/reset-calendar.js',import.meta.url),'utf8'),{module})
const {isoDay,byDay}=module.exports
assert.equal(isoDay('2026-12-28T00:00:00Z'),'2026-12-27')
assert.equal(isoDay('2027-01-01T07:59:00Z'),'2026-12-31')
assert.equal(isoDay('2027-01-01T08:00:00Z'),'2027-01-01')
assert.equal(isoDay('2026-07-01T07:00:00Z'),'2026-07-01')
assert.equal(isoDay('2026-07-01T06:59:00Z'),'2026-06-30')
assert.equal(isoDay('2026-03-09T07:30:00Z'),'2026-03-09')
assert.equal(isoDay('2026-11-02T07:30:00Z'),'2026-11-01')
const event=(id,when,status='confirmed')=>({id,date:'2027-01-01',calendar:{when,status}})
const a=event('a','2026-12-28T00:00:00Z','started')
const b=event('b','2026-12-27','announced')
const grouped=byDay([a,a,b,event('c','2026-12-27T16:00:00'),event('d','2026-02-30'),{id:'unspecified',date:'2026-12-27'}])
assert.equal(grouped.size,1)
assert.equal(grouped.get('2026-12-27').length,2)
assert.equal(grouped.get('2026-12-27')[0].event.status,'started')
assert.equal(grouped.get('2026-12-27')[1].event.status,'announced')
const feed=JSON.parse(readFileSync(new URL('./dist/reset-news.json',import.meta.url),'utf8'))
assert.equal(byDay(feed).get('2026-12-27')[0].event.status,'started')
assert.equal(byDay(feed).get('2026-12-27')[0].event.when,'2026-12-27T16:00:00-08:00')
assert.equal(byDay(feed).get('2026-12-28').length,2)
assert.equal(byDay(feed).get('2026-12-28')[0].event.status,'announced')
assert.equal(byDay(feed).get('2026-12-28')[1].event.status,'started')
assert.equal(byDay(feed).get('2026-12-29')[0].event.status,'announced')
assert.equal(byDay(feed).get('2026-12-25')[0].event.status,'confirmed')
assert.equal(byDay(feed).get('2026-12-21')[0].event.status,'banked')
assert.equal(byDay(feed).has('2026-12-30'),false)
assert.equal(byDay(feed).get('2026-12-26')[0].event.status,'confirmed')
console.log('PT midnight, daylight savings, date-only and invalid dates, duplicates, multiple events and feed status passed')
