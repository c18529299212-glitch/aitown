function isDiscoveryPath(path){
 return /^\/(?:robots\.txt$|llms\.txt$|sitemap\.xml$|feed-(?:zh|en)\.xml$|(?:zh|en)(?:$|\/))/.test(path)
}
// P0-03 short addresses: /github, /tools/, /resets and friends 301 to the
// localized topic page. Language follows Accept-Language (zh -> /zh/),
// defaulting to English like the home page. Query string is preserved.
const shortAliases={resets:'usage-resets/',reset:'usage-resets/',plans:'subscriptions/',pricing:'subscriptions/',api:'api-cost/',tokens:'token-counter/'}
function shortRedirectTarget(path){
 const slug=path.replace(/^\//,'').replace(/\/$/,'')
 if(!slug||slug.startsWith('api/'))return null
 if(shortAliases[slug])return shortAliases[slug]
 if(typeof topicPages!=='undefined'&&topicPages.some(x=>x.key===slug+'/'))return slug+'/'
 return null
}
function preferredLocale(request,path=''){
 if(path.startsWith('/zh/')||path==='/zh')return 'zh'
 if(path.startsWith('/en/')||path==='/en')return 'en'
 const accept=request?.headers?.get?.('accept-language')||''
 return /^\s*zh\b/i.test(accept)||/,\s*zh\b/i.test(accept)&&!/^\s*en\b/i.test(accept)?'zh':'en'
}
function shortRedirect(request,path){
 const target=shortRedirectTarget(path)
 if(!target)return null
 const url=new URL(request.url)
 return new Response(null,{status:301,headers:{
  Location:'/'+preferredLocale(request,path)+'/'+target+url.search,
  'Cache-Control':'private, no-store',Vary:'Accept-Language'}})
}
// Branded 404 for genuinely unknown paths (never a soft redirect home).
function branded404(request,path){
 if(path.startsWith('/api/')||/\.(?:txt|xml|json|js|css|png|jpg|jpeg|webp|svg|ico)$/i.test(path))
  return new Response(request.method==='HEAD'?null:'Not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store'}})
 const locale=preferredLocale(request,path),en=locale==='en'
 const t=(cn,eng)=>en?eng:cn,prefix='/'+locale+'/'
 const links=[['models/',t('模型榜','Models')],['github/','GitHub'],['subscriptions/',t('订阅对比','Subscriptions')],['tools/',t('工具目录','Tools')],['usage-resets/',t('额度重置','Usage resets')]]
 const body='<!doctype html><html lang="'+(en?'en':'zh-CN')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  +'<title>404 · Aitown</title><meta name="robots" content="noindex"><style>'
  +'body{margin:0;background:#080c12;color:#e8eef5;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}'
  +'main{width:min(92%,720px);margin:0 auto;padding:56px 0 72px}.brand{font-size:1.5rem;font-weight:700;letter-spacing:-.04em;color:#e8eef5;text-decoration:none}'
  +'.brand i{display:inline-block;width:10px;height:20px;background:#59f2d6;transform:skew(-27deg);margin-right:10px}'
  +'h1{font-size:clamp(1.8rem,5vw,2.6rem);line-height:1.2;margin:36px 0 12px}p{color:#afbdce;line-height:1.65}'
  +'form{display:flex;gap:10px;margin:26px 0}input{flex:1;min-width:0;padding:13px 15px;font-size:1rem;border:1px solid #2b3a49;border-radius:12px;background:#0f161f;color:#e8eef5}'
  +'button,.cta{padding:13px 20px;font-size:1rem;font-weight:650;border:0;border-radius:12px;background:#59f2d6;color:#04231d;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box}'
  +'.ghost{background:transparent;color:#59f2d6;border:1px solid #2c4a4d}.links{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}'
  +'.links a{color:#cfe3de;border:1px solid #2b3a49;border-radius:999px;padding:9px 15px;text-decoration:none}.links a:hover{border-color:#59f2d6;color:#59f2d6}'
  +'.row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}</style></head><body><main>'
  +'<a class="brand" href="/?lang='+locale+'#home"><i></i>Aitown</a>'
  +'<h1>'+t('这个页面走丢了。','This page wandered off.')+'</h1>'
  +'<p>'+t('试试搜索，或从今天的简报开始。','Try search, or start from today\'s briefing.')+'</p>'
  +'<form action="/" method="get" role="search"><input type="hidden" name="lang" value="'+locale+'">'
  +'<input type="search" name="q" placeholder="'+t('搜索模型、项目、新闻','Search models, projects, news')+'" aria-label="'+t('搜索 Aitown','Search Aitown')+'">'
  +'<button type="submit">'+t('搜索','Search')+'</button></form>'
  +'<nav class="links" aria-label="'+t('热门专题','Popular topics')+'">'+links.map(([key,label])=>'<a href="'+prefix+key+'">'+label+'</a>').join('')+'</nav>'
  +'<div class="row"><a class="cta" href="/?lang='+locale+'#home">'+t('回首页','Back to home')+'</a>'
  +'<a class="cta ghost" href="/?lang='+locale+'#subscribe/briefing">'+t('免费订阅早晚报','Subscribe free')+'</a></div>'
  +'</main></body></html>'
 return new Response(request.method==='HEAD'?null:body,{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store',Vary:'Accept-Language'}})
}
const fromFile=name=>JSON.parse(files['/'+name+'.js'][1].replace(/^[^=]+=/,'').replace(/;?\s*$/,''))
let readingSeeds
function readingData(){
 if(!readingSeeds){
  const {zh,english}=fromFile('headlines')
  readingSeeds={cn:{...zh,...fromFile('briefs'),...fromFile('community')},english,
   voices:fromFile('voices').stories,models:fromFile('models'),media:fromFile('media-models').rows,projects:{...fromFile('projects'),...fromFile('trending')}}
 }
 return readingSeeds
}
const markup=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
function newsTitle(d,x,en,seed){
 const tr=d.translations?.[x.url]
 if(tr?.original===x.title)return en?tr.titleEn:tr.title
 if(x.person)return en?x.titleEn:x.title
 return !en&&Object.hasOwn(seed.cn,x.id)?seed.cn[x.id][0]||x.title:x.title
}

function subscribeSnippet(en,reset,sponsor=true){
 const lang=(cn,eng)=>en?eng:cn
 return '<section class="sub-module"><div class="sub-copy"><h2>'+(reset?lang('额度重置，第一时间知道','Know the moment quotas reset'):lang('5 分钟看完今天的 AI 大事','The day in AI, in five minutes'))+'</h2><p>'+(reset?lang('Tibo 等厂商一发重置预告或到账确认，就邮件通知你，不用刷 X 等消息。免费，只发你选的分类，随时退订。','When Tibo or another provider previews or grants a reset, we email you. No need to watch X. Free, only what you pick, unsubscribe anytime.'):lang('早晚两期双语简报：模型、价格、额度与开源项目，每条都带来源链接。免费，只发你选的分类，随时退订。','Morning and evening briefings in English and Chinese: models, prices, usage limits and open-source projects, every item sourced. Free, only what you pick, unsubscribe anytime.'))+'</p></div>'+
 '<a class="sub-cta" href="/?lang='+lang('zh','en')+'#subscribe/'+(reset?'resets':'briefing')+'">'+(reset?lang('免费订阅重置提醒','Get free reset alerts'):lang('免费订阅早晚报','Subscribe free'))+' →</a></section>'+
 (sponsor?'<aside class="partner partner-open"><small>'+lang('赞助位招募 · 早期价格','Sponsorship open · founding rates')+'</small><a href="/'+lang('zh','en')+'/advertise/">'+lang('在 Aitown 投放赞助，触达正在比较模型与订阅价格的开发者 →','Sponsor Aitown and reach developers comparing models and subscription prices →')+'</a></aside>':'')
}
function localizedPage(d,x,en,seed){
 const lang=(cn,eng)=>en?eng:cn, word=(r,key)=>lang(r[key],r[key+'En'])
 const note=(label,value)=>value?'<h2>'+markup(label)+'</h2>'+paragraphHtml(value,markup):''
 const link=(url,text)=>address(url)?'<a rel="noopener noreferrer" href="'+markup(url)+'">'+markup(text)+'</a>':''
 let body='',refs='',title,summary,stamp
 if(x.key){
  title=word(x,'title');summary=word(x,'lead');stamp=x.asof
  const items=[...d.news,...(d.selectedProjects||[]),...d.trending,...d.repos,...d.launch,...d.models,...seed.media,...seed.voices,...(d.archive||[])]
  for(const entry of x.items){
   if(entry.errataCompanion)body+='<small>'+lang('早报 r4 勘误附注','Errata companion to morning brief r4')+'</small>'
   body+=note(word(entry,'title'),word(entry,'body'))+'<blockquote>'+paragraphHtml(word(entry,'why'),markup)+'</blockquote>'
   const plate=issuePlate(x,entry)
   if(plate){
    const image='<img class="edition-plate pm-entry-plate" loading="lazy" src="'+markup(plate[0])+'" alt="'+markup(plate[1][+en])+'">'
    body+=(x.snapshotOnly?coverPicture(plate[0],image):image)+'<small class="art-caption">'+lang('编辑概念图','Editorial concept image')+'</small>'
   }
   const story=issueTarget(entry,items)
   if(story)body+='<a class="read-row" href="/'+lang('zh','en')+'/'+readingPath(story)+'">'+lang('深入阅读 · ','Read more · ')+markup(story.source?newsTitle(d,story,en,seed):story.title)+'</a>'
   refs+=link(entry.url,entry.source+' · '+word(entry,'title'))
  }
  body+=note(lang('本期观察','Takeaway'),word(x,'takeaway'))
 }else if(x.source){
  const report=oversightStory(x,en)
  if(report){
   const refs=link(report.url,lang('Google DeepMind 原文','Original post · Google DeepMind'))+link(report.paper,lang('技术白皮书 PDF','Technical white paper (PDF)'))
   return {title:report.title,summary:report.summary,heading:report.heading,body:report.content,stamp:report.published,refs,original:report.url}
  }
  const tr=d.translations?.[x.url],approved=tr?.original===x.title?tr:null
  const brief=Object.hasOwn(seed.cn,x.id)?seed.cn[x.id]:[]
  title=newsTitle(d,x,en,seed)
  summary=approved?word(approved,'summary'):x.person?lang(x.intro,x.en):lang(brief[1],Object.hasOwn(seed.english,x.id)?seed.english[x.id]:'')||feedExcerpt(x.summary)
  stamp=articleDay(d,x)
  if(x.person&&!approved?.sections?.length)body+=note(lang('核心观点','Key argument'),word(x,'body'))+note(lang('值得关注','Why it matters'),word(x,'example'))
  if(!x.person||approved?.sections?.length){
   const sections=analysisSections(d,x,en)
   if(x.illustration)body+='<small>'+lang('配图为编辑概念图','Editorial illustration')+'</small>'
   if(x.noon||x.evening||x.morning||x.afternoon||x.dawn||x.night)body+='<small>'+lang('配图为编辑概念图','Editorial illustration')+'</small><p class="source-line">'+markup(x.dateBasis[+en])+'</p>'
   const labels=sections.length?[lang('Aitown 解读','Aitown analysis')]:[]
   if(x.kind==='community'){
    for(const [count,zh,unit] of [[x.points,' 积分','point'],[x.comments,' 条评论','comment']]){
     if(Number.isInteger(count))labels.push(count.toLocaleString('en-US')+lang(zh,' '+unit+(count===1?'':'s')))
    }
   }
   if(labels.length)body+='<small>'+markup(labels.join(' · '))+'</small>'
   if(approved?.inline)body+=articleCopy(d,x,en,markup,link);else for(const [label,text] of sections)body+=note(label,text)
   if(x.kind==='community')body+='<small class="smallnote">'+markup(discussionNote(en,sections.length>0))+'</small>'
  }
  refs=link(x.primarySource||x.url,x.primaryLabel?lang(...x.primaryLabel):x.id==='export-controls-response'?'MOFCOM':x.source)+submittedSource(d,x,en,link,x.referenceLabel?lang(...x.referenceLabel):lang('引用来源','Submitted link'))+(x.id==='meta-muse-agent-network-shared-spaces'?link('https://about.fb.com/news/2026/12/muse-network-connect-your-muses-and-get-more-done-together/',lang('Meta 官方公告','Meta announcement')):'')+(x.id==='export-controls-response'&&!x.dawn?link('https://apnews.com/article/315ba62255081296ea4ecfecb404d7b1','AP'):'')+(x.id==='export-controls-response'?link('https://www.axios.com/2026/12/23/trump-china-chips-veto','Axios'):'')+releaseLinks(x,en,link)+editorialSources(d,x,en,link)
  if(x.standalone)refs=editorialSources(d,x,en,link)
 }else{
  const model=x.stars==null
  const media=mediaGuide(x)
  const guide=media||d.guides?.[x.url]||(model?seed.models:seed.projects)[x.title]||{}
  title=x.title;summary=lang(guide.intro,guide.en)||x.desc||''
  if(media){
   const task=modelTasks.find(row=>row[0]===x.task)
   title=x.title+' · '+lang(task[1],task[2])
   if(!media.editorial)summary=lang(x.title+' 的用途和试用方法。','How to try '+x.title+'. ')+summary
  }
  const feature=model?null:reviewedGuide(x,en,guide,d.eveningGuides)
  body+=rankingGuideTiming(d,x,en).map(line=>'<p class="source-line">'+markup(line)+'</p>').join('')
  if(feature){
   summary=feature.intro
   if(feature.illustration)body+='<small class="art-caption">'+markup(feature.illustration)+'</small>'
   if(feature.snapshot)body+='<p class="source-line">'+markup(feature.snapshot)+'</p>'
   if(feature.take)body+='<aside class="project-take">'+note(...feature.take)+'</aside>'
   body+=feature.sections.map(y=>note(...y)).join('')
  }else body+=note(lang('工作原理','How it works'),word(guide,'body'))
  if(!feature?.complete)body+=note(feature?.exampleTitle||(media?.editorial?lang('应用示例 · 未实测','Suggested test · not run by Aitown'):lang('应用示例','Example use')),word(guide,'example'))
  if(feature)body+=note(...feature.evaluation)
  if(!feature?.complete)body+=note(lang('使用前要确认','Before you use it'),word(guide,'caution'))
  const licenseNote=media&&mediaLicenseNote(x.license,en)
  if(licenseNote)body+='<small class="smallnote">'+markup(licenseNote)+'</small>'
  refs=link(x.url,model?'Hugging Face':'GitHub')+(feature?.links||[]).map(y=>link(...y)).join('')
  if(media?.editorial)refs+=media.links.map(([href,cn,eng])=>link(href,lang(cn,eng))).join('')
 }
 return {title,summary,body,refs,stamp}
}
// Use the edited lead intact whenever possible. Keep long imports readable
// without cutting off the end of an ordinary sentence or a UTF-16 character.
function searchSummary(text){
 const clean=String(text).replace(/\s+/g,' ').trim()
 const chars=Array.from(clean)
 if(chars.length<=300&&!clean.endsWith('…'))return clean
 const intro=chars.slice(0,280).join('')
 const stops=[...intro.matchAll(/[。！？]|[.!?](?=\s)/gu)]
 const end=stops.at(-1)?.index
 if(end>=50)return intro.slice(0,end+1).replace(/ +([,.;!?])/g,'$1')
 if(chars.length<=300)return clean
 const sample=chars.slice(0,240).join('')
 const boundary=sample.lastIndexOf(' ')
 return (boundary>=160?sample.slice(0,boundary):sample).trimEnd()+'…'
}
const projectSearchMeta={
 'https://github.com/agegr/pi-web':{
  zh:{title:'Pi Web 0.26.0–0.26.1：桌面端安卓测试配对与只读启动修复',summary:'0.26.0 仅桌面端加入 Android 10+ 测试配对；0.26.1 修复从 0.24.1 或更早升级后的只读安装目录启动失败，及文件列表重命名与新建文件夹的输入法问题。'},
  en:{title:'Pi Web 0.26.0–0.26.1: Android beta pairing & read-only startup fix',summary:'0.26.0 adds desktop-only Android 10+ beta pairing; 0.26.1 fixes read-only startup after upgrading from 0.24.1 or earlier and file-list/new-folder IME input.'}
 },
 'https://github.com/Graphify-Labs/graphify':{
  zh:{title:'Graphify 0.9.136：用 --history 回查已移除的调用关系',summary:'新增可选 --history（写入 graphify-out/history.json），支持 valid time、transaction time 与提交顺序，及 history cite（支持 selector 与可选 --at-commit）从工作区或 Git 读取源码行。'},
  en:{title:'Graphify 0.9.136: Trace removed dependencies with --history',summary:'Adds optional --history (graphify-out/history.json) across valid time, transaction time and git commit, plus history cite with selector and optional --at-commit.'}
 }
}
function llmsText(origin,d){
 const topics=topicList(d)
 const issue=d.editions?.[0]
 const line=(label,url,note)=>'- ['+label+']('+origin+url+')'+(note?': '+note:'')
 return '# Aitown\n\n'+
 '> Aitown (aitown.work) is a bilingual (English / 简体中文) AI intelligence site: morning and evening AI briefings, GitHub and language-model rankings, AI subscription price comparison, a usage-limit reset calendar, an API cost calculator, a token counter and an AI tools directory. Prices and reset times link to official sources and carry verification dates; third-party observations are labeled separately from provider announcements. Sponsored and affiliate links are labeled and never affect rankings.\n\n'+
 'Aitown 是双语 AI 情报站：早晚报、GitHub 与模型榜单、订阅价格对比、额度重置日历、API 成本计算器、Token 计数器与 AI 工具目录。价格与重置时间均链接官方来源并标注核查日期，第三方观测与官方公告分开呈现。\n\n'+
 '## Key pages (English)\n\n'+topics.map(x=>line(x.title[1],'/en/'+x.key,x.summary[1])).join('\n')+'\n\n'+
 '## 重要页面（中文）\n\n'+topics.map(x=>line(x.title[0],'/zh/'+x.key,x.summary[0])).join('\n')+'\n\n'+
 '## Briefings\n\n'+
 line('English briefing index','/en/','All morning/evening issues and stories')+'\n'+
 line('中文早晚报目录','/zh/','全部早晚报与报道')+'\n'+
 (issue?line('Latest issue: '+issue.titleEn,'/en/'+readingPath(issue),'')+'\n'+line('最新一期：'+issue.title,'/zh/'+readingPath(issue),'')+'\n':'')+
 line('RSS (English)','/feed-en.xml','')+'\n'+line('RSS（中文）','/feed-zh.xml','')+'\n\n'+
 '## Data and citation\n\n'+
 '- Cite the specific page URL and its verification date; prices, limits and reset times change often.\n'+
 '- Reset previews, grants and confirmations are distinct phases on the usage-resets page; do not report a preview as a completed reset.\n'+
 '- Contact: ads@aitown.work (advertising and corrections).\n'+
 '- Sitemap: '+origin+'/sitemap.xml\n'
}
function discoveryPage(request,env,path,d){
 const origin=configuredOrigin(env)||new URL(request.url).origin
 if(path==='/en'||path==='/zh')return new Response(null,{status:301,headers:{Location:path+'/'+new URL(request.url).search}})
 const send=(body,mime='text/html',status=200)=>{
  if(status!==200)return new Response(request.method==='HEAD'?null:body,{status,headers:{'Content-Type':mime+'; charset=utf-8','Cache-Control':'private, no-store'}})
  return cachedText(request,body,mime+'; charset=utf-8')
 }
 if(path==='/robots.txt'){
  const allows='Allow: /$\nAllow: /*.js$\nAllow: /*.css$\nAllow: /zh/\nAllow: /en/\nAllow: /art/\nAllow: /style.css\nAllow: /growth.css\nAllow: /sitemap.xml\nAllow: /llms.txt\nAllow: /feed-\nAllow: /indexnow-*.txt$\nDisallow: /\n'
  const aiSearch=['OAI-SearchBot','Claude-SearchBot','PerplexityBot'].map(bot=>'User-agent: '+bot+'\n'+allows).join('\n')
  return send(indexAllowed(env)?'User-agent: *\n'+allows+'\n'+aiSearch+'Sitemap: '+origin+'/sitemap.xml\n':files['/robots.txt'][1],'text/plain')
 }
 if(path==='/llms.txt')return send(llmsText(origin,d),'text/plain')
 const en=path.startsWith('/en/')||path==='/feed-en.xml',lang=(cn,eng)=>en?eng:cn
 const locale=lang('zh','en'),prefix='/'+locale+'/',alternate=lang('/en/','/zh/')
 const channel=lang('早晚报','Daily briefings')
 const titleForHome=lang('AI 热点、模型与 GitHub 开源榜','AI news, models and GitHub projects')
 const homeSearchTitle=lang('AI 日报、模型榜与 GitHub 开源项目','AI News, Model Rankings & GitHub Projects')
 const homeSearchDesc=lang('读 AI 早晚报，查模型排名和 GitHub 热门项目。比较订阅套餐，查看 ChatGPT、Codex 等工具的额度重置时间与公告原文。','Read daily AI briefings, explore model rankings and trending GitHub projects, compare plans and check ChatGPT and Codex usage reset times.')
 const issues=d.editions||[]
 const head='<?xml version="1.0" encoding="UTF-8"?>'
 if(path.startsWith('/feed-'))return send(head+'<rss version="2.0"><channel><title>Aitown · '+channel+'</title><link>'+markup(origin+prefix)+'</link><language>'+locale+'</language><description>'+titleForHome+'</description>'+
  issues.slice(0,30).map(x=>{
   const url=markup(origin+prefix+readingPath(x))
   const pub=x.asof&&!x.snapshotOnly?x.asof:(x.key?x.key.slice(0,10)+(x.key.endsWith('-pm')?'T12:08:00Z':'T00:12:00Z'):x.asof)
   return '<item><guid>'+url+'</guid><title>'+markup(lang(x.title,x.titleEn))+'</title><description>'+markup(lang(x.lead,x.leadEn))+'</description><link>'+url+'</link>'+(pub?'<pubDate>'+new Date(pub).toUTCString()+'</pubDate>':'')+'</item>'
  }).join('')+'</channel></rss>','application/rss+xml')
 const shared=readingData()
 const seed={...shared,voices:shared.voices.map(row=>profileStory(d,row))}
 const archivedGuides=(d.archive||[]).filter(x=>!x.source&&x.stars!=null&&d.eveningGuides?.[x.url])
 const records=new Map()
 for(const x of [...issues,...(d.selectedProjects||[]),...d.trending,...d.models,...seed.media,...d.repos,...d.launch,...seed.voices,...d.news,...archivedGuides]){
  const slug=readingPath(x)
  if(!records.has(slug))records.set(slug,x)
 }
 const topics=topicList(d)
 if(path==='/sitemap.xml'){
  let xml=head+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
  if(env.INCLUDE_HOME)xml+='<url><loc>'+markup(origin)+'/</loc></url>'
  const slugs=new Set(['',...topics.map(x=>x.key),...records.keys(),...(d.archive||[]).filter(x=>x.source).map(readingPath)])
  const dayOf=v=>{const t=Date.parse(v);return Number.isFinite(t)?new Date(t).toISOString().slice(0,10):''}
  const lastmod=slug=>{
   const rec=records.get(slug)
   return dayOf(rec?.asof||rec?.date||rec?.checked)||dayOf(d.asof)
  }
  if(env.INCLUDE_HOME)xml=xml.replace('<loc>'+markup(origin)+'/</loc>','<loc>'+markup(origin)+'/</loc><lastmod>'+dayOf(d.asof)+'</lastmod>'+[['en','/en/'],['zh','/zh/'],['x-default','/']].map(([code,target])=>'<xhtml:link rel="alternate" hreflang="'+code+'" href="'+markup(origin+target)+'"/>').join(''))
  for(const slug of slugs)for(const locale of ['zh','en']){
   const href=code=>markup(origin+'/'+code+'/'+slug)
   const lm=lastmod(slug)
   xml+='<url><loc>'+href(locale)+'</loc>'+(lm?'<lastmod>'+lm+'</lastmod>':'')+[['en',href('en')],['zh',href('zh')],['x-default',slug?href('en'):markup(origin)+'/']].map(([code,target])=>
    '<xhtml:link rel="alternate" hreflang="'+code+'" href="'+target+'"/>').join('')+'</url>'
  }
  return send(xml+'</urlset>','application/xml')
 }
 const slug=path.slice(4)
 const retired=d.news.find(x=>x.legacyId&&slug===readingPath({...x,id:x.legacyId}))
 if(retired)return new Response(null,{status:301,headers:{Location:prefix+readingPath(retired),'Cache-Control':'private, no-store'}})
 if(env.PUBLIC_READ_ONLY==='true'&&slug===readingPath(excludedNewsDuplicate)){
  const selected=d.news.find(x=>x.id===excludedNewsDuplicate.selected)
  return selected?new Response(null,{status:301,headers:{Location:prefix+readingPath(selected),'Cache-Control':'private, no-store'}}):branded404(request,path)
 }
 if(topics.some(x=>x.key===slug+'/'))return new Response(null,{status:301,headers:{Location:path+'/'}})
 // Keep links to the original local editions with trailing-slash source URLs.
 const alias=d.news.find(x=>['openai-safety-cases-update','chatgpt-financial-services-updates'].includes(x.id)&&readingPath({...x,url:x.url+'/'})===slug)
 const record=alias||records.get(slug)||(slug&&(d.archive||[]).find(x=>readingPath(x)===slug))
 const topic=topics.find(x=>x.key===slug)
 if(slug==='resets'||slug==='resets/')return new Response(null,{status:301,headers:{Location:prefix+'usage-resets/'+new URL(request.url).search,'Cache-Control':'private, no-store'}})
 if(slug&&!record&&!topic)return branded404(request,path)
 let page
 if(topic)page=topicPage(topic,d,en)
 else if(record)page=localizedPage(d,record,en,seed)
 else{
  // Link the full snapshot without generating each article's analysis on the index.
  const shown=new Set()
  function section(heading,rows,collapsed=false,id=''){
   const links=[]
   for(const row of rows){
    const key=readingPath(row)
    if(shown.has(key))continue
    shown.add(key)
    const name=row.key?lang(row.title,row.titleEn):row.source?newsTitle(d,row,en,seed):row.title
    const day=row.morning?row.checked:sourceInfo(d,row)&&articleDay(d,row)
    const standaloneDate=row.standalone?readerDateline(d,row,en):''
    links.push('<a class="read-row" href="'+prefix+markup(key)+'">'+markup(name)+(standaloneDate?' <small class="index-date standalone-date">'+markup(standaloneDate)+'</small>':'')+(day?' <time class="index-date" datetime="'+markup(day)+'">'+(row.morning?lang('核对 ','Checked '):'')+markup(day)+'</time>':'')+'</a>')
   }
   if(!links.length)return ''
   return collapsed?'<details class="read-more"><summary>'+heading+' · '+links.length+'</summary>'+links.join('')+'</details>':'<h2'+(id?' id="'+id+'"':'')+'>'+heading+'</h2>'+links.join('')
  }
  const headlines=homepageNews(d).slice(0,20)
  const body=topics.map(x=>'<a class="read-row" href="'+prefix+x.key+'">'+(x.key==='usage-resets/'?lang('查 ChatGPT、Codex 额度重置时间','Check ChatGPT and Codex reset times')+' · '+lang('看常规周期、临时重置进度与原帖。','See regular limits, temporary resets and source posts.'):x.title[+en])+'</a>').join('')+
   section(channel,issues,false,'briefings')+section(lang('最新报道','Headlines'),headlines,false,'headlines')+
   section(lang('更多报道','More stories'),d.news,true)+section(lang('历史报道','News archive'),(d.archive||[]).filter(x=>x.source),true)+section(lang('人物观点','Perspectives'),seed.voices,true)+
   '' // 1号审核2027-01-01: 首页底部7板块裸链接已删，榜单走导航/模型页/GitHub页
  page={title:lang('AI 热点、模型榜与开源项目','AI news, model rankings and open source'),summary:homeSearchDesc,body:'<p>'+ lang('从早晚报看今天的变化，按需查模型、项目和用量限制。','Catch up on AI news, then check model rankings, projects and usage limits.')+'</p>'+body,stamp:d.asof}
 }
 const companion=companionReading(d,record)
 if(companion){
  const {row,labels}=companion
  page.body+='<h2>'+lang(...labels)+'</h2><a class="read-row" href="'+prefix+markup(readingPath(row))+'">'+markup(row.source?newsTitle(d,row,en,seed):row.title)+'</a>'
 }
 if(record?.source){
  if(record.id==='codex-plus-dec27')page.body+=codexResetReadingLinks(locale)
  const subject=[record.title,record.titleEn,page.title].join(' ')
  const guides=record.id==='gemini-flash-january-rates'?[]:record.resetId?['usage-resets/',...(record.noon==='monthly'?['subscriptions/']:[])]:record.noon==='ads'?[]:caseGuides(record.id)
  const relevant=topics.filter(x=>{
   if(guides)return guides.includes(x.key)
   if(x.key==='api-cost/')return /\b(api|tokens?|pricing|inference)\b|单价|调用成本|推理成本/i.test(subject)
   if(x.key==='usage-resets/')return /\b(codex|claude code|limits?|resets?)\b|额度|用量/i.test(subject)
   return /\b(chatgpt|claude|gemini|grok|subscriptions?)\b|订阅/i.test(subject)
  })
  if(relevant.length)page.body+='<div class="guide-links"><h2>'+lang('价格与用量指南','Pricing and usage guides')+'</h2>'+
   relevant.map(x=>'<a class="read-row" href="'+prefix+x.key+'">'+(x.key==='usage-resets/'?lang('查 ChatGPT、Codex 额度重置时间','Check ChatGPT and Codex reset times')+'<small> · '+lang('看常规周期、临时重置进度与原帖。','See regular limits, temporary resets and source posts.')+'</small>':x.title[+en])+'</a>').join('')+'</div>'
 }
 const cover=coverPath(record)
 let onward=''
 if(record?.source){
  const catalog=typeof releaseTopics!=='undefined'&&releaseTopics.asof===d.asof?releaseTopics.topics:[]
  const trail=storyTrail(d,record,catalog,companion?[companion.row]:[])
  const branch='/?lang='+locale+'#'
  const links=trail.matches.flatMap(other=>{
   const dest=prefix+readingPath(other.row)
   if(page.body.includes('href="'+dest+'"'))return []
   return ['<a href="'+markup(dest)+'" data-recommendation="'+markup(readingPath(other.row))+'" data-recommendation-from="'+markup(readingPath(record))+'"><small>'+trailCaption(d,record,other,en)+'</small>'+markup(newsTitle(d,other.row,en,seed))+'</a>']
  })
  for(const i of trail.issues)links.push('<a href="'+prefix+readingPath(i)+'"><small>'+i.key.slice(0,10)+'</small>'+markup(lang(i.title,i.titleEn))+'</a>')
  if(trail.key)links.push('<a href="'+branch+'pulse/'+markup(trail.key)+'">'+lang('七日热度与报道依据','7-day score and evidence')+' →</a>')
  if(links.length)onward='<section class="follow"><h2>'+lang('跟进阅读','Follow the story')+'</h2>'+links.join('')+'</section>'
  onward+='<nav class="read-next"><a href="'+prefix+'#headlines">'+lang('最新快讯','Latest')+'</a><a href="'+prefix+'#briefings">'+lang('早晚报','Briefings')+'</a><a href="/feed-'+locale+'.xml">RSS</a></nav>'
 }
 if(record?.key){
  const pos=issues.indexOf(record)
  const adjacent=(i,label)=>i?'<a href="'+prefix+readingPath(i)+'">'+label+' · '+i.key+'</a>':''
  onward='<nav class="read-next">'+adjacent(issues[pos+1],lang('上一期','Previous'))+adjacent(issues[pos-1],lang('下一期','Next'))+
   '<a href="'+prefix+'#briefings">'+lang('全部期刊','All issues')+'</a><a href="/?lang='+locale+'#subscribe">'+lang('订阅 RSS','Get RSS')+'</a></nav>'
 }
 const projectMeta=record&&!record.source&&record.stars!=null?projectSearchMeta[record.url]?.[locale]:null
 const repeated=record?.source&&d.news.some(x=>x.url!==record.url&&x.title===record.title&&x.source!==record.source)
 const searchTitle=!slug?lang('AI 早晚报归档与阅读目录','AI Briefings Archive & Reading Index'):(projectMeta?.title||(page.title+(repeated?' · '+record.source:record&&!record.source&&!record.key?lang(record.stars!=null?' · GitHub 项目选读':' · 模型详情',record.stars!=null?' · GitHub project guide':' · Model profile'):'')))
 const url=origin+(alias?prefix+readingPath(alias):path),desc=searchSummary(projectMeta?.summary||page.summary||page.title),image=origin+(topic&&['api-cost/','subscriptions/','usage-resets/'].includes(topic.key)?'/art/guide-'+slug.slice(0,-1)+'-'+locale+'.jpg':cover||'/art/sentinel.webp')
 const structured={'@context':'https://schema.org','@type':record?.source&&!record.person&&record.kind!=='community'?'NewsArticle':record?'Article':'CollectionPage',url,headline:!slug?lang('AI 早晚报归档与阅读目录','AI Briefings Archive & Reading Index'):(projectMeta?.title||page.title),description:desc,inLanguage:locale,image,author:{'@type':'Organization','@id':origin+'/#organization',name:'Aitown',url:origin+'/'}}
 if(record?.key&&!record.snapshotOnly)structured.datePublished=d.newsAsOf===record.asof?record.key.slice(0,10):page.stamp
 structured['@id']=url+'#main'
 structured.publisher={'@type':'Organization','@id':origin+'/#organization',name:'Aitown',url:origin+'/',email:'ads@aitown.work'}
 if(record)structured.mainEntityOfPage=url
 if(topic){
  structured.name=page.title
  structured.relatedLink=topics.filter(x=>x!==topic).map(x=>origin+prefix+x.key)
  if(topic.key.startsWith('guides/'))structured['@type']='Article'
  if(topic.key==='about/')structured['@type']='AboutPage'
  if(topic.key==='api-cost/'||topic.key==='token-counter/')structured.mainEntity={'@type':'WebApplication',name:page.title,url,applicationCategory:'FinanceApplication',operatingSystem:'Web',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}}
  if(topic.key==='tools/'&&page.itemList?.length)structured.mainEntity={'@type':'ItemList',name:page.title,numberOfItems:page.itemList.length,itemListElement:page.itemList.map((item,i)=>({'@type':'ListItem',position:i+1,name:item[0],url:item[1]}))}
 }
 const faqSchema=page.faq?.length?{'@context':'https://schema.org','@type':'FAQPage',inLanguage:locale,mainEntity:page.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}:null
 // Guide images are bilingual title cards. Describe the actual artwork and keep
 // the metadata on the same asset as the original Open Graph image.
 const imageAlt=topic?({
  'api-cost/':lang('API 调用成本，对比模型单价并按用量试算','API cost calculator. Compare token rates and estimate your bill.'),
  'subscriptions/':lang('AI 订阅对比，四家月付价格与官网入口','AI subscriptions. Four monthly plans and official pricing.'),
  'usage-resets/':lang('额度重置时间，常规刷新时间与限时公告','Usage resets. Reset windows and provider announcements.'),
 }[topic.key]||page.title):coverDescription(cover||'/art/sentinel.webp',en,record)
 if(imageAlt&&record?.source){
  structured.thumbnailUrl=image
  structured.articleSection=lang('AI 新闻','AI news')
 }
 if(record?.url)structured.citation=record.url
 if(record?.standalone)structured.citation=d.translations[record.url].links.map(([href])=>href)
 const projectUpdate=record&&!record.source&&d.eveningGuides?.[record.url]
 if(projectUpdate?.morning||projectUpdate?.afternoon||projectUpdate?.night||projectUpdate?.dawn){
  structured.citation=[...new Set([record.url,...projectUpdate.links.map(row=>row[0])])]
  structured.dateModified=projectUpdate.dawn?'2026-12-28':'2026-12-27'
 }
 if(record?.dawn||record?.evening||record?.morning||record?.afternoon||(record?.night&&!record.noon)){
  structured.citation=[...new Set([record.primarySource||record.url,...((record.dawn||record.night)&&record.original?[record.original]:[]),...d.translations[record.url].links.map(row=>row[0])])]
  structured.dateModified=record.checked
 }
 if(record?.noon){
  structured.citation=[record.url,...record.extraSources.map(([url])=>url)]
  structured.dateModified=record.checked
 }
 if(record?.id==='kling-45-draft'){
  structured.citation=[record.url,'https://help.aliyun.com/zh/model-studio/newly-released-models','https://help.openai.com/en/articles/6825453-chatgpt-release-notes']
  structured.articleSection=lang('AI 视频','AI video')
 }
 const published=record?.source&&seeds.publications[readingPath(record)]
 if(published){
  structured.datePublished=published
  // A day-only check on the first publication date cannot prove a later update.
  if(structured.dateModified && structured.dateModified.slice(0,10)<=published.slice(0,10))delete structured.dateModified
 }
 if(page.original)structured.isBasedOn=page.original
 const crumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Aitown',origin+'/'],[titleForHome,origin+prefix],...(slug?[[page.title,url]]:[])].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
 const byline=record?.source&&creditText(d,record,en),illustration=cover&&mediaCaption(record,en)
 const dateline=record?.source?readerDateline(d,record,en):record?.key?(record.snapshotOnly||d.newsAsOf===record.asof?lang('本期采集 ','Issue snapshot '):lang('本期发布 ','Issue published '))+fmtStamp(record.asof,en):page.stamp?.slice(0,10)
 const kickerLine=page.heading?'':'<div class="kicker">'+markup([record?.source,dateline,record?.lastSeen&&lang('归档','Archive')].filter(Boolean).join(' · '))+'</div>'
 const heading=page.heading||'<h1>'+markup(page.title)+'</h1>'+(byline?'<small class="source-line">'+markup(byline)+'</small>':'')+'<p class="lead">'+markup(page.summary)+'</p>'
 const publishedLine=published?'<small class="source-line">'+lang('本站首发 ','First published on Aitown ')+
  '<time datetime="'+published+'">'+fmtStamp(published,en)+'</time></small>':''
 const jump=page.refs&&record?.source?'<a class="source-jump" href="#references">'+lang('原始链接','Sources')+' ↓</a>':''
 const tools=record?readerActions(record,en,markup,jump):''
 // Unified primary nav on every static page, mirroring the SPA header so
 // switching sections never loses the way back (user complaint 2027-01-01).
 const navItems=[['home','/?lang='+locale+'#home',lang('AI 热点','News')],['models/','/?lang='+locale+'#models',lang('模型榜','Models')],['github/','/?lang='+locale+'#github','GitHub'],['subscriptions/','/?lang='+locale+'#arena',lang('订阅对比','Subscriptions')],['tools/','/?lang='+locale+'#tools',lang('AI 工具','AI Tools')],['editions','/?lang='+locale+'#editions',lang('早晚报','Briefings')],['usage-resets/',prefix+'usage-resets/',lang('额度重置','Usage resets')],['api-cost/',prefix+'api-cost/',lang('API 成本计算','API costs')],['advertise/',prefix+'advertise/',lang('广告合作','Advertise')],['about/',prefix+'about/',lang('关于','About')]]
 const navMore=[['pulse','/?lang='+locale+'#pulse',lang('七日热榜','7-day Pulse')],['discover/trending','/?lang='+locale+'#discover/trending',lang('全球热点','Global trending')],['community/',prefix+'community/',lang('社区热议','Community')],...(en?[['api-cost/',prefix+'api-cost/','API costs'],['advertise/',prefix+'advertise/','Advertise'],['about/',prefix+'about/','About']]:[])]
 const navLink=([key,href,label])=>'<a href="'+href+'"'+(['api-cost/','advertise/','about/'].includes(key)?' class="nav-secondary'+(slug===key?' on':'')+'"':slug===key?' class="on" aria-current="page"':'')+'>'+label+'</a>'
 const siteNav='<div class="head site-head"><a class="brand" href="/?lang='+locale+'#home"><svg viewBox="0 0 40 40" width="37" height="37" aria-hidden="true"><path fill="#59f2d6" d="M1 27 10 8h8L9 27zM10 36 25 4h8L18 36zm14-5 9-19h7l-9 19z"/></svg>Aitown</a><nav class="site-nav" aria-label="'+lang('主导航','Primary')+'">'+navItems.map(navLink).join('')+'<details class="site-more"><summary'+(navMore.some(([key])=>slug===key)?' class="on"':'')+'>'+lang('更多','More')+' ▾</summary><div class="site-menu">'+navMore.map(navLink).join('')+'</div></details></nav><span class="site-actions"><a class="site-sub" href="/?lang='+locale+'#subscribe">'+lang('免费订阅','Subscribe free')+'</a><a class="link" data-lang-switch="'+(en?'zh':'en')+'" href="'+alternate+markup(alias?readingPath(alias):slug)+'">'+lang('English','中文')+'</a></span></div>'
 return send('<!doctype html><html data-reader="true" data-article="'+markup(alias?readingPath(alias):slug)+'" lang="'+lang('zh-CN','en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+markup(searchTitle)+' · Aitown</title>'+
  '<meta name="description" content="'+markup(desc)+'"><link rel="canonical" href="'+markup(url)+'">'+
  ['en','zh'].map(code=>'<link rel="alternate" hreflang="'+code+'" href="'+markup(origin+'/'+code+'/'+(alias?readingPath(alias):slug))+'">').join('')+
  '<link rel="alternate" hreflang="x-default" href="'+markup(slug?origin+'/en/'+(alias?readingPath(alias):slug):origin+'/')+'"><meta name="twitter:card" content="summary_large_image">'+
  '<link rel="alternate" type="application/rss+xml" href="/feed-'+locale+'.xml" title="Aitown · '+channel+'">'+
  ['title','description','image','url','type'].map((field,i)=>'<meta property="og:'+field+'" content="'+markup([searchTitle,desc,image,url,record?'article':'website'][i])+'">').join('')+
  (published?'<meta property="article:published_time" content="'+published+'">':'')+
  (imageAlt?'<meta property="og:image:alt" content="'+markup(imageAlt)+'"><meta name="twitter:image" content="'+markup(image)+'"><meta name="twitter:image:alt" content="'+markup(imageAlt)+'">':'')+
  (topic?'<meta property="og:site_name" content="Aitown"><meta property="og:locale" content="'+lang('zh_CN','en_US')+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">':'')+
  [structured,crumbs,...(faqSchema?[faqSchema]:[])].map(x=>'<script type="application/ld+json">'+JSON.stringify(x).replaceAll('<','\\u003c')+'</script>').join('')+'<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/growth.css">'+(topic?'<link rel="stylesheet" href="/topics.css">':'')+(topic?.key==='subscriptions/'?'<link rel="stylesheet" href="/subscriptions.css">':'')+(topic?.key==='usage-resets/'?'<link rel="stylesheet" href="/reset-calendar.css">':'')+'</head><body>'+
  '<main class="'+(topic?'topic-page':'read-page')+'">'+siteNav+
  (page.original?'<article class="report">':'<article>')+heading+((record?.key||topic?.key==='usage-resets/')?subscribeSnippet(en,topic?.key==='usage-resets/'):'')+(cover?coverPicture(cover,'<img class="edition-plate" src="'+markup(cover)+'" alt="'+markup(imageAlt)+'" width="960" height="540">'):'')+(illustration?'<small class="art-caption">'+markup(illustration)+'</small>':'')+page.body+'<div class="article-foot">'+kickerLine+publishedLine+tools+'</div>'+
  (page.refs?'<div class="read-refs"><h2 id="references" tabindex="-1">'+lang('原始链接','Sources')+'</h2>'+page.refs+'</div>':'')+((record?.source||(topic&&!['advertise/','about/','usage-resets/'].includes(topic.key)))?subscribeSnippet(en,false,false):'')+onward+'</article><footer><button id="reader-privacy" type="button"></button></footer></main>'+(topic?.key==='api-cost/'?'<script src="/costs.js"></script><script src="/topic-calculator.js"></script><script src="/token-counter.js"></script>':'')+(topic?.key==='token-counter/'?'<script src="/costs.js"></script><script src="/token-counter.js"></script>':'')+(topic?.key==='tools/'?'<script src="/tools-directory.js"></script>':'')+(topic?.key==='subscriptions/'?'<script src="/plans.js"></script><script src="/plan-ui.js"></script>':'')+(topic?.key==='usage-resets/'?'<script src="/reset-context.js"></script><script src="/reset-calendar.js"></script>':'')+(record?'<script src="/share.js"></script>':'')+'<script src="/lang.js"></script><script src="/visits.js"></script></body></html>')
}
