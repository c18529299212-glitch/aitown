(() => {
 'use strict'
 const zone = 'America/Los_Angeles'
 const formatter = new Intl.DateTimeFormat('en-CA', {timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit'})
 const isoDay = instant => {
  const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map(({type,value}) => [type,value]))
  return [parts.year, parts.month, parts.day].join('-')
 }
 const dateOnly = /^\d{4}-\d{2}-\d{2}$/
 const dateValue = value => dateOnly.test(value) ? value : isoDay(value)
 const neutralUtc = day => new Date(day+'T12:00:00Z')
 const dateFormatter = (language, options) => new Intl.DateTimeFormat(language, options)
 const states = {
  announced: ['○','预告','Announced'],
  started: ['✓','已启动 · 已落地','Started · landed'],
  confirmed: ['✓','已确认重置','Reset confirmed'],
  observed: ['◉','已观测执行','Execution observed'],
  banked: ['◇','重置资格发放','Reset grant issued'],
 }
 // Historical targets documented in the corresponding feed entries.
 const historical = {
  'codex-tibo-dec19': {
   status:'confirmed', when:'2026-12-19',
   scope:['适用套餐、地区及额度窗口未公布','Plans, regions and allowance windows unspecified'],
  },
  'openai-tibo-christmas-2026': {
   status:'confirmed', when:'2026-12-25',
   scope:['适用套餐、地区及额度窗口未公布','Plans, regions and allowance windows unspecified'],
  },
  'openai-tibo-christmas-2026-round-2': {
   status:'confirmed', when:'2026-12-26',
   scope:['仅确认 Plus。地区及额度窗口未公布','Plus confirmed. Regions and allowance windows unspecified'],
  },
  'openai-tibo-christmas-2026-daily': {
   status:'started', when:'2026-12-27T16:00:00-08:00',
   scope:['适用套餐、地区及额度窗口未公布','Plans, regions and allowance windows unspecified'],
  },
 }
 const trackerEvents = {
  'tracker-kimi-kimi-weibo-5290613022657831':['2026-04-22T20:30:00+08:00','confirmed'],
  'tracker-grok-2119871982946971659':['2026-11-09','confirmed'],
 }
 const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const labelsFor = (row,event,index) => event.product?.[index]||quotaContext[row.id]?.product[index]||
  (row.id.startsWith('openai-tibo-')||row.id==='codex-tibo-dec19'?'Codex':row.brand)
 const sourceLink = (url, label) => {
  try { if(new URL(url).protocol==='https:') return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>' }
  catch {}
  return ''
 }
 function byDay(feed){
  const groups = new Map()
  const seen = new Set()
  for(const row of feed){
   const event = (typeof quotaEvent==='function'?quotaEvent(row):row.calendar) ?? historical[row.id]
   if(!event || !Object.hasOwn(states,event.status) || seen.has(row.id)) continue
   const when=event.when
   if(typeof when!=='string' || !Number.isFinite(Date.parse(when))) continue
   if(dateOnly.test(when) ? new Date(when).toISOString().slice(0,10)!==when : !/(Z|[+-]\d{2}:\d{2})$/.test(when)) continue
   seen.add(row.id)
   const day = dateValue(event.when)
   if(!groups.has(day)) groups.set(day,[])
   groups.get(day).push({row,event})
  }
  return groups
 }
 if(typeof module==='object' && module.exports) module.exports={isoDay,byDay}
 if(typeof customElements==='undefined') return

 class ResetCalendar extends HTMLElement {
  connectedCallback(){
   if(this.initialized) return
   this.initialized = true
   this.english = this.lang!=='zh'
   this.locale = this.english ? 'en-US' : 'zh-CN'
   this.month = isoDay(Date.now()).slice(0,7)
   this.selected = isoDay(Date.now())
   this.groups = new Map()
   this.addEventListener('click', e => {
    const button = e.target.closest('button[data-calendar-day],button[data-calendar-move]')
    if(!button) return
    if(button.dataset.calendarMove){
     const date = neutralUtc(this.month+'-01')
     date.setUTCMonth(date.getUTCMonth()+Number(button.dataset.calendarMove))
     this.month = date.toISOString().slice(0,7)
     this.selected = this.month+'-01'
     this.paint('[data-calendar-move="'+button.dataset.calendarMove+'"]')
    }else{
     this.selected = button.dataset.calendarDay
     this.paint('[data-calendar-day="'+this.selected+'"]')
    }
   })
   this.addEventListener('keydown', e => {
    const day = e.target.dataset.calendarDay
    const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
    if(!day || !delta || !e.target.closest('.rc-grid')) return
    e.preventDefault()
    const date=neutralUtc(day)
    date.setUTCDate(date.getUTCDate()+delta)
    const next=date.toISOString().slice(0,10)
    if(next.slice(0,7)!==this.month){
     this.month=next.slice(0,7)
     this.selected=next
     this.paint('[data-calendar-day="'+next+'"]')
    }else this.querySelector('[data-calendar-day="'+next+'"]')?.focus()
   })
   this.paint()
   this.reload()
   // A static page can remain open across the end of an inferred Pacific day.
   if(document.documentElement.dataset.article==='usage-resets/'){
    const today=isoDay(Date.now())
    const check=()=>{
     if(isoDay(Date.now())!==today&&!document.hidden&&!document.querySelector('dialog[open]'))location.reload()
    }
    document.addEventListener('visibilitychange',check)
    setInterval(check,30000)
   }
  }
  async reload(){
   // Re-evaluate the Pacific day even if the refreshed feed is unavailable.
   if(this.feedVersion && this.forDay!==isoDay(Date.now()))this.setFeed(JSON.parse(this.feedVersion))
   const json=async path=>{
    const response=await fetch(path,{cache:'no-store'})
    if(!response.ok)throw Error('Calendar feed unavailable')
    return response.json()
   }
   return Promise.all([json('/reset-news.json'),json('/reset-tracker-history.json').catch(()=>null)]).then(([feed,history])=>{
    const additions=(history?.records||[]).flatMap(row=>{
     const dated=trackerEvents[row.id]
     if(!dated)return []
     const title=[row.product+' 额度重置',row.product+' usage reset']
     return [{...row,title,body:['',''],tip:['',''],calendar:{when:dated[0],status:dated[1],product:[row.product,row.product],tracker:row.site}}]
    })
    const existingSources=new Set(feed.flatMap(row=>[row.url,row.estimate?.url,row.announcement?.url]).filter(Boolean))
    const targets=(history?.upcoming||[]).filter(row=>!existingSources.has(row.url)).map(row=>({
     ...row,title:[row.product+' 重置预告',row.product+' reset announcement'],body:['',''],tip:['',''],
     calendar:{when:row.when,status:'announced',estimated:true,product:[row.product,row.product],tracker:row.site}
    }))
    this.setFeed([...feed,...additions,...targets])
   }).catch(() => {
    if(this.feedVersion) return
    this.failed=true
    this.paint()
   })
  }
  setFeed(feed){
   const version = JSON.stringify(feed)
   if(this.feedVersion===version && this.forDay===isoDay(Date.now()) && !feed.some(x=>x.calendar?.status==='announced'&&!dateOnly.test(x.calendar.when)&&Date.parse(x.calendar.when)>this.lastPaint&&Date.parse(x.calendar.when)<=Date.now())) return
   this.lastPaint=Date.now()
   this.forDay=isoDay(Date.now())
   this.failed=false
   this.feedVersion=version
   this.groups=byDay(feed)
   for(const group of this.groups.values())for(const item of group){
    const {row,event}=item
    const expired=dateOnly.test(event.when)?isoDay(Date.now())>event.when:Date.now()>=Date.parse(event.when)
    const status=row.id==='openai-tibo-christmas-2026'?'partial':row.id.endsWith('2026-round-2')?'plus':
     trackerEvents[row.id]?'listed':event.status==='announced'&&(expired||row.archived)?'closed':event.status
    item.event={...event,status:status==='announced'&&row.id.endsWith('2026-round-5')?'inferred':status}
    item.row=quotaCopy(row,status==='closed')
   }
   const active = this.contains(document.activeElement) ? document.activeElement.dataset : {}
   this.paint(active.calendarDay ? '[data-calendar-day="'+active.calendarDay+'"]' : active.calendarMove ? '[data-calendar-move="'+active.calendarMove+'"]' : '')
  }
  label(zh,en){return this.english ? en : zh}
  status(status){
   const amended={
    closed:['○','预告已结束','Preview ended'],
    inferred:['○','推算预告','Inferred date'],
    plus:['✓','仅 Plus 已确认','Plus confirmed'],
    partial:['◐','大部分生效','Mostly applied'],
    listed:['◉','追踪记录','Tracker only']
   }
   const [icon,zh,en]=states[status]||amended[status]
   return '<span class="rc-status rc-'+status+'"><span aria-hidden="true">'+icon+'</span> '+this.label(zh,en)+'</span>'
  }
  eventRows(events,index){
   return events.map(({row,event})=>'<span class="rc-event-line"><b>'+esc(labelsFor(row,event,index))+'</b>'+this.status(event.status)+'</span>').join('')
  }
  paint(focus){
   const index = Number(this.english)
   const date = neutralUtc(this.month+'-01')
   const monthText = dateFormatter(this.locale,{timeZone:'UTC',year:'numeric',month:'long'}).format(date)
   const weekday = date.getUTCDay()
   date.setUTCMonth(date.getUTCMonth()+1,0)
   const days = Array.from({length:date.getUTCDate()},(_,i) => {
    const day=this.month+'-'+String(i+1).padStart(2,'0')
    const events=this.groups.get(day)||[]
    const label=this.label(day+' PT，'+events.length+' 项事件',day+' PT, '+events.length+' events')
    return '<button type="button" data-calendar-day="'+day+'" aria-pressed="'+(day===this.selected)+'"><span class="rc-date-number"><span class="rc-sr">'+label+'</span><span aria-hidden="true">'+(i+1)+'</span></span>'+this.eventRows(events,index)+'</button>'
   }).join('')
   const weekdays = Array.from({length:7},(_,i)=> {
    const day = new Date(Date.UTC(2024,0,7+i))
    return '<span>'+dateFormatter(this.locale,{timeZone:'UTC',weekday:'short'}).format(day)+'</span>'
   }).join('')
   const entries = (this.groups.get(this.selected)||[]).map(({row,event})=>{
    const time = dateOnly.test(event.when) ? this.label('时刻未公布','Time unspecified') : dateFormatter(this.locale,{timeZone:zone,hour:'numeric',minute:'2-digit'}).format(new Date(event.when))
    const caption = event.estimated ? this.label('预计 ','Target ') + time : time
    const beijing = dateOnly.test(event.when) ? this.label('北京时间日期未确定','Beijing date unspecified') :
     dateFormatter(this.locale,{timeZone:'Asia/Shanghai',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(event.when))+' '+this.label('北京时间','Beijing time')
    const scope = event.scope?.[index] || this.label('适用范围未公布','Eligibility unspecified')
    const links = new Map([[event.url||row.url,this.label('原始来源','Original source')]])
    if(row.id==='openai-tibo-christmas-2026-daily')links.set('https://whenaireset.com/openai/2026-12-28','When AI Reset')
    if(event.tracker)links.set(event.tracker,this.label('维护记录','Tracker record'))
    if(event.observer)links.set(event.observer,this.label('第三方执行观测','Independent execution observation'))
    for(const [key, label] of [['estimate',this.label('预告时间依据','Original target')],['announcement',this.label('最初预告','Initial announcement')],['progress',this.label('进展','Progress')],['followUp',this.label('补充说明','Follow-up')]]){
     const url=row[key]?.url
     if(url && !links.has(url)) links.set(url,key==='progress'&&row.id.endsWith('round-2')?this.label('延迟更新','Delay update'):label)
    }
    if(roundFacts[row.id]){
     const lang=this.english?'en':'zh'
     return '<article>'+this.status(event.status)+'<h3>'+esc(row.title[index])+'</h3><p>'+esc(shortEvent(row.id,lang))+'</p>'+resetTimeline(row,lang,esc)+'<div class="rc-links">'+[...links].map(([url,label])=>sourceLink(url,label)).join('')+'</div></article>'
    }
    return '<article>'+this.status(event.status)+'<h3>'+esc(row.title[index])+'</h3><p><strong>'+esc(this.selected+' PT · '+caption+' / '+beijing)+'</strong>'+(quotaContext[row.id]?'':' · '+esc(scope))+'</p>'+quotaDetails(row,this.english?'en':'zh',esc,true)+resetTimeline(row,this.english?'en':'zh',esc)+'<p>'+esc(row.tip[index])+'</p><div class="rc-links">'+[...links].map(([url,label])=>sourceLink(url,label)).join('')+'</div></article>'
   }).join('')
   const empty=this.feedVersion?this.label('此日暂无已注明日期的事件。','No dated events for this day.'):this.failed?this.label('暂时无法加载日历。','The calendar is temporarily unavailable.'):this.label('正在加载事件…','Loading events…')
   const monthGroups=[...this.groups].filter(([day])=>day.startsWith(this.month+'-')).sort(([a],[b])=>a.localeCompare(b))
   const count=monthGroups.reduce((total,[,events])=>total+events.length,0)
   const announcedCount=[...this.groups.values()].flat().filter(({event})=>['announced','inferred'].includes(event.status)).length
   const upcomingNote=this.feedVersion&&!announcedCount?' · '+this.label('当前无已核实预告','No verified upcoming announcements'):''
   const list=monthGroups
    .map(([day,events])=>'<li><button type="button" data-calendar-day="'+day+'" aria-pressed="'+(day===this.selected)+'"><time datetime="'+day+'">'+day+' · PT</time>'+this.eventRows(events,index)+'</button></li>').join('')
   const monthEmpty=this.feedVersion?this.label('本月暂无有日期证据的事件。','No dated events recorded for this month.'):empty
   const agenda='<div class="rc-agenda">'+(list?'<ul>'+list+'</ul>':'<p>'+monthEmpty+'</p>')+'</div>'
   this.innerHTML='<section aria-label="'+this.label('额度重置日历','Usage reset calendar')+'"><h2>'+this.label('额度重置日历','Usage reset calendar')+'</h2><p>'+this.label('按事件发生或目标日期排列，格内使用太平洋时间（PT）。','Grouped by event or target date in Pacific Time (PT).')+' '+count+' '+this.label('项有日期记录','dated records')+upcomingNote+'</p><div class="rc-legend">'+Object.keys(states).map(status=>this.status(status)).join('')+'</div><div class="rc-nav"><button type="button" data-calendar-move="-1" aria-label="'+this.label('上个月','Previous month')+'">‹</button><strong aria-live="polite">'+esc(monthText)+' · PT</strong><button type="button" data-calendar-move="1" aria-label="'+this.label('下个月','Next month')+'">›</button></div><div class="rc-grid">'+weekdays+'<span aria-hidden="true"></span>'.repeat(weekday)+days+'</div>'+agenda+'<div class="rc-details" aria-live="polite"><h3>'+esc(this.selected)+' · PT</h3>'+(entries||'<p>'+empty+'</p>')+'</div></section>'
   if(focus) [...this.querySelectorAll(focus)].find(element=>element.offsetWidth)?.focus({preventScroll:true})
  }
 }
 customElements.define('reset-calendar',ResetCalendar)
})()
