'use strict'

/* Topic and engagement measurements only. Historical comparisons use verified releases only. */
const signalPulse=(()=>{
 const DAY=86400000
 const categories={
   models:['模型发布','Models'],tools:['开发与智能体','Developer tools'],science:['研究与评测','Research'],
   infra:['算力与硬件','Infrastructure'],policy:['治理与安全','Governance'],impact:['行业与社会','Industry']
 }
 // Narrow event phrases take precedence over wider product or policy themes.
 const rules=[
   ['eim-1','policy','OpenAI 为何暂停并恢复 EIM-1 实验','Why OpenAI paused and resumed its EIM-1 experiment',/\beim-?1\b|openai.{0,30}(?:halts ai experiment|resumes testing model that wrote poetry|paused a fleet of research agents|poet ai agents)|^a sonnet for another machine$/],
   ['federal-agency','policy','Altman 提议设立美国联邦 AI 监管机构','Altman proposes a federal AI agency',/altman (?:proposes|calls for).{0,35}(?:us|federal) agency/],
   ['ada-creation','tools','GPT-Ada 在动画与游戏制作中的应用','GPT-Ada for animation and game development',/gpt.ada.{0,45}(?:animation|game development)/],
   ['claude-56','models','Claude 5.6 发布后的性能、成本与拒答反馈','Claude 5.6 performance, cost and refusals',/(?:claude|opus|sonnet)\s*(?:opus|sonnet)?\s*5[.-]6\b/],
   ['search-traffic','impact','Google 的 AI 搜索与发布者流量','Google AI search and publisher traffic',/google.{0,52}ai search.{0,40}(?:traffic|visit|website)/],
   ['chip-controls','infra','美国 AI 芯片出口法案进展','The US AI chip export bill',/congress.{0,42}(?:chip exports?|chip war)|chip exports?.{0,20}(?:congress|bill)/],
   ['datacenter-impact','infra','建设数据中心的社区争议','Local responses to data centers',/(?:hate|against|oppos|protest).{0,24}data cent(?:er|re)s/],
   ['research-policy','policy','密码学研究与 AI 使用政策','AI policy and cryptography research',/next crypto war|open cryptographic research/],
   ['google-helium','models','Gemini Helium 发布与性能讨论','Gemini Helium launch and performance',/gemini helium/],
   ['gpt-ada','science','GPT-Ada 与科研合作','GPT-Ada research collaborations',/gpt.ada.{0,55}(?:research|scien|physic|math)|openai voyager/],
   ['claude-conjectures','science','Claude Conjectures 与科研假说验证','Claude Conjectures and research validation',/claude conjectures|anthropic wants to solve biology/],
   ['claude-access','policy','Claude 使用限制引发哪些争议？','Debate over restrictions on Claude',/(?:anthropic|claude).{0,70}(?:pretrain|restriction|defense access|safeguard|guardrail|block|refus)|cancel(?:ing)? (?:my )?(?:anthropic|claude)|declaude|expanding our safeguards on ai research/],
   ['claude-alignment','policy','Anthropic 的 Claude 对齐与行为准则','Claude alignment and model behavior',/aligning claude|claude.s constitution|claude.{0,15}alignment/],
   ['ai-workflows','tools','编程智能体如何改变团队分工','How coding agents change team workflows',/anthropic.{0,65}(?:keep up|work).{0,28}(?:agent|coding)|agent.{0,22}work.{0,24}anthropic/],
   ['claude-code','tools','Claude Code 与开发者工作流','Claude Code in development teams',/\bclaude code\b/],
   ['agent-oversight','policy','智能体自主行动与人工监督','Agent autonomy and human oversight',/openai.{0,40}experimental ai model unexpectedly|(?:halt|stop|suspend).{0,75}agents? (?:begin |pursu|act)|(?:oversight|supervis).{0,35}(?:ai agents?|agent-mediated)|agent.{0,25}(?:human oversight|oversight agent)/],
   ['ai-interfaces','models','实时语音与双向视频交互','Live voice and duplex video',/gpt.live|gemini live (?:duplex )?1|live duplex ai|full.duplex/],
   ['copilot-fusion','tools','Copilot Fusion 的模型调度与资源消耗','Copilot Fusion routing and resource use',/copilot fusion/],
   ['copilot-skills','tools','GitHub Copilot 的技能与评测','GitHub Copilot skills and evaluations',/(?:eval|skill).{0,32}copilot|copilot.{0,30}(?:skill|eval)/],
   ['yc-ai','impact','Y Combinator 如何适应 AI 创业','Y Combinator in the AI era',/y combinator.{0,55}\bai\b/],
   ['datasette-sandbox','tools','Datasette Agent 的沙箱执行','Sandboxing Datasette Agent',/datasette.agent.{0,30}(?:sandbox|sprite)|(?:sandbox|sprite).{0,55}datasette.agent/],
   ['reasoning-evals','science','AI 评测与基准测试的可信度','AI evaluations and benchmark quality',/ai (?:benchmarks?|evaluation ecosystem)|benchmark.{0,25}(?:flaw|mislead|cheat|contamination)|evaluating ai agents/],
   ['work-and-ai','impact','AI 如何改变岗位与工作流程','AI, jobs and workplace change',/\bai\b.{0,42}\b(?:jobs?|careers?|layoffs?|employment|work hasn.t been redesigned)\b|\b(?:jobs?|employment|layoffs?)\b.{0,35}\bai\b|using ai is mandatory|(?:workers?|jobs?) (?:at risk|replaced) (?:by|from) ai|benefit most from ai are mid\/late-career/],
   ['hn-ai','impact','Hacker News 对 AI 内容占比的讨论','The mix of AI stories on Hacker News',/non.ai frontpage|hide all ai.related posts|(?:ask|improve) hn.{0,50}(?:less ai|filter ai)/],
   ['ai-licensing','policy','AI 训练数据授权与开放档案','AI training rights and access to archives',/licen[cs]e in the ai age|prohibits ai models to train|archives remain open|copyright.{0,40}training|training.{0,40}copyright/],
   ['google-departure','impact','Google AI 研究人员离职引发讨论','Discussion of a Google AI researcher’s departure',/employee leaves google over frontier|resigned from google.{0,30}interpretability|google ai researcher resigns/],
   ['ai-oversight-policy','policy','AI 监管与法律责任','AI regulation and legal liability',/strict liability.{0,60}ai|guardrails on ai|safe ai bill|(?:ai|model).{0,22}regulations?\b|ai.{0,24}liability/],
   ['daybreak','policy','Daybreak 的安全审查应用','Daybreak in security reviews',/\bdaybreak\b/],
   ['chip-inference','infra','推理加速与算力效率','Inference speed and compute efficiency',/inference.{0,45}(?:chip|accelerat|speed|efficien|cost|etched)|(?:chip|accelerat|speed|faster).{0,20}inference/],
   ['agent-tools','tools','智能体的工程工具与实践','Engineering tools for agents',/ai software development trends|ai writes all the code|agents?.{0,20}software engineering|agentic (?:engineering|coding)/],
   ['multi-agent','tools','多智能体通信与协作','Multi-agent communication and coordination',/smolswarm|agent swarms?|let a swarm talk|multi.agent (?:system|collab|framework)/],
   ['robot-control','tools','机器人控制与仿真迁移','Robot control and simulation transfer',/real robot arm|agentic control of microduck|sim.to.real/],
   ['tts','models','小型语音合成模型','Compact speech synthesis models',/\bphonon\b|small a neural tts|small.{0,18}text.to.speech/]
 ]
 // A few published headlines omit the event name. Tie those to reviewed stories only.
 const editorialTopics=new Map([
   ['next-generation-game-development','ada-creation'],
   ['congress-just-made-it-a-lot-harder-for-trump-to-keep-his-trade-truce-with-china','chip-controls']
 ])
 const categoryHints=new Map([
   ['skydive-trial-clock','tools'],['business-fast-weekly','tools'],['claude-reset-deadline','tools'],
   ['hn-51050528','policy'],['hn-51027595','policy'],['spacex-orbital-data-centers-starmind-astronomy-night-sky','infra'],
   ['kling-45-draft','models'],['dec25-policy','policy']
 ])
 const stop=new Set(('an and are about at as but can could for from has have how its into more much new not now of on our over that the their they this to what when which who why will with you your ai tech today hn ask show introduces introducing announces launch launches released release').split(' '))
 const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[‐‑‒–—]/g,'-').replace(/\s+/g,' ').trim()
 const fingerprint=s=>normalize(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 function canonical(url) {
   if(typeof url!=='string'||!/^https:\/\/[^\/\s]+/i.test(url))return ''
   const [base,q='']=url.split('#')[0].split('?')
   const path=base.replace(/^https:\/\/(?:www\.)?([^/]+)/i,(_,host)=>host.toLowerCase()).replace(/\/+$/,'')
   if(!path||path.split('/')[0].includes('@'))return ''
   const query=q.split('&').filter(p=>p&&!/^(?:utm_[^=]+|fbclid|gclid|ref|ref_src|mc_cid|mc_eid)=/i.test(p)).sort().join('&')
   return path+(query?'?'+query:'')
 }
 function publication(source){
   const s=normalize(source)
   if(/^(?:google|google deepmind|google research|google gemini|deepmind|google blog)$/.test(s))return 'google'
   return s.replace(/ (?:newsroom|blog)$/,'')
 }
 const hn=row=>row.kind==='community'&&/^hacker news$/i.test(row.source)
 const n=value=>Number.isFinite(+value)&&+value>0?Math.floor(+value):0
 const discussionWeight=x=>Math.min(n(x.points),1000)/1000*18+Math.min(n(x.comments),400)/400*12
 const guess=txt=>/\b(?:qwen code|claude api|messages api|codex|chatgpt work|mcp|demolab)\b/.test(txt)?'tools':
   /security|guardrail|safety|liabil|policy|law|risk|bias|threat|misalign|audit|privacy|surveillance|refus|attack|defen[cs]e/.test(txt)?'policy':
   /quantum|scien|math|physics|research|biomed|evaluat|cancer|transcrib|benchmark/.test(txt)?'science':
   /\b(?:gpu|tpu|server|nvidia|chip|energy|compute|inference|hardware)\b|data cent/.test(txt)?'infra':
   /agent|codex|github|copilot|software|programming|coding|developers?|tools?|open.source/.test(txt)?'tools':
   /gemini|\bgpt|\bllm|models?|sonnet|opus|claude|deepseek|tts|qwen|llama|mistral|grok|nano banana|lyria/.test(txt)?'models':'impact'
 function matchRule(txt,id){
   const reviewed=editorialTopics.get(id)
   if(reviewed){const [key,category,cn,eng]=rules.find(row=>row[0]===reviewed);return {key,category,labels:[cn,eng]}}
   for(const [key,category,cn,eng,pattern] of rules)if(pattern.test(txt))return {key,category,labels:[cn,eng]}
   const model=txt.match(/\b(gpt|gemini|mistral|llama|deepseek|qwen|claude|grok|kimi)[\s-]*((?:[rvk]|opus |sonnet |haiku )?\d+(?:\.\d+)?)(?:[\s-]+(pro|flash|lite|neon|live|nano|mini|cyber|sonnet|opus|ultra|image|preview))?\b/i)
   if(model){
     const id=model.slice(1).filter(Boolean).join('-').replace(/[^a-z0-9]+/g,'-')
     const label=model[1].replace(/^./,c=>c.toUpperCase()).replace(/^Gpt$/,'GPT').replace(/^Deepseek$/,'DeepSeek')+' '+model.slice(2).filter(Boolean).join(' ').replace(/\b[a-z]/g,c=>c.toUpperCase())
     return {key:'family-'+id,category:'models',labels:[label+' 相关动态',label+' updates']}
   }
 }
 function idFor(s){
   let hash=0
   for(const c of s)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0
   return 'story-'+hash.toString(36)
 }
 function analyze(snapshot){
   const now=Date.parse(snapshot.asof),begin=now-7*DAY
   if(!Number.isFinite(now))return []
   const rows=(snapshot.news||[]).filter(x=>x&&x.title&&x.source&&canonical(x.url)&&Date.parse(x.time)>begin&&Date.parse(x.time)<=now)
   const entries=[],urls=new Map(),headlines=new Map()
   rows.sort((a,b)=>Number(hn(a))-Number(hn(b))||discussionWeight(b)-discussionWeight(a)||Date.parse(b.time)-Date.parse(a.time)||a.url.localeCompare(b.url))
   for(const row of rows){
     const community=hn(row),url=canonical(row.url),headline=fingerprint(row.title)
     const target=community&&canonical(row.original)
     const sig=(community?'hn:':'article:')+headline
     if(urls.has(url)||(target&&urls.has('hn:'+target))||(headline&&headlines.has(sig)))continue
     const txt=normalize(row.title)
     const words=new Set(headline.split(' ').filter(x=>x.length>1&&!stop.has(x)))
     const entry={row,community,url,target,headline,words,rule:matchRule(txt,row.id)||(row.kind==='media'&&/anthropic|claude/.test(txt)&&/claude (?:opus |sonnet )?5[.-]6/.test(normalize(row.summary))?matchRule('claude 5.6'):null),category:categoryHints.get(row.id)||guess(txt)}
     entries.push(entry)
     urls.set(url,entry)
     if(target)urls.set('hn:'+target,entry)
     if(headline)headlines.set(sig,entry)
   }
   const groups=new Map()
   for(const entry of entries){
     const {row,rule,words,target,headline}=entry
     const direct=entry.community&&(urls.get(target)||headlines.get('article:'+headline))
     let bin=(direct&&direct.bin)||(rule&&groups.get(rule.key))
     // Only compare unassigned headlines to group anchors. This avoids chains of weak matches.
     if(!bin&&!rule&&words.size>=3){
       let best=0
       for(const group of groups.values()){
         const other=group.anchor.words
         const denom=Math.max(words.size,other.size)
         if(Math.min(words.size,other.size)/denom<.72)continue
         let same=0
         for(const w of words)if(other.has(w))same++
         if(same>=3&&same/denom>=.72&&same/denom>best){bin=group;best=same/denom}
       }
     }
     if(!bin){
       const key=rule?.key||idFor(entry.url)
       bin={key,category:rule?.category||entry.category,labels:rule?.labels,anchor:entry,matches:[],sources:new Set(),publishers:new Set(),points:0,comments:0,threads:0,latest:0,buckets:[0,0,0,0,0,0,0]}
       groups.set(key,bin)
     }
     entry.bin=bin
     bin.matches.push(row)
     bin.sources.add(row.source)
     if(entry.community){
       bin.threads++
       bin.points+=n(row.points)
       bin.comments+=n(row.comments)
     }else bin.publishers.add(publication(row.source))
     const when=Date.parse(row.time)
     bin.latest=Math.max(bin.latest,when)
     bin.buckets[6-Math.floor((now-when)/DAY)]++
   }
   const out=[]
   for(const bin of groups.values()){
     const coverage=Math.min(45,bin.publishers.size*15)
     const attention=Math.round(discussionWeight(bin))
     const timeliness=Math.round(25*(bin.latest-begin)/(7*DAY))
     const score=coverage+attention+timeliness
     const representative=bin.anchor.row
     bin.matches.sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))
     const {anchor,...result}=bin
     const recent=bin.buckets[6],prior=bin.buckets[5]
     out.push({...result,representative,coverage,attention,timeliness,score,recent,prior})
   }
   return out.sort((a,b)=>b.score-a.score||b.latest-a.latest||a.key.localeCompare(b.key))
 }
 // The 24h chart counts only timestamped reports and newly posted threads.
 // Cumulative points on older threads are not evidence of activity today.
 function enrich(rows,asof,previous,data){
   const now=Date.parse(asof)
   const prior=previous&&Date.parse(previous.asof)<now&&now-Date.parse(previous.asof)<7*DAY?previous:null
   const old=new Map(prior?.ranking.map(([key,score],i)=>[key,{rank:i+1,score}]))
   return rows.map((e,i)=>{
     const items=e.matches.map(x=>data?{...x,time:storyMoment(data,x)?.date}:x)
       .filter(x=>/T\d\d:\d\d/.test(x.time)&&Date.parse(x.time)>now-DAY&&Date.parse(x.time)<=now)
     const publishers=new Set(items.filter(x=>!hn(x)).map(x=>publication(x.source)))
     const discussions=items.filter(hn)
     const tally=key=>discussions.reduce((sum,x)=>sum+n(x[key]),0)
     const latest=Math.max(0,...items.map(x=>Date.parse(x.time)))
     const heat=items.length?Math.min(45,publishers.size*15)+Math.round(discussionWeight({points:tally('points'),comments:tally('comments')}))+Math.round(25*(1-(now-latest)/DAY)):0
     const before=old.get(e.key)
     // Keep earlier reporting in the evidence list and lead with the reviewed follow-up.
     const representative=e.key==='chip-controls'?e.matches.find(x=>x.id==='export-controls-response')||e.representative:e.representative
     return {...e,representative,heat,daySources:publishers.size,dayItems:items.length,rank:i+1,comparison:prior?.asof,
       change:before?before.rank-i-1:null,scoreChange:before?e.score-before.score:null}
   })
 }
 function trend(entry){
   if(!entry.comparison)return ''
   const v=entry.change,s=entry.scoreChange
   const amount=v===null?t('新上榜','New'):v>0?'↑ '+v:v<0?'↓ '+(-v):t('持平','Steady')
   const desc=v===null?t('上期未上榜','Absent from previous chart'):t('上期第 '+(entry.rank+v)+' 名','Previously #'+(entry.rank+v))
   return '<span class="px-delta" title="'+desc+'">'+amount+(s?' · '+(s>0?'+':'')+s+t(' 分',' pts'):'')+'</span>'
 }
 function baseline(entry){
   return '<p class="px-baseline">'+(entry.comparison?t('七日榜名次及分数对比 ','7-day rank and score vs ')+when(entry.comparison):t('正在积累可比榜单，暂不显示名次变化。','Rank changes will appear after a comparable snapshot.'))+'</p>'
 }
 let cache,cacheList,cacheTime,cacheCount,byStory
 let category='all',source='all',order='score',showCount=12
 const index=()=>{
   if(cacheList!==d.news||cacheTime!==d.asof||cacheCount!==d.news.length) {
     cache=enrich(analyze(d),d.asof,typeof pulseReference==='undefined'?null:pulseReference,d)
     // The same URL can be both a repository and an article. Only the article is scored.
     byStory=new Map()
     cache.forEach((entry,i)=>{
       for(const story of entry.matches)byStory.set(entryKey(story),{entry,rank:i+1})
     })
     cacheTime=d.asof;cacheList=d.news;cacheCount=d.news.length
   }
   return cache
 }
 const captionFor=key=>t(...categories[key])
 const number=value=>value.toLocaleString('en-US')
 const stamp=value=>new Date(+new Date(value)+(en?0:8*3600000)).toISOString().slice(0,16).replace('T',' ')
 const zone=()=>t('北京时间','UTC')
 const dateOnly=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)
 const when=value=>dateOnly(value)?value+t(' · 仅有日期',' · Date only'):t('北京时间 '+stamp(value),stamp(value)+' UTC')
 const headline=entry=>entry.labels?esc(t(...entry.labels)):title(entry.representative)
 const path=entry=>'#pulse/'+entry.key
 function badge(story){
   if(!story.source)return ''
   index()
   const match=byStory.get(entryKey(story))
   if(!match)return ''
   const {entry,rank}=match
   const label=t('七日热榜第 '+rank+' 名，热度 '+entry.score+'，查看话题','7-day Pulse rank '+rank+', score '+entry.score+', see topic')
   return '<a class="story-pulse" href="'+path(entry)+'" aria-label="'+label+'">'+icon('news',16)+
     '<b>#'+rank+'</b><span>'+t('热度 ','Score ')+entry.score+'</span></a>'
 }
 const view=()=>({category,source,order,showCount})
 function restore(saved){
   category=Object.hasOwn(categories,saved.category)?saved.category:'all'
   source=saved.source
   order=['heat','fresh','wide','comments'].includes(saved.order)?saved.order:'score'
   showCount=Number.isInteger(saved.showCount)&&saved.showCount>=12?saved.showCount:12
 }
 const textScore=entry=>t('热度 ','Score ')+entry.score+' / 100'
 const components=entry=>[
   [t('信源广度','Coverage'),entry.coverage,45,'coverage'],
   [t('社区讨论','Discussion'),entry.attention,30,'discussion'],
   [t('时效','Recency'),entry.timeliness,25,'recency']
 ]
 function gauge(entry){
   let start=0
   const slices=components(entry).map(([,amount,,type])=>{
     const offset=start
     start+=amount
     return '<circle pathLength="100" class="px-'+type+'" cx="60" cy="60" r="49" stroke-dasharray="'+amount+' '+(100-amount)+'" stroke-dashoffset="-'+offset+'"/>'
   }).join('')
   return '<div class="px-gauge" role="img" aria-label="'+textScore(entry)+'"><svg aria-hidden="true" viewBox="0 0 120 120" fill="none" stroke-width="6">'+
     '<circle stroke="#ffffff70" stroke-width="2.3" pathLength="180" stroke-dasharray=".65 2.35" cx="60" cy="60" r="57"/>'+
     '<circle stroke="#253848" cx="60" cy="60" r="49"/>'+slices+'</svg><b>'+entry.score+'</b><small>'+t('热度指数','Heat score')+'</small></div>'
 }
 function segments(entry) {
   return '<span class="px-bar" role="img" aria-label="'+components(entry).map(([label,val])=>label+' '+val).join(' · ')+'">'+components(entry).map(([label,val,,type])=>
     '<i class="px-'+type+'" title="'+label+' '+val+'" style="width:'+val+'%"></i>').join('')+'</span>'
 }
 function legend(entry){
   return '<div class="px-legend">'+components(entry).map(([label,amount,max,type])=>
    '<span><i class="px-'+type+'"></i>'+label+'<b>'+amount+'<small> / '+max+'</small></b></span>').join('')+'</div>'
 }
 function countText(entry){
   const reports=entry.matches.length-entry.threads
   return [reports?t(reports+' 条报道',reports+(reports===1?' report':' reports')):'',entry.threads?t(entry.threads+' 个讨论',entry.threads+(entry.threads===1?' thread':' threads')):'',entry.comments?t(number(entry.comments)+' 条评论',number(entry.comments)+(entry.comments===1?' comment':' comments')):''].filter(Boolean).join(' · ')
 }
 function sourceText(entry){
   const names=[...entry.sources]
   return esc(names.slice(0,3).join(' · '))+(names.length>3?' +'+(names.length-3):'')
 }
 // Keep a dated interpretation attached only while its supporting articles are in the sample.
 const notes=[
  [['claude-opus-5-6-and-sonnet-5-6','claude-5-6','hn-51053188'],
   'Anthropic 介绍了 Opus 和 Sonnet 的任务分工，开发者更关心调用成本和哪些请求会被拒绝。社区举出的个案还不足以估算拒答率。',
   'Anthropic outlined different roles for Opus and Sonnet. Developers are weighing cost and which requests get refused. The examples in this thread cannot establish a refusal rate.'],
  [['openai-safety-cases-update','openai-eim-1-model-testing-security-incident'],
   'OpenAI 回顾了研究暂停近六周的原因。The Verge 跟进了恢复测试后的限制，关键问题是如何监督大量智能体的协作。',
   'OpenAI described a pause of nearly six weeks. The Verge reported on tighter controls as testing resumed. The open question is how to supervise many agents working together.'],
  [['claude-is-refusing-to-do-a-ton-of-math-now','hn-50984048'],
   '讨论涉及两类限制。一类关系到能否用 Claude 预训练新模型，另一类是用户在数学任务中遇到的拒答。',
   'Two questions are driving discussion. Can developers use Claude to pretrain other models, and why did some users see refusals on math tasks?'],
  [['dec25-policy','sam-altman-proposes-a-new-federal-agency-says-ai-safety-requires-the-attention-of-the-federal-government'],
   '美联社与 TechCrunch 都报道了这项提议。机构会有什么权限、由谁拨款，仍待明确。',
   'AP and TechCrunch covered the proposal. The agency’s powers and funding remain open questions.'],
  [['hn-51004044','hn-50970720'],
   '两则帖子提出不同做法，一种是另设首页，另一种是让读者自行隐藏 AI 内容。',
   'One thread proposes a separate front page. Another suggests letting readers hide AI posts.'],
  [['ada-animation','next-generation-game-development'],
   '一组演示把三维镜头拆成可以逐项修改的操作，另一组展示团队怎样用 GPT-Ada 做游戏原型。',
   'One demo breaks camera changes into editable steps. Another shows how a team used GPT-Ada to prototype games.'],
  [['hn-51023381','hn-50984235'],
   '讨论从个人经验延伸到团队流程。判断工作是否更快，还要看谁来复核、返工用了多久。',
   'The discussion runs from individual experience to team workflows. To assess time saved, factor in who checks the result and how long revisions take.']
 ]
 function takeaway(entry){
   const ids=new Set(entry.matches.map(x=>x.id))
   const note=notes.find(([required])=>required.every(id=>ids.has(id)))
   if(note)return esc(t(note[1],note[2]))
   const representative=entry.matches.find(x=>x.id===entry.representative?.id)||entry.matches[0]
   if(!representative)return ''
   const excerpt=String(summary(representative)||'').trim()
   if(excerpt&&excerpt!==representative.title&&esc(excerpt)!==headline(entry)){
     const max=en?176:86
     const sentences=excerpt.match(/.*?[。！？]|.*?[.!?](?=\s|$)|.+$/gu)||[]
     const summaryText=sentences.slice(0,2).join('').trim()
     if(summaryText.length<=max)return esc(summaryText)
     if(sentences[0]?.length<=max)return esc(sentences[0])
     return esc((en?excerpt.slice(0,max).replace(/\s+\S*$/,''):excerpt.slice(0,max))+'…')
   }
   if(entry.labels&&headline(entry)!==title(representative))return t('重点报道 · ','Featured report · ')+title(representative)
   return hn(representative)?t('目前仅收录社区讨论，可查看原帖和引用来源。','Only a community thread is available. Open it to check the submitted source.'):''
 }
 function sampleText(entry){
   const k=entry.publishers.size,m=entry.matches.length-entry.threads
   const src=k?t(k+' 家发布方',k+(k===1?' publisher':' publishers')):t('仅社区讨论','HN only')
   const news=m?t(m+' 条报道',m+(m===1?' report':' reports')):''
   const comments=entry.threads?t(number(entry.comments)+' 条评论',number(entry.comments)+(entry.comments===1?' comment':' comments')):''
   return [src,news,comments].filter(Boolean).join(' · ')
 }
 function activity(entry){
   const {recent,prior}=entry
   const label=t('近 24 小时 '+recent+' 条，前 24 小时 '+prior+' 条',recent+' items in the latest 24h, '+prior+' in the prior 24h')
   const brief=recent?t('24h 新增 '+recent+' 条',recent+' new in 24h'):stamp(entry.latest).slice(5,10)
   return '<span class="px-activity'+(recent?' px-current':'')+'" title="'+label+'">'+brief+'</span>'
 }
 function movement(entry){
   const {recent,prior}=entry
   const delta=recent-prior
   const diff=delta===0?t('与前 24 小时持平','unchanged from the previous 24h'):
     delta>0?t('比前 24 小时多 '+delta+' 条',delta+' more than in the previous 24h'):
     t('比前 24 小时少 '+(-delta)+' 条',(-delta)+' fewer than in the previous 24h')
   return t('近 24 小时新增 '+recent+' 条，'+diff+'。',recent+' new '+(recent===1?'item':'items')+' in 24h, '+diff+'.')
 }
 function scoreboard(a,b){
   if(!b)return ''
   const diff=a.score-b.score
   const show=v=>v>0?'+'+v:v<0?'−'+(-v):'0'
   const compared=components(b)
   const parts=components(a).map(([label,amount],i)=>[label,amount-compared[i][1]])
   const why=(!diff&&a.latest>b.latest)?t('同分，最新条目更晚','Tied, more recent item'):
     !diff?t('同分','Tied'):t('榜首领先 '+diff+' 分','Leader ahead by '+diff)
   return '<a class="px-gap" href="'+path(b)+'"><span><strong>'+why+'</strong> · '+t('对比第 2 名','vs #2')+' <b>'+headline(b)+'</b></span><span class="px-deltas">'+parts.map(([k,v])=>'<span>'+k+' <b>'+show(v)+'</b></span>').join('')+'</span><i aria-hidden="true">↗</i></a>'
 }
 function sampleOverview(rows){
   const count=rows.reduce((v,x)=>v+x.matches.length,0)
   const updated=rows.filter(e=>e.recent).length
   const broad=rows.filter(e=>e.publishers.size>=2).length
   return '<p class="px-overview">'+t('7 天内收录 <b>'+count+'</b> 条报道与讨论，归为 <b>'+rows.length+'</b> 个话题。近 24 小时有 <b>'+updated+'</b> 个话题更新，近 7 天有 <b>'+broad+'</b> 个话题获多家报道。',
     '<b>'+count+'</b> reports and threads across <b>'+rows.length+'</b> topics in 7 days. <b>'+updated+'</b> topics updated in 24h. <b>'+broad+'</b> covered by multiple publishers this week.')+'</p>'
 }
 function strip(){
   const picks=index().slice(0,3)
   if(!picks.length)return ''
   return '<section class="px-strip"><div class="px-heading"><h2>'+icon('news',20)+t('七日热榜','7-day Pulse')+'</h2><a class="link" href="#pulse">'+t('完整榜单','Full chart')+'</a></div>'+
     picks.map((entry,i)=>'<a class="px-topline" href="'+path(entry)+'"><span class="px-rank">0'+(i+1)+'</span><span class="px-summary">'+headline(entry)+'<small>'+sampleText(entry)+trend(entry)+'</small></span>'+segments(entry)+'<b>'+entry.score+'</b></a>').join('')+'</section>'
 }
 function lead(entry,detail){
   const tag=detail?'div':'a'
   const attrs=detail?'':' href="'+path(entry)+'"'
   const heading=detail?'h1':'h2'
   return '<'+tag+attrs+' class="px-focus">'+
     '<span class="px-cover" aria-hidden="true">'+artwork(entry.representative)+'</span>'+
     '<div class="px-brief"><div class="px-meta">'+icon('news',19)+
       (detail?captionFor(entry.category):t('焦点榜首','Top story')+' · '+captionFor(entry.category))+'</div>'+
       '<'+heading+'>'+headline(entry)+'</'+heading+'><p>'+takeaway(entry)+'</p><small class="px-count">'+sampleText(entry)+'</small>'+legend(entry)+trend(entry)+
       (detail?'':'<span class="px-open">'+t('查看依据与原文','See evidence and sources')+' →</span>')+'</div>'+
       gauge(entry)+'</'+tag+'>'
 }
 function methodology(){
   const line1=t('以快照时间往前取 168 小时。按产品版本、主题词、引用链接和编辑核对的事件聚合，其余标题至少共享三个关键词且覆盖较长标题 72% 时归组。独立事件可能属于同一话题，归组可能有误。','The window covers 168 hours before the snapshot. Product versions, key phrases, linked stories and editorial review connect related items. Other headlines need three shared keywords covering at least 72% of the larger keyword set. A topic may include distinct events or grouping errors.')
   const line2=t('报道与讨论分别按网址和规范化标题去重。重复提交同一链接的 HN 帖只取互动较高的一条。每个非社区发布方计 15 分，最多 45 分。Google 和 DeepMind 合并计分。','Reports and discussions are deduplicated separately by URL and normalized title. For repeated HN submissions to the same article, the strongest discussion counts. Each non-HN publisher adds 15 points up to 45. Google and DeepMind count once.')
   const line3=t('HN 积分合计每 1,000 分折 18 分，封顶 18 分。评论合计每 400 条折 12 分，封顶 12 分。两项相加后四舍五入。','Combined Hacker News points contribute up to 18 at 1,000 points. Comments contribute up to 12 at 400 comments. Both scale linearly until capped and the sum is rounded.')
   const line4=t('最新条目的时效得分从 25 分起，七天内线性降到 0 并四舍五入。总分相同时先列较新的话题。指数只反映已采集样本的关注度，无法判断真伪或正负面立场。','Recency starts at 25 for the newest item and falls linearly to zero over seven days, rounded to the nearest point. Ties favor the latest topic. The score reflects attention in the collected sample. It does not assess truth or sentiment.')
   const line7=t('24 小时热度只计算窗口内有确切时间的新报道和新讨论，沿用信源与互动权重，时效分在 24 小时内由 25 递减到 0。仅有日期的记录仍可出现在「24 小时有更新」中。升降指七日全榜相对上期的变化，新上榜指上期未入榜。','24h heat uses the same publisher and discussion weights for new timestamped items, with recency falling from 25 to 0 in 24h. Date-only items may still appear under Updated in 24h. Changes compare the full 7-day ranking with the previous snapshot. New means absent then.')
   const line5=t('近 24 小时以快照时刻为终点，比较前后两段各 24 小时新发的报道与讨论帖。评论数和积分为采集时的累计值。','The two 24-hour windows end at the snapshot and one day earlier. They count new reports and threads. HN comments and points are cumulative at collection.')
   const line6=t('来源只给日期时，统计按该日 UTC 零点归档。实际发表时刻未知，这会影响临近边界的 24 小时分组和时效分。','Date-only entries are counted at 00:00 UTC on that date. Their actual publication time is unknown, so a window near the cutoff or a recency score may be approximate.')
   return '<details class="px-method"><summary>'+icon('info',17)+t('指数怎么算？','How scoring works')+'</summary>'+[line1,line2,line3,line4,line5,line6,line7].map(p=>'<p>'+p+'</p>').join('')+'<a href="#sources">'+t('采集状态与数据源','Collection status and sources')+'</a></details>'
 }
 function filters(rows,total){
   const sources=Array.from(new Set(rows.flatMap(x=>[...x.sources]))).sort()
   if(!sources.includes(source))source='all'
   const options=[['score',t('综合热度','Top scores')],['heat',t('24 小时热度','24h heat')],['fresh',t('24 小时有更新','Updated in 24h')],['wide',t('多家报道','Multiple publishers')],['comments',t('评论最多','Most comments')]]
   return '<div class="px-controls"><div class="px-order" role="group" aria-label="'+t('查看方式','View by')+'">'+
     options.map(([id,label])=>'<button data-px-order="'+id+'" aria-pressed="'+(id===order)+'">'+label+'</button>').join('')+'</div></div>'+
     '<div class="px-controls"><div class="px-pills" role="group" aria-label="'+t('话题分类','Topic category')+'">'+
     ['all',...Object.keys(categories)].map(key=>'<button data-px-category="'+key+'" aria-pressed="'+(category===key)+'">'+(key==='all'?t('全部','All'):captionFor(key))+'</button>').join('')+
     '</div><label class="px-select"><select id="pulse-source" aria-label="'+t('按来源筛选','Filter by source')+'"><option value="all">'+t('全部来源','All sources')+'</option>'+
       sources.map(v=>'<option value="'+esc(v)+'"'+(v===source?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label></div>'+
     '<div class="px-headerline" aria-live="polite">'+t(total+' 个话题',total+(total===1?' topic':' topics'))+' · '+
     (order==='heat'?t('仅计有确切时间的新增条目，按近 24 小时热度排序','New timestamped items ranked by 24h heat'):order==='fresh'?t('按最新条目排序','Newest first'):order==='wide'?t('至少两家发布方，按信源数排序','At least two publishers, most first'):order==='comments'?t('按 HN 累计评论排序','By total HN comments'):t('按 7 天综合热度排序','By 7-day score'))+
     ((order==='heat'?t(' · 左侧为七日名次',' · 7-day rank at left')+' <button data-px-clear="1">'+t('重置','Reset')+'</button>':(order!=='score'||category!=='all'||source!=='all')?' · '+t('保留全榜名次与分数','Original ranks and scores')+' <button data-px-clear="1">'+t('重置','Reset')+'</button>':''))+'</div>'
 }
 function row(entry,rank){
   const note=takeaway(entry)
   return '<a class="px-row" href="'+path(entry)+'"><span class="px-rank">'+String(rank).padStart(2,'0')+'</span>'+
    '<span class="px-thumb">'+artwork(entry.representative)+'</span><span class="px-story"><span class="px-tag">'+captionFor(entry.category)+'</span>'+activity(entry)+'<b>'+headline(entry)+'</b>'+
    (note?'<span class="px-teaser">'+note+'</span>':'')+'<small>'+(order==='heat'?t('24 小时内 '+entry.dayItems+' 条 · '+entry.daySources+' 家发布方',entry.dayItems+(entry.dayItems===1?' item':' items')+' in 24h · '+entry.daySources+(entry.daySources===1?' publisher':' publishers')):sampleText(entry))+trend(entry)+'</small></span>'+
    '<span class="px-kpis"><b>'+(order==='heat'?entry.heat:entry.score)+'<small> / 100</small></b>'+(order==='heat'?'':segments(entry))+'</span></a>'
 }
 function histogram(entry){
   const peak=Math.max(...entry.buckets,1)
   return '<section class="px-history"><h2>'+t('报道与讨论分布','Stories and threads')+'</h2><p class="px-movement">'+movement(entry)+'</p><div class="px-columns">'+
    entry.buckets.map((v,i)=>{
      const begin=Date.parse(d.asof)-(7-i)*DAY
      return '<div title="'+stamp(begin)+' — '+stamp(begin+DAY)+' '+zone()+'"><b>'+v+'</b><span><i style="height:'+100*v/peak+'%"></i></span><small><span class="px-month">'+stamp(begin+DAY).slice(5,7)+'<i>-</i></span>'+stamp(begin+DAY).slice(8,10)+'</small></div>'
    }).join('')+'</div><p>'+t('每列是截至标注日期同一时刻的 24 小时内，样本中发布的条目数。','Each column counts sample items published in the 24 hours ending on that date at the snapshot time.')+'</p></section>'
 }
 function evidence(entry){
   const parts=[
    [t('发布方','Publishers'),entry.publishers.size],
    [t('报道 / 讨论帖','Reports / threads'),(entry.matches.length-entry.threads)+' / '+entry.threads],
    [t('HN 积分','HN points'),number(entry.points)],
    [t('HN 评论','HN comments'),number(entry.comments)],
    [t('最新条目','Latest item'),when(entry.matches[0].time)]
   ]
   return '<div class="px-proof"><section class="px-totals"><h2>'+t('指数依据','Score inputs')+'</h2><dl>'+
    parts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></section>'+histogram(entry)+'</div>'
 }
 function story(x,lookup){
   const ref=lookup.get(canonical(x.url))
   const label=hn(x)?t('讨论原帖','HN thread'):t('查看原文','Original source')
   const extra=hn(x)&&canonical(x.original)?external(x.original,t('讨论引用','Submitted article')):''
   const details=ref?'<a class="px-local" '+link(ref)+'>'+icon('read',16)+t('站内详情','Read on Aitown')+'</a>':''
   const caption=title(x)
   const desc=summary(x)||''
   const text=desc&&desc!==x.title?'<p>'+esc(desc.length>260?desc.slice(0,259)+'…':desc)+'</p>':''
   return '<article class="px-source"><span class="px-thumb">'+artwork(x)+'</span><div><div class="px-meta"><b>'+esc(x.source)+'</b><time>'+when(x.time)+'</time></div><h3>'+(ref?'<a '+link(ref)+'>'+caption+'</a>':caption)+'</h3>'+
    (hn(x)?'<small>'+number(n(x.points))+t(' 积分 · ',' points · ')+number(n(x.comments))+t(' 条评论',n(x.comments)===1?' comment':' comments')+'</small>':'')+
    text+'<div class="px-links">'+details+external(x.url,label)+extra+'</div></div></article>'
 }
 function drill(entry){
   const back='<a class="px-local" href="#pulse">'+icon('news',18)+t('返回七日热榜','Back to 7-day Pulse')+'</a>'
   if(!entry)return '<section class="px-desk"><div class="px-blank">'+t('此话题已不在近七天的样本中。','This topic is no longer in the seven-day sample.')+'<br>'+back+'</div></section>'
   const refs=new Map()
   for(const x of all)if(x.source&&x.url)refs.set(canonical(x.url),x)
   const titleText=entry.labels?t(...entry.labels):entry.representative.title
   document.title=titleText+' · '+t('七日热榜','7-day Pulse')+' · Aitown'
   const cited=(d.editions||[]).filter(i=>i.items.some(a=>entry.matches.some(x=>canonical(x.url)===canonical(a.url))))
   const briefLinks=cited.length?'<div class="issue-links">'+cited.map(i=>'<a class="out" href="#editions/'+i.key+'">'+esc(t(i.title,i.titleEn))+'</a>').join('')+'</div>':''
   return '<section class="px-desk"><div class="px-heading">'+back+'<small>'+when(d.asof)+'</small></div>'+baseline(entry)+lead(entry,true)+'<p class="px-baseline">'+(entry.dayItems?t('24 小时热度 '+entry.heat+' / 100 · '+entry.dayItems+' 条，'+entry.daySources+' 家发布方','24h heat '+entry.heat+' / 100 · '+entry.dayItems+' items, '+entry.daySources+' publishers'):t('近 24 小时没有带确切时间的新条目。','No timestamped items in the last 24 hours.'))+'</p>'+evidence(entry)+methodology()+
     '<div class="px-ledger"><h2>'+t('相关报道与讨论','Coverage & discussion')+' <small>'+entry.matches.length+'</small></h2>'+
     entry.matches.map(x=>story(x,refs)).join('')+'</div>'+briefLinks+'</section>'
 }
 function page(key){
   const rows=index()
   if(key)return drill(rows.find(x=>x.key===key)||rows.find(x=>x.matches.some(item=>idFor(canonical(item.url))===key)))
   const heading='<div class="px-heading"><h1>'+t('话题热度','Topic rankings')+'</h1><a class="link" href="#topics">'+t('社区热议','Community')+'</a><small>'+t('近 7 天','Last 7 days')+(Number.isFinite(Date.parse(d.asof))?' · '+when(d.asof):'')+'</small></div>'
   if(!rows.length)return '<section class="px-desk">'+heading+'<div class="px-blank">'+t('近七天没有可用数据。','No items in the last seven days.')+'</div>'+methodology()+'</section>'
   if(!rows.some(e=>e.sources.has(source)))source='all'
   let filtered=rows.filter(e=>(category==='all'||category===e.category)&&(source==='all'||e.sources.has(source)))
   if(order!=='score'){
     const modes={heat:['dayItems','heat'],fresh:['recent','latest'],comments:['comments','comments'],wide:['publishers','publishers']}
     const [condition,sort]=modes[order],value=(x,k)=>k==='publishers'?x.publishers.size:x[k]
     filtered=filtered.filter(e=>value(e,condition)>=(order==='wide'?2:1)).sort((a,b)=>value(b,sort)-value(a,sort))
   }
   const selected=category!=='all'||source!=='all'||order!=='score'
   const cover=selected?'':sampleOverview(rows)+lead(rows[0],false)+scoreboard(rows[0],rows[1])
   const results=filtered.slice(selected?0:1,showCount).map(entry=>row(entry,rows.indexOf(entry)+1)).join('')
   return '<section class="px-desk">'+heading+baseline(rows[0])+cover+methodology()+'<section class="px-list">'+filters(rows,filtered.length)+results+
     (!filtered.length?'<div class="px-blank">'+t('没有符合这些条件的话题。可重置筛选后重试。','No matching topics. Reset filters to see all topics.')+'</div>':'')+
     (filtered.length>showCount?'<button class="more" data-px-more="1">'+t('查看更多话题','Show more topics')+'</button>':'')+'</section></section>'
 }
 // Keep controls in view as the leading feature appears or disappears.
 function replaceList(selector) {
   const desk=document.querySelector('.px-desk')
   if(!desk)return
   const showHelp=desk.querySelector('.px-method')?.open
   const old=desk.querySelector('.px-controls')?.getBoundingClientRect().top
   const template=document.createElement('template')
   template.innerHTML=page('')
   const next=template.content.firstElementChild
   if(showHelp)next.querySelector('.px-method').open=true
   desk.replaceWith(next)
   const current=next.querySelector('.px-controls')?.getBoundingClientRect().top
   if(Number.isFinite(old)&&Number.isFinite(current))window.scrollBy(0,current-old)
   next.querySelector(selector)?.focus({preventScroll:true})
   rememberView()
 }
 document.addEventListener('change',event=>{
   if(event.target.id!=='pulse-source')return
   source=event.target.value;showCount=12
   replaceList('#pulse-source')
 })
 document.addEventListener('click',event=>{
   const btn=event.target.closest('[data-px-category],[data-px-clear],[data-px-more],[data-px-order]')
   if(!btn)return
   if(btn.dataset.pxMore){
     showCount+=12;replaceList('.px-row:nth-of-type('+(showCount-12)+')')
   }else if(btn.dataset.pxOrder){
     order=btn.dataset.pxOrder;showCount=12
     replaceList('[data-px-order][aria-pressed="true"]')
   }else{
     category=btn.dataset.pxCategory||'all';showCount=12
     if(btn.dataset.pxClear){source='all';order='score'}
     replaceList('[data-px-category][aria-pressed="true"]')
   }
 })
 return {analyze,enrich,index,strip,page,badge,view,restore}
})()
function pulsePage(key){return signalPulse.page(key)}
function pulseStrip(){return signalPulse.strip()}
