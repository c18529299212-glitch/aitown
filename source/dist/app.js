'use strict'
const d=window.SNAPSHOT,$=id=>document.getElementById(id)
const icons={
 menu:'M4 6h16M4 12h16M4 18h16',
 close:'M6 6l12 12M6 18 18 6',
 pause:'M8 5v14M16 5v14',
 play:'M6 4v16l13-8z',
 read:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 globe:'M2 12h20M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2Q3 12 12 22Q21 12 12 2',
 search:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 saved:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1',
 clock:'M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 info:'M12 11v5M12 7.5v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 spark:'M11 2l2.4 7.6L21 12l-7.6 2.4L11 22l-2.4-7.6L1 12l7.6-2.4zM20 2v5M17.5 4.5h5',
 news:'M2 12h5l3-8 4 16 3-8h5',
 models:'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 star:'M12 2l3 6.4 7 .95-5 5 1.2 7L12 18l-6.2 3.35 1.2-7-5-5 7-.95z',
 github:'M12 .6C5.7.6.6 5.7.6 12c0 5.05 3.26 9.33 7.78 10.84.57.1.78-.25.78-.55v-2.13c-3.17.69-3.84-1.35-3.84-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.34.95.1-.74.4-1.24.72-1.53-2.53-.29-5.2-1.27-5.2-5.64 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.17a10.9 10.9 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.73.11 3.02a4.47 4.47 0 0 1 1.18 3.07c0 4.38-2.67 5.35-5.21 5.63.41.35.77 1.05.77 2.12v3.14c0 .3.2.66.79.55A11.4 11.4 0 0 0 12 .6z'
}
function icon(k,n=18){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='github'?0:1.8)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(['github','star'].includes(k)?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>'}
const {zh,english}=window.HEADLINES
Object.assign(zh,window.BRIEFS,window.COMMUNITY)
const voices=window.VOICES
const profiles=voices.people
const peopleNews=voices.stories.map(x=>profileStory(d,{...x,time:x.date+'T00:00:00Z',kind:x.type}))
const news=d.news.filter(x=>x.kind==='company')
const coverage=d.news.filter(x=>x.kind==='company'||x.kind==='media')
const community=d.news.filter(x=>x.kind==='community').sort((a,b)=>b.points-a.points)
const norm=u=>u.split('?')[0].replace(/\/$/,'')
const extras=d.news.filter(x=>['interview','post'].includes(x.kind)&&!peopleNews.some(y=>norm(y.url)===norm(x.url)))
const newestFirst=(a,b)=>articleDay(d,b).localeCompare(articleDay(d,a))||Date.parse(b.time)-Date.parse(a.time)
const peopleFeed=[...peopleNews,...extras].sort(newestFirst)
const hotStories=[...new Map([...coverage,...peopleFeed].filter(x=>!previousExportBillCoverage(x)).sort((a,b)=>headlineTime(d,b)-headlineTime(d,a)).map(x=>[norm(x.url),x])).values()]
const projects={...window.PROJECTS,...window.TRENDING}
const guideFor=x=>mediaGuide(x)||(x.selected&&d.eveningGuides?.[x.url])||d.guides?.[x.url]||(x.stars===undefined?window.MODELS:projects)[x.title]
const translation=x=>editedTranslation(d.translations?.[x.url],x)?d.translations[x.url]:null
const headings={agent:['智能体','Agents'],code:['代码生成','Coding'],reason:['推理','Reasoning'],edge:['端侧部署','On-device'],general:['通用对话','General'],dev:['开发工具','Development'],data:['数据检索','Data'],infra:['推理部署','Infrastructure'],media:['多媒体','Creative'],learn:['学习资源','Learning'],research:['研究','Research'],tool:['效率工具','Tools']}
const artIds={agent:11,dev:13,data:14,infra:5,media:17,learn:16,research:15,tool:12,code:13,edge:12,general:18,reason:15}
// A project may have a separate newsroom feature with the same upstream URL.
const entryKey=x=>(x.source?'story:':x.stars===undefined?'model:':'listing:')+x.url
const unique=arr=>Array.from(new Map(arr.map(x=>[entryKey(x),x])).values())
const liveItems=unique([...coverage,...community,...peopleFeed,...(d.selectedProjects||[]),...d.repos,...d.launch,...d.trending,...d.models,...window.MEDIA_MODELS.rows])
const currentURLs=new Set(liveItems.map(entryKey))
const all=[...liveItems,...(d.archive||[]).filter(x=>!currentURLs.has(entryKey(x)))]
const facets={models:'all',github:'all'}
let topic='all',sortModel=0
let pins=[],en=true,slide=0,feed=0,board=location.hash==='#github/24h'?3:0,limit=8
if(location.hash==='#models/downloads')sortModel=1
try{en=localStorage.lang!=='zh';pins=pinStore().filter(x=>pinRecord(x)&&!excludedNews(x))}catch{}
const preferredLanguage=new URL(location.href||'https://aitown.work').searchParams.get('lang')
if(['en','zh'].includes(preferredLanguage)){
 en=preferredLanguage==='en'
 try{
  const clean=new URL(location.href)
  clean.searchParams.delete('lang')
  history.replaceState(history.state,'',clean.pathname+clean.search+clean.hash)
 }catch{}
}
const t=(cn,eng)=>en?eng:cn
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

const title=x=>esc(translation(x)?t(translation(x).title,translation(x).titleEn):x.person?t(x.title,x.titleEn):!en&&Object.hasOwn(zh,x.id)?zh[x.id][0]:x.title)
const safeUrl=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?esc(u.href):'#'}catch{return '#'}}
const external=(url,label)=>'<a class="out" target="_blank" rel="noopener noreferrer" href="'+safeUrl(url)+'">'+esc(label)+'</a>'
const group=x=>x.source?(x.person||['interview','post','talk'].includes(x.kind)?'voice':x.kind==='community'?'topic':'story'):x.stars!==undefined?'project':'model'
const route=x=>group(x)+'/'+encodeURIComponent(x.source?x.url:x.title)
const link=x=>'href="#'+esc(route(x))+'"'
const sourceDate=x=>String(x||'').slice(0,10)
const date=x=>x.standalone?readerDateline(d,x,en):x.checked?t('核对 ','Checked ')+x.checked:oversightStory(x,en)?.published||articleDay(d,x)
const num=x=>x==null?'—':x.toLocaleString('en-US')
const page=()=>location.hash==='#github/24h'?'github':location.hash==='#models/downloads'?'models':location.hash.slice(1)||'home'
const pin=x=>'<button class="pin '+(pins.some(y=>entryKey(y)===entryKey(x))?'on':'')+'" data-pin="'+esc(entryKey(x))+'" aria-label="'+t('切换收藏','Toggle bookmark')+'" aria-pressed="'+pins.some(y=>entryKey(y)===entryKey(x))+'">'+icon('saved')+'</button>'
const tabs=(type,items,index)=>'<div class="filters">'+items.map((s,i)=>'<button data-'+type+'="'+i+'" aria-pressed="'+(i===index)+'" class="'+(i===index?'on':'')+'">'+s+'</button>').join('')+'</div>'

function theme(x){
 if(x.id==='opening-an-openai-office-in-canada')return 19
 if(x.kind==='interview'||x.kind==='talk')return 10
 if(x.person)return x.person==='boris'?13:16
 if(!x.source)return artIds[info(x).category]??0
 const fixed=['lfm3-dflash2','from-prompt-to-action-agentic-control-of-microduck','voyager','gpt-ada-physics','next-generation-game-development','hebbia-gpt-6-3-astra','introducing-gpt-6-2-cyber','human-oversight-of-ai-research','how-we-built-intelligent-ui']
 if(x.id==='bringing-real-time-security-oversight-to-ai-agents')return 9
 if(fixed.includes(x.id))return fixed.indexOf(x.id)
 const key=(x.id+' '+x.title).toLowerCase()
 // Assign images by subject before considering the publisher.
 const topics=[
  [20,/search|seo\b|browser|traffic (?:loss|decline)/],
  [25,/hospitals?|medicine|healthcare|nurses|medical/],
  [26,/data cent(?:er|re)s?|electricity|water consumption|power grid/],
  [23,/antitrust|copyright|lawsuit|legal|lawyer|regulat|policy|policies|crypto war|congress|\bsues?\b|court|legislation/],
  [24,/hiring|workforce|office|jobs|employees?|resign|ceo|labor shortage|workplace/],
  [22,/whatsapp|chatbots?|messag|chatgpt|conversation|muses? (?:can|agents)|social media/],
  [21,/claude|opus|sonnet|frontier model|gemini/],
  [17,/cinema|film|hollywood|movie|video generat/],
  [27,/open.source|codex|github|developers?|software|copilot|coding/],
  [11,/robot(?:ic)?s?\b|ai agents?|agentic/],
  [28,/global|countries|international|launches in/],
  [14,/datasets?|databases?|retrieval|embeddings?/],
  [16,/education|classroom|student|teachers?|books?|learning/],
 ]
 for(const [tile,pattern] of topics)if(pattern.test(key))return tile
 const rules=[/gpu|chip|inference|accelerat|tokeniz/,/robot|microduck/,/genie|voyage|decision/,/physic|universe|space|quantum/,/game|town|diffuser|image/,/code|programming|comput|cloud|infrastructure/,/cyber|secur|shield|safety|defens|review/,/scien|research|agent|swarm|train|cell/,/speech|audio|music|voice|live|video|transcri|lyria/]
 const idx=rules.findIndex(r=>r.test(key))
 if(idx>=0)return idx
 const sourceArt={'Hugging Face':12,OpenAI:2,'Google DeepMind':7,NVIDIA:0,Anthropic:21,'Microsoft Research':15,'GitHub Blog':27,'Hacker News':13,Google:20,'Latent Space':10,'Simon Willison':27}
 return Object.hasOwn(sourceArt,x.source)?sourceArt[x.source]:x.kind==='media'?28:14
}
function artwork(x,hero=false,thumbnail=false){
 const art=coverPath(x)
 // A thumbnail shares a link with its text. Keep the link name short for screen readers.
 if(art)return coverPicture(art,'<img class="art unique-art" decoding="async" ' +(hero?'fetchpriority="high"':'loading="lazy"')+
  (thumbnail?' aria-hidden="true"':'')+' alt="'+esc(coverDescription(art,en,x))+'" src="'+esc(art)+'">',thumbnail)
 const n=theme(x),i=n%10
 return i===9?'<span aria-hidden="true" class="art '+(n===19?'toronto':'sentinel')+'"></span>':'<span aria-hidden="true" class="art atlas '+(n>=20?'editorial':n>=10?'dispatch':'')+'"  style="--x:'+(i%3*50)+'%;--y:'+(Math.floor(i/3)*50)+'%"></span>'
}
function post(x,badge=''){
 const desc=summary(x)
 const tone=x.source==='OpenAI'?'open':x.source==='Google DeepMind'?'deep':'face'
 return '<article class="post"><a '+link(x)+'><div class="photo">'+artwork(x)+'</div><div class="storytext"><div class="meta"><span class="pub '+tone+'">'+esc(x.source)+(x.lastSeen?t(' · 归档',' · Archived'):'')+'</span><time>'+date(x)+'</time></div><h3>'+title(x)+'</h3>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div></a>'+badge+pin(x)+'</article>'
}

const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let paused=!!motion?.matches
const displayHeads={
 'claude-cloud-files-dec27':['Claude 故障已解除，文件核查窗口扩大 14 分钟','Claude outage ends. File check expands by 14 minutes'],
 'skydive-trial-clock':['Skydive 试用<br>还能刷新一次吗？','Will your Skydive<br>hour refresh again?'],
 'business-fast-weekly':['Business 两项优惠<br>分别看什么？','Two Business offers,<br>two eligibility tests'],
 'horizon-news-digest':['Horizon 如何筛选<br>双语简报？','How Horizon filters<br>the news'],
 'dec25-demolab':['Gemini 演示网页<br>是怎么做的？','How Gemini demos<br>come together'],
 'dec25-orca':['用 Orca 管理多个<br>编程助手','One workspace for<br>coding agents'],
 'kling-45-draft':['可灵 4.5 先出样片能省多少钱？','When do Kling 4.5 drafts save money?'],
 'codex-thread-switch':['12 月 23 日起，Codex 旧会话在下次发消息时切换模型','When Codex switches<br>your model'],
 'codex-0-180-0-mcp-progress':['Codex CLI 0.180.0 可指定推理强度，改进长对话压缩和 MCP 进度显示','Codex CLI adds live<br>progress for tools'],
 'openai-safety-cases-update':['上万智能体协作<br>为何暂停近六周？','Why OpenAI paused<br>its agent fleets'],
 'chatgpt-financial-services-updates':['金融 AI 如何找资料<br>又如何算对账？','Testing financial<br>search and reasoning'],
 'kimi-k3-2-flash':['Kimi 推出 K3.2 Flash<br>支持百万上下文','Kimi Flash gets a<br>million-token window'],
 'opening-an-openai-office-in-canada':['OpenAI 将在多伦多<br>设立办公室并招聘','OpenAI plans new<br>Toronto office'],
 'bringing-real-time-security-oversight-to-ai-agents':['DeepMind 为智能体<br>引入实时安全监督','Real-time oversight<br>for AI agents'],
 'lfm3-dflash2':['LFM3 在端侧推理<br>最高提速 4.5 倍','LFM3 speeds up on<br>laptops and phones'],
 'from-prompt-to-action-agentic-control-of-microduck':['让 AI 智能体操控<br>机械小鸭 Microduck','AI takes control<br>of Microduck']
}
function trails(){
 const paths=[0,1,2,3].map(i=>'<path d="M0 '+(327+i*9)+' Q 208 '+(372+i*4)+' 376 '+(218+i*18)+'T 895 '+(15+i*18)+'"/>').join('')
 const dust=Array.from({length:30},(_,i)=>'<circle cx="'+(310+(i*163)%520)+'" cy="'+(22+(i*87)%337)+'" r="'+(i%3*.5+.6)+'" style="animation-delay:-'+i*.37+'s"/>').join('')
 return '<svg class="trails" aria-hidden="true" viewBox="0 0 850 380" preserveAspectRatio="none"><g fill="none" stroke="currentColor"><g opacity=".14">'+paths+'</g><g class="signal">'+paths+'</g></g><g fill="currentColor">'+dust+'</g></svg>'
}
function pauseLabel(){return paused?t('播放焦点轮播','Play slideshow'):t('暂停焦点轮播','Pause slideshow')}
function feature(){
 if(!covers.length)return '<section class="box">'+empty()+'</section>'
 const x=covers[slide]
 const summary=x.id==='skydive-trial-clock'?t('北京时间 1 月 3 日 02:00 截止。首次使用后每七天刷新。','Ends Jan 2 at 10 a.m. PT. Weekly resets start with first use.'):shortSummary(x)
 const head=x.focus?esc(x.focus[+en]).replace('&lt;br&gt;','<br>'):Object.hasOwn(displayHeads,x.id)?displayHeads[x.id][+en]:title(x)
 return '<section class="hero '+(paused?'paused':'')+'" aria-label="'+t('焦点新闻','Featured news')+'"><div class="scene scene'+slide+'">'+artwork(x,true)+'<div class="shade"></div><div class="mesh" aria-hidden="true"></div>'+trails()+'</div>'+
 '<div class="headline"><div class="eyebrow">'+icon('spark',17)+t('焦点速读','In focus')+'<span>'+esc(x.source)+'</span></div><a '+link(x)+'><h2>'+head+'</h2>'+(typeof summary==='string'?'<p>'+esc(summary)+'</p>':'')+'</a></div>'+
 '<div class="byline"><a class="read" '+link(x)+'>'+icon('read',17)+t('阅读详情','Read more')+'</a>'+pin(x)+
 (covers.length>1?'<div class="tools">'+covers.map((slideItem,i)=>'<button aria-label="'+title(slideItem)+'" aria-pressed="'+(i===slide)+'" class="slide '+(i===slide?'on':'')+'" data-slide="'+i+'"><i></i></button>').join('')+'<button class="playback" data-play="1" aria-label="'+pauseLabel()+'" title="'+pauseLabel()+'">'+icon(paused?'play':'pause',17)+'</button></div>':'')+'</div></section>'
}
function changeSlide(i,manual=false){
 if(covers.length<2||!covers[i])return
 slide=i
 const hero=document.querySelector('.hero')
 if(!hero?.replaceWith){render();return}
 const tmp=document.createElement('template')
 tmp.innerHTML=feature()
 const next=tmp.content.firstElementChild
 const active=hero.contains(document.activeElement)
 hero.replaceWith(next)
 if(manual&&active)next.querySelector('.slide.on')?.focus({preventScroll:true})
}
function togglePlay(){
 paused=!paused
 const hero=document.querySelector('.hero')
 if(!hero)return
 hero.classList.toggle('paused',paused)
 const b=hero.querySelector('.playback')
 if(!b)return
 b.title=pauseLabel()
 b.setAttribute('aria-label',pauseLabel())
 b.innerHTML=icon(paused?'play':'pause',17)
}
motion?.addEventListener('change',()=>{ if(motion.matches!==paused)togglePlay() })
document.addEventListener('keydown',event=>{
 if(!event.target.closest?.('.slide')||!['ArrowLeft','ArrowRight'].includes(event.key))return
 event.preventDefault()
 changeSlide((slide+(event.key==='ArrowLeft'?-1:1)+covers.length)%covers.length,true)
})
document.addEventListener('animationend',e=>{
 if(e.animationName==='countdown'&&!paused&&!document.hidden&&e.target.closest('.hero .slide.on'))changeSlide((slide+1)%covers.length)
})
let swipe=null
document.addEventListener('touchstart',e=>{
 swipe=e.touches.length===1&&e.target.closest('.hero')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchcancel',()=>{swipe=null})
document.addEventListener('touchend',e=>{
 if(!swipe)return
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
 swipe=null
 if(Math.abs(dx)>52&&Math.abs(dx)>1.6*Math.abs(dy))changeSlide((slide+(dx>0?-1:1)+covers.length)%covers.length)
},{passive:true})
document.addEventListener('error',e=>{const img=e.target;if(img?.tagName==='IMG'){img.removeAttribute('srcset');img.style.display='none'}},true)
document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('hidden',document.hidden))

function summary(x){
 if(translation(x))return t(translation(x).summary,translation(x).summaryEn)||''
 if(x.person)return t(x.intro,x.en)
 const intro=!en&&Object.hasOwn(zh,x.id)&&zh[x.id][1]||english[x.id]
 return typeof intro==='string'?intro:feedExcerpt(x.summary)
}
function shortSummary(x){
 if(x.deck)return x.deck[+en]
 const s=summary(x),max=en?138:84
 if(s.length<=max)return s
 const excerpt=s.slice(0,max)
 return (en?excerpt.replace(/\s+\S*$/,''):excerpt)+'…'
}
function info(x){
 const model=x.stars===undefined,base=guideFor(x),words=(x.title+' '+(x.desc||'')+' '+(x.tags||[]).join(' ')).toLowerCase()
 const cat=base?.category||(model?
  /code|coding/.test(words)?'code':/gguf|edge|mobile/.test(words)?'edge':/reason/.test(words)?'reason':/agent|tool-use/.test(words)?'agent':'general'
 :/agent|skill|assistant/.test(words)?'agent':/image|video|audio|media/.test(words)?'media':/database|search|data/.test(words)?'data':/learn|tutorial/.test(words)?'learn':/code|program|developer/.test(words)?'dev':'tool')
 const label=x.task?taskName(x.task):t(...headings[cat])
 const intro=base?t(base.intro,base.en):(x.desc||(model?t('开源'+label+'模型，可下载权重到原站查看许可与用法，用于'+({code:'写代码、补测试和解释报错',reason:'逻辑推理、数学和多步骤分析',agent:'多步骤任务规划和工具调用',edge:'在手机或边缘设备上本地运行',general:'对话问答、写作、总结和翻译'}[cat]||'对话问答、写作、总结和翻译')+'。','Open '+label.toLowerCase()+' model. Download weights and check licence and usage on the original site.'):[label,(x.tags||[]).slice(0,3).join(' · '),x.library].filter(Boolean).join(' · ')))
 const fallback={
  general:['用一段公开说明文测试问答，检查回答能否回到原文。','Ask questions about a public document and check the answers against it.'],
  edge:['用同一组短文本在目标设备测首字延迟、内存峰值和输出质量。','Compare latency, peak memory and quality on your target device.'],
  code:['给一个公开函数补充边界测试，对照已有用例核查。','Draft edge-case tests for a public function and compare with its suite.'],
  agent:['在模拟订单上测试多步骤计划，要求写入前由人确认。','Test multistep planning with synthetic orders and require approval before writes.'],
  reason:['给两道有标准答案的逻辑题，交换条件顺序后对比结果。','Test known logic problems, then reorder constraints and compare results.']
 }
 const body=base?t(base.body,base.bodyEn||x.desc||base.en):model?t('该条目来自 Hugging Face 文本生成趋势榜。下方列出发布者标注的模型格式与工具链，尚无独立实测。','This text generator is trending on Hugging Face. Publisher tags and library details are listed below. No independent test yet.'):t('项目刚进入本次榜单。上方用途取自仓库说明，可结合维护者、开发语言和更新记录判断是否适合自己的环境。','New to the list. The summary comes from the repository. Check its maintainer, language and recent changes before adoption.')
 const example=base?t(base.example,base.exampleEn):t(...(fallback[cat]||['从项目文档选一个最小示例，用公开样例输入验证结果，并对比现有流程。','Choose a minimal example from the documentation and benchmark it on public sample data.']))
 const caution=base?t(base.caution,base.cautionEn):t('分类由公开元数据推断。核实许可证、资源要求和权限后再试用。','Category inferred from metadata. Check licensing, permissions and resource needs.')
 return {category:cat,label,intro,body,example,caution}
}
const primarySections=['home','models','github','arena','tools','editions','resets']
const moreSections=['pulse','topics','api','trending']
const navLabels=()=>({home:t('AI 热点','News'),pulse:t('七日热榜','7-day Pulse'),editions:t('早晚报','Briefings'),github:'GitHub',models:t('模型榜','Models'),arena:t('订阅对比','Subscriptions'),resets:t('额度重置','Usage resets'),topics:t('社区热议','Community'),tools:t('AI 工具','AI Tools'),token:t('Token 计数','Token counter'),subscribe:t('邮件订阅','Subscribe'),studio:t('运营中心','Studio')})
const families={arena:'arena',latest:'home',discover:'home',subscribe:'subscribe',pulse:'pulse',editions:'editions',project:'github',models:'models',model:'models',voice:'home',topic:'topics',story:'home',voices:'home',companies:'home',api:'arena'}
const active=()=>page()==='discover/trending'?'trending':families[page().split('/')[0]]||page()
const empty=()=>'<div class="empty">'+t('这里暂时没有内容','No matching entries')+'</div>'
const descLine=s=>'<p class="smallnote">'+esc(s)+'</p>'
function item(x,i,mini=false,max=0,field=''){
 if(x.source)return post(x)
 const [owner,name]=x.title.split('/'),isGH=x.stars!==undefined
 const a=info(x)
 const mode=field
 const number=x[mode]??(isGH?x.stars:x.score)
 const label=mode==='today'?t('今日','Today'):mode==='gain'?'24h':mode==='likes'?t('喜欢','Likes'):mode==='downloads'?t('下载量','Downloads'):isGH?'Stars':t('趋势分','Trend')
 const digit=(['today','gain'].includes(mode)&&number>=0?'+':'')+num(number)
 const bar=max>0&&number>=0?'<span class="scale"><i style="--w:'+Math.min(100,number*100/max)+'%"></i></span>':''
 const rank=i===null?'':'<span class="rank '+(i<3?'hot':'')+'">'+String(i+1).padStart(2,'0')+'</span>'
 const apiPrice=!isGH&&!mini&&!x.task&&typeof priceFor==='function'?priceFor(x.title):null
 const priceTag=apiPrice?' <span class="chip price-chip" title="'+t('API 参考价 输入/输出 · 美元/百万 Token · OpenRouter 快照 ','API reference price input/output · USD per 1M tokens · OpenRouter snapshot ')+priceDate()+'">API '+pricePair(apiPrice)+' $/1M</span>':''
 return '<div class="listing '+(mini?'little':'')+'"><a '+(!isGH&&x.url?'href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer" title="'+t('去原站（GitHub/Hugging Face）','Open original site')+'"':link(x))+'>'+rank+
 '<div class="coverlet">'+artwork(x,false,true)+'</div><div class="spec"><div class="name" title="'+esc(x.title)+'">'+esc(name)+'</div><div class="meta">'+esc([owner,x.lang].filter(Boolean).join(' · '))+
 (!mini?' <span class="chip">'+esc(a.label)+'</span>':'')+priceTag+'</div></div><div class="metric"><b>'+(isGH?icon('star',14):'')+digit+'</b><small>'+label+'</small>'+bar+'</div><div class="pitch">'+(x.lastSeen?'<span class="chip">'+t('归档 ','Archived ')+sourceDate(x.lastSeen)+'</span> ':'')+esc((isGH&&projectGuide(x,en)?.pitch)||a.intro)+'</div></a>'+(mini?'':pin(x))+'</div>'
}
const list=xs=>xs.length?xs.map(x=>item(x,null)).join(''):empty()
function sectionTitle(title,href,label=t('查看全部','View all')){
 return '<div class="head"><h2>'+title+'</h2>'+(href?'<a class="link" href="#'+href+'">'+label+'</a>':'')+'</div>'
}
function chips(name,entries,value){
 return '<div class="filters chips">'+entries.map(([id,label])=>'<button data-'+name+'="'+esc(id)+'" class="'+(id===value?'on':'')+'">'+esc(label)+'</button>').join('')+'</div>'
}
function projectReading(){
 const entries=[...(d.selectedProjects||[]),...d.news.filter(x=>x.repository)]
 if(!entries.length)return ''
 return '<details class="project-reading"><summary><strong>'+t('GitHub 项目解读','GitHub project guides')+' · '+entries.length+'</strong></summary><div class="labels">'+
  entries.map(x=>'<a class="out" href="/'+t('zh','en')+'/'+esc(readingPath(x))+'">'+esc(x.repository||x.title)+'</a>').join('')+'</div></details>'
}
function growthNotice(status,hasToday){
 const reason=status==='failed'?t('本次星数不完整，无法计算 24 小时涨星','Incomplete star counts for the 24h comparison'):
  status==='flat'?t('两次都上榜的项目均无净增长','No shared projects gained stars over 24 hours'):
  status==='unmatched'?t('两次榜单没有共同项目','No projects appeared in both samples'):
  t('正在积累 24 小时涨星数据','Collecting 24h star data')
 const next=hasToday?t('，暂列今日热门','. Showing today’s trending projects for now.'):
  t('。今日热门也暂不可用。','. Today’s chart is also unavailable.')+
  '<a class="link" href="#sources">'+t('查看数据来源','View sources')+' →</a>'
 return '<div class="growth-note" role="status">'+reason+next+'</div>'
}
function ranking(models,mini){
 const fullBoard=models&&!mini
 const task=fullBoard?modelRoutes[page()]:'llm',media=fullBoard&&task!=='llm'
 const controls=fullBoard?modelSwitcher(task)+ratingTabs():''
 if(fullBoard&&ratingView!=='hf')return controls+ratingBoard(task)
 const title=icon(models?'models':'github')+(models?(mini?t('大模型趋势','Language models'):(media?t('模型榜 · ','Model charts · ')+(task==='audio'?t('语音模型','Speech models'):taskName(task)):t('模型榜 · 文本推理大模型','Model charts · Text & reasoning'))):t('GitHub 项目榜','GitHub charts'))
 const idx=models?'models':['trending','repos','launch','growth'][board]
 const disabled=d.reports.filter(r=>!r.ok&&(r.key===idx||idx==='growth'&&['repos','launch'].includes(r.key)))
 // Keep the selected route separate from the chart supplying rows and metrics.
 const fallback=idx==='growth'&&(!d.growth?.length||disabled.length>0)
 const source=fallback?'trending':idx
 const field=models?['score','downloads','likes'][sortModel]:source==='trending'?'today':source==='growth'?'gain':'stars'
 const rows=models?(media?mediaTrendRows(task):[...d.models]).sort((a,b)=>(b[field]??-1)-(a[field]??-1)): [...(d[source]||[])].sort((a,b)=>(b[field]??-1)-(a[field]??-1)||(b.stars||0)-(a.stars||0))
 const explanations=[
 t('GitHub Trending 日榜（全部语言），按 GitHub 标注的当日新增星数从高到低排序。','GitHub Trending, all languages, sorted by stars gained today as reported by GitHub, high to low.'),
 t('GitHub 的 llm 主题前 30，按累计星数排序。','Top 30 for GitHub topic:llm by lifetime stars.'),
 t('llm 主题中创建日期晚于 ','Repositories tagged llm created after ')+d.since+t('，按累计星数排序。',', by total stars.'),
 t('仅列出两次都进入 LLM 总榜或新项目榜、且星数净增的仓库。','Only repositories present in both LLM samples with a net gain in stars.')+
 (d.growthBase?' '+[d.growthBase,d.growthAsOf||d.asof].map(at=>esc(fmtStamp(at,en).slice(5))).join(' → '):'')]
 const txt=media?mediaDescription(task,rows):models?t('Hugging Face 文本生成趋势榜前 30 款模型，可按近 30 天下载量或喜欢数重排。趋势分反映关注度，并不衡量能力。','Hugging Face’s top 30 trending text generators. Sort within this sample by 30-day downloads or likes. Trend scores measure interest.'):explanations[board]
 const facet=media?'all':facets[models?'models':'github']
 const arr=mini||facet==='all'?rows:rows.filter(x=>info(x).category===facet)
 const types=[...new Set(rows.map(x=>info(x).category))]
 const max=Math.max(0,...rows.map(r=>r[field]||0))
 const tab=models?(mini?'':tabs('sortmodel',[t('趋势分','Trending'),t('下载量','Downloads'),t('喜欢数','Likes')],sortModel)):tabs('board',[t('今日热门','Today'),t('总星数','Stars'),t('新项目','New'),t('24h 涨星','24h')],board)
 const stale=fallback?rows.length&&d.reports.some(r=>r.key==='trending'&&!r.ok):disabled.length
 return controls+'<section class="box ranking '+(models?'llms':'repos')+'">'+sectionTitle(title,mini?(models?'models':board===3?'github/24h':'github'):'',t('完整榜单','Full list'))+tab+
 (fallback?growthNotice(disabled.length?'failed':d.growthStatus,rows.length):!mini?descLine(txt):'')+(stale&&!media?descLine(t('本轮信源未更新，详见数据说明。','Refresh incomplete. See sources.')):'')+
 (!mini&&!media&&rows.length?chips('facet',[['all',t('全部','All')],...types.map(k=>[k,t(...headings[k])])],facet):'')+
 (rows.length?arr.slice(0,mini?5:!boardExpanded?10:arr.length).map((x,i)=>item(x,rows.indexOf(x),mini,max,field)).join(''):fallback?'':empty())+(!mini?boardMore(arr.length):'')+(models&&!mini&&!media&&typeof priceNote==='function'?priceNote():'')+'</section>'+(!models&&!mini?projectReading():'')
}
function moreNews(items){
 const extra=items.slice(8,limit)
 const button=items.length>limit?'<button class="more" data-more="yes">'+t('加载更多','Load more')+'</button>':''
 return extra.length||button?'<div class="more-news">'+(extra.length?'<div class="cards">'+storyCards(extra)+'</div>':'')+button+'</div>':''
}
const bits=(values)=>'<div class="stats">'+values.filter(([k,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>'<div><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('')+'</div>'
const caption=(h,body)=>body?'<section class="prose"><h2>'+esc(h)+'</h2>'+paragraphHtml(body,esc)+'</section>':''
function related(xs){
 return xs.length?'<section class="related"><h2>'+t('延伸阅读','Related reading')+'</h2>'+xs.slice(0,3).map(x=>'<a '+link(x)+'><span class="coverlet">'+artwork(x,false,true)+'</span><span>'+title(x)+'</span></a>').join('')+'</section>':''
}
function article(x){
 const gh=group(x)==='project',model=group(x)==='model',pub=x.source,base=active()
 const a=pub?null:info(x)
 const guide=gh?reviewedGuide(x,en,guideFor(x),d.eveningGuides):null
 const personData=profiles.find(p=>p.id===x.person)
 const heading=pub?title(x):esc(x.title.split('/')[1])
 const report=pub?oversightStory(x,en):null
 const sections=!report&&pub&&(!x.person||translation(x)?.sections?.length||translation(x)?.hasSections)?analysisSections(d,x,en):[]
 const meta=(pub?x.source+'  ·  '+readerDateline(d,x,en):x.title.split('/')[0]+'  ·  '+(x.task?taskName(x.task):a.label))+(d.guides?.[x.url]?t('  ·  AI 深度解读','  ·  AI analysis'):sections.length?t('  ·  Aitown 解读','  ·  Aitown analysis'):translation(x)?t('  ·  AI 译读','  ·  AI translation'):'')+(x.lastSeen?'  ·  '+t('归档快照 ','Archived ')+sourceDate(x.lastSeen):'')
 document.title=(report?.title||(pub?(translation(x)?t(translation(x).title,translation(x).titleEn):x.title):x.title.split('/')[1]))+' · Aitown'
 let content='',sources='',matches=[]
 if(!pub){
  const stats=gh?[['Stars',num(x.stars)],['Forks',num(x.forks)],[t('今日新增','Today'),x.today===undefined?null:'+'+num(x.today)],[t('开发语言','Language'),x.lang],[t('仓库创建','Created'),x.created],[t('最近推送','Pushed'),x.pushed]]:
  [[t('趋势分','Trend'),num(x.score)],[t('近 30 天下载','30-day downloads'),num(x.downloads)],[t('喜欢','Likes'),num(x.likes)],[t('模型库创建','Created'),x.created]]
  const extra=guideFor(x)||{},lic=x.license||extra.license
  const media=model&&extra.category==='media'
  const licenseNote=media&&mediaLicenseNote(lic,en)
  const tags=[...(extra.tags||x.tags||[]),x.library||extra.library,!media&&lic&&lic!=='NOASSERTION'?lic:''].filter(Boolean)
  const baseModel=x.baseModel||extra.baseModel
  const reference=!model?[]:x.task?window.MEDIA_MODELS.rows.filter(y=>y.task===x.task):d.models
  const metric='score'
  const label=t('趋势分','Trend score')
  const high=Math.max(...reference.map(r=>r[metric]||0),1)
  const maxItem=reference.find(y=>y[metric]===high)
  const numbers=!model||x.lastSeen?[]:[x,maxItem].filter((y,i)=>y&&(!i||x.url!==y.url)&&y[metric]!=null)
  const purpose=(model||gh)?caption(gh?t('这个项目是干什么的','What this project does'):t('这个模型是干什么的','What this model does'),(guide?.intro||a.intro)+' '+t('用途分类：','Category: ')+a.label+t('。可用于','。Use it for ')+({code:t('写代码、补测试和解释报错','coding, tests and debugging'),reason:t('逻辑推理、数学和多步骤分析','reasoning, math and multi-step analysis'),agent:t('多步骤任务规划和工具调用','multi-step planning and tool use'),edge:t('在手机或边缘设备上本地运行','on-device and edge deployment'),general:t('对话问答、写作、总结和翻译','chat, writing, summarising and translation')}[a.category]||t('对话问答、写作、总结和翻译','chat, writing, summarising and translation'))+(gh?t('。星数只反映热度，选用前请看下方许可证、维护状态和试用建议。','. Stars show popularity only. Check the licence, maintenance and test notes below before adopting it.'):t('。下载量和趋势分只反映热度，不代表能力，选用前请看下方许可与试用建议。','. Downloads and trend scores show popularity, not capability. Check the licence and test notes below before adopting it.'))):''
  content=purpose+(guide?.illustration?'<small class="art-caption">'+esc(guide.illustration)+'</small>':'')+bits(stats)+rankingGuideTiming(d,x,en).map(descLine).join('')+(guide?.snapshot?descLine(guide.snapshot):'')+(guide?guide.sections.map(y=>caption(...y)).join(''):caption(t('功能解析','How it works'),a.body))+
   '<div class="labels">'+[...new Set(tags)].map(y=>'<span class="chip">'+esc(y)+'</span>').join('')+'</div>'+
   (baseModel?descLine(t('基础模型 · ','Base model · ')+baseModel):'')+
   (model&&numbers.length?'<div class="comparison"><small>'+label+' · '+t('本榜最高值对比','Relative to the chart maximum')+'</small>'+numbers.map(y=>'<div><span>'+esc(y.title.split('/')[1])+'</span><b>'+num(y[metric])+'</b></div><div class="track"><i style="width:'+Math.min(100,y[metric]*100/high)+'%"></i></div>').join('')+'</div>':'')+
   (guide?.complete?'':caption(guide?.exampleTitle||(model&&extra.editorial?t('应用示例 · 未实测','Suggested test · not run by Aitown'):t('应用示例','Example use')),a.example))+
   (guide?caption(...guide.evaluation):'')+(guide?.complete?'':caption(t('使用前要确认','Before you use it'),a.caution))+
   (licenseNote?descLine(licenseNote):'')+
   (gh&&(!lic||lic==='NOASSERTION')?descLine(t('榜单未标明许可证，复用代码前请核对仓库授权条款。','License missing from the feed. Check repository terms before reusing the code.')):'')+
   (model&&extra.cardRead===false?descLine(t('该条目依据公开元数据整理，未读取受限模型卡。','Based on public metadata. The restricted model card was unavailable.')):'')
  matches=liveItems.filter(y=>(gh?group(y)==="project":!y.source)&&x.url!==y.url&&info(y).category===a.category&&(!x.task||x.task===y.task))
  sources=external(x.url,gh?t('GitHub 仓库','GitHub repository'):t('Hugging Face 模型卡','Hugging Face model card'))+external(x.url+(gh?'/releases':'/tree/main'),gh?t('版本发布','Releases'):t('模型文件','Model files'))+(model&&baseModel&&/^[\w.-]+\/[\w.-]+$/.test(baseModel)?external('https://huggingface.co/'+baseModel,t('基础模型','Base model')):'')
  if(model&&extra.editorial)sources+=extra.links.map(([href,cn,eng])=>external(href,t(cn,eng))).join('')
 }else{
  if(report){
   content=report.content
  }else if(x.person&&!sections.length){
   content=caption(t('核心观点','Key argument'),t(x.body,x.bodyEn||x.body))+caption(t('值得关注','Why it matters'),t(x.example,x.exampleEn||x.example))
  }else if(x.kind==='community'){
   content=bits([[t('讨论积分','Points'),num(x.points)],[t('评论','Comments'),num(x.comments)]])
   if(x.dawn||x.night)content+=descLine(x.dateBasis[+en])
   if(x.illustration||x.dawn||x.night)content+=descLine(t('配图为编辑概念图','Editorial illustration'))
   content+=sections.map(([label,text])=>caption(label,text)).join('')
   content+=descLine(discussionNote(en,sections.length>0))
  }else if(sections.length){
   content=(x.illustration?descLine(t('配图为编辑概念图','Editorial illustration')):'')+(x.noon||x.evening||x.morning||x.afternoon||x.dawn||x.night?descLine(x.dateBasis[+en])+descLine(t('配图为编辑概念图','Editorial illustration')):'')+(translation(x)?.inline?'<section class="prose">'+articleCopy(d,x,en,esc,external)+'</section>':sections.map(([label,text])=>caption(label,text)).join(''))
   if(x.id==='codex-plus-dec27')content+=codexResetReadingLinks(t('zh','en'))
   else if(x.resetId)content+='<a class="read-row" href="/'+t('zh','en')+'/usage-resets/">'+t('查看额度公告与刷新规则','See usage notices and reset rules')+'</a>'
  }else if(!en&&x.summary&&summary(x)!==x.summary)content=caption(t('原文摘录','Excerpt'),x.summary)
  sources=external(x.primarySource||x.url,x.kind==='community'?t('查看讨论','Read discussion'):t('阅读原文','Read the original'))+submittedSource(d,x,en,external,x.referenceLabel?t(...x.referenceLabel):t('帖子引用链接','Submitted link'))+(x.id==='meta-muse-agent-network-shared-spaces'?external('https://about.fb.com/news/2026/12/muse-network-connect-your-muses-and-get-more-done-together/',t('Meta 官方公告','Meta announcement')):'')+(x.id==='export-controls-response'&&!x.dawn?external('https://apnews.com/article/315ba62255081296ea4ecfecb404d7b1','AP'):'')+(x.id==='export-controls-response'?external('https://www.axios.com/2026/12/23/trump-china-chips-veto','Axios'):'')+(personData?personData.links.map(l=>external(l.url,l.label)).join(''):'')
  sources=x.standalone?editorialSources(d,x,en,external):sources+releaseLinks(x,en,external)+editorialSources(d,x,en,external)
  if(report)sources+=external(report.paper,t('技术白皮书 PDF','Technical white paper (PDF)'))
 }
 const take=guide?.take?'<aside class="project-take">'+caption(...guide.take)+'</aside>':''
 const actions=gh?'<div class="labels repo-actions">'+external(x.url,t('打开 GitHub 仓库','Open GitHub'))+external(x.url+'#readme',t('阅读 README','Read README'))+(guide?.links||[]).map(y=>external(...y)).join('')+'</div>':''
 const byline=pub&&creditText(d,x,en),illustration=model&&mediaCaption(x,en)
 const masthead=report?.heading||'<h1>'+heading+'</h1>'+(byline?'<small class="source-line">'+esc(byline)+'</small>':'')+'<p class="lead">'+esc(pub?summary(x):guide?.intro||a.intro)+'</p>'+take+actions+(!gh?'<div class="photo">'+artwork(x)+'</div>':'')+(illustration?'<small class="art-caption">'+esc(illustration)+'</small>':'')
 const companion=companionReading(d,x)
 if(companion){
  const {row,labels}=companion
  content+='<section class="related"><h2>'+t(...labels)+'</h2><a '+link(row)+'><span class="coverlet">'+artwork(row,false,true)+'</span><span>'+title(row)+'</span></a></section>'
  matches=matches.filter(y=>entryKey(y)!==entryKey(row))
 }
 const jump=pub?'<button class="source-jump" data-jump-refs="1">'+t('原始链接','Sources')+' ↓</button>':''
 const published=all.includes(x)
 const back=window.history?.state?.fromBookmarks===page()?'<button class="link" data-back-saved="1">← '+t('我的收藏','Bookmarks')+'</button>':(model||gh)?'<a class="back-board" href="#'+(model?'models':'github')+'">← '+(model?t('返回模型榜','Back to model charts'):t('返回 GitHub 榜','Back to GitHub charts'))+'</a>':'<a class="link" href="#'+base+'">'+navLabels()[base]+'</a>'
 const actionsBottom='<div class="article-foot"><div class="kicker">'+esc(meta)+'</div>'+(onServer()?readerActions(x,en,esc,jump,published):jump)+'</div>'
 const refs='<div class="sources"><h2 id="refs" tabindex="-1">'+t('原始链接','Source links')+'</h2><div class="labels">'+sources+'</div></div>'
 return '<article class="reader box'+(report?' report':'')+((model||gh)?' model-detail':'')+'"><div class="head">'+back+'<div class="detail-actions">'+(published?articleLink(x):'')+pin(x)+'</div></div>'+masthead+((gh||report)?'<div class="photo">'+artwork(x)+'</div>':'')+content+promotionSlot('affiliate')+actionsBottom+(pub?refs+trailFor(x,companion):refs+related(matches))+((model||gh)?'<p class="back-board-row"><a class="back-board" href="#'+(model?'models':'github')+'">← '+(model?t('返回模型榜','Back to model charts'):t('返回 GitHub 榜','Back to GitHub charts'))+'</a></p>':'')+'</article>'
}
function toolsPage(){
 return '<section class="box"><div class="head"><h2>'+t('AI 工具','AI Tools')+'</h2></div>'+descLine(t('精选工具：语音、视频、自动化、编程、研究与创作。价格为美元月付价，下单前以官网为准。','Curated tools for voice, video, automation, coding, research and creation. USD monthly prices; confirm on the official site.'))+'<section class="box weekly-strip"><div class="head"><h2>'+t('本周新工具','New this week')+'</h2></div>'+descLine(t('有新工具想让更多人看到？只填网址提交，我们写中英文介绍、核对价格，合适就上架，每周二更新一批。想靠前展示：创始包 $29 分类置顶 30 天，发布周包 $49 自选一周。','Got a new tool to show people? Submit just the URL — we write the English and Chinese intro, check the price, and list it if it fits. New batch every Tuesday. Want a better spot? Founding pack $29 pins you in your category for 30 days; launch-week pack $49 lets you pick your week.'))+'<p class="weekly-submit-row"><a class="weekly-submit" href="/'+(en?'en':'zh')+'/submit-tool/">'+t('免费提交工具（只填网址）→','Submit your tool free (URL only) →')+'</a></p></section>'+'<div id="toolsSlot"><p role="status">'+t('正在加载 AI 工具…','Loading AI tools…')+'</p></div></section>'
}
async function loadTools(){
 const slot=document.getElementById('toolsSlot');if(!slot)return
 try{
  const res=await fetch('/'+(en?'en':'zh')+'/tools/',{cache:'no-store'})
  if(!res.ok)throw new Error(res.status)
  const doc=new DOMParser().parseFromString(await res.text(),'text/html')
  const parts=[doc.getElementById('tool-filter'),...doc.querySelectorAll('.tool-group')]
  if(!parts[0]||parts.length<2)throw new Error('empty')
  slot.innerHTML=parts.map(x=>x.outerHTML).join('')
  initToolFilter(slot)
 }catch{slot.innerHTML='<p>'+t('加载失败，','Failed to load. ')+'<a href="/'+(en?'en':'zh')+'/tools/">'+t('打开 AI 工具','Open AI Tools')+'</a></p>'}
}
function initToolFilter(root){
 const search=root.querySelector('#tool-search'),price=root.querySelector('#tool-price'),count=root.querySelector('#tool-count'),empty=root.querySelector('#tool-empty'),clear=root.querySelector('#tool-clear')
 const chips=[...root.querySelectorAll('.tool-chip')],cards=[...root.querySelectorAll('.tool-card')],groups=[...root.querySelectorAll('.tool-group')]
 let cat='all'
 const update=()=>{
  const q=(search?.value||'').trim().toLowerCase(),all=price?.value==='all',[lo,hi]=all?[0,Infinity]:(price?.value||'0-9999').split('-').map(Number)
  let shown=0
  for(const card of cards){const pr=parseFloat(card.dataset.price||'0');const ok=(cat==='all'||card.dataset.cat===cat)&&(all||(pr>=lo&&pr<hi))&&(!q||(card.dataset.search||'').includes(q));card.hidden=!ok;if(ok)shown++}
  for(const g of groups)g.hidden=![...g.querySelectorAll('.tool-card')].some(c=>!c.hidden)
  if(count)count.textContent=t('显示 '+shown+' / '+cards.length+' 个工具',shown+' of '+cards.length+' tools')
  if(empty)empty.hidden=shown>0
  chips.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.cat===cat)))
 }
 chips.forEach(c=>c.onclick=()=>{cat=c.dataset.cat;update()})
 if(search)search.oninput=update
 if(price)price.onchange=update
 if(clear)clear.onclick=()=>{cat='all';if(search)search.value='';if(price)price.value='all';update()}
 update()
}
function communityRange(){const ds=community.map(x=>String(x.time||'').slice(0,10)).filter(Boolean).sort();return ds.length?ds[0]+' – '+ds.at(-1):''}
function topicsPage(mini=false){
 const patterns={Claude:/claude|anthropic|opus|sonnet/i,OpenAI:/openai|gpt|codex/i,Google:/google|gemini/i,Agents:/agents?|agentic|openclaw|skills?/i,DeepSeek:/deepseek/i}
 const items=topic==='all'||mini?community:community.filter(x=>patterns[topic]?.test(x.title))
 return '<section class="box talk">'+sectionTitle(t('社区热议','Community'),mini?'topics':'')+descLine(t('Hacker News · 数据范围 '+communityRange()+'（快照，按积分排列）','Hacker News · data range '+communityRange()+' (snapshot, by points)'))+
 (mini?'':chips('topic',[['all',t('全部','All')],...Object.keys(patterns).map(k=>[k,k])],topic))+
 (items.length?items.slice(0,mini?6:limit*2).map((x,i)=>'<div class="chat"><span class="rank '+(i<3?'hot':'')+'">'+String(i+1).padStart(2,'0')+'</span><a class="flex" '+link(x)+'><h3>'+title(x)+'</h3><div class="meta">'+date(x)+' · '+num(x.comments)+t(' 条评论',' comments')+'</div></a><span class="points">'+num(x.points)+'<small>'+t('积分','pts')+'</small></span>'+(mini?'':pin(x))+'</div>').join(''):empty())+
 (!mini&&items.length>limit*2?'<button class="more" data-more="1">'+t('加载更多','Show more')+'</button>':'')+'</section>'
}
function sourcesPage(){
 return '<section class="box sourcebook">'+sectionTitle(t('数据来源与更新','Sources & updates'))+
 bits([[t('每日采集 · 北京时间','Daily · China time'),'08:00 / 14:00 / 20:00'],[t('本次读取成功','Sources updated'),d.reports.filter(r=>r.ok).length+' / '+d.reports.length],[t('上次快照','Snapshot'),fmtStamp(d.asof,en)]])+
 descLine(t('北京时间 08:00 和 20:00 启动中英文早晚报。14:00 更新新项目解读和资讯译文。文章使用原始公开资料，未经实测的案例仅作示例。','Bilingual briefing runs begin at 08:00 and 20:00 China time, with another pass at 14:00 for analysis and translation. Use cases are illustrative.'))+
 descLine(t('每轮先校验和去重，再更新站点。个别来源不可用时沿用上次快照。榜单和新闻归档最多保留 30 天，容量分别为 1,000 和 900 条。','Every run validates and deduplicates records before updating the site. Offline sources retain their previous entries. Archives keep up to 1,000 listings and 900 stories for at most 30 days.'))+descLine(t('快照与快讯时间中文页用北京时间、英文页用美国东部时间，公告和原文日期按各处标注的时区。仅汇总公开数据，AI 生成的配图为主题示意，应用示例用于说明可行场景。','Snapshot and wire times use Beijing time on Chinese pages and US Eastern on English pages. Notices and original sources may specify another time zone. AI artwork illustrates themes. Use cases are examples.'))+
 '<div class="infoRows">'+d.reports.map(r=>'<a href="'+safeUrl(r.url)+'" target="_blank" rel="noopener noreferrer"><b>'+esc(r.name)+'</b><span>'+r.count+t(' 条',' items')+'</span><span class="'+(r.ok?'green':'')+'">'+(r.ok?t('已采集','Updated'):r.at?t('保留上次','Cached'):t('暂无数据','Unavailable'))+'</span><time>'+esc(r.at.slice(0,16).replace('T',' '))+'</time></a>').join('')+'</div>'+
 caption(t('订阅与额度','Plans and usage'),t('订阅对比按厂商官网列出个人付费档、年价、团队席位与企业报价，「额度重置」列出官方或具名管理层原帖。各条目可查看原始依据。','Compare personal subscriptions, annual prices, team seats and enterprise quotes. Reset notices link to provider announcements or named leaders’ posts.'))+
 caption(t('榜单口径','Chart methodology'),t('今日热门按当日新增星数从高到低排序。LLM 总榜和新项目榜各取 30 个仓库，按累计星数排序；涨星榜只比较前后都出现的仓库，按 24 小时净增排序。API 价格榜按综合价（75% 输入 + 25% 输出）从低到高排序；开源模型下载榜在 Hugging Face 趋势样本内按下载量排序。大模型对话分来自 Arena。多媒体采用 Artificial Analysis 的任务评测，视频综合分由 Aitown 对两项 Elo 取均值。评测为手动快照。Hugging Face 的下载趋势仅反映热度。','Trending today is sorted by stars gained today, high to low. The LLM lists sample 30 repositories each, sorted by total stars; daily growth compares overlapping entries by net gain. The API price ranking is sorted by blended price (75% input + 25% output), low to high; open models are sorted by downloads within the Hugging Face trending sample. Chat ratings come from Arena. Media benchmarks come from Artificial Analysis. Aitown averages the two video Elo scores. Ratings are manual snapshots. Hugging Face tracks popularity.'))+
 caption(t('海外选题','Global coverage'),t('Horizon 补充检索国际报道、开源项目和社区讨论。编辑按时效、相关性和讨论热度筛选，合并同一事件的报道，核实原始资料后再收录。','Horizon helps us find international coverage, open-source projects and community debates. We group related reports, weigh recency and reader interest, and check original sources before publication.'))+
 caption(t('热议与编辑','Discussion & editorial'),t('社区热议合并 Hacker News 的 AI 检索结果和首页相关帖子，在近七天样本中按积分排序。标题代表发帖人立场。精选简介和访谈由 AI 辅助整理。没有译文时保留原题。','Hacker News AI results and relevant front-page stories are merged and ranked by points over seven days. Claims belong to submitters. AI-assisted briefs use original titles when translations are unavailable.'))+'</section>'
}
function freshNotice(){
 return '<button class="more notice" data-reload="yes">'+t('新一期数据已就绪，点击刷新','Fresh data available · Reload')+'</button>'
}
async function checkUpdate(){
 if(!/^https?:$/.test(location.protocol)||document.hidden||$('newData').innerHTML)return
 try{
  const res=await fetch('/api/status',{cache:'no-store'})
  if(res.ok&&Date.parse((await res.json()).revision)>Date.parse(d.editorVersion||d.asof))$('newData').innerHTML=freshNotice()
 }catch{}
}
if(typeof location.protocol==='string'&&/^https?:$/.test(location.protocol)){
 setInterval(checkUpdate,10*60*1000)
 document.addEventListener('visibilitychange',checkUpdate)
}
const lanes=[
 ['trending','news','全球热点','Global trending'],
 ['github','github','项目上升榜','GitHub Rising'],
 ['community','globe','社区热议','Community Buzz'],
 ['deals','clock','优惠与额度','AI Deals & Resets']
]
function newsViews(chart=false,lane=''){
 // Second-row section nav removed (user complaint 2027-01-01): it duplicated
 // the primary header nav. Unique entries (Pulse, discovery lanes) live in
 // the header More menu instead — one nav set site-wide.
 return ''
}
function discoverBar(current=''){
 return '<div class="discovery" role="navigation" aria-label="'+t('选题','Explore')+'">'+lanes.map(([key,glyph,cn,eng])=>
  '<a aria-label="'+t(cn,eng)+'" href="#discover/'+key+'"'+(key===current?' aria-current="page"':'')+'>'+icon(glyph,16)+'<span>'+t(cn,eng)+'</span><span class="lane-short">'+({trending:t('全球','Global'),github:'GitHub',community:t('社区','Buzz'),deals:t('优惠','Deals')})[key]+'</span></a>').join('')+'</div>'
}
// Each entry is an existing reviewed article or project. Never render a discovery headline directly.
function priority(x){
 const at=headlineTime(d,x)
 const age=Number.isFinite(at)?(Date.parse(d.asof)-at)/86400000:30
 const recentFocus=x.focus?Math.max(0,1-age/7)*5:0
 return recentFocus+Math.min(6,Math.log2(1+(x.points||0)))-age*7
}
function shelves(){
 const order=(a,b)=>priority(b)-priority(a)||newestFirst(a,b)
 const current=hotStories.filter(x=>!regional.has(x.id))
 const trending=current.filter(x=>!offers.has(x.id)&&!watch.has(x.id)).sort(order)
 const github=d.trending.filter(x=>x.today>0&&!['kalil0321/reverse-api-engineer','RxinnotRstar/Rxinns-video-museum'].includes(x.title)).sort((a,b)=>b.today-a.today)
 const buzz=community.filter(x=>/\b(ai|llms?|agents?|claude|gpt|openai|gpu|models?|gemini|inference|qwen|deepseek)\b/i.test(x.title)).sort(order)
 const picks={trending,github,community:buzz,deals:current.filter(x=>offers.has(x.id)).sort(order),china:current.filter(x=>watch.has(x.id)).sort(order)}
 return picks
}
const discoveries=shelves()
const covers=homepageCovers(d)
function mixStories(){
 const seen=new Set(covers.map(x=>norm(x.original||x.url)))
 const out=homepageNews(d).filter(x=>x.standalone)
 // Keep the five independently reviewed stories directly reachable on the default home feed.
 for(const x of out)seen.add(norm(x.original||x.url))
 // Twenty positions: 8 international, 5 projects, 3 discussions, 2 offers, 2 China.
 const rotation='tgtcdgtxtgctgtxdtgct'
 const queues=Object.values(discoveries).map(xs=>xs.slice())
 for(const slot of rotation){
  const q=queues['tgcdx'.indexOf(slot)]
  while(q.length){
   const x=q.shift(),key=norm(x.original||x.url)
   if(seen.has(key))continue
   seen.add(key);out.push(x);break
  }
 }
 return unique([...out,...hotStories.filter(x=>!regional.has(x.id)&&!seen.has(norm(x.original||x.url))),...hotStories.filter(x=>regional.has(x.id))])
}
const frontStories=mixStories()
function featureCard(x,i){
 if(x.source)return post(x,i===undefined?signalPulse.badge(x):'<span class="story-pulse"><b>#'+(i+1)+'</b></span>')
 const [owner,name]=x.title.split('/')
 return '<article class="post"><a '+link(x)+'><div class="photo">'+artwork(x)+'</div><div class="storytext"><div class="meta"><span class="pub open">GitHub · '+esc(owner)+'</span><span>+'+num(x.today)+' ★ '+t('今日','today')+'</span></div><h3>'+esc(name)+'</h3><p>'+esc(projectGuide(x,en)?.pitch||info(x).intro)+'</p></div></a>'+pin(x)+'</article>'
}
const storyCards=(xs,ranked)=>xs.length?xs.map((x,i)=>featureCard(x,ranked?i:undefined)).join(''):empty()
function explore(key){
 const lane=lanes.find(x=>x[0]===key)
 if(!lane)return home()
 const [,,cn,eng]=lane
 const notes={
  trending:[t('按时效、国际影响和编辑核查排序。','Selected for timeliness and relevance to readers worldwide.')],
  github:[t('从 GitHub 全语言日榜选编，按榜示今日新增星数排序。','Selections from GitHub Trending, ordered by stars added today as reported by GitHub.'),'github',t('完整榜单','Full chart')],
  community:[t('Hacker News 讨论快照（数据范围见社区页），按时间和积分排序，区分投稿观点和原始证据。','Hacker News discussion snapshot (range labeled on the community page), weighted by age and points. Opinions belong to their authors.'),'topics',t('全部讨论','All discussions')],
  deals:[t('优惠受地区和账户资格限制。请在额度页查看当前状态及截止时间。','Eligibility varies by region and account. Check the live status and deadlines on the usage page.'),'resets',t('检查额度消息','Check usage updates')],
  china:[t('关注海外开发者能用到的中国模型、开源软件和研究。','Research, models and tools from China with applications beyond the domestic market.'),'home',t('回到首页','Back to news')]
 }
 const [note,url,label]=notes[key]
 document.title=t(cn,eng)+' · Aitown'
 return newsViews(false,key)+'<section class="feed explore-feed">'+sectionTitle(esc(t(cn,eng)),url,label)+descLine(note)+'<div class="cards">'+storyCards(discoveries[key].slice(0,20),true)+'</div></section>'
}

// Only public snapshot records participate. Keep dated releases separate from
// editor checks, and label the submission time of a discussion as such.
function latestItems(){
 const groups=new Map()
 for(const e of signalPulse.index())for(const x of e.matches)groups.set(x.url,e.key)
 const seen=new Set(),cutoff=Date.parse(d.asof),routes=new Set(all.map(route))
 const key=x=>[groups.get(x.url),x.original||x.url,x.url].filter(Boolean).map(v=>v.replace(/\/$/,''))
 // Wire is chronological: homepage covers (e.g. Gemini reset) must also appear in 最新快讯/Latest.
 return d.news.map(x=>({x,m:storyMoment(d,x)}))
  .filter(({x,m})=>!previousExportBillCoverage(x)&&m&&(x.standalone||m.at<=cutoff)&&m.at>cutoff-7*86400000&&
    (x.standalone||x.kind!=='community'||(x.original&&discoveries.community.includes(x)))&&
    routes.has(route(x)))
  .sort((a,b)=>b.m.at-a.m.at)
  .filter(({x})=>{const keys=key(x);if(keys.some(k=>seen.has(k)))return false;keys.forEach(k=>seen.add(k));return true})
}
function timeline(rows,full=false){
 if(!rows.length)return ''
 const stamp=m=>m.date.length===10||/T00:00(:00)?(\.000)?(Z|[+-]00:00)?$/.test(m.date)?m.date.slice(5,10):fmtStamp(m.date,en).slice(5,16)
 const heading=full?'h1':'h2'
 return '<section class="wire'+(full?' wire-all':'')+'"><div class="wire-head"><'+heading+'>'+t('最新快讯','Latest')+'</'+heading+'><small>'+t('北京时间','ET')+'</small><a href="#'+(full?'home':'latest')+'">'+(full?t('返回精选','Top picks'):t('更多快讯','View all'))+' →</a></div>'+
  rows.map(({x,m})=>'<a class="wire-event" '+link(x)+'><span><time datetime="'+esc(m.date)+'">'+stamp(m)+'</time><small>'+esc(x.source)+(m.type==='thread'?t(' · 讨论',' · Thread'):m.type==='update'?t(' · 更新',' · Update'):m.type==='feed'?t(' · 稿源',' · Feed'):'')+'</small></span><b>'+title(x)+'</b></a>').join('')+'</section>'
}
function trailFor(x,companion){
 const map=signalPulse.index().map(e=>[e.key,e.matches.map(y=>y.id)])
 const trail=storyTrail(d,x,map,companion?[companion.row]:[])
 const links=trail.matches.filter(({row})=>row.url!==companion?.row.url).map(({row,when,sameTopic})=>{
  const item=all.find(y=>y.source&&readingPath(y)===readingPath(row))
  return item?'<a data-recommendation="'+esc(readingPath(item))+'" data-recommendation-from="'+esc(readingPath(x))+'" '+link(item)+'><small>'+trailCaption(d,x,{when,sameTopic},en)+'</small>'+title(item)+'</a>':''
 })
 for(const i of trail.issues)links.push('<a href="#editions/'+i.key+'"><small>'+i.key.slice(0,10)+'</small>'+esc(t(i.title,i.titleEn))+'</a>')
 if(trail.key)links.push('<a href="#pulse/'+trail.key+'">'+t('查看七日热度与报道依据','See 7-day score and evidence')+' →</a>')
 return links.join('')?'<section class="follow"><h2>'+t('跟进阅读','Follow the story')+'</h2>'+links.join('')+'</section>':''
}
function searchTerms(query){
 const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const terms=normalize(query).split(/\s+/).filter(Boolean)
 const hit=(...parts)=>{const hay=normalize(parts.flat(Infinity).join(' '));return !!terms.length&&terms.every(word=>hay.includes(word))}
 return {normalize,terms,hit}
}
const matchesEntry=hit=>x=>{
  const tr=translation(x),guide=guideFor(x)
  return hit(x.title,tr?.title,tr?.titleEn,x.source,creditText(d,x,en),creditText(d,x,!en),x.lang,x.desc,x.intro,x.titleEn,x.en,x.summary,x.tags,zh[x.id]?.[0],profiles.find(y=>y.id===x.person)?.name,guide?.intro,guide?.en,x.time?.slice(0,10),x.checked,tr?.summary,tr?.summaryEn)
 }
// Keep the original record objects (including unknown fields) on disk. Resolve
// their current translation and cover only when drawing the list.
let savedQuery='',savedKind='all',removedPin=null
const savedType=x=>x.source?'news':x.stars===undefined?'model':'project'
const byEntry=new Map(all.map(x=>[entryKey(x),x]))
function pinRecord(x){return x&&typeof x.url==='string'&&x.url&&typeof x.title==='string'}
function pinStore(){
 const raw=JSON.parse(localStorage.pins||'[]')
 if(!Array.isArray(raw))throw Error('Unknown bookmark format')
 return raw
}
function savedHeader(){
 const b=$('saved'),n=pins.length
 b.innerHTML=icon('saved',20)+(n?'<span aria-hidden="true">'+(n>99?'99+':n)+'</span>':'')
 b.className=page()==='saved'?'on':''
 b.title=t('我的收藏','Bookmarks')+' · '+n
 b.setAttribute('aria-label',b.title)
}
function savedList(entries){
 const selected=entries.filter(x=>savedKind==='all'||savedType(x)===savedKind)
 const rows=savedQuery.trim()?selected.filter(matchesEntry(searchTerms(savedQuery).hit)):selected
 return '<p role="status">'+t('找到 '+rows.length+' 条',rows.length+' of '+entries.length+' bookmarks')+'</p>'+
  (rows.length?list(rows):'<button class="out" data-clear-saved="1">'+t('清除搜索和筛选','Clear search and filters')+'</button>')
}
function savedPage(){
 const entries=pins.map(x=>byEntry.get(entryKey(x))||x)
 const title=t('我的收藏','Bookmarks')
 document.title=title+' · Aitown'
 const top='<section class="box results library"><h1>'+title+' · '+entries.length+'</h1><p>'+t('仅保存在此浏览器中。','Saved in this browser only.')+'</p>'
 if(!entries.length)return top+'<div class="start-saving">'+icon('saved',28)+'<p>'+t('点新闻、项目或模型旁的书签，下次可以在这里继续阅读。','Use the bookmark on any story, project or model to find it here later.')+'</p><a class="out" href="#home">'+t('浏览精选','Browse top picks')+' →</a></div></section>'
 const kinds=[['all',t('全部','All')],['news',t('资讯','News')],['project','GitHub'],['model',t('模型','Models')]]
 const choices=kinds.filter(([key])=>key==='all'||key===savedKind||entries.some(x=>savedType(x)===key))
 const prompt=t('搜索我的收藏','Search bookmarks')
 const search='<label>'+icon('search',18)+'<input type="search" id="findSaved" placeholder="'+prompt+'" aria-label="'+prompt+'" value="'+esc(savedQuery)+'"></label>'
 const filters=choices.length<3?'':'<div class="filters">'+choices.map(([key,text])=>'<button data-saved-kind="'+key+'" aria-pressed="'+(savedKind===key)+'" class="'+(savedKind===key?'on':'')+'">'+text+'</button>').join('')+'</div>'
 return top+search+filters+'<div id="savedList">'+savedList(entries)+'</div></section>'
}
function pinNotice(error=false){
 const box=$('pinNotice')
 box.innerHTML=error?t('无法写入收藏，请检查浏览器存储权限。','Cannot save changes. Check browser storage.'):removedPin?
  t('已取消收藏','Bookmark removed')+'<button data-restore-pin="1">'+t('撤销','Undo')+'</button>':''
 if(box.innerHTML)box.innerHTML+='<button data-hide-pin="1" aria-label="'+t('关闭','Dismiss')+'">'+icon('close',18)+'</button>'
}
function refreshPins(){
 savedHeader()
 if(page()==='saved'&&!$('query').value)render()
 else document.querySelectorAll?.('.pin').forEach(btn=>{
  const on=pins.some(x=>entryKey(x)===btn.dataset.pin)
  btn.classList.toggle('on',on)
  btn.setAttribute('aria-pressed',String(on))
 })
}
function changeBookmark(key,undo=false){
 const item=undo?removedPin?.item:byEntry.get(key)||pins.find(x=>entryKey(x)===key)||all.find(x=>x.url===key)
 if(!item)return
 try{
  const raw=pinStore(),index=raw.findIndex(x=>pinRecord(x)&&entryKey(x)===entryKey(item))
  let removed=null
  if(undo){
   if(index<0)raw.splice(removedPin.index,0,item)
  }else if(index>=0)removed={item:raw.splice(index,1)[0],index}
  else raw.unshift(item)
  localStorage.pins=JSON.stringify(raw)
  pins=raw.filter(pinRecord)
  removedPin=removed
 }catch{pinNotice(true);return}
 refreshPins()
 pinNotice()
 if(page()==='saved'&&removedPin)$('pinNotice').querySelector('button')?.focus?.({preventScroll:true})
 if(undo&&page()==='saved')Array.from(document.querySelectorAll?.('.pin')||[]).find(b=>b.dataset.pin===entryKey(item))?.focus({preventScroll:true})
}
document.addEventListener('input',event=>{
 if(event.target.id!=='findSaved')return
 savedQuery=event.target.value
 $('savedList').innerHTML=savedList(pins.map(x=>byEntry.get(entryKey(x))||x))
 rememberView()
})

function searchView(query){
 const {normalize,terms,hit}=searchTerms(query)
 const links=[]
 const add=(path,label,text)=>{
  const rating=Object.hasOwn(modelRoutes,path)?' data-rating-name="'+esc(text)+'"':''
  const priority=normalize(text).startsWith(terms.join(' '))?2:hit(text)?1:0
  links.push({priority,html:'<a class="search-hit" href="#'+esc(path)+'"'+rating+'><small>'+esc(label)+'</small>'+esc(text)+'</a>'})
 }
 for(const i of d.editions||[]){
   const am=i.key.endsWith('am'),date=i.key.slice(0,10)
   const label=am?'早报 AM morning':'晚报 PM evening'
   if(hit(i.key,date.replaceAll('-',''),date.slice(5).replace('-','月')+'日',label,'早晚报 AI Aitown briefing',i.title,i.titleEn,i.lead,i.leadEn,i.takeaway,i.takeawayEn,
     i.items.map(a=>[a.source,a.title,a.titleEn,a.body,a.bodyEn,a.why,a.whyEn])))
    add('editions/'+i.key,date+' · '+t(am?'早报':'晚报',am?'AM':'PM'),t(i.title,i.titleEn))
 }
 for(const e of signalPulse.index()){
   const r=e.representative,v=translation(r)
   const names=e.labels||[v?.title||zh[r.id]?.[0]||r.title,v?.titleEn||r.title]
   if(hit(names,e.key,'七日热榜 Pulse'))add('pulse/'+e.key,t('话题','Topic')+' · #'+e.rank,t(...names))
 }
 for(const [path,cn,eng] of [['saved','我的收藏','Bookmarks'],['latest','最新快讯','Latest'],['resets','额度重置','Usage resets'],['arena','订阅对比','Subscriptions'],['api','调用成本','API costs'],['subscribe','邮件订阅','Subscribe'],...lanes.map(([k,,cn,eng])=>['discover/'+k,cn,eng])]){
   if(hit(cn,eng))add(path,t('栏目','Section'),t(cn,eng))
 }
 if(typeof textRatings!=='undefined'&&typeof mediaRatings!=='undefined'){
  for(const [path,task] of Object.entries(modelRoutes)){
   for(const row of task==='llm'?textRatings:mediaRatings[task]||[]){
    const i=typeof row[0]==='number'?1:0
    if(hit(row[i],row[i+1]))add(path,t('模型榜','Models')+' · '+row[i+1],row[i])
   }
  }
 }
 const entries=all.filter(matchesEntry(hit))
 const count=entries.length+links.length
 const none='<p>'+t('未找到匹配内容。试试模型名、项目名或期刊日期。','No matching entries. Try a model, project or issue date.')+'</p><div class="issue-links"><a class="out" href="#latest">'+t('最新快讯','Latest')+'</a><a class="out" href="#editions">'+t('早晚报','Briefings')+'</a></div>'
 return '<section class="box results"><h2 role="status">'+t('搜索结果','Results')+' · '+count+'</h2>'+links.sort((a,b)=>b.priority-a.priority).map(x=>x.html).join('')+(entries.length?list(entries):count?'':none)+'</section>'
}
function homeHero(){
 const issue=(d.editions||[])[0]
 const today=issue?'#editions/'+issue.key:'#editions'
 return '<section class="home-hero"><h1>'+t('给开发者和 AI 重度用户的早晚报','The twice-daily AI briefing for developers and power users')+'</h1>'
  +'<p>'+t('模型、价格、订阅额度、开源项目，5 分钟看完，每条带来源和我们的判断。','Models, pricing, subscription limits and open source — in 5 minutes, with sources and our take on every story.')+'</p>'
  // Header already has the free-subscribe button; hero CTA is the distinct
  // usage-reset alert entry instead of a duplicate (2027-01-01 user).
  +'<div class="home-cta"><a class="cta-primary" href="'+today+'">'+t('看今天这期','Read today\'s edition')+'</a></div>'
  +'<small>'+t('免费 · 随时退订 · 只发你选的分类','Free · Unsubscribe anytime · Only the topics you pick')+'</small></section>'
}
function hfTop10(){
 // 1号审核: 首页右侧恢复 HF 下载榜 Top10，与模型页同序同数（下载量降序、标题 tie-break）
 const rows=[...(d.models||[])].sort((a,b)=>(b.downloads??-1)-(a.downloads??-1)||String(a.title).localeCompare(String(b.title),'en')).slice(0,10)
 if(!rows.length)return ranking(true,true)
 const snap=String(d.asof||'').slice(0,10)
 return '<section class="box ranking llms hf-top10"><div class="head"><h2>'+icon('models')+t('开源模型下载榜','Open models by downloads')+'</h2><a class="link" href="#models/downloads">'+t('完整榜单','Full list')+'</a></div>'
 +'<p class="smallnote">'+t('Hugging Face 下载量 Top 10 · 快照 ','Hugging Face downloads Top 10 · Snapshot ')+esc(snap)+'</p>'
 +'<table class="hf-table"><thead><tr><th>#</th><th>'+t('模型','Model')+'</th><th>'+t('下载量','Downloads')+'</th></tr></thead><tbody>'
 +rows.map((x,i)=>{const share=rows[0]?.downloads?Math.max(2,Math.round(100*(x.downloads||0)/rows[0].downloads)):0;return '<tr class="'+(i<3?'hf-top':'')+'"><td class="hf-rank"><span class="hf-medal m'+(i+1)+'">'+(i+1)+'</span></td><td class="hf-name"><a href="#'+esc(route(x))+'" title="'+t('查看详情','View details')+'">'+esc(x.title)+'</a><small class="hf-intro">'+esc(info(x).intro)+'</small><span class="hf-bar" aria-hidden="true"><i style="width:'+share+'%"></i></span></td><td class="hf-num">'+(x.downloads==null?'—':num(x.downloads))+(x.likes!=null?'<small class="hf-likes">♥ '+num(x.likes)+'</small>':'')+'</td></tr>'}).join('')
 +'</tbody></table></section>'
}
function toolsStrip(){
 const picks=[['ElevenLabs',t('AI 配音与语音克隆','AI voice and cloning'),'https://try.elevenlabs.io/829eqazsby4o'],['Murf',t('视频配音工作室','Voiceover studio'),'https://murf.ai'],['n8n',t('自动化工作流','Workflow automation'),'https://n8n.io']]
 return '<section class="box tools-strip"><div class="head"><h2>'+icon('spark')+t('AI 工具精选','Featured AI tools')+'</h2><a class="link" href="#tools">'+t('全部工具','All tools')+'</a></div>'
 +picks.map(([n,d,u])=>'<a class="tool-pick" href="'+u+'" target="_blank" rel="noopener sponsored"><span class="tool-avatar">'+esc(n[0])+'</span><span class="tool-meta"><b>'+esc(n)+'</b><small>'+esc(d)+'</small></span><span class="tool-go">↗</span></a>').join('')
 +'<p class="smallnote">'+t('部分链接含推广，价格以官网为准。','Some links are sponsored; check official pricing.')+'</p></section>'
}
function home(){
 const wire=latestItems(),latest=wire.slice(0,1)
 const second=wire.slice(1).find(r=>r.x.source!==latest[0]?.x.source)||wire[1]
 if(second)latest.push(second)
 const labels=[t('全部','All'),'OpenAI','DeepMind','Hugging Face','Anthropic',t('媒体','Media')]
 const stories=feed===0?frontStories.filter(x=>x.standalone||!latest.some(y=>y.x.url===x.url)):hotStories.filter(x=>feed===5?x.kind==='media':feed?x.source.includes(labels[feed]):x.url!==news[0]?.url)
 // Simplified home (2027-01-01 user): core sections only — briefings/news,
 // model rankings, GitHub rankings, subscriptions, usage resets. Duplicate
 // pulse/rate strips, source filter tabs and repeated story lists removed.
 return homeHero()+'<div class="grid"><div class="home-main">'+feature()+timeline(latest)+editionStrip()+
 '<section class="feed home-news"><div class="head"><h2><span class="hot">'+icon('news')+'</span>'+t('更多资讯','More stories')+'</h2></div>'+'<div class="cards">'+storyCards(stories.slice(0,8))+'</div></section></div><aside class="home-side">'+
 resetStrip()+ranking(false,true)+hfTop10()+toolsStrip()+planStrip()+promotionSlot('sponsor')+'</aside></div>'
}
// The first-paint snapshot (data.js) is partial: article bodies, older
// summaries, the archive and full guides arrive in data-extra.json after
// first paint, or immediately when a view needs them.
let extraState=d.partial?'pending':'done',extraPromise=null
function needsExtra(p,q){
 return !!q||p==='editions'||p.startsWith('editions/')||(p==='saved'&&!!savedQuery)||
  (p==='home'&&(limit>18||feed!==0))||
  (p.includes('/')&&!Object.hasOwn(modelRoutes,p)&&!['discover/','pulse/','arena/','subscribe/'].some(prefix=>p.startsWith(prefix)))
}
function loadExtra(){
 if(extraPromise||extraState==='done')return extraPromise
 extraState='loading'
 extraPromise=fetch('/data-extra.json').then(res=>{if(!res.ok)throw Error(res.status);return res.json()}).then(extra=>{
  for(const [url,rest] of Object.entries(extra.translations||{})){
   const row=d.translations[url]||(d.translations[url]={})
   Object.assign(row,rest);delete row.edited;delete row.hasSections
  }
  const byUrl=new Map(d.news.map(x=>[x.url,x]))
  for(const [url,rest] of Object.entries(extra.news||{}))if(byUrl.has(url))Object.assign(byUrl.get(url),rest)
  if(extra.editions)d.editions=extra.editions
  if(extra.guides)d.guides=extra.guides
  if(extra.eveningGuides)d.eveningGuides=extra.eveningGuides
  if(extra.history)d.history=extra.history
  if(extra.archive){
   d.archive=extra.archive
   for(const x of extra.archive)if(!byEntry.has(entryKey(x))){all.push(x);byEntry.set(entryKey(x),x)}
  }
  delete d.partial;extraState='done'
  if(needsExtra(page(),$('query').value.trim()))render()
 }).catch(()=>{extraState='failed';extraPromise=null;if(needsExtra(page(),$('query').value.trim()))render()})
 return extraPromise
}
function render(){
 document.documentElement.lang=en?'en':'zh-CN'
 const q=$('query').value.trim().toLowerCase(),p=page()
 $('searchBox').classList.toggle('busy',!!q)
 $('query').placeholder=t('全站搜索','Search')
 $('query').setAttribute('aria-label',t('搜项目、模型、人物','Search Aitown'))
 $('searchIcon').innerHTML=icon('search')
 $('closeSearch').innerHTML=icon('close',21)
 $('closeSearch').setAttribute('aria-label',t('关闭搜索','Close search'))
 setMenu(false)
 savedHeader()
 $('language').innerHTML=icon('globe',16)+t('EN','中文')
 const snapshotTime=at=>esc(fmtStamp(at,en))
 const latestEdition=(d.editions||[])[0]?.asof||''
 const newsStamp=[d.newsAsOf,latestEdition].filter(Boolean).sort().at(-1)
 $('stamp').innerHTML=icon('clock',16)+(newsStamp
  ?t('新闻 ','News ')+snapshotTime(newsStamp)+' · '+t('来源与榜单 ','Sources and rankings ')+snapshotTime(d.asof)
  :t('数据快照 ','Snapshot ')+snapshotTime(d.asof))
 const stale=d.reports.filter(r=>!r.ok).length
 $('method').innerHTML=icon('info',16)+t('数据来源','Sources')+(stale?' · '+stale+t(' 项未更新',' stale'):'')
 const labels=navLabels()
 const realPaths={token:'token-counter/'} // models/github/tools stay in SPA shell like arena so header never jumps
 const navLink=(id,label)=>'<a '+(active()===id&&!q?'class="on" aria-current="page"':'')+' href="'+(realPaths[id]?'/'+(en?'en':'zh')+'/'+realPaths[id]:'#'+id)+'">'+(label||labels[id])+'</a>'
 const moreItems=[['pulse',labels.pulse]]
 const moreOpen=moreSections.includes(active())&&!q
 document.querySelector('nav').innerHTML=primarySections.map(id=>navLink(id)).join('')+'<a class="nav-secondary" href="/'+(en?'en':'zh')+'/api-cost/">'+t('API 成本计算','API costs')+'</a><a class="nav-secondary" href="/'+(en?'en':'zh')+'/advertise/">'+t('广告合作','Advertise')+'</a><a class="nav-secondary" href="/'+(en?'en':'zh')+'/about/">'+t('关于','About')+'</a>'
  +'<div class="nav-more"><button type="button" id="moreNav" aria-haspopup="true" aria-expanded="false"'+(moreOpen?' class="on"':'')+'>'+t('更多','More')+'<span aria-hidden="true">▾</span></button>'
  +'<div class="nav-menu" id="moreMenu" hidden role="menu" aria-label="'+t('更多栏目','More sections')+'">'
   +moreItems.map(([id,label])=>navLink(id,label)).join('')+'<a '+(active()==='trending'?'class="on" aria-current="page" ':'')+'href="#discover/trending">'+t('全球热点','Global trending')+'</a>'+navLink('topics',t('社区热议','Community'))
  +'</div></div>'
 renderExtras(p,q)
 if(removedPin)pinNotice()
 document.title=active()==='home'&&en?'Aitown | AI news, model rankings and GitHub projects':(navLabels()[active()]||t('AI 热点与开源榜','AI news & open source'))+' · Aitown'
 if((extraState==='pending'||extraState==='loading')&&/^https?:$/.test(location.protocol)&&needsExtra(p,q)&&p!=='home'){
  loadExtra()
  $('body').innerHTML='<section class="box"><p role="status">'+t('正在加载完整内容…','Loading the full story…')+'</p></section>'
  syncReaderMeta(q?'':p)
  return
 }
 if(q){
  $('body').innerHTML=searchView(q)
 }else if(p==='latest'){
  document.title=t('最新快讯','Latest')+' · Aitown'
  $('body').innerHTML=newsViews()+timeline(latestItems(),true)
 }else if(p==='saved'){
  $('body').innerHTML=savedPage()
 }else if(p.startsWith('discover/')){
  $('body').innerHTML=explore(p.slice(9))
  const selected=document.querySelector('.discovery [aria-current]')
  if(selected?.parentElement){
   const strip=selected.parentElement
   strip.scrollLeft=selected.offsetLeft-strip.offsetLeft-(strip.clientWidth-selected.offsetWidth)/2
  }
 }else if(p==='editions'||p.startsWith('editions/')){
  $('body').innerHTML=editionPage(p.slice(9))
 }else if(p==='pulse'||p.startsWith('pulse/')){
  document.title=labels.pulse+' · Aitown'
  $('body').innerHTML=newsViews(true)+pulsePage(p.slice(6))
 }else if(p==='resets'){
  document.title=t('ChatGPT、Codex 等 AI 工具额度重置时间与进度','ChatGPT, Codex & AI Usage Limit Resets')+' · Aitown'
  $('body').innerHTML=resetPage()
 }else if(p==='arena'||p.startsWith('arena/')){
  $('body').innerHTML=planPage()
 }else if(p==='api'){
  $('body').innerHTML=arenaPage()
 }else if(p==='subscribe'||p.startsWith('subscribe/')){
  $('body').innerHTML=mailingPage()
  initMailing()
 }else if(p==='studio'){
  $('body').innerHTML=studioPage()
  initStudio()
 }else if(Object.hasOwn(modelRoutes,p)){
  $('body').innerHTML=ranking(true,false)
 }else if(p.includes('/')){
  const oldDuplicate=[excludedNewsDuplicate.url,excludedNewsDuplicate.url.slice(0,-1)].some(url=>p==='story/'+encodeURIComponent(url))
  const x=oldDuplicate?d.news.find(x=>x.id===excludedNewsDuplicate.selected):all.find(x=>route(x)===p)||pins.find(x=>route(x)===p)
  if(oldDuplicate&&x)history.replaceState(history.state,'','#'+route(x))
  $('body').innerHTML=x?article(x):'<div class="empty">'+t('此条目已不在最新快照中。','Item no longer in current snapshot.')+' <a href="#home">'+navLabels().home+'</a></div>'
 }else if(p==='tools'){$('body').innerHTML=toolsPage();loadTools()}
 else $('body').innerHTML=p==='topics'?topicsPage():p==='sources'?sourcesPage():p==='github'?ranking(false,false):home()
 syncReaderMeta(q?'':p)
 initSubscribeModules()
 watchResetNews()
}
function syncReaderMeta(route){
 if(!document.head?.querySelector)return
 const reset=route==='resets',home=route==='home'
 const url='https://aitown.work/',locale=en?'en':'zh',suffix=reset?'usage-resets/':''
 const canonical=reset?url+locale+'/'+suffix:url
 const meta=(name,value)=>{
  const el=document.head.querySelector('meta[name="'+name+'"],meta[property="'+name+'"]')
  if(!el)return
  if(!el.dataset.original)el.dataset.original=el.content
  el.content=value||el.dataset.original
 }
 if(home)document.title=t('AI 日报、模型榜与 GitHub 开源项目','AI News, Model Rankings & GitHub Projects')+' · Aitown'
 const description=reset?t('查询 ChatGPT、Codex、Claude、Gemini 和 Grok 的额度刷新周期。按太平洋时间查月历，对照北京时间、厂商原帖与第三方记录，分清预告、启动和完成。','Check reset times for ChatGPT, Codex, Claude, Gemini and Grok. Compare Pacific and Beijing times, provider announcements and tracker reports.'):home?t('读 AI 早晚报，查模型排名和 GitHub 热门项目。比较订阅套餐，查看 ChatGPT、Codex 等工具的额度重置时间与公告原文。','Read daily AI briefings, explore model rankings and trending GitHub projects, compare plans and check ChatGPT and Codex usage reset times.'):''
 meta('description',description)
 meta('og:description',description)
 meta('og:title',reset||home?document.title:'')
 meta('og:url',canonical)
 for(const name of ['og:image','twitter:image'])meta(name,reset?url+'art/guide-usage-resets-'+locale+'.jpg':'')
 for(const name of ['og:image:alt','twitter:image:alt'])meta(name,reset?t('额度重置时间，常规刷新时间与限时公告','Usage resets. Reset windows and provider announcements.'):'')
 const c=document.head.querySelector('link[rel="canonical"]')
 if(c)c.href=canonical
 for(const a of document.head.querySelectorAll('link[data-reader-locale]'))a.remove()
 if(reset||home)for(const l of ['zh','en','x-default']){
  const a=document.createElement('link')
  a.dataset.readerLocale='true'
  a.rel='alternate'
  a.hreflang=l
  a.href=l==='x-default'&&!reset?url:url+(l==='x-default'?'en':l)+'/'+suffix
  document.head.append(a)
 }
}
let navOpen=false
function setMenu(open){
 navOpen=open
 const b=$('expandNav')
 b.setAttribute('aria-expanded',String(open))
 b.setAttribute('aria-label',open?t('收起导航','Collapse navigation'):t('更多栏目','More sections'))
 b.innerHTML=icon(open?'close':'menu',20)
 $('primary').classList.toggle('expanded',open)
 b.classList.toggle('selected',!open&&[...primarySections.slice(4),...moreSections].includes(active()))
}
$('expandNav').onclick=()=>setMenu(!navOpen)
function closeSearch(){
 $('query').value=''
 $('query').blur()
 $('closeSearch').blur()
 render()
}
$('closeSearch').onclick=closeSearch
$('closeSearch').onmousedown=e=>e.preventDefault()
$('query').onfocus=()=>setMenu(false)
$('query').oninput=()=>{render();window.scrollTo(0,0)}
$('language').onclick=()=>{en=!en;try{localStorage.lang=en?'en':'zh'}catch{}render()}
// Keep each list's reading position on its own history entry, outside the URL.
if(window.history) history.scrollRestoration='manual'
function rememberView(){
 if(!window.history)return
 const reading={route:page(),query:$('query').value,limit,feed,board,sortModel,facets:{...facets},
  ratingView,topic,slide,savedKind,savedQuery,y:window.scrollY,pulse:page()==='pulse'?signalPulse.view():undefined}
 history.replaceState({...history.state,reading},'')
}
let requestedRating=null
function openRating(){
 const item=requestedRating
 requestedRating=null
 if(!item||location.hash!==item.hash)return
 const target=[...document.querySelectorAll('.ratings details')].find(el=>el.querySelector('summary span')?.firstChild?.textContent===item.name)
 if(!target)return
 target.open=true
 target.querySelector('summary').focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
}
let fromBookmarks='',explicitModels=false
function go(){
 if(fromBookmarks&&fromBookmarks===page()&&window.history)history.replaceState({...history.state,fromBookmarks},'')
 fromBookmarks=''
 const fromViews=document.activeElement?.closest?.('.news-views')
 const state=window.history?.state?.reading
 const saved=state?.route===page()?state:null
 $('query').value=saved?.query??''
 limit=saved?.limit??8
 feed=saved?.feed??0
 if(!saved&&page()==='github'){
  const nextBoard=location.hash==='#github/24h'?3:0
  if(board!==nextBoard)facets.github='all'
  board=nextBoard
 }
 if(page()==='saved'){
  savedQuery=saved?.savedQuery||''
  savedKind=saved?.savedKind||'all'
 }
 if(saved){
  ;({board,sortModel,topic,slide}=saved)
  ratingView=saved.ratingView||'all'
  Object.assign(facets,saved.facets)
  if(saved.pulse)signalPulse.restore(saved.pulse)
 }
 if(location.hash==='#models/downloads'){ratingView='hf';sortModel=1}
 else if(location.hash==='#models'&&explicitModels){ratingView='all';sortModel=0}
 explicitModels=false
 render()
 if(fromViews)document.querySelector('.news-views [aria-current]')?.focus?.({preventScroll:true})
 window.scrollTo(0,saved?.y??0)
 openRating()
}
function navigateTo(id){
 if(location.hash==='#'+id){closeSearch();window.scrollTo(0,0);return}
 rememberView()
 location.hash=id
}
$('saved').onclick=()=>navigateTo('saved')
$('method').onclick=()=>navigateTo('sources')
window.onhashchange=go
// A browser Back action has no document click. Save the forward entry, too.
window.addEventListener?.('scrollend',()=>{
 if(!document.hidden)rememberView()
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName)){e.preventDefault();(page()==='saved'&&$('findSaved')||$('query')).focus()}
 if(e.key==='Escape'){
  if(removedPin){removedPin=null;pinNotice()}
  if(document.activeElement===$('query')||$('query').value)closeSearch()
  const menu=$('moreMenu')
  if(menu&&!menu.hidden){menu.hidden=true;$('moreNav')?.setAttribute('aria-expanded','false');$('moreNav')?.focus()}
  else if(navOpen){setMenu(false);$('expandNav').focus()}
 }
})
document.addEventListener('click',e=>{
 const moreButton=e.target.closest?.('#moreNav')
 if(moreButton){
  const menu=$('moreMenu'),open=menu.hidden
  menu.hidden=!open
  if(open){const r=moreButton.getBoundingClientRect();menu.style.top=(r.bottom+8)+'px';menu.style.left=Math.max(12,Math.min(r.left,innerWidth-232))+'px';menu.style.right='auto';const dx=menu.getBoundingClientRect().x-Math.max(12,Math.min(r.left,innerWidth-232));if(dx)menu.style.left=(parseFloat(menu.style.left)-dx)+'px'}
  moreButton.setAttribute('aria-expanded',String(open))
  return
 }
 if(!e.target.closest?.('.nav-more')){
  const menu=$('moreMenu')
  if(menu&&!menu.hidden){menu.hidden=true;$('moreNav')?.setAttribute('aria-expanded','false')}
 }
 if(navOpen&&!e.composedPath().includes($('expandNav'))&&!e.target.closest?.('.nav-more'))setMenu(false)
 if(e.target.closest('[data-jump-refs]')){e.preventDefault();$('refs').focus();$('refs').scrollIntoView({block:'start'});return}
 const anchor=e.target.closest('a[href^="#"]')
 if(anchor){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
  if(anchor.hash==='#resets'&&page()!=='resets'){
   const next=unreadResets()[0]
   if(next)newsCompany=resetCompany(next.brand)
   newsFilter='all'
  }
  if(anchor.dataset?.provider){newsCompany=anchor.dataset.provider;newsFilter='all'}
  const same=anchor.hash===location.hash
  if(anchor.hash==='#models')explicitModels=true
  if(!same)rememberView()
  if(anchor.closest?.('#savedList'))fromBookmarks=anchor.hash.slice(1)
  if(anchor.dataset?.ratingName){
   ratingView='all'
   requestedRating={name:anchor.dataset.ratingName,hash:anchor.hash}
  }
  if(same&&$('query').value){closeSearch();window.scrollTo(0,0);openRating()}
  return
 }
 const b=e.target.closest('button');if(!b)return
 const k=b.dataset
 if(k.reload){location.reload();return}
 if(k.backSaved){history.back();return}
 if(k.pin||k.restorePin){changeBookmark(k.pin,!!k.restorePin);return}
 if(k.hidePin){removedPin=null;pinNotice();return}
 if(k.savedKind||k.clearSaved){
  savedKind=k.savedKind||'all'
  if(k.clearSaved)savedQuery=''
  render()
  rememberView()
  document.querySelector(k.clearSaved?'#findSaved':'[data-saved-kind="'+savedKind+'"]')?.focus?.({preventScroll:true})
  return
 }
 if(k.board!==undefined){board=+k.board;facets.github='all';boardExpanded=false
  if(page()==='github'&&window.history){
   const hash=board===3?'#github/24h':'#github'
   if(location.hash!==hash)history.replaceState(history.state,'',hash)
  }
 }
 else if(k.feed!==undefined){feed=+k.feed;limit=8}
 else if(k.facet){facets[page()==='models'?'models':'github']=k.facet;boardExpanded=false}
 else if(k.sortmodel!==undefined){sortModel=+k.sortmodel;boardExpanded=false;if(page()==='models'&&window.history)history.replaceState(history.state,'',sortModel===1?'#models/downloads':'#models')}
 else if(k.desk){deskAction(k)}
 else if(k.topic){topic=k.topic;limit=8}
 else if(k.slide!==undefined){changeSlide(+k.slide,true);return}
 else if(k.play){togglePlay();return}
 else if(k.expandBoard!==undefined)boardExpanded=!boardExpanded
 else if(k.more)limit+=10
 else return
 // 下载趋势/总榜切换时保持榜单板块位置不动（董事长反馈上移）
 const anchorBtn=k.desk==='rating'?b:null
 const anchorTop=anchorBtn?anchorBtn.getBoundingClientRect().top:null
 const bodyEl=$('body'),prevMin=bodyEl.style.minHeight
 if(anchorBtn)bodyEl.style.minHeight=bodyEl.offsetHeight+'px'
 render()
 if(anchorTop!==null){
  const next=document.querySelector('[data-desk="rating"][data-key="'+ratingView+'"]')
  if(next)window.scrollBy(0,next.getBoundingClientRect().top-anchorTop)
  next?.focus({preventScroll:true})
  requestAnimationFrame(()=>{bodyEl.style.minHeight=prevMin})
 }
})
try{const deepQuery=new URL(location.href).searchParams.get('q');if(deepQuery)$('query').value=deepQuery}catch{}
const initialView=window.history?.state?.reading
if(page()==='saved'&&initialView?.route==='saved'){
 savedKind=initialView.savedKind||'all'
 savedQuery=initialView.savedQuery||''
}
render()
if(extraState==='pending'&&/^https?:$/.test(location.protocol)){
 if(window.requestIdleCallback)requestIdleCallback(()=>loadExtra(),{timeout:2500})
 else setTimeout(loadExtra,1200)
}
if(page()==='saved'&&initialView?.route==='saved')window.scrollTo(0,initialView.y||0)
if(/^https?:$/.test(location.protocol)){
 window.addEventListener('storage',e=>{if(e.key?.startsWith(resetPrefix))paintResetDots()
  if(e.key==='pins'||e.key===null){
   try{pins=pinStore().filter(x=>pinRecord(x)&&!excludedNews(x));refreshPins()}catch{}
  }
 })
 refreshNews()
 setInterval(()=>{if(!document.hidden&&['home','resets'].includes(page()))refreshNews()},60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshNews()})
}
