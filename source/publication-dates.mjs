import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// Only confirmed Aitown deployments belong here. Imported source, feed,
// editorial check and build timestamps are not the site's publication dates.
export const batches=JSON.parse(readFileSync(new URL('./worker/publications.json',import.meta.url)))
export function publicationDates(history=batches){
 const dates=Object.create(null)
 for(const {articles,timestamp,release,version} of history){
  assert.match(release,/^[a-z0-9-]+$/)
  assert.match(version,/^[a-f0-9-]{36}$/)
  assert.match(timestamp,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/)
  assert.equal(new Date(timestamp).toISOString(),timestamp.replace('Z','.000Z'))
  for(const path of articles){
   assert.match(path,/^news\/[a-z0-9-]+$/)
   assert(!dates[path],'Repeated first publication for '+path)
   dates[path]=timestamp
  }
 }
 return dates
}
