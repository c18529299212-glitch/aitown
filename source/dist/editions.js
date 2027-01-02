'use strict'

// Keep the dated issues addressable even when the parent view changes language.
const dailyEditions = (() => {
  let preferred = ''
  const keyPattern = /^\d{4}-\d{2}-\d{2}-(am|pm)$/
  const issues = () => Array.isArray(d.editions)
    ? d.editions.filter(issue => issue && keyPattern.test(issue.key)).slice().sort((a,b) => b.key.localeCompare(a.key))
    : []
  const pm = issue => issue.key.endsWith('-pm')
  const period = issue => pm(issue) ? 'pm' : 'am'
  const day = issue => issue.key.slice(0,10)
  const slug = issue => '#editions/' + issue.key
  const words = (x, field) => esc(t(x[field] || x[field+'En'] || '',x[field+'En'] || x[field] || ''))
  const label = issue => pm(issue) ? t('晚报','Evening') : t('早报','Morning')
  const mast = issue => t('AI ' + label(issue), label(issue)+' brief')
  const items = issue => Array.isArray(issue.items) ? issue.items.filter(Boolean) : []
  function solar(issue) {
    const path = pm(issue)
      ? 'M19.8 14.3A8.6 8.6 0 0 1 9.7 4.2a8.5 8.5 0 1 0 10.1 10.1ZM17 3v5m-2.5-2.5h5'
      : 'M2 17h20M6 20.5h12M6.5 17a5.5 5.5 0 0 1 11 0M12 3v4M4.5 7l2 2M19.5 7l-2 2M2 12h2m16 0h2'
    return '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
  }
  function scene(issue,compact=false) {
    const photo=coverPath(issue)
    if(photo){
      const image=coverPicture(photo,'<img loading="lazy"'+(compact?' aria-hidden="true"':'')+
        ' alt="'+esc(coverDescription(photo,en))+'" src="'+esc(photo)+'">',compact)
      return compact?image:'<div class="ed-photo">'+image+'</div>'
    }
    const orbit = '<ellipse cx="246" cy="142" rx="182" ry="56" transform="rotate(-25 246 142)"/>'
    const light = pm(issue)
      ? '<path fill="currentColor" d="M216 82a65 65 0 0 0 87 76 70 70 0 1 1-87-76"/>'
      : '<circle cx="246" cy="153" r="78" fill="currentColor"/>'
    const stars = Array.from({length:24},(_,i)=>'<circle cx="'+(57+(i*181)%452)+'" cy="'+(13+(i*i*29)%157)+'" r="'+(.65+i%3*.46)+'"/>').join('')
    return '<div class="ed-sky" aria-hidden="true"><svg viewBox="0 0 500 245" preserveAspectRatio="xMidYMid meet" fill="none">'+
      '<g stroke="currentColor" opacity=".32"><circle cx="246" cy="151" r="101"/><circle cx="246" cy="151" r="118" stroke-dasharray="1 6"/>'+orbit+'</g>'+
      '<g stroke="currentColor" stroke-width="2.8" stroke-linecap="round" class="ed-orbit">'+orbit+'</g>'+
      '<g fill="currentColor" opacity=".7">'+stars+'</g><g class="ed-light">'+light+'</g>'+
      '<path fill="#09131c" d="M-5 217Q238 125 505 201V250H-5Z"/>'+
      '<g stroke="currentColor"><path d="M-5 217Q238 125 505 201"/><path opacity=".3" d="M-5 225Q238 130 505 206"/><path opacity=".12" d="M-5 237Q238 138 505 215"/></g>'+
      '</svg></div>'
  }
  function stamp(issue,compact=false) {
    const stampDate = new Date(issue.asof)
    const clock = Number.isFinite(+stampDate) ? fmtStamp(issue.asof,en).slice(11) : ''
    return '<time datetime="'+day(issue)+'">'+(compact?day(issue).slice(5):day(issue))+'</time>'+
      (compact||!clock?'':'<span>'+(issue.snapshotOnly?t('本期采集 ','Issue snapshot '):'')+clock+'</span>')
  }
  function tabs(choices,selected) {
    return '<div class="ed-switch" role="group" aria-label="'+t('切换早晚报','Choose briefing')+'">'+
      choices.map(x=>'<button type="button" data-ed-pick="'+x.key+'" class="ed-'+period(x)+'" aria-pressed="'+(selected.key===x.key)+'">'+solar(x)+label(x)+'</button>').join('')+'</div>'
  }
  function strip() {
    const list=issues()
    if (!list.length) return ''
    const choices=[list.find(x=>!pm(x)),list.find(pm)].filter(Boolean)
    const current=choices.find(x=>x.key===preferred)||list[0]
    return '<section class="ed-strip ed-'+period(current)+'" aria-label="'+t('早晚报','Daily briefings')+'">'+
      '<div class="ed-quick">'+choices.map(i=>'<a href="'+slug(i)+'">'+label(i)+' · '+day(i).slice(5)+'</a>').join('')+'<a href="#subscribe">RSS</a></div><div class="ed-strip-header"><strong>'+icon('read',18)+t('AI 早晚报','Daily briefings')+'</strong>'+
      (choices.length>1?tabs(choices,current):'<span class="ed-single">'+solar(current)+label(current)+'</span>')+
      '<a class="ed-rss" href="#subscribe" aria-label="'+t('订阅早晚报 RSS','Follow briefings by RSS')+'">RSS</a><a class="ed-browse" href="#editions">'+t('全部期刊','All issues')+'</a><a class="ed-subscribe" href="#subscribe">'+t('免费订阅','Subscribe free')+'</a></div>'+
      '<a class="ed-coverline" href="'+slug(current)+'" aria-live="polite"><span class="ed-miniart">'+scene(current,true)+'</span>'+
      '<span class="ed-covertext"><span class="ed-editiondate">'+stamp(current,true)+' · '+label(current)+'</span>'+
      '<b>'+words(current,'title')+'</b></span></a></section>'
  }
  function archive(list,selected) {
    const dates = new Map()
    for (const entry of list) {
      if (!dates.has(day(entry))) dates.set(day(entry),{})
      dates.get(day(entry))[period(entry)] = entry
    }
    return '<aside class="ed-archive"><h2>'+icon('clock',18)+t('往期早晚报','Issue archive')+'</h2><div class="ed-scroll">'+
      Array.from(dates,([date,pair])=>'<div class="ed-day"><time datetime="'+date+'">'+date+'</time><div>'+
        ['am','pm'].map(slot=>{
          const entry=pair[slot]
          if(!entry) return '<span class="ed-slot-empty ed-'+slot+'" aria-hidden="true"></span>'
          return '<a class="ed-'+slot+'" href="'+slug(entry)+'" title="'+words(entry,'title')+'" aria-label="'+date+' '+label(entry)+' · '+words(entry,'title')+'"'+
            (entry.key===selected?.key?' aria-current="page"':'')+'>'+solar(entry)+label(entry)+'</a>'
        }).join('')+'</div></div>').join('')+'</div></aside>'
  }
  function kind(x) {
    return ({
      media:t('媒体报道','Reporting'),company:t('公司动态','Company news'),project:t('开源项目','Open source'),
      model:t('大模型','Models'),community:t('社区热议','Community'),voice:t('人物观点','Voices')
    })[x.kind]||t('AI 动态','AI news')
  }
  function article(x,i,record,issue) {
    const related=record?'<a class="ed-internal" '+link(record)+'>'+icon('read',16)+
      (x.kind==='project'?t('项目解读','Project guide'):x.kind==='model'?t('模型解读','Model guide'):t('站内详情','Read on Aitown'))+'</a>':''
    const outbound = safeUrl(x.url)!=='#'?external(x.url,t('查看原文','Original source')):''
    const heading=words(x,'title')
    const body=words(x,'body'),why=words(x,'why')
    const art=record||{title:x.titleEn||x.title||'',source:x.source||'Aitown',id:x.url||'',kind:x.kind==='voice'?'interview':x.kind}
    const plate=issuePlate(issue,x)
    const image='<span class="ed-image">'+(plate?(issue.snapshotOnly?coverPicture(plate[0],'<img loading="lazy" src="'+esc(plate[0])+'" alt="'+esc(plate[1][+en])+'">'):'<img loading="lazy" src="'+esc(plate[0])+'" alt="'+esc(plate[1][+en])+'">'):artwork(art))+'</span>'
    return '<article class="ed-entry" id="brief-entry-'+i+'" tabindex="-1">'+
      '<div class="ed-entry-top"><div class="ed-entry-heading"><div class="ed-meta"><b>'+esc(kind(x))+'</b>'+
      (x.source?'<span>'+esc(x.source)+'</span>':'')+(x.errataCompanion?'<span>'+t('早报 r4 勘误附注','Errata companion to morning brief r4')+'</span>':'')+'</div><h2>'+(record?'<a '+link(record)+'>'+heading+'</a>':heading)+'</h2></div>'+image+'</div>'+
      (body?'<div class="ed-body">'+paragraphHtml(body,x=>x)+'</div>':'')+
      (why?'<div class="ed-why"><h3>'+icon('spark',16)+t('为什么值得关注','Why it matters')+'</h3>'+paragraphHtml(why,x=>x)+'</div>':'')+
      (related||outbound?'<div class="ed-links">'+related+outbound+'</div>':'')+'</article>'
  }
  function pageFor(key) {
    const list=issues()
    const selected=key?list.find(x=>x.key===key):list[0]
    if (!selected) {
      const notice=list.length?t('没有找到这一期','Issue not found'):t('暂无早晚报','No issues yet')
      return '<div class="ed-layout"><div class="ed-zero">'+icon('read',32)+'<h1>'+notice+'</h1>'+
        '<a class="out" href="'+(list.length?'#editions':'#home')+'">'+(list.length?t('阅读最新一期','Read latest'):t('查看 AI 热点','Browse AI news'))+'</a></div>'+
        (list.length?archive(list):'')+'</div>'
    }
    const entries=items(selected)
    const body=entries.map((entry,i)=>{
      const match=issueTarget(entry,all)
      return article(entry,i,match,selected)
    }).join('')
    const take=words(selected,'takeaway')
    const bullets=entries.length>1?'<details class="ed-index"'+(window.matchMedia?.('(max-width:980px)').matches?'':' open')+'><summary>'+icon('read',18)+t('本期目录','In this issue')+'<span>'+entries.length+'</span></summary>'+
      entries.map((x,i)=>'<button type="button" data-ed-jump="'+i+'"><span>'+words(x,'title')+'</span></button>').join('')+'</details>':''
    const masthead='<div class="ed-banner">'+scene(selected)+'<div class="ed-mast"><b>'+solar(selected)+mast(selected)+'</b>'+stamp(selected)+'</div>'+
      '<h1>'+words(selected,'title')+'</h1><p>'+words(selected,'lead')+'</p>'+editionLinks(selected)+'</div>'
    document.title=t(selected.title,selected.titleEn||selected.title)+' · '+mast(selected)+' · Aitown'
    return '<div class="ed-layout ed-'+period(selected)+'">'+masthead+subscribeModule('edition')+
      '<div class="ed-report">'+(body||'<div class="ed-zero">'+t('本期暂无条目','No stories in this issue')+'</div>')+
      (take?'<section class="ed-note"><h2>'+icon('news',21)+t('本期观察','The takeaway')+'</h2>'+paragraphHtml(take,x=>x)+'</section>':'')+promotionSlot('sponsor')+'</div>'+
      '<div class="ed-rail"><a class="ed-follow" href="#subscribe">'+t('用 RSS 订阅早晚报','Follow briefings by RSS')+' →</a>'+archive(list,selected)+bullets+'</div></div>'
  }
  document.addEventListener('click',event=>{
    const choice=event.target.closest('button[data-ed-pick]')
    if(choice){
      const container=choice.closest('.ed-strip')
      if(!container || choice.getAttribute('aria-pressed')==='true') return
      preferred=choice.dataset.edPick
      const template=document.createElement('template')
      template.innerHTML=strip()
      const next=template.content.firstElementChild
      if(!next)return
      container.replaceWith(next)
      next.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true})
      return
    }
    const jump=event.target.closest('button[data-ed-jump]')
    if(!jump)return
    const section=document.getElementById('brief-entry-'+jump.dataset.edJump)
    if(section){
      section.focus({preventScroll:true})
      section.scrollIntoView({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})
    }
  })
  return {strip,pageFor}
})()
function editionStrip(){return dailyEditions.strip()}
function editionPage(key){return dailyEditions.pageFor(key)}
