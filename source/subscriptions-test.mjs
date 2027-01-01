import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const context=vm.createContext({})
const run=code=>vm.runInContext(code,context)
run(fs.readFileSync('dist/plans.js','utf8'))
const {personal,organization,brands}=run('planBook')
const format=run('planUSD'),compare=run('planComparison'),render=run('renderPlans')
const expected={
 chat:[['Go',800],['Plus',2000],['Pro 100',10000],['Pro 200',20000],['Pro 500',50000]],
 claude:[['Pro',2000,20000],['Max',10000],['Ultra',20000]],
 google:[['Plus · 400 GB',499,4999],['Plus · 2 TB',999,9999],['Pro · 5 TB',1999,19999],['Pro · 10 TB',4999],['Ultra · 5×',9999],['Ultra · 20×',19999]],
 grok:[['Plus',800,8000],['Premium',3000,30000],['Super',10000,100000],['Ultra',20000,200000]]
}
assert.equal(new Set(personal.map(p=>p.key)).size,18)
assert.equal(organization.length,31)
assert.equal(new Set(organization.map(p=>[p.brand,p.name].join('/'))).size,organization.length)
const groups=['personal','team','bundle','special']
const offers=[...personal,...organization]
const byKey=new Map(offers.map(p=>[p.key,p]))
const groupOf=p=>p.group||'personal'
assert.equal(byKey.size,49)
assert(offers.every(p=>typeof p.key==='string'&&p.key.length))
assert.deepEqual(groups.map(g=>offers.filter(p=>groupOf(p)===g).length),[18,13,4,14])
// Monthly and annual-commitment seat rates are independent. No price means
// either that billing term is unavailable or the offer requires a quote.
const seatRates={
 team:[[2500,2000],[12500,10000],[null,null],[2500,2000],[12500,10000],[null,2000],
       [2500,2000,true],[12500,10000,true],[null,3000,true],[3000,null],[10000,null],[20000,null],[null,null]],
 bundle:[[840,700],[1680,1400],[2640,2200],[null,null]],
 special:[[null,null],[null,null],[null,null],[null,null],[1000,800],[null,null],[null,null],
          [800,null],[300,null],[null,null],[2400,2000],[420,350],[740,616],[null,null]]
}
for(const [group,rates] of Object.entries(seatRates)){
 const rows=offers.filter(p=>p.group===group)
 assert.deepEqual(rows.map(p=>[p.month,p.commit,!!p.from]),rates.map(([m,c,from=false])=>[m,c,from]),group)
}
const officialHosts=['claude.com','chatgpt.com','openai.com','google.com','grok.com','antigravity.google']
for(const item of [...personal,...organization]){
 assert(!/\bfree\b|免费/i.test(item.name))
 assert(item.info.every(x=>x.length>4))
 const u=new URL(item.url)
 assert(u.protocol==='https:'&&officialHosts.some(h=>u.hostname===h||u.hostname.endsWith('.'+h)),u.href)
 for(const v of [item.month,item.year,item.commit])if(v!=null)assert(Number.isInteger(v)&&v>0)
 if(item.year)assert(item.month*12>item.year)
}
for(const [id,offers] of Object.entries(expected)){
 const values=Array.from(personal.filter(p=>p.brand===id),x=>[x.name,x.month,...x.year?[x.year]:[]])
 assert.deepEqual(values,offers)
}
assert.equal(compare([]),null)
assert.equal(compare(['invalid']),null)
assert.equal(compare(['plus','plus']).list.length,1)
assert.equal(compare(['plus','pro5']).sum,3999)
assert.equal(compare(['plus','pro5']).range,1)
assert.equal(compare(['max','cultra']).sum,null)
assert.equal(compare(['pro5','pro10']).range,3000)
assert.equal(compare(['plus','pro5','cpro','xplus']).sum,6799)
for(const [i,group] of groups.entries()){
 const keys=offers.filter(p=>groupOf(p)===group).map(p=>p.key)
 assert.equal(compare([keys[0],offers.find(p=>groupOf(p)===groups[(i+1)%groups.length]).key]),null)
 const result=compare([keys[0],keys[0],...keys.slice(1,4)])
 assert.deepEqual(Array.from(result.list,p=>p.key),keys.slice(0,4))
 if(keys.length>4)assert.equal(compare(keys.slice(0,5)),null)
 if(group!=='personal'){
  assert.equal(result.sum,null)
  assert.equal(result.range,null)
 }
}
assert.equal(format(1),'$0.01')
assert.equal(format(Math.round(20000/12)),'$16.67')
assert.equal(format(Math.round(8000/12)),'$6.67')
assert.throws(()=>format(null))
const shown=['personal','team']
const team=organization.filter(p=>p.group==='team')
const attr=(tag,key)=>tag.match(new RegExp('\\b'+key+'="([^"]*)"'))?.[1]
const visible=html=>html.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').trim()
const keysIn=(html,key)=>Array.from(html.matchAll(new RegExp(key+'="([^"]+)"','g')),m=>m[1])
const results=page=>Array.from(page.matchAll(/<section\b[^>]*data-sp-compare="[^"]+"[^>]*>[\s\S]*?<\/section>/g),m=>m[0])
const resultFor=(page,group)=>results(page).find(s=>attr(s,'data-sp-compare')===group)
const keysOf=block=>keysIn(block,'data-sp-key')
function checkMatrix(block,group,keys,en,mode){
 const t=(zh,eng)=>en?eng:zh
 assert(block&&keys.length>0&&keys.length<=4,group+' column count')
 assert(block.includes('aria-expanded="false" aria-controls="sp-prices-'+group+'"'))
 assert(block.includes('id="sp-prices-'+group+'" hidden'))
 assert.equal(attr(block,'data-sp-mode'),mode)
 assert.equal(attr(block,'data-sp-cols'),String(keys.length))
 assert.deepEqual(keysOf(block),keys)
 assert.match(block,/<table\b[^>]*class="sp-matrix"/)
 const headings=Array.from(block.matchAll(/<th\b[^>]*data-sp-key="[^"]+"[^>]*>[\s\S]*?<\/th>/g),m=>m[0])
 const rows=new Map()
 for(const [,name,html] of block.matchAll(/<tr data-sp-row="(\w+)">([\s\S]*?)<\/tr>/g)){
  const cells=Array.from(html.matchAll(/<td\b[^>]*>[\s\S]*?<\/td>/g),m=>m[0])
  assert.equal(cells.length,keys.length,group+' '+name)
  assert.match(html,/<th scope="row">[^<]+<\/th>/)
  rows.set(name,cells)
 }
 assert.equal(rows.has('year'),group==='personal')
 if(group!=='personal')assert.doesNotMatch(block,/月价差|合计|Monthly spread|Together/)
 for(const [i,key] of keys.entries()){
  const p=byKey.get(key),header=headings[i]
  assert.equal(groupOf(p),group)
  assert.equal(attr(header,'scope'),'col')
  assert.equal(attr(header,'data-sp-brand'),p.brand)
  assert(visible(header).includes(brands[p.brand][0])&&visible(header).includes(p.name),key)
  const cell=name=>visible(rows.get(name)[i])
  const quote=p.month==null&&p.commit==null
  const price=n=>quote?t('需询价','Get a quote'):n==null?'—':format(n)+(p.from?t(' 起','+'):'')
  assert.equal(cell('month'),price(p.month),key+' monthly')
  assert.equal(cell('annual'),price(p.year?Math.round(p.year/12):p.commit),key+' annual monthly rate')
  if(group==='personal'){
   const yearly=p.year?format(p.year)+t('年省 ','Save ')+format(12*p.month-p.year):'—'
   assert.equal(cell('year'),yearly,key+' annual total and savings')
  }
  assert.equal(cell('unit'),group==='personal'?t('个人','Person'):quote?t('按合同','By contract'):t('每席','Seat'),key)
  assert.equal(cell('terms'),p.info[+en],key)
  assert.equal(attr(rows.get('source')[i],'href'),p.url,key+' source')
 }
}
run(fs.readFileSync('dist/costs.js','utf8'))
run(fs.readFileSync('worker/topics.mjs','utf8'))
context.URL=URL
context.address=url=>url
context.markup=String
context.arenaUI={quickPage:()=>''}
run(fs.readFileSync('dist/desk.js','utf8'))
function checkEntries(en,plain){
 const locale=en?'en':'zh',lang=(zh,eng)=>en?eng:zh
 const standalone=run('topicPage')(run('topicPages').find(p=>p.key==='subscriptions/'),{news:[]},en)
 for(const id of ['subscription-or-api','plan-references'])assert(standalone.body.includes('<details id="'+id+'"><summary>'))
 assert(standalone.body.includes(plain),locale+' server-side price catalogue')
 const serverBoard={dataset:{spLang:locale}}
 const handlers={}
 context.document={
  querySelector:selector=>selector==='.subscription-board[data-static]'?serverBoard:null,
  addEventListener:(type,fn)=>{handlers[type]=fn}
 }
 context.en=en
 context.t=lang
 // Load the same UI twice, once per language, without sharing selections.
 context.subscriptionsUI=run('(()=>{'+fs.readFileSync('dist/plan-ui.js','utf8')+'\nreturn subscriptionsUI})()')
 const active=render(en,{active:true})
 assert.deepEqual(keysIn(active,'data-sp-to'),[...Object.keys(brands),...Object.keys(brands)])
 assert(!render(en,{active:true,brand:'google'}).includes('data-sp-to'))
 assert(!render(en,{active:true,sort:'asc'}).includes('data-sp-to'))
 assert(serverBoard.outerHTML===active,locale+' guide activates the full interactive catalogue')
 const app=run('planPage()')
 assert(app.includes(active)&&!app.includes('选购指南')&&!app.includes('Buying guide'),locale+' no buying-guide entry')
 // Dispatch the controls the board actually rendered. Page replacement and
 // focus are browser concerns. Only the resulting selection state matters here.
 const page=()=>context.subscriptionsUI.html(en)
 const click=(name,value,group,atLimit=false)=>{
  const button=Array.from(page().matchAll(/<button\b[^>]*>/g),m=>m[0])
   .find(tag=>tag.includes('data-sp-'+name+(value?'="'+value+'"':''))&&(!group||attr(tag,'data-sp-section')===group))
  assert(button,'missing '+name+' '+(value||group))
  const dataset=Object.fromEntries(Array.from(button.matchAll(/data-sp-(\w+)(?:="([^"]*)")?/g),([,k,v])=>['sp'+k[0].toUpperCase()+k.slice(1),v||'']))
  const board=atLimit?{querySelector:()=>null}:null
  const target={dataset,hasAttribute:key=>button.includes(key),closest:selector=>selector==='.subscription-board'?board:target}
  handlers.click({target})
 }
 const selected=g=>keysOf(resultFor(page(),g))
 click('pick','plus','personal')
 click('group','team')
 const team=offers.filter(p=>p.group==='team').slice(0,4).map(p=>p.key)
 for(const key of team)click('pick',key,'team')
 click('pick','team-claude-team-premium','team',true)
 assert.deepEqual(selected('team'),team)
 const change=(spSelect,value)=>handlers.change({target:{dataset:{spSelect},value,closest:()=>null}})
 change('brand','google')
 change('sort','desc')
 assert.deepEqual(selected('team'),team)
 change('brand','all')
 change('sort','brand')
 click('group','all')
 assert.deepEqual(selected('personal'),['plus'])
 assert.deepEqual(selected('team'),team)
 click('remove',team[0],'team')
 assert.deepEqual(selected('team'),team.slice(1))
 click('clear',null,'team')
 assert.equal(resultFor(page(),'team'),undefined)
 assert.deepEqual(selected('personal'),['plus'])
 click('pick','plus','personal')
 assert.deepEqual(results(page()),[])
 assert(!page().includes('data-sp-jump'))
}
for(const en of [false,true]){
 const plain=render(en)
 checkEntries(en,plain)
 assert.deepEqual(results(plain),[])
 assert.doesNotMatch(plain,/示例对比|待对比|Example comparison|办公套装|Office bundles|教育与特定机构|Special programs|data-sp-jump|sp-scroll|sp-result/)
 for(const group of ['bundle','special','other'])assert.equal(render(en,{group,active:true}),render(en,{active:true}))
 for(const group of shown){
  const catalogue=offers.filter(p=>groupOf(p)===group)
  for(let i=0;i<catalogue.length;i+=4){
   const keys=catalogue.slice(i,i+4).map(p=>p.key)
   const page=render(en,{active:true,group,keys})
   const block=resultFor(page,group)
   checkMatrix(block,group,keys,en,'selected')
   assert.deepEqual(keysIn(block,'data-sp-remove'),keys)
   for(const [tag] of page.matchAll(/<button\b[^>]*data-sp-pick="[^"]+"[^>]*>/g)){
    const chosen=keys.includes(attr(tag,'data-sp-pick'))
    assert.equal(attr(tag,'data-sp-section'),group)
    assert.equal(attr(tag,'aria-pressed'),String(chosen))
    assert.equal(attr(tag,'aria-disabled')==='true',!chosen&&keys.length===4)
   }
  }
 }
 assert(!/undefined|NaN|\bFree\b|免费|\$0(?:[^.]|$)/i.test(plain))
 assert(!plain.includes('data-sp-pick='))
 for(const [name,url] of Object.values(brands))assert(plain.includes('href="'+url+'"')&&plain.includes(name))
 const panels=Array.from(plain.matchAll(/<section class="tg-plan" data-sp-brand="([^"]+)">([\s\S]*?)<\/section>/g))
 assert.equal(panels.length,8)
 for(const [i,[,brand,html]] of panels.entries()){
   assert.equal(brand,Object.keys(brands)[i%4])
   const items=(i<4?personal:team).filter(p=>p.brand===brand)
   assert.deepEqual(keysIn(html,'data-offer'),Array.from(items,p=>p.key))
   for(const p of items)assert(html.includes('href="'+p.url+'"'),p.name)
 }
 for(const p of personal){
  const row=plain.split('data-offer="'+p.key+'"')[1].split('</div>')[0]
  assert(row.includes(p.name)&&row.includes(format(p.month)),p.key)
  if(p.year)assert(row.includes(format(p.year))&&row.includes(format(Math.round(p.year/12))),p.key)
 }
 for(const p of team){
  const r=plain.split('data-offer="'+p.key+'"')[1].split('</div>')[0]
  const prices=visible(r.split('class="sp-seat-rates">')[1].split('<span class="sp-info">')[0])
  const rate=v=>v==null?'—':format(v)+(p.from?(en?'+':' 起'):'')
  const expected=p.month==null&&p.commit==null?(en?'Get a quote':'需询价'):
    (en?'Monthly ':'月付 ')+rate(p.month)+(en?' Annual/mo ':' 年约折月 ')+rate(p.commit)
  assert.equal(prices,expected,p.name)
  assert(visible(r.slice(r.indexOf('>')+1)).includes(p.info[+en]),p.name)
 }
 for(const group of [...shown,'all']){
  for(const brand of [...Object.keys(brands),'all']){
   const match=p=>brand==='all'||p.brand===brand
   const people=(group==='all'||group==='personal')?personal.filter(match):[]
   const org=team.filter(p=>match(p)&&(group==='all'||p.group===group))
   const page=render(en,{active:true,brand,group})
   const menu=[...people,...org]
   assert.deepEqual(keysIn(page,'data-sp-pick').sort(),menu.map(p=>p.key).sort())
   assert.deepEqual(keysIn(page,'data-offer').sort(),menu.map(p=>p.key).sort())
   assert.deepEqual(keysIn(page,'data-sp-group'),['all',...shown])
   assert.deepEqual(results(page),[])
   assert(!page.includes('data-sp-jump'))
   assert.deepEqual(Array.from(page.matchAll(/data-sp-group="[^"]+"[^>]*>[^<]*<span>(\d+)<\/span>/g),m=>+m[1]),
     [personal.filter(match).length+team.filter(match).length,personal.filter(match).length,team.filter(match).length])
  }
 }
 for(const sort of ['asc','desc']){
  const page=render(en,{active:true,sort,keys:['go','cpro','xpremium','pro10']})
  const prices=Array.from(page.matchAll(/data-offer="(\w+)"/g),m=>personal.find(p=>p.key===m[1]).month)
  assert.deepEqual(prices,prices.slice().sort((a,b)=>sort==='desc'?b-a:a-b))
  const seats=keysIn(page,'data-offer').map(key=>byKey.get(key)).filter(p=>p.group==='team')
  assert.equal(seats.length,13)
  const rank=p=>p.month!=null?0:p.commit!=null?1:2
  assert.deepEqual(seats,seats.slice().sort((a,b)=>rank(a)-rank(b)||((a.month??a.commit??0)-(b.month??b.commit??0))*(sort==='asc'?1:-1)))
  assert.equal((page.match(/aria-disabled="true"/g)||[]).length,14)
  assert.equal((page.match(/data-sp-remove=/g)||[]).length,4)
  assert(page.includes('$107.99')&&page.includes('$41.99'))
 }
 const close=render(en,{active:true,keys:['plus','pro5']})
 assert(close.includes('$39.99')&&close.includes('$0.01')&&close.includes('$39.89'))
}
console.log('Subscriptions passed: 49 catalogue records, 31 visible paid plans in 2 groups, both languages, 30 filter pairs, static and interactive entries, selection, price order and billing math.')
