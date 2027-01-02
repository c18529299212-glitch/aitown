// Public topic pages. All substantive copy and prices are present before JavaScript runs.
const topicPages=[
 {key:'github/',short:['GitHub 榜','GitHub'],title:['GitHub AI 开源项目榜：热门仓库与 24 小时涨星','GitHub AI open-source rankings: trending repos and star growth'],
  summary:['GitHub 上最热门的 AI 开源项目：高星仓库、今日趋势与新项目，含星数、语言和许可证，每日更新。','The hottest AI open-source projects on GitHub: most-starred repos, daily trending and new launches, with stars, language and license, updated daily.']},
 {key:'models/',short:['模型榜','Models'],title:['AI 模型榜：大模型排名、API 价格与开源模型下载','AI model rankings: LLM leaderboard, API prices and open models'],
  summary:['主流大模型与开源模型榜单：API 输入输出单价、上下文长度、Hugging Face 下载与点赞，帮你选模型和算成本。','Rankings of major and open models: API input/output prices, context length, Hugging Face downloads and likes, to help you pick a model and estimate cost.']},
 {key:'community/',short:['社区热议','Community'],title:['AI 社区热议：Hacker News 热门讨论（数据快照）','AI community: top Hacker News discussions (snapshot)'],
  summary:['Hacker News AI 热门讨论快照，页内标注真实数据日期范围，按积分排列，标题代表发帖人立场，附原文与讨论链接。','Snapshot of top AI discussions on Hacker News with the actual data date range labeled on the page, ranked by points, with original and discussion links.']},
 {key:'api-cost/',short:['API 成本计算','API cost calculator'],title:['API 成本计算：输入文字算 Token 数与各模型费用','API cost calculator: paste text for token count and model costs'],
  summary:['输入每次请求的输入量、输出量和调用次数，比较 GPT、Claude、Gemini、Grok 等模型的费用。下表按美元计价，包含已知的长输入阶梯。','Compare GPT, Claude, Gemini and Grok costs for the same workload. Enter input and output tokens per request and the number of calls. Estimates include known long-input tiers.']},
 {key:'usage-resets/',short:['额度重置','Usage resets'],title:['ChatGPT、Codex 等 AI 工具额度重置时间与进度','ChatGPT, Codex & AI Usage Limit Resets'],
  summary:['查询 ChatGPT、Codex、Claude、Gemini 和 Grok 的额度刷新周期。按太平洋时间查月历，对照北京时间、厂商原帖与第三方记录，分清预告、启动和完成。','Check reset times for ChatGPT, Codex, Claude, Gemini and Grok. Compare Pacific and Beijing times, provider announcements and tracker reports.']},
 {key:'subscriptions/',short:['订阅对比','Subscriptions'],title:['ChatGPT、Claude、Gemini 和 Grok 订阅价格对比','ChatGPT vs Claude vs Gemini vs Grok subscription prices'],
  summary:['查看四家 AI 订阅的个人月费和年费、团队席位价、企业报价，再按相同用量比较 API 成本。','Compare monthly and annual personal prices, team seats and enterprise quotes from four providers. Check API costs for the same workload below.']},
 {key:'token-counter/',short:['API 成本计算','API cost calculator'],title:['API 成本计算：输入文字算 Token 数与各模型费用','API cost calculator: paste text for token count and model costs'],
  summary:['粘贴文本估算 Token 数量，中英文分别估算，再按 GPT、Claude、Gemini、Grok 等模型价格算每次和批量调用成本。纯浏览器计算，文本不上传。','Paste text to estimate token count for English and Chinese, then compare per-call and bulk API cost across GPT, Claude, Gemini and Grok models. Runs in your browser; text is never uploaded.']},
 {key:'guides/ai-subscription-prices/',short:['订阅价格指南','Subscription price guide'],title:['AI 订阅价格对比指南 2027：ChatGPT、Claude、Gemini、Grok 多少钱，哪个值得买','AI subscription prices compared 2027: ChatGPT vs Claude vs Gemini vs Grok, and which plan is worth it'],
  summary:['ChatGPT Plus 20 美元、Claude Pro 20 美元、Google AI Pro 19.99 美元、Grok Premium 30 美元——价格接近，额度与功能差别很大。本指南用本站核查的价格与额度规则，帮你按用量选套餐。','ChatGPT Plus is $20, Claude Pro is $20, Google AI Pro is $19.99 and Grok Premium is $30 — similar prices, very different limits. This guide uses Aitown-verified prices and limit rules to help you pick by usage.']},
 {key:'guides/codex-usage-resets/',short:['Codex 重置指南','Codex reset guide'],title:['Codex 额度重置说明：5 小时与每周上限、临时重置怎么查','Codex usage limits explained: 5-hour and weekly caps, and how temporary resets work'],
  summary:['Codex 用量和 ChatGPT 共用额度：Plus 有 5 小时与每周上限，Pro 以周额度为主；节日临时重置由 OpenAI 员工预告、启动、落地分阶段公布。本指南讲清规则与查法。','Codex usage shares your ChatGPT allowance: Plus has 5-hour and weekly caps, Pro is mainly weekly. Holiday bonus resets are announced, started and confirmed in stages. This guide explains the rules and how to check.']},
 {key:'guides/chatgpt-plus-vs-claude-pro/',short:['Plus vs Pro','Plus vs Pro'],title:['ChatGPT Plus vs Claude Pro 2027：同为 20 美元，额度、编程与功能怎么选','ChatGPT Plus vs Claude Pro 2027: same $20, compared on limits, coding and features'],
  summary:['ChatGPT Plus 与 Claude Pro 都是 20 美元/月，Claude Pro 年付 200 美元、Plus 无年付。两者都是 5 小时加每周双上限，差别在编程智能体、图片生成、上下文与生态。','ChatGPT Plus and Claude Pro are both $20/mo; Claude Pro is $200/yr annual, Plus has no annual plan. Both cap usage per 5 hours and per week — the difference is coding agents, image generation, context and ecosystem.']},
 {key:'guides/gemini-vs-chatgpt/',short:['Gemini vs ChatGPT','Gemini vs ChatGPT'],title:['Gemini vs ChatGPT 2027：价格、额度、视频与存储全面对比','Gemini vs ChatGPT 2027: prices, limits, video and storage compared'],
  summary:['Google AI Pro 19.99 美元含 5 TB 存储与视频生成，ChatGPT Plus 20 美元强在生态与 Codex。低价档 4.99 美元对 8 美元，高端档 99.99 美元对 100 美元起。','Google AI Pro is $19.99 with 5 TB storage and video generation; ChatGPT Plus is $20 with a broader ecosystem and Codex. Entry tiers are $4.99 vs $8, top tiers start at $99.99 vs $100.']},
 {key:'advertise/',short:['广告合作','Advertise'],title:['在 Aitown 投放广告与赞助','Advertise and sponsor on Aitown'],
  summary:['Aitown 的读者是正在比较模型、订阅价格和 API 成本的开发者与 AI 重度用户。赞助位包括日报冠名、榜单固定位和订阅对比页推荐位，全部明确标注。','Aitown readers are developers and AI power users comparing models, subscription prices and API costs. Sponsorships include the daily briefing, rankings placement and the subscription comparison page, always clearly labeled.']},
 {key:'about/',short:['关于','About'],title:['关于 Aitown','About Aitown'],
  summary:['Aitown 是双语 AI 情报站：早晚报、GitHub 与模型榜单、订阅价格对比、额度重置日历和 API 成本计算器，价格与重置时间均链接官方来源并标注核查日期。','Aitown is a bilingual AI intelligence site: daily briefings, GitHub and model rankings, subscription price comparison, usage-reset calendar and an API cost calculator. Prices and reset times link to official sources with verification dates.']},
 {key:'submit-tool/',short:['提交工具','Submit a tool'],title:['提交 AI 工具到 Aitown：只填网址，免费排队 / 29 美元创始包 / 49 美元发布周','Submit your AI tool to Aitown: just your URL — free queue, $29 founding pack, $49 launch week'],summary:['只填网址和邮箱，我们自动抓取并生成中文页草稿先给你看。免费排队、29 美元创始包、49 美元发布周包三档，PayPal 付款。','Just send your URL and email; we fetch your site and draft a Chinese page for your review first. Free queue, $29 founding pack or $49 launch-week pack, paid via PayPal.']},
 {key:'data/',short:['数据产品','Data'],title:['AI 价格数据 CSV：订阅与 API 价格打包下载 9 美元','AI pricing data CSV: subscription and API prices, $9'],summary:['Aitown 核查的 AI 订阅价格、API 模型单价与工具价格打包成 CSV，含中文厂商价格与核查日期，9 美元邮件订购。','Aitown-verified AI subscription prices, API model prices and tool prices in one CSV, including Chinese vendors and verification dates. $9, order by email.']},
 {key:'weekly-tools/',short:['本周新工具','New this week'],title:['本周新工具：每周二上架的 AI 工具','New AI tools this week: Tuesday launch batch'],summary:['Aitown 每周二固定上架一批新 AI 工具，双语介绍、价格与适合人群，同步进早晚报与邮件。商家可选发布周。','Aitown launches a new batch of AI tools every Tuesday with bilingual intros, pricing and audience, featured in the briefings and email. Vendors can pick their launch week.']},
 {key:'tools/',short:['AI 工具','AI Tools'],title:['AI 工具：本周新工具、价格、用途与适合人群','AI Tools: new this week, prices, uses and who each tool fits'],
  summary:['精选 32 个与开发者和 AI 重度用户相关的工具：语音、视频、自动化、编程、研究与创作。价格核查于 2027-01-01，均为美元月付价（年付更低），下单前以官网为准。','Thirty-two tools for developers and AI power users: voice, video, automation, coding, research and creation. Prices checked 2027-01-01, USD monthly billing (annual is lower); confirm on the official site before paying.']}
]
function caseGuides(id){
 if(id==='deepseek-image-search'||id==='model-studio-december-cutoff')return ['api-cost/']
 if(id==='monthly-plus-pro-credits')return ['subscriptions/']
 if(id==='llm-openai-via-codex')return ['usage-resets/','subscriptions/','api-cost/']
 if(id==='qodo'||id==='tokeneconomizer-learning-from-experience-to-make-ai-coding-agents-more-efficient')return ['api-cost/']
}
function topicList(d){return topicPages.filter(x=>x.key!=='api-cost/'||d.arena?.models?.length)}
function topicSource(url,label){
 // Keep dated changelog anchors while retaining the existing URL checks.
 const cleanUrl=address(url)
 const safe=cleanUrl?cleanUrl+new URL(url).hash:''
 return safe?`<a class="tg-link" href="${markup(safe)}" rel="noopener noreferrer" target="_blank">${markup(label)}</a>`:''
}
function topicPage(item,d,en){
 const lang=(zh,english)=>en?english:zh,i=+en,locale=lang('zh','en'),prefix='/'+locale+'/'
 const topics=topicList(d)
 const nav=topics.filter(x=>!x.key.startsWith('guides/')&&x.key!=='submit-tool/'&&x.key!=='data/').map(x=>`<a href="${prefix+x.key}"${x===item?' aria-current="page"':''}>${x.short[i]}</a>`).join('')
 const extra=[...new Map(topics.filter(x=>x!==item&&x.key!=='token-counter/'&&x.key!=='weekly-tools/').map(x=>[x.short[i],x])).values()].map(x=>`<a href="${prefix+x.key}">${x.short[i]}</a>`).join('')
 const ctx={lang,i,en,locale,prefix,d}
 const pricing=item.key==='api-cost/',resets=item.key==='usage-resets/'
 capturedFaq=[];pendingFaq=[];deferFaq=pricing||item.key==='token-counter/'
 const content=pricing?(apiGuide(ctx)+tokenGuide(ctx)):item.key==='token-counter/'?(tokenGuide(ctx)+apiGuide(ctx)):resets?resetGuide(ctx):item.key==='advertise/'?advertiseGuide(ctx):item.key==='about/'?aboutGuide(ctx):item.key==='tools/'?toolsGuide(ctx):item.key==='submit-tool/'?submitGuide(ctx):item.key==='weekly-tools/'?weeklyGuide(ctx):item.key==='data/'?dataGuide(ctx):item.key==='github/'?githubGuide(ctx):item.key==='models/'?modelsGuide(ctx):item.key==='community/'?communityGuide(ctx):item.key==='guides/ai-subscription-prices/'?priceGuide(ctx):item.key==='guides/codex-usage-resets/'?codexGuide(ctx):item.key==='guides/chatgpt-plus-vs-claude-pro/'?plusVsGuide(ctx):item.key==='guides/gemini-vs-chatgpt/'?geminiGuide(ctx):subscriptionGuide(ctx)
 const meta=pricing?'OpenRouter · '+markup(fmtStamp(d.arena.asof,en)):
  resets?lang('常规周期核查于 ','Regular rules checked ') + rulesChecked:item.key==='subscriptions/'?lang('官网价格核对 · ','Prices checked · ')+planChecked:lang('Aitown · 双语 AI 情报','Aitown · Bilingual AI intelligence')
 const headline=resets?lang('AI 工具额度何时重置？','When do AI usage limits reset?'):pricing&&!en?'<span>AI API 调用成本计算器</span>与模型 Token 单价':item.title[i]
 const heading=`<div class="tg-hero"><div class="tg-stamp">${meta}</div><h1>${headline}</h1><p>${resets?lang('先查账户的下次刷新时间，再看临时重置进度。公告适用范围和你的剩余额度可能不同。','Check your account’s next reset first. A temporary reset may cover only certain plans or limits.'):item.summary[i]}</p></div>`
 const cases=d.news.filter(x=>caseGuides(x.id)?.includes(item.key)).map(x=>
  '<a href="'+prefix+readingPath(x)+'">'+markup(newsTitle(d,x,en,readingData()))+'</a>').join('')
 const caseTitle=lang('实际案例','Case studies')
 const caseList=item.key==='subscriptions/'?'<details id="cases"><summary>'+caseTitle+'</summary>'+cases+'</details>':'<h2>'+caseTitle+'</h2>'+cases
 deferFaq=false
 const faqSection=pendingFaq.length?guideQuestions(lang,pendingFaq):''
 const body=content+faqSection+(cases?'<section class="tg-cases">'+caseList+'</section>':'')+`<div class="tg-next"><b>${lang('相关专题','Related guides')}</b>${extra}<a href="${prefix}">${lang('阅读目录','All stories')}</a></div>`
 return {title:item.title[i],summary:item.summary[i],heading,body,faq:capturedFaq,itemList:item.key==='tools/'?toolDirectory.flatMap(([, ,tools])=>tools.map(([name,url])=>[name,url])):undefined}
}


function rankRows(rows,metric,fmt,label,langLabel){
 return rows.map((x,j)=>`<tr><td class="num" data-label="#">${j+1}</td><th scope="row"><a href="${markup(x.url)}" rel="noopener noreferrer" target="_blank">${markup(x.title)}</a>${x.desc?'<small>'+markup(x.desc)+'</small>':''}</th><td class="num" data-label="${markup(label)}">${x[metric]==null?'—':fmt(x[metric])}</td><td class="tg-lang" data-label="${markup(langLabel)}">${markup(x.lang||x.license||'—')}</td></tr>`).join('')
}
// Canonical ranking order (P0-01): every titled board is sorted by the metric
// its title promises, missing metrics last. source/build.mjs asserts the
// stored snapshot is already in this order, so a regression fails the build.
const byMetricDesc=(metric,tie)=>[...(metric.rows||[])].sort((a,b)=>{
 const av=a[metric.key],bv=b[metric.key]
 if(av==null&&bv==null)return tie(a,b)
 if(av==null)return 1
 if(bv==null)return -1
 return bv-av||tie(a,b)
})
const blendedPrice=m=>m.input*.75+m.output*.25
function githubGuide({lang:t,d,prefix}){
 const num=v=>Number(v||0).toLocaleString('en-US')
 const snap=String(d.asof||'').slice(0,10)
 const byStars=(a,b)=>(b.stars||0)-(a.stars||0)||String(a.title).localeCompare(String(b.title),'en')
 const table=(title,rows,metric,label,note)=>rows?.length?`<section><h2>${title}</h2><p class="tg-sort-note">${note}</p><table class="tg-rates"><thead><tr><th>#</th><th scope="col">${t('项目','Project')}</th><th scope="col">${label}</th><th scope="col">${t('语言/许可证','Language / license')}</th></tr></thead><tbody>${rankRows(rows.slice(0,30),metric,num,label,t('语言/许可证','Language / license'))}</tbody></table></section>`:''
 return table(t('高星 AI 项目','Most-starred AI projects'),byMetricDesc({rows:d.repos,key:'stars'},byStars),'stars','Stars',
   t('按累计 Stars 从高到低排序 · 快照 ','Sorted by total stars, high to low · Snapshot ')+snap+t(' · 来源：GitHub',' · Source: GitHub'))
  +table(t('今日趋势','Trending today'),byMetricDesc({rows:d.trending,key:'today'},byStars),'today',t('今日新增星','Stars today'),
   t('按今日新增 Stars 从高到低排序 · 快照 ','Sorted by stars gained today, high to low · Snapshot ')+snap+t(' · 来源：GitHub Trending',' · Source: GitHub Trending'))
  +table(t('近期新项目','New projects'),byMetricDesc({rows:d.launch,key:'stars'},byStars),'stars','Stars',
   t('按累计 Stars 从高到低排序 · 快照 ','Sorted by total stars, high to low · Snapshot ')+snap+t(' · 来源：GitHub',' · Source: GitHub'))
  +`<p class="tg-note">${t('数据为本站每日快照，星数以 GitHub 实时页面为准。交互版榜单（含 24 小时涨星）见','Daily snapshot; live star counts on GitHub. Interactive rankings with 24h star growth:')} <a href="/?lang=${t('zh','en')}#github">Aitown GitHub</a> · <a href="${prefix}tools/">${t('AI 工具目录','AI tools directory')}</a></p>`
}
function modelsGuide({lang:t,d,prefix}){
 const arena=[...(d.arena?.models||[])].sort((a,b)=>blendedPrice(a)-blendedPrice(b)||a.input-b.input||String(a.name).localeCompare(String(b.name),'en')).slice(0,31)
 const priceDate=String(d.arena?.asof||'').slice(0,10)
 const priceRows=arena.map((m,j)=>`<tr><td class="num" data-label="#">${j+1}</td><th scope="row">${markup(m.name)}<small>${t('通过 API 调用的文本大模型，用于对话、写作、代码与推理，按 Token 计费。','API text model for chat, writing, coding and reasoning, billed per token.')}</small></th><td class="num" data-label="${t('综合价','Blended')}">${markup(costAmount(blendedPrice(m)))}</td><td class="num" data-label="${t('输入','Input')}">${markup(costAmount(m.input))}</td><td class="num" data-label="${t('输出','Output')}">${markup(costAmount(m.output))}</td><td class="num" data-label="${t('上下文','Context')}">${Number(m.context||0).toLocaleString('en-US')}</td></tr>`).join('')
 const num=v=>Number(v||0).toLocaleString('en-US')
 const hf=byMetricDesc({rows:d.models,key:'downloads'},(a,b)=>String(a.title).localeCompare(String(b.title),'en')).slice(0,30)
 // Exact normalized-name matches only, same rule as the SPA board: never
 // attach another version's price to a Hugging Face listing.
 const priceKey=name=>String(name||'').replace(/\([^)]*\)/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
 const prices=new Map()
 for(const m of d.arena?.models||[]){prices.set(priceKey(m.name),m);prices.set(priceKey(String(m.id||'').split('/')[1]),m)}
 const hfRows=hf.map((x,j)=>{
  const m=prices.get(priceKey(String(x.title||'').split('/').at(-1)))
  const price=m?markup(costAmount(m.input))+' / '+markup(costAmount(m.output))
   :`<a href="${prefix}api-cost/">${t('查 API 价','API prices')} →</a>`
  return `<tr><td class="num" data-label="#">${j+1}</td><th scope="row"><a href="${markup(x.url)}" rel="noopener noreferrer" target="_blank">${markup(x.title)}</a><small>${markup(x.desc||t('开源文本生成模型，可下载权重本地部署，用于对话、写作、代码与推理；点模型名去原站看权重与许可。','Open text-generation model with downloadable weights for chat, writing, coding and reasoning; open the original site for weights and licence.'))}</small></th><td class="num" data-label="${t('下载量','Downloads')}">${x.downloads==null?'—':num(x.downloads)}</td><td class="num" data-label="${t('点赞','Likes')}">${x.likes==null?'—':num(x.likes)}</td><td class="tg-price num" data-label="${t('API 参考价 输入/输出 $/1M','API reference price in/out $/1M')}">${price}</td><td class="tg-lang" data-label="${t('许可证','License')}">${markup(x.license||'—')}</td></tr>`
 }).join('')
 return `<section><h2>${t('大模型 API 价格榜','LLM API price ranking')}</h2><p class="tg-sort-note">${t('按综合 API 价格从低到高排序（综合价 = 75% 输入价 + 25% 输出价）· 价格核查于 ','Sorted by blended API price, low to high (blended = 75% input + 25% output) · Prices checked ')}${markup(priceDate)}${t(' · 来源：OpenRouter · 每百万 Token 美元单价',' · Source: OpenRouter · USD per million tokens')}</p><table class="tg-rates"><thead><tr><th>#</th><th scope="col">${t('模型','Model')}</th><th scope="col">${t('综合价','Blended')}</th><th scope="col">${t('输入','Input')}</th><th scope="col">${t('输出','Output')}</th><th scope="col">${t('上下文','Context')}</th></tr></thead><tbody>${priceRows}</tbody></table></section>`
  +(hf.length?`<section><h2>${t('开源模型下载榜（Hugging Face）','Open models by downloads (Hugging Face)')}</h2><p class="tg-sort-note">${t('按下载量从高到低排序（Hugging Face 文本生成趋势样本内）· 快照 ','Sorted by downloads, high to low (within the Hugging Face text-generation trending sample) · Snapshot ')}${markup(String(d.asof||'').slice(0,10))}${t(' · 来源：Hugging Face。API 参考价为输入/输出美元单价（$/百万 Token），来自 OpenRouter 快照（',' · Source: Hugging Face. API reference prices are input/output USD per 1M tokens from the OpenRouter snapshot (')}${markup(priceDate)}${t('）；未收录的模型请到 API 成本页查全部单价。',' ); models without a price link to the full API cost page.').replace(' );',');')}</p><table class="tg-rates"><thead><tr><th>#</th><th scope="col">${t('模型','Model')}</th><th scope="col">${t('下载量','Downloads')}</th><th scope="col">${t('点赞','Likes')}</th><th scope="col">${t('API 参考价 输入/输出 $/1M','API reference price in/out $/1M')}</th><th scope="col">${t('许可证','License')}</th></tr></thead><tbody>${hfRows}</tbody></table></section>`:'')
  +`<p class="tg-note"><a href="${prefix}api-cost/">${t('API 成本计算器','API cost calculator')}</a> · <a href="${prefix}token-counter/">${t('Token 计数器','Token counter')}</a> · <a href="${prefix}subscriptions/">${t('订阅价格对比','Subscription prices')}</a></p>`
}
function communityGuide({lang:t,en,d,prefix}){
 const rows=(d.news||[]).filter(x=>x.kind==='community').sort((a,b)=>(b.points||0)-(a.points||0)).slice(0,40)
 const dates=rows.map(x=>String(x.time||'').slice(0,10)).filter(Boolean).sort()
 const range=dates.length?dates[0]+' – '+dates.at(-1):''
 const items=rows.map(x=>`<p class="comm-row"><b>${x.points||0}</b> ${t('积分','points')} · ${x.comments||0} ${t('条评论','comments')}<br><a href="${markup(x.url)}" rel="noopener noreferrer" target="_blank">${markup(x.title)}</a>${x.original?' · <a href="'+markup(x.original)+'" rel="noopener noreferrer" target="_blank">'+t('原文','Original')+'</a>':''}</p>`).join('')
 return `<section class="tg-faq"><h2>${t('热门讨论','Top discussions')}</h2><p>${t('来源 Hacker News，数据范围 ','From Hacker News, data range ')}${range}${t('（快照，非实时），按积分排列。标题代表发帖人立场，不代表本站观点。',' (snapshot, not live), ranked by points. Titles reflect submitters, not Aitown.')}</p>${items}</section><p class="tg-note"><a href="${prefix}">${t('最新 AI 新闻','Latest AI news')}</a> · <a href="${prefix}tools/">${t('AI 工具目录','AI tools directory')}</a></p>`
}

function tokenGuide({lang:t,en,d,prefix}){
 const models=(d.arena?.models||[]).slice(0,40)
 const data=models.map(({name,input,output,context,max,tiers})=>({name,input,output,context,max,tiers}))
 const sample=t('把你的提示词、文章或代码粘贴到这里，立刻估算 Token 数和各模型成本。','Paste your prompt, article or code here to estimate tokens and model costs instantly.')
 const rows=[...models].sort((a,b)=>(a.input*.75+a.output*.25)-(b.input*.75+b.output*.25)).slice(0,12).map(m=>`<tr><th scope="row">${markup(m.name)}</th><td>${markup(costAmount(m.input))}</td><td>${markup(costAmount(m.output))}</td><td data-cost>—</td></tr>`).join('')
 return `<section id="token-tool" class="tg-panel" data-models="${markup(JSON.stringify(data))}">
 <div class="tg-line"><h2>${t('粘贴文本，算 Token 和钱','Paste text, count tokens and cost')}</h2><span>${t('纯浏览器计算 · 不上传','In-browser · nothing uploaded')}</span></div>
 <label>${t('文本','Text')}<textarea id="token-text" rows="8" style="width:100%" placeholder="${markup(sample)}"></textarea></label>
 <div class="tg-fields"><label>${t('每次输出 Token','Output tokens per call')}<input id="token-output" type="number" min="0" max="1000000" value="500"></label>
 <label>${t('调用次数','API calls')}<input id="token-calls" type="number" min="1" max="100000000" value="1000"></label></div>
 <p id="token-stats" aria-live="polite">${t('输入文本后显示字符数、中文/英文估算 Token 和总估算。','Token estimates for Chinese and English appear as you type.')}</p>
 <table class="tg-rates"><thead><tr><th scope="col">${t('模型','Model')}</th><th scope="col">${t('输入 $/百万','Input $/M')}</th><th scope="col">${t('输出 $/百万','Output $/M')}</th><th scope="col">${t('预估总价','Estimated total')}</th></tr></thead><tbody id="token-rows">${rows}</tbody></table>
 <p class="tg-note">${t('估算方法：英文约 4 字符 1 Token，中文约 1.25 字符 1 Token，数字和标点单独计。不同模型分词器结果可差 10–30%，账单以厂商为准。价格来自 OpenRouter 快照。','Estimate: English ~4 chars per token, Chinese ~1.25 chars per token, digits and punctuation counted separately. Tokenizers vary 10–30% by model; your invoice follows the provider. Prices from an OpenRouter snapshot.')} <a href="${prefix}api-cost/">${t('完整 API 成本计算器','Full API cost calculator')}</a></p>
 </section>
 <section class="tg-copy"><h2>${t('Token 是什么，为什么按 Token 收费？','What is a token and why are you billed by it?')}</h2>
 <p>${t('模型把文本切成 Token 处理，英文一个 Token 约 0.75 个单词，中文一个 Token 约 1–2 个汉字。输入和输出分别计价，长对话历史、系统提示和文件内容都算输入。先用上面的工具估算提示词长度，再决定选哪个模型、要不要压缩上下文。','Models split text into tokens: one token is about 0.75 English words or 1–2 Chinese characters. Input and output are billed separately, and history, system prompts and file text all count as input. Estimate your prompt here before choosing a model or trimming context.')}</p></section>
 ${guideQuestions(t,[
  [t('中文为什么更贵？','Why does Chinese cost more?'),t('多数分词器以英文为主，中文每字占的 Token 更多，同样信息量中文提示词往往比英文贵。双语产品可考虑英文系统提示加中文输出。','Most tokenizers are English-first, so Chinese text uses more tokens per unit of meaning. Bilingual products often save with English system prompts and Chinese output.')],
  [t('估算准吗？','How accurate is this?'),t('适合预算量级判断，误差通常 10–30%。精确计数请用各厂商的 tokenizer 或 API 返回的 usage 字段。','Good for budget magnitude, typically within 10–30%. For exact counts use each provider tokenizer or the usage field in API responses.')]
 ])}`
}
function advertiseGuide({lang:t,prefix}){
 const mail='mailto:ads@aitown.work?subject='+encodeURIComponent(t('Aitown 赞助咨询：产品与期望日期','Aitown sponsorship: product and preferred dates'))
 const data=[[t('工具目录收录','Tools listed'),'32'],[t('搜索引擎已索引页面','Pages indexed'),'≈763'],[t('累计搜索点击','Search clicks'),'4'],[t('邮件订阅','Email subscribers'),t('个位数','Single digits')]]
 const plans=[
  [t('日报冠名','Briefing sponsor'),'$50',t('/期起','/issue from'),t('早晚报顶部位置，标识、简短介绍与链接。先投一期看点击与注册。','Top placement in the morning/evening briefing with logo, intro and link. Test one issue first.')],
  [t('工具创始包','Tool founding pack'),'$29',t('前 10 家','first 10'),t('双语工具页、分类置顶 30 天、X 串帖与早晚报提及，48 小时上线。','Bilingual tool page, 30 days pinned in category, X thread and briefing mention, live in 48 hours.')],
  [t('发布周包','Launch-week pack'),'$49',t('自选周','pick your week'),t('进入本周新工具栏目，含首页周榜位、邮件位与点击报告。','New Tools column with homepage weekly placement, email slot and clicks report.')],
  [t('榜单 / 对比页固定位','Rankings / comparison slot'),t('询价','Ask'),t('周包折扣','weekly discount'),t('GitHub、模型榜或订阅对比页固定展示一周，明确标注赞助。','Fixed one-week slot on GitHub, model rankings or subscription comparison, labeled sponsored.')]]
 return `<section class="tg-cards"><h2>${t('为什么在 Aitown 投放','Why sponsor Aitown')}</h2><p>${t('读者来这里做购买决定：比较订阅价格、试算 API 成本、查额度重置。双语触达中文与英文 AI 用户。规模还小，我们不卖曝光量，卖购买意图；早期价低，续订锁价。','Readers come to decide what to buy: comparing subscription prices, estimating API costs, checking reset times. Bilingual reach for Chinese and English AI users. We are small and sell purchase intent, not impressions; founding rates lock for renewals.')}</p>
 <div class="card-grid">${data.map(([k,v])=>`<div class="info-card"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
 <p class="tg-note">${t('公开数据截至 2027-01-01，真实小数字不夸大；每月 1 日更新。交付后 7 天发曝光与点击报告。','Public numbers as of 2027-01-01, small and honest, updated monthly. Impressions and clicks report 7 days after delivery.')}</p></section>
 <section class="tg-cards"><h2>${t('赞助形式与价格','Options and rates')}</h2><div class="card-grid price-grid">${plans.map(([name,price,unit,desc])=>`<article class="info-card price-card"><h3>${name}</h3><p class="price"><b>${price}</b><small>${unit}</small></p><p>${desc}</p></article>`).join('')}</div></section>
 <section class="tg-cards"><h2>${t('适合谁 · 怎么合作','Who it fits · How it works')}</h2><div class="card-grid">
 <article class="info-card"><h3>${t('适合','Fits')}</h3><p>${t('AI 工具、API 服务、开发者产品新品发布与获客，尤其需要双语用户。','Launches and acquisition for AI tools, API services and developer products wanting bilingual users.')}</p></article>
 <article class="info-card"><h3>${t('不适合','Does not fit')}</h3><p>${t('大曝光量品牌广告，或要求改排名与价格核查结论——直接拒绝。','Mass-reach brand campaigns, or anything asking us to change rankings or price checks. We decline.')}</p></article>
 <article class="info-card"><h3>${t('三步合作','Three steps')}</h3><p>${t('1 邮件写产品、目标用户、期望日期，两个工作日内回复。2 确认位置文案链接，发 PayPal 发票。3 付款后按期上线，标注「赞助」，续订锁早期价。','1 Email product, audience and dates; reply in two business days. 2 Confirm placement, copy and link; PayPal invoice. 3 Runs on schedule, labeled sponsored, founding-rate renewals.')}</p></article></div>
 <p class="cta-row"><a class="sub-cta" href="${mail}">${t('邮件咨询档期','Email us about dates')} →</a><a class="cta-mail" href="mailto:ads@aitown.work">ads@aitown.work</a></p>
 <p class="tg-note">${t('所有赞助与联盟链接明确标注，不影响榜单与价格核查独立性。','All sponsored and affiliate links are labeled and never affect rankings or price verification.')}</p></section>
 ${guideQuestions(t,[
  [t('流量有多大？','How much traffic do you get?'),t('还在早期，公开数据见上，不夸大。邮件里如实说明量级与读者构成，你再判断是否值得早期价占位。','Early stage; public numbers above, no inflation. Ask by email for current scale and reader mix.')],
  [t('可以只投一期试试吗？','Can we try a single issue?'),t('可以，日报赞助 50 美元/期起，先看点击与注册再决定续订锁价。','Yes, from $50 for one briefing issue; test clicks and signups first.')],
  [t('赞助会影响排名吗？','Does sponsorship affect rankings?'),t('不会。赞助全部标注，排序和价格核查独立进行。','No. Sponsorship is labeled; rankings and price checks stay independent.')]])}`
}
function aboutGuide({lang:t,prefix}){
 const cards=[
  [t('AI 早晚报','Daily briefings'),t('早晚两期双语简报，每条带来源链接与本站判断。','Morning and evening bilingual briefings, each item sourced with our view.'),'/?lang='+t('zh','en')+'#editions'],
  [t('模型榜与 GitHub 榜','Model & GitHub rankings'),t('大模型价格、开源下载、GitHub 热门与涨星，每日更新。','Model prices, open-model downloads, GitHub trending and star growth, daily.'),prefix+'models/'],
  [t('订阅对比与 API 成本','Subscriptions & API costs'),t('四家订阅价格对比，输入文字算 Token 与各模型费用。','Four-provider subscription comparison; paste text to price tokens per model.'),prefix+'api-cost/'],
  [t('额度重置','Usage resets'),t('Codex 等工具重置预告、启动、落地分开标注，附原帖截图。','Reset previews, starts and landings labeled separately, with original post screenshots.'),prefix+'usage-resets/'],
  [t('AI 工具','AI Tools'),t('32 个精选工具，分类搜索与价格筛选，本周新工具同页。','32 curated tools with category, search and price filters, new tools on the same page.'),prefix+'tools/'],
  [t('广告合作','Advertise'),t('日报冠名、工具收录与榜单固定位，公开数据与价格。','Briefing sponsorship, tool listings and ranking slots, with public numbers and rates.'),prefix+'advertise/']]
 return `<section class="tg-cards"><h2>${t('Aitown 是什么','What Aitown is')}</h2><p>${t('双语 AI 情报站，跟踪 AI 新闻、模型排名、开源项目和订阅价格，每日更新。','A bilingual AI intelligence site tracking AI news, model rankings, open-source projects and subscription pricing, updated daily.')}</p>
 <div class="card-grid">${cards.map(([name,desc,href])=>`<a class="info-card link-card" href="${href}"><h3>${name} →</h3><p>${desc}</p></a>`).join('')}</div></section>
 <section class="tg-cards"><h2>${t('数据原则','How we handle data')}</h2><div class="card-grid">
 <article class="info-card"><h3>${t('来源可查','Sourced')}</h3><p>${t('每个价格和重置时间链接官方来源，标注核查日期。','Every price and reset time links to its official source with a verification date.')}</p></article>
 <article class="info-card"><h3>${t('分清证据','Evidence separated')}</h3><p>${t('官方公告、第三方观测与本站判断分开呈现，不混写。','Official announcements, third-party observations and our analysis are kept apart.')}</p></article>
 <article class="info-card"><h3>${t('赞助标注','Labeled sponsorship')}</h3><p>${t('赞助与联盟链接明确标注，不影响排名与核查结论。','Sponsored and affiliate links are labeled and never affect rankings.')}</p></article></div>
 <p class="cta-row"><a class="sub-cta" href="mailto:ads@aitown.work">${t('联系我们','Contact us')} →</a><a class="cta-mail" href="mailto:ads@aitown.work">ads@aitown.work</a></p></section>`
}

function submitGuide({lang:t,prefix}){
 const mail='<a href="mailto:ads@aitown.work?subject='+encodeURIComponent(t('Aitown 工具提交：产品名','Aitown tool submission: product name'))+'">ads@aitown.work</a>'
 return `<section class="tg-faq"><h2>${t('只填网址，我们出中文草稿','Just your URL — we draft the Chinese page')}</h2><p>${t('提交只需两样：产品网址和你的邮箱。发邮件到','Submitting takes two things: your product URL and your email. Email')} ${mail}${t('，我们自动抓取官网与定价页，生成双语工具页草稿，先发你确认，满意再决定是否付费。',' and we fetch your site and pricing page, draft a bilingual listing, and send it for your review before you decide on any paid tier.')}</p><p>${t('当前免费队列：前面还有 0 个待审（2027-01-01 更新）。','Current free queue: 0 tools ahead of you (updated 2027-01-01).')}</p></section>
 <section class="tg-faq"><h2>${t('三档收录','Three listing tiers')}</h2><p>${t('免费排队 $0：人工审核，按队列上线，链接标注 sponsored，不保证时间与位置。','Free queue $0: human review, listed in queue order, link labeled sponsored, no guaranteed timing or placement.')}</p><p>${t('创始包 $29（原价 $49，前 10 家）：48 小时内上线，双语工具页、分类置顶 30 天、X 串帖 1 条、早晚报提及 1 次，交付后 7 天点击报告。','Founding pack $29 (regular $49, first 10 vendors): live within 48 hours, bilingual tool page, 30 days pinned in category, one X thread, one briefing mention, and a clicks report after 7 days.')}</p><p>${t('发布周包 $49：自选一周进入「本周新工具」栏目（每周二上架），首页周榜位、邮件位、X 串帖、早晚报提及，含点击报告。','Launch-week pack $49: pick your week in the New Tools column (Tuesday batches) with homepage weekly placement, email slot, X thread, briefing mention and a clicks report.')}</p></section>
 <section class="tg-faq"><h2>${t('精选徽章','Featured badge')}</h2><p>${t('付费收录的工具可领取「Aitown 精选」徽章，贴回官网链接到你的工具页。徽章代表已收录并通过人工审核，不代表排名或推荐结论。','Paid listings can claim an “Aitown Featured” badge to place on their site, linking to the listing. The badge means listed and human-reviewed, not a ranking or endorsement.')}</p></section>
 <section class="tg-faq"><h2>${t('付款与规则','Payment and rules')}</h2><p>${t('确认草稿后我们发 PayPal 发票，付款后按档期上线并邮件回链接。未交付全额退款。收录不影响榜单与价格核查独立性；付费收录全部标注。拒绝虚假宣传、仿冒与违规产品。','After you approve the draft we send a PayPal invoice; your listing runs on schedule and we email the link. Full refund if we fail to deliver. Listings never affect rankings or price verification; paid listings are labeled. We reject deceptive, impersonating or non-compliant products.')}</p></section>
 ${guideQuestions(t,[[t('免费草稿要付钱吗？','Is the draft free?'),t('免费。先看中文页草稿，满意再选档位，不满意不用付。','Yes. Review the Chinese draft first; pay only if you pick a tier.')],[t('免费排队要等多久？','How long is the free queue?'),t('当前队列为空，审核通过即上线；队列变长时本页更新排队数。','The queue is currently empty, so approved tools go live right away; this page updates the count as it grows.')],[t('$29 和 $49 区别？','Difference between $29 and $49?'),t('$29 是创始价的完整交付；$49 多了自选发布周、首页周榜位和邮件位。','The $29 founding pack is the full delivery at intro price; $49 adds your chosen launch week, homepage weekly placement and the email slot.')]])}`
}
function weeklyGuide({lang:t,prefix}){
 return `<section class="tg-faq"><h2>${t('每周二，一批新工具','A new batch every Tuesday')}</h2><p>${t('Aitown 每周二固定上架一批新 AI 工具：双语介绍、核查价格、适合人群，同步进早晚报、邮件和 X 串帖。商家可以自选发布周，把上架变成可排期的发布。','Aitown launches a new batch of AI tools every Tuesday: bilingual intro, verified pricing and audience, featured in the briefings, email and an X thread. Vendors pick their launch week, turning a listing into a scheduled launch.')}</p><p>${t('本栏目刚启动，第一批正在征集。想进第一批，见','This column just started and the first batch is open. To join it, see')} <a href="${prefix}submit-tool/">${t('提交工具','Submit a tool')}</a>${t('：只填网址，我们先出中文草稿。',' — just your URL, and we draft the Chinese page first.')}</p></section>
 <section class="tg-faq"><h2>${t('怎么选周','How to pick your week')}</h2><p>${t('免费排队按队列进入最近一批；发布周包 $49 可自选周并含首页周榜位与邮件位；创始包 $29 含分类置顶 30 天与 X 串帖。全部付费位置明确标注，不影响榜单。','Free queue joins the next batch in order; the $49 launch-week pack lets you pick the week with homepage and email placement; the $29 founding pack includes 30 days pinned in category and an X thread. All paid placements are labeled and never affect rankings.')}</p><p><a href="${prefix}tools/">${t('看工具目录','Browse the tools directory')}</a> · <a href="${prefix}advertise/">${t('公开数据与广告合作','Public numbers and advertising')}</a></p></section>`
}
function dataGuide({lang:t,prefix}){
 const mail='<a href="mailto:ads@aitown.work?subject='+encodeURIComponent(t('订购 AI 价格数据 CSV（9 美元）','Order AI pricing data CSV ($9)'))+'">ads@aitown.work</a>'
 return `<section class="tg-faq"><h2>${t('包含什么','What is included')}</h2><p>${t('一份 CSV：主流 AI 订阅套餐价格、API 模型输入输出单价、32 个 AI 工具价格，含 Kimi、MiniMax、DeepSeek 等中文厂商，每行标注核查日期与来源。适合做竞品分析、价格监控、内容选题。','One CSV: major AI subscription plan prices, API model input/output prices, and 32 AI tool prices, including Chinese vendors such as Kimi, MiniMax and DeepSeek, each row dated with its source. Built for competitor analysis, price monitoring and content research.')}</p></section>
 <section class="tg-faq"><h2>${t('价格与订购','Price and ordering')}</h2><p>${t('9 美元一份。发邮件到',' $9 per copy. Email')} ${mail}${t(' 订购，我们发 PayPal 发票，付款后邮件发送 CSV。数据为核查日快照，厂商调价后以官网为准；需要定期更新版邮件说明。',' to order; we send a PayPal invoice and email the CSV after payment. Data is a snapshot at verification date; vendor prices prevail. Ask by email about recurring updates.')}</p></section>
 ${guideQuestions(t,[[t('数据多新？','How fresh is the data?'),t('每行标注核查日期，订阅与工具价格每月核查，API 价格随榜单更新。','Each row carries its verification date; subscription and tool prices are checked monthly, API prices with ranking updates.')],[t('可以商用吗？','Can I use it commercially?'),t('可用于内部分析与内容创作，注明来源 Aitown；不得整包转售。','Internal analysis and content creation with Aitown attribution; no resale of the pack.')]])}`
}

// AI tools directory (32 tools). Prices checked 2027-01-01 against official pricing pages (USD, monthly billing unless noted).
// AFFILIATE TODO: links below are plain official URLs. When affiliate accounts are approved,
// replace each href with the affiliate link and add rel="sponsored nofollow noopener noreferrer".
// Disclosure copy on the page already states some links may become affiliate links.
const toolDirectory=[
 ['语音与音频','Voice & audio',[
  ['ElevenLabs','https://try.elevenlabs.io/829eqazsby4o','Starter $6/月，Creator $22/月','Starter $6/mo, Creator $22/mo','最自然的 AI 配音与声音克隆，支持中文，API 成熟。','Most natural AI voiceover and voice cloning, Chinese supported, mature API.','做视频配音、播客、有声内容和语音应用的人。','Video creators, podcasters and voice-app builders.',1],
  ['Murf AI','https://murf.ai/pricing','Creator $29/月（年付 $19/月）','Creator $29/mo ($19/mo annual)','模板化配音工作室，音色库大，上手快。','Template-based voiceover studio with a large voice library.','要快速给演示、课程配旁白的团队。','Teams narrating demos and training courses.'],
  ['Suno','https://suno.com/pricing','Pro $10/月（年付 $8/月）','Pro $10/mo ($8/mo annual)','一句话生成带人声的完整歌曲，付费含商用权。','Full songs with vocals from one prompt; paid plans include commercial rights.','要背景音乐、短视频配乐的创作者。','Creators needing background music and short-video tracks.'],
  ['Speechify','https://speechify.com/pricing','Premium $29/月，年付 $139/年','Premium $29/mo, $139/yr annual','把文章、PDF 和书籍转成自然语音朗读。','Turns articles, PDFs and books into natural-sounding speech.','学生、研究者、通勤阅读者。','Students, researchers and commuters.']]],
 ['视频','Video',[
  ['HeyGen','https://www.heygen.com/pricing','Creator $29/月（年付 $24/月）','Creator $29/mo ($24/mo annual)','数字人出镜视频，口型与多语言配音强，适合营销。','Avatar presenter video with strong lip-sync and multilingual dubbing, built for marketing.','做产品介绍、广告、社媒视频的人。','Product demos, ads and social video makers.'],
  ['Synthesia','https://www.synthesia.io/pricing','Starter $19/月（年付 $14/月）','Starter $19/mo ($14/mo annual)','企业级数字人视频，偏培训与内部沟通。','Enterprise avatar video, focused on training and internal comms.','做培训、入职、合规视频的公司。','Companies making training and onboarding video.'],
  ['Runway','https://runwayml.com/pricing','Standard $15/月（年付 $12/月）','Standard $15/mo ($12/mo annual)','文生视频与图生视频的标杆，额度按秒消耗。','Benchmark text/image-to-video; credits burn by the second.','做广告片、MV、概念短片的创作者。','Ad, music-video and concept-film creators.'],
  ['Descript','https://www.descript.com/pricing','Hobbyist $24/月（年付 $16/月）','Hobbyist $24/mo ($16/mo annual)','改文字稿就是剪视频，播客与访谈剪辑神器。','Edit video by editing the transcript; great for podcasts and interviews.','每周发播客、访谈、教程的人。','Weekly podcast, interview and tutorial publishers.'],
  ['Kling AI','https://kling.ai/app/membership/membership-plan','Standard $8.80/月（年付约 $6.60/月）','Standard $8.80/mo (~$6.60/mo annual)','文生视频与图生视频，性价比高，首月优惠另计。','Text-to-video and image-to-video at a low price; intro offers excluded.','短视频创作者、广告团队。','Short-video creators and ad teams.'],
  ['Luma','https://lumalabs.ai/pricing','Plus $30/月（年付 $25/月）','Plus $30/mo ($25/mo annual)','以 Ray 模型为核心的 AI 视频、图像与音频工作区。','AI video, image and audio workspace built around Ray models.','创意专业人士、视频团队。','Creative professionals and video teams.']]],
 ['自动化与效率','Automation & productivity',[
  ['n8n','https://n8n.io/pricing','Starter $20/月（年付）','Starter $20/mo billed annually','开源工作流自动化，可自托管，AI 节点齐全。','Open-source workflow automation, self-hostable, full AI nodes.','开发者和想把 AI 接进业务流程的团队。','Developers wiring AI into business workflows.'],
  ['Make','https://www.make.com/en/pricing','Core $16/月（年付 $11/月）','Core $16/mo ($11/mo annual)','可视化自动化，连接器多，非技术用户友好。','Visual automation with many connectors, friendly to non-developers.','运营、市场和中小团队。','Ops, marketing and small teams.'],
  ['Gamma','https://gamma.app/pricing','Plus $9/月（年付）','Plus $9/mo billed annually','AI 生成演示稿与文档，排版完成度高。','AI-generated decks and docs with polished layout.','常做汇报、路演、方案的人。','People who present and pitch often.'],
  ['Notion AI','https://www.notion.com/pricing','Business $20/席位/月（年付，含 AI）','Business $20/seat/mo annual, AI included','笔记、数据库与 AI 在同一工作区，完整 AI 需 Business。','Notes, databases and AI in one workspace; full AI needs Business.','已用 Notion 管项目和知识库的团队。','Teams already running projects in Notion.'],
  ['Zapier','https://zapier.com/pricing','Professional $29.99/月（年付 $19.99/月）','Professional $29.99/mo ($19.99/mo annual)','连接数千款应用的自动化与 AI Agent，老牌稳定。','Connect thousands of apps and automate workflows and AI agents.','运营、营销、SaaS 重度用户。','Operations, marketing and SaaS power users.'],
  ['Airtable','https://airtable.com/pricing','Team $24/席位/月（年付 $20）','Team $24/seat/mo ($20 annual)','关系型数据库加低代码业务应用、自动化与 AI。','Relational database and low-code platform for business apps, automation and AI.','运营团队、产品经理、开发者。','Operations teams, PMs and developers.'],
  ['DeepL','https://www.deepl.com/pro','Individual $10.49/月（年付 $8.74/月）','Individual $10.49/mo ($8.74/mo annual)','高质量 AI 翻译，支持文档、术语表和 API。','High-quality AI translation with documents, glossaries and API.','跨境团队、译者、开发者。','Global teams, translators and developers.'],
  ['Fireflies.ai','https://fireflies.ai/pricing','Pro $18/席位/月（年付 $10）','Pro $18/seat/mo ($10 annual)','自动记录、转写并总结线上会议。','Automatically records, transcribes and summarizes meetings.','远程团队、销售、产品经理。','Remote teams, sales and PMs.'],
  ['Otter.ai','https://otter.ai/pricing','Pro $16.99/用户/月（年付 $8.33）','Pro $16.99/user/mo ($8.33 annual)','实时会议转写、说话人识别与 AI 问答。','Live meeting transcription, speaker ID and AI chat.','会议密集型团队、记者、学生。','Meeting-heavy teams, journalists and students.']]],
 ['编程与研究','Coding & research',[
  ['Cursor','https://cursor.com/pricing','Plus $8/月，Premium $30/月','Plus $8/mo, Premium $30/mo','AI 原生代码编辑器，智能体改代码体验领先。','AI-native code editor with leading agentic editing.','每天写代码的开发者。','Developers who code daily.'],
  ['Muse','https://github.com/features/copilot/plans','Pro $10/月，Pro+ $39/月','Pro $10/mo, Pro+ $39/mo','编辑器内补全、聊天与代码审查，性价比高。','In-editor completion, chat and code review at a low seat price.','在 VS Code/JetBrains 里干活的开发者。','Developers living in VS Code or JetBrains.'],
  ['Perplexity','https://www.perplexity.ai/pro','Pro $20/月（年付 $17/月）','Pro $20/mo ($17/mo annual)','带引用来源的 AI 搜索，查资料快且可核源。','AI search with cited sources; fast, verifiable research.','做调研、写报告、核事实的人。','Research, reports and fact-checking.'],
  ['Writesonic','https://writesonic.com/pricing','Essentials $99/月（年付 $79/月）','Essentials $99/mo ($79/mo annual)','已转型 AI 搜索可见度（GEO）监测，看品牌在 AI 回答里的曝光。','Now an AI search-visibility (GEO) tracker for brand presence in AI answers.','关心品牌在 ChatGPT 等回答里排名的市场团队。','Marketing teams tracking brand rank in AI answers.'],
  ['Replit','https://replit.com/pricing','Core $20/月（年付 $18/月）','Core $20/mo ($18/mo annual)','浏览器内用 AI 构建、运行并部署全栈应用。','Build, run and deploy full-stack apps with AI in the browser.','独立开发者、创业者、学生。','Indie developers, founders and students.'],
  ['Lovable','https://lovable.dev/pricing','Pro $25/月起（年付 $21/月）','Pro from $25/mo ($21/mo annual)','用自然语言生成并发布全栈 Web 应用。','Generate and publish full-stack web apps from prompts.','创业者、产品经理、无代码开发者。','Founders, PMs and no-code builders.'],
  ['Bolt.new','https://bolt.new/pricing','Pro $25/月（年付 $18/月）','Pro $25/mo ($18/mo annual)','在浏览器中用提示词构建网站和 Web/移动应用。','Build websites and web/mobile apps from prompts in the browser.','前端开发者、独立开发者、原型团队。','Frontend devs, indie hackers and prototyping teams.'],
  ['v0','https://v0.app/pricing','Plus $30/用户/月','Plus $30/user/mo','Vercel 的提示词生成 React/Next.js 界面与应用工具。','Vercel prompt-to-React/Next.js UI and app builder.','前端开发者、设计师、产品团队。','Frontend devs, designers and product teams.'],
  ['Windsurf','https://devin.ai/pricing','Pro $20/月，Max $200/月','Pro $20/mo, Max $200/mo','AI-first IDE，现更名 Devin Desktop，支持多智能体开发。','AI-first IDE, now Devin Desktop, for multi-agent development.','专业开发者、AI 编程重度用户。','Professional developers and AI-coding power users.'],
  ['Jasper','https://www.jasper.ai/pricing','Pro $69/席位/月（年付 $59）','Pro $69/seat/mo ($59 annual)','面向营销团队的 AI 文案与品牌内容平台。','AI copywriting and brand-content platform for marketing teams.','营销团队、代理商、内容运营。','Marketing teams, agencies and content operators.']]],
 ['图像','Images',[
  ['Midjourney','https://www.midjourney.com/plans','Basic $10/月（年付 $8/月）','Basic $10/mo ($8/mo annual)','AI 图像质感标杆，风格化与封面图强，无免费版。','Benchmark image quality for stylised art and covers; no free plan.','做封面、海报、视觉概念的创作者。','Cover, poster and visual-concept creators.'],
  ['Leonardo.Ai','https://leonardo.ai/pricing','Essential $12/月（年付 $10/月）','Essential $12/mo ($10/mo annual)','多模型 AI 图像与视频生成平台，控制项丰富。','Multi-model AI image and video platform with fine controls.','设计师、游戏开发者、内容创作者。','Designers, game developers and creators.'],
  ['Ideogram','https://ideogram.ai/pricing','Plus $20/月（年付 $16/月）','Plus $20/mo ($16/mo annual)','擅长海报、Logo 等含准确文字的 AI 图像生成。','AI image generation strong at legible text for posters and logos.','设计师、营销人员、电商卖家。','Designers, marketers and e-commerce sellers.']]]
]
const toolCategories={
 ElevenLabs:'voice','Murf AI':'voice',Suno:'voice',Speechify:'voice',
 HeyGen:'video',Synthesia:'video',Runway:'video',Descript:'video','Kling AI':'video',Luma:'video',
 Midjourney:'image','Leonardo.Ai':'image',Ideogram:'image',
 Writesonic:'writing',Jasper:'writing',DeepL:'writing',Gamma:'writing',
 Cursor:'coding','Muse':'coding',Replit:'coding',Lovable:'coding','Bolt.new':'coding',v0:'coding',Windsurf:'coding',
 n8n:'automation',Make:'automation',Zapier:'automation',Airtable:'automation',
 Perplexity:'research','Fireflies.ai':'research','Otter.ai':'research','Notion AI':'research'}
function toolsGuide({lang:t,prefix}){
 const cats=[['all','全部','All'],['voice','语音','Voice'],['video','视频','Video'],['image','图像','Images'],['writing','写作','Writing'],['coding','编程','Coding'],['automation','自动化','Automation'],['research','研究与效率','Research & productivity']]
 const chips=cats.map(([key,zh,en],j)=>`<button type="button" class="tool-chip" data-cat="${key}" aria-pressed="${j===0}">${t(zh,en)}</button>`).join('')
 const totalTools=toolDirectory.reduce((n,[,,tools])=>n+tools.length,0)
 const filter=`<section class="tg-panel tool-filter" id="tool-filter">
 <div class="tg-line"><h2>${t('找工具','Find a tool')}</h2><span id="tool-count" aria-live="polite">${t('显示 '+totalTools+' / '+totalTools+' 个工具',totalTools+' of '+totalTools+' tools')}</span></div>
 <label class="tool-search">${t('搜索名称或用途','Search by name or use')}<input id="tool-search" type="search" placeholder="${t('如：配音、编程、会议、video','e.g. voiceover, coding, meetings, video')}"></label>
 <div class="tool-chips" role="group" aria-label="${t('分类筛选','Category filter')}">${chips}</div>
 <label class="tool-price">${t('价格区间（入门付费档，美元/月）','Price range (entry paid tier, USD/mo)')}<select id="tool-price">
  <option value="all">${t('全部价格','All prices')}</option><option value="0-10">$0–10</option><option value="10-20">$10–20</option><option value="20-50">$20–50</option><option value="50-9999">$50+</option></select></label>
 <p id="tool-empty" hidden>${t('没有符合条件的工具，换个关键词或清除筛选。','No tools match. Try another keyword or clear the filters.')} <button type="button" id="tool-clear">${t('清除筛选','Clear filters')}</button></p>
 </section>`
 const groupLabels={voice:['语音与音频','Voice & audio'],video:['视频','Video'],image:['图像','Images'],writing:['写作与营销','Writing & marketing'],coding:['编程','Coding'],automation:['自动化','Automation'],research:['研究与效率','Research & productivity']}
 const flat=toolDirectory.flatMap(([gz,ge,tools])=>tools.map(tool=>({gz,ge,tool})))
 const groups=Object.entries(groupLabels).map(([key,[gz,ge]])=>{
  const cards=flat.filter(({tool})=>(toolCategories[tool[0]]||'research')===key).map(({gz:oz,ge:oe,tool:[name,url,pz,pe,dz,de,fz,fe,aff]})=>{
   const price=parseFloat((pe.match(/\$([\d.]+)/)||[])[1]||'0')
   const search=(name+' '+dz+' '+de+' '+fz+' '+fe+' '+oz+' '+oe+' '+gz+' '+ge).toLowerCase()
   return `<article class="tool-card" data-cat="${key}" data-price="${price}" data-search="${markup(search)}"><div class="tool-card-head"><b>${name}</b><span class="tool-price-badge">${t(pz,pe)}</span></div><p class="tool-desc">${t(dz,de)}</p><p class="tool-fit"><span>${t('适合','Best for')}</span>${t(fz,fe)}</p><a class="tool-link" href="${url}" rel="${aff?'sponsored nofollow ':''}noopener noreferrer" target="_blank">${t('官网','Official site')} ↗</a></article>`}).join('')
  return cards?`<section class="tool-group" data-group="${key}"><h2>${t(gz,ge)}</h2><div class="tool-grid">${cards}</div></section>`:''}).join('')
 const weekly=`<section class="tg-panel weekly-strip"><h2>${t('本周新工具','New this week')}</h2><p>${t('有新工具想让更多人看到？只填网址提交，我们写中英文介绍、核对价格，合适就上架，每周二更新一批。想靠前展示：创始包 $29 分类置顶 30 天，发布周包 $49 自选一周。','Got a new tool to show people? Submit just the URL — we write the English and Chinese intro, check the price, and list it if it fits. New batch every Tuesday. Want a better spot? Founding pack $29 pins you in your category for 30 days; launch-week pack $49 lets you pick your week.')}</p><p class="weekly-submit-row"><a class="weekly-submit" href="${prefix}submit-tool/">${t('免费提交工具（只填网址）→','Submit your tool free (URL only) →')}</a></p></section>`
 return weekly+filter+groups+`<section class="tg-faq"><h2>${t('说明','Notes')}</h2><p>${t('价格核查于 2027-01-01，为美元月付价（标注年付的除外），税费与地区价以官网为准。部分链接为返佣链接，你通过链接购买时我们可能获得佣金，不影响你的价格，也不影响收录与排序。工具厂商想收录或置顶，见','Prices checked 2027-01-01, USD monthly billing unless marked annual; taxes and regional pricing per the official site. Some links are affiliate links: we may earn a commission at no extra cost to you, without affecting listings or order. Vendors wanting a listing or highlight, see')} <a href="${prefix}submit-tool/">${t('提交工具','Submit a tool')}</a> · <a href="${prefix}advertise/">${t('广告合作','Advertise')}</a>。</p></section>`
}
function priceGuide({lang:t,prefix}){
 const rows=[
  ['ChatGPT Go','$8','—',t('消息、上传与图片生成加量，可能显示广告','More messages, uploads and images; ads may appear')],
  ['ChatGPT Plus','$20','—',t('进阶推理、深度研究，含 Codex；5 小时与每周上限','Advanced reasoning, deep research, Codex included; 5-hour and weekly caps')],
  ['ChatGPT Pro','$100 / $200 / $500','—',t('与 Codex 共用周额度，无 5 小时上限，档位越高周额度越多','Weekly allowance shared with Codex, no 5-hour cap; higher tiers get more weekly usage')],
  ['Claude Pro','$20','$200/年',t('含 Claude Code，5 小时与每周用量管理','Claude Code included; 5-hour and weekly limits')],
  ['Claude Max / Ultra','$100 / $200','—',t('用量为 Pro 的 5 倍 / 每周 10 倍','5× Pro usage / 10× weekly usage')],
  ['Google AI Plus','$4.99 起','$49.99/年起',t('Gemini 助手与云存储打包','Gemini help bundled with cloud storage')],
  ['Google AI Pro','$19.99','$199.99/年',t('深度研究、更高 Antigravity 限额，含 5 TB 存储','Deep Research, higher Antigravity limits, 5 TB storage')],
  ['Google AI Ultra','$99.99 / $199.99','—',t('Gemini 用量为 Pro 的 5 倍 / 20 倍','5× / 20× Pro Gemini usage')],
  ['Grok Plus / Premium','$8 / $30','$80 / $300',t('X 订阅，Chat 与 Build 共用额度；Premium 用量 4 倍','X Subscription, shared Chat/Build usage; Premium is 4×')],
  ['Grok Super / Ultra','$100 / $200','$1,000 / $2,000',t('用量为 Plus 的 15 倍 / 50 倍，高峰优先','15× / 50× Plus usage, peak priority')]]
 const table=rows.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')
 return `<section class="tg-copy"><h2>${t('先看价格表','The price table first')}</h2>
 <p>${t('下表为美元个人套餐价，本站核查于 ','USD personal plan prices, verified by Aitown on ')}${planChecked}${t('，地区价与税费以官网为准。完整套餐（含团队与企业价）见','; regional pricing and taxes follow the official sites. Full plans including team and enterprise: ')}<a href="${prefix}subscriptions/">${t('订阅价格对比','subscription price comparison')}</a>${t('。','.')}</p>
 <table class="tg-rates"><thead><tr><th scope="col">${t('套餐','Plan')}</th><th scope="col">${t('月付','Monthly')}</th><th scope="col">${t('年付','Annual')}</th><th scope="col">${t('关键差别','Key difference')}</th></tr></thead><tbody>${table}</tbody></table></section>
 <section class="tg-copy"><h2>${t('20 美元档怎么选','Choosing in the $20 tier')}</h2>
 <p>${t('ChatGPT Plus、Claude Pro、Google AI Pro 都在 20 美元上下，差别不在价格在额度和生态。写代码为主：Claude Pro 含 Claude Code，Plus 含 Codex，两者都是 5 小时加每周双上限，重度编程一天就能撞墙，撞墙频率决定你要不要升 100 美元档。日常问答、写作、读文件：Plus 的深度研究与生态最全。已经在用 Gmail 和 Google Drive：AI Pro 把 5 TB 存储和 Gemini 助手打包，等于存储白送。','ChatGPT Plus, Claude Pro and Google AI Pro all sit near $20; the difference is limits and ecosystem, not price. For coding, Claude Pro includes Claude Code and Plus includes Codex, both with 5-hour plus weekly caps that heavy coding hits fast — how often you hit them decides whether the $100 tier is worth it. For everyday Q&A, writing and documents, Plus has the broadest feature set. If you already live in Gmail and Drive, AI Pro bundles 5 TB of storage, effectively free.')}</p>
 <p>${t('预算敏感先看低价档：ChatGPT Go 和 Grok Plus 都是 8 美元，Google AI Plus 4.99 美元起。低价档适合轻度用户，但推理模型与编程工具的额度明显缩水。','On a budget, look at the entry tiers first: ChatGPT Go and Grok Plus are $8, Google AI Plus starts at $4.99. They suit light users, but reasoning-model and coding-tool allowances shrink a lot.')}</p></section>
 <section class="tg-copy"><h2>${t('什么时候升 100 美元档','When the $100 tier pays off')}</h2>
 <p>${t('判断标准只有一个：你每周有几次因为额度停工。Plus 和 Pro 基础档的周上限对全职用 AI 写代码的人通常不够，ChatGPT Pro 与 Claude Max 把周额度放大数倍且去掉或放宽 5 小时上限。偶尔撞墙可以等重置——先看','One test: how often each week do limits stop your work? Base tiers rarely cover full-time AI coding; ChatGPT Pro and Claude Max multiply weekly allowance and drop or relax the 5-hour cap. If you only hit limits occasionally, wait for the reset — check ')}<a href="${prefix}usage-resets/">${t('额度重置时间','usage reset times')}</a>${t('，节日还有临时加量重置。','; holiday bonus resets help too.')}</p>
 <p>${t('订阅不含 API。把模型接进自己程序按 Token 另付，先用','Subscriptions never include API usage. Wiring a model into your own program is billed per token — estimate first with the ')}<a href="${prefix}api-cost/">${t('API 成本计算器','API cost calculator')}</a>${t('和',' and ')}<a href="${prefix}token-counter/">${t('Token 计数器','token counter')}</a>${t('试算，再决定订阅还是按量付费。',' before choosing subscription vs pay-as-you-go.')}</p></section>
 <section class="tg-copy"><h2>${t('省钱要点','Ways to pay less')}</h2>
 <p>${t('年付通常省约 17%：Claude Pro 年付 200 美元、Google AI Pro 年付 199.99 美元、Grok 年付约十个月价。但 AI 套餐半年一变，年付锁定前先确认这家是你主力。双订阅用户可以只保留一家 20 美元档，另一家用低价档或 API 按量补。更多工具价格见','Annual billing typically saves ~17%: Claude Pro $200/yr, Google AI Pro $199.99/yr, Grok about ten months for a year. But AI plans change every few months — commit annually only to your main provider. If you pay for two, keep one at $20 and drop the other to an entry tier or API pay-as-you-go. More tool prices in the ')}<a href="${prefix}tools/">${t('AI 工具目录','AI tools directory')}</a>${t('。','.')}</p></section>
 ${guideQuestions(t,[
  [t('ChatGPT Plus 和 Claude Pro 哪个更值？','ChatGPT Plus or Claude Pro — which is better value?'),t('同价 20 美元。编程选含 Claude Code 的 Claude Pro 或含 Codex 的 Plus，看你常用哪个智能体；通用任务与生态选 Plus；两者额度都是 5 小时加每周双上限。','Both are $20. For coding pick Claude Pro (Claude Code) or Plus (Codex), whichever agent you use; for general tasks and ecosystem pick Plus. Both cap usage per 5 hours and per week.')],
  [t('订阅包含 API 额度吗？','Does a subscription include API credits?'),t('不包含。ChatGPT Plus 与 OpenAI API、Claude Pro 与 Anthropic API 都是分开计费。','No. ChatGPT Plus vs the OpenAI API and Claude Pro vs the Anthropic API are billed separately.')],
  [t('价格多久变一次？','How often do prices change?'),t('本站每日核查官网并标注日期，变动会更新订阅对比页并在日报提及。','Aitown re-checks official pricing daily with dates shown; changes update the comparison page and appear in the briefing.')]])}`
}
function codexGuide({lang:t,prefix}){
 return `<section class="tg-copy"><h2>${t('Codex 额度怎么算','How Codex limits work')}</h2>
 <p>${t('Codex 没有单独订阅：用量计入你的 ChatGPT 套餐额度，与聊天共用。Plus 档有 5 小时窗口上限和每周上限双重约束，长任务和并行智能体消耗最快；Pro 档以周额度为主、无 5 小时上限，100/200/500 美元三档周额度递增。各档价格见','Codex has no separate subscription: usage draws from your ChatGPT plan allowance, shared with chat. Plus has both a 5-hour window cap and a weekly cap; long tasks and parallel agents burn fastest. Pro tiers are mainly weekly with no 5-hour cap, and weekly allowance rises across the $100/$200/$500 tiers. Prices: ')}<a href="${prefix}subscriptions/">${t('订阅价格对比','subscription prices')}</a>${t('。','.')}</p>
 <p>${t('撞到上限时，账户页会显示下次刷新时间——先查自己的账户，再看公告。临时重置可能只覆盖部分套餐或部分窗口，公告说重置不等于你的额度立刻回满。','When you hit a cap, your account shows the next reset time — check that first, then announcements. A temporary reset may cover only some plans or windows; an announcement does not mean your allowance refills instantly.')}</p></section>
 <section class="tg-copy"><h2>${t('临时重置是什么','What temporary resets are')}</h2>
 <p>${t('2026 年圣诞期间，OpenAI 员工 Tibo 在 X 上连续五轮预告并启动 Codex 额度重置（太平洋时间 12 月 25–29 日），12 月 31 日又预告新年还有一轮。流程通常分三段：预告（see you tomorrow 之类暗示）、启动（开始传播）、落地（用户实际到账）。本站把三段分开标注，官方原帖与第三方观测分开呈现，实时进度见','Over Christmas 2026, OpenAI staffer Tibo announced and started five rounds of Codex usage resets on X (Pacific Dec 25–29), then signaled one more for New Year on Dec 31. The pattern has three stages: preview (hints like “see you tomorrow”), start (rollout begins) and landing (users actually see it). Aitown labels each stage separately and keeps official posts apart from tracker observations — live status on the ')}<a href="${prefix}usage-resets/">${t('额度重置页','usage resets page')}</a>${t('。','.')}</p>
 <p>${t('其他厂商也有类似动作：Claude 有节日半价计数与一次性重置，Google Antigravity 12 月 28 日做过 Gemini 额度重置，Grok 周限临时翻倍。规则各不相同，别把一家的口径套到另一家。','Other providers do similar things: Claude ran holiday half-rate counting and a one-time reset, Google Antigravity reset Gemini quotas on Dec 28, and Grok temporarily doubled weekly limits. Rules differ per provider — do not apply one provider’s terms to another.')}</p></section>
 <section class="tg-copy"><h2>${t('怎么第一时间知道','How to hear about resets first')}</h2>
 <p>${t('预告往往比落地早半天到一天，知道预告就能安排大任务等重置后跑。本站在','Previews often land half a day to a day before the reset itself, so knowing early lets you schedule big tasks after it. Aitown posts previews on the ')}<a href="${prefix}usage-resets/">${t('重置页','resets page')}</a>${t('更新预告与原帖链接，也可以订阅邮件提醒，预告和落地都会通知。日常用量规划配合',' with source links, and email alerts notify you at preview and landing. For day-to-day planning, pair this with the ')}<a href="${prefix}tools/">${t('AI 工具目录','AI tools directory')}</a>${t('看替代工具，或用 API 按量兜底：',' for alternatives, or API pay-as-you-go as overflow: ')}<a href="${prefix}api-cost/">${t('API 成本计算器','API cost calculator')}</a>${t('。','.')}</p></section>
 ${guideQuestions(t,[
  [t('Codex 额度多久重置一次？','How often does Codex usage reset?'),t('常规是 5 小时窗口滚动刷新加每周上限刷新（Plus）；Pro 以周刷新为主。临时重置是额外加量，时间不固定，以官方预告为准。','Regularly: a rolling 5-hour window plus a weekly cap refresh on Plus; Pro is mainly weekly. Temporary resets are bonus refills on no fixed schedule — follow official previews.')],
  [t('重置后额度立刻回满吗？','Does a reset refill instantly?'),t('不一定。启动到全量传播常需数小时，覆盖套餐与窗口以公告为准，账户页的下次刷新时间最准。','Not always. Rollout can take hours and coverage varies by plan and window; your account’s next-reset time is authoritative.')],
  [t('Plus 不够用怎么办？','What if Plus is not enough?'),t('先看重置节奏安排任务；每周多次停工再考虑 Pro 100 美元档，或用 API 按量补充。','Schedule around resets first; if limits stop you several times a week, consider the $100 Pro tier or API overflow.')]])}`
}
function plusVsGuide({lang:t,prefix}){
 const rows=[
  [t('价格','Price'),t('$20/月，无年付（12 个月 $240）','$20/mo, no annual plan ($240/yr)'),t('$20/月，年付 $200/年','$20/mo, $200/yr annual')],
  [t('主力模型','Main models'),t('GPT-6.3 Astra（2026-12-11 起推送）','GPT-6.3 Astra (rolling out since Dec 11, 2026)'),t('Opus 5.6 / Sonnet 5.6（2026-12-21 发布）','Opus 5.6 / Sonnet 5.6 (released Dec 21, 2026)')],
  [t('额度','Limits'),t('5 小时 + 每周双上限，与 Codex 共用；Instant 文本聊天不限量不扣额度','5-hour + weekly caps, shared with Codex; Instant text chat is unlimited and does not count'),t('5 小时滚动窗口 + 每周上限，网页/桌面/移动/Claude Code 共用同一额度池','5-hour rolling window + weekly cap, one pool across web, desktop, mobile and Claude Code')],
  [t('编程','Coding'),t('含 Codex','Codex included'),t('含 Claude Code','Claude Code included')],
  [t('图片/视频','Images / video'),t('图片生成（含 GIF）；无视频生成','Image generation incl. GIFs; no video generation'),t('无原生图片/视频生成','No native image or video generation')],
  [t('上下文','Context'),t('聊天口径 Instant 约 54K、推理约 256K（媒体引定价页）','Chat surface ~54K Instant, ~256K reasoning (media citing pricing page)'),t('最高 1M，因模型而异（官方定价页）','Up to 1M depending on model (official pricing page)')],
  [t('升级档','Step-up'),t('Pro $100 / $200 / $500，仅周额度','Pro $100 / $200 / $500, weekly allowance only'),t('Max $100（5 倍）、Ultra $200（每周 10 倍），仅月付','Max $100 (5x), Ultra $200 (10x weekly), monthly only')]]
 const table=rows.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')
 return `<section class="tg-copy"><h2>${t('同价 20 美元，差别在哪','Same $20 — where they differ')}</h2>
 <p>${t('价格本站核查于 ','Prices verified by Aitown on ')}${planChecked}${t('，美元税前价，地区价以官网为准。完整四家对比见','; USD before tax, regional pricing per official sites. Full four-provider comparison: ')}<a href="${prefix}subscriptions/">${t('订阅价格对比','subscription prices')}</a>${t('。','.')}</p>
 <table class="tg-rates"><thead><tr><th scope="col"></th><th scope="col">ChatGPT Plus</th><th scope="col">Claude Pro</th></tr></thead><tbody>${table}</tbody></table>
 <p>${t('两家都不公布固定消息条数：额度按模型、对话长度和功能消耗计算，百分比不对应条数。谁先撞墙取决于你的用法，不要信任何「每天 X 条」的说法。','Neither publishes fixed message counts: allowance depends on model, conversation length and features, and percentages do not map to counts. Distrust any “X messages per day” claim.')}</p></section>
 <section class="tg-copy"><h2>${t('写代码选哪个','For coding')}</h2>
 <p>${t('Plus 含 Codex，Claude Pro 含 Claude Code，智能体都与聊天共用同一额度——白天聊天用多了，晚上编程就少。选你已经顺手的智能体；每周多次因额度停工，再看 100 美元档（ChatGPT Pro 去掉 5 小时上限，Claude Max 用量 5 倍）。临时重置节奏见','Plus includes Codex, Claude Pro includes Claude Code, and both agents share the chat allowance — heavy daytime chat leaves less for evening coding. Pick the agent you already like; if limits stop you several times a week, look at the $100 tiers (ChatGPT Pro drops the 5-hour cap, Claude Max is 5x usage). Temporary reset timing: ')}<a href="${prefix}usage-resets/">${t('额度重置页','usage resets')}</a>${t('。','.')}</p></section>
 <section class="tg-copy"><h2>${t('日常与创作选哪个','For everyday use and creation')}</h2>
 <p>${t('要图片生成、语音、深度研究一站式，选 Plus，Instant 文本聊天还不限量。要长文档、长代码库一次读完，Claude 的最高 1M 上下文占优，但没有原生图片生成。预算定死一年：Claude Pro 年付 200 美元比 Plus 按月付省 40 美元，前提是你确定主力是 Claude。更多工具见','For images, voice and deep research in one place, pick Plus — Instant text chat is also unlimited. For reading long documents or codebases in one go, Claude’s up-to-1M context wins, but there is no native image generation. On a fixed yearly budget, Claude Pro annual at $200 saves $40 over Plus monthly, if Claude is truly your main tool. More tools in the ')}<a href="${prefix}tools/">${t('AI 工具目录','AI tools directory')}</a>${t('；API 按量成本另算，见','; API pay-as-you-go is separate, see the ')}<a href="${prefix}api-cost/">${t('API 成本计算器','API cost calculator')}</a>${t('。','.')}</p></section>
 ${guideQuestions(t,[
  [t('ChatGPT Plus 有年付吗？','Does ChatGPT Plus have annual billing?'),t('没有。Plus 按月付费，不支持年付或预付多月；Claude Pro 年付 200 美元。','No. Plus is monthly only with no annual or prepaid option; Claude Pro is $200/yr annual.')],
  [t('哪个额度更多？','Which has higher limits?'),t('官方都不公布固定条数，无法直接比。Plus 的 Instant 文本不扣额度，轻聊天更耐用；重编程两家都会撞周上限。','Neither publishes fixed counts, so there is no direct comparison. Plus Instant text does not count, which stretches light chat; heavy coding hits the weekly cap on both.')],
  [t('能两个都订吗？','Should I pay for both?'),t('常见做法是一家 20 美元主力，另一家用低价档（ChatGPT Go 8 美元）或 API 按量补，避免双份 20 美元。','A common setup is one $20 main plan plus the other provider’s entry tier (ChatGPT Go $8) or API overflow, instead of two $20 plans.')]])}`
}
function geminiGuide({lang:t,prefix}){
 const rows=[
  [t('低价档','Entry tier'),t('AI Plus $4.99/月，含 400 GB 存储','AI Plus $4.99/mo with 400 GB storage'),t('Go $8/月，可能显示广告','Go $8/mo, ads may appear')],
  [t('主力档','Main tier'),t('AI Pro $19.99/月，年付 $199.99/年，含 5 TB 存储','AI Pro $19.99/mo, $199.99/yr annual, 5 TB storage'),t('Plus $20/月，无年付','Plus $20/mo, no annual plan')],
  [t('高端档','Top tier'),t('AI Ultra $99.99 / $199.99，用量为 Pro 的 5 倍 / 20 倍','AI Ultra $99.99 / $199.99, 5x / 20x Pro usage'),t('Pro $100 / $200 / $500，周额度递增','Pro $100 / $200 / $500, rising weekly allowance')],
  [t('额度','Limits'),t('计算量额度，每 5 小时刷新直至周上限；普通聊天也计入','Compute allowance refreshing every 5 hours up to a weekly cap; ordinary chat counts too'),t('5 小时 + 每周双上限；Instant 文本不限量不扣额度','5-hour + weekly caps; Instant text is unlimited and does not count')],
  [t('视频','Video'),t('付费档含视频生成（Omni Flash）','Video generation on paid tiers (Omni Flash)'),t('无视频生成，图片含 GIF','No video generation; images include GIFs')],
  [t('上下文','Context'),t('AI Pro/Ultra 1M（官方）','1M on AI Pro/Ultra (official)'),t('聊天口径 Instant 约 54K、推理约 256K（媒体引定价页）','Chat surface ~54K Instant, ~256K reasoning (media citing pricing page)')],
  [t('生态','Ecosystem'),t('深度集成 Gmail、Docs、Drive','Deep Gmail, Docs and Drive integration'),t('独立助手广度、Codex 与深度研究','Broad standalone assistant, Codex and deep research')]]
 const table=rows.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')
 return `<section class="tg-copy"><h2>${t('价格阶梯对照','Price tiers side by side')}</h2>
 <p>${t('价格本站核查于 ','Prices verified by Aitown on ')}${planChecked}${t('，美元税前价。Google AI Plus 与 Ultra 的年付价官方未公布，不要按月价推算。完整对比见','; USD before tax. Google has not published annual prices for AI Plus or Ultra — do not extrapolate. Full comparison: ')}<a href="${prefix}subscriptions/">${t('订阅价格对比','subscription prices')}</a>${t('。','.')}</p>
 <table class="tg-rates"><thead><tr><th scope="col"></th><th scope="col">Gemini（Google AI）</th><th scope="col">ChatGPT</th></tr></thead><tbody>${table}</tbody></table></section>
 <section class="tg-copy"><h2>${t('Gemini 赢在哪','Where Gemini wins')}</h2>
 <p>${t('存储和视频。AI Pro 19.99 美元把 5 TB 云存储、Gmail/Docs 集成和视频生成打包，已经在用 Google 生态的人等于存储白送；AI Plus 4.99 美元是三家最低的付费门槛。1M 上下文读长文档也占优。代价是普通聊天也计入计算额度，没有 ChatGPT 那种不限量文本。','Storage and video. AI Pro at $19.99 bundles 5 TB of cloud storage, Gmail/Docs integration and video generation — effectively free storage if you already live in Google’s ecosystem; AI Plus at $4.99 is the cheapest paid entry of the three. The 1M context also wins for long documents. The trade-off: ordinary chat counts against the compute allowance, with no unlimited text tier.')}</p></section>
 <section class="tg-copy"><h2>${t('ChatGPT 赢在哪','Where ChatGPT wins')}</h2>
 <p>${t('助手广度和编程。Plus 含 Codex、深度研究、图片生成，Instant 文本聊天不限量，日常问答不用算额度。重编程看额度节奏：两家都是 5 小时加每周结构，临时重置与刷新时间见','Assistant breadth and coding. Plus includes Codex, deep research and image generation, and Instant text chat is unlimited so everyday questions need no budgeting. For heavy coding both use a 5-hour plus weekly structure; temporary resets and refresh times are on the ')}<a href="${prefix}usage-resets/">${t('额度重置页','usage resets page')}</a>${t('。只想低价试一家：Gemini 4.99 美元档给的模型与存储明显多于 ChatGPT Go 8 美元档。更多工具见',' page. For the cheapest trial, Gemini’s $4.99 tier gives notably more model and storage than ChatGPT Go at $8. More tools in the ')}<a href="${prefix}tools/">${t('AI 工具目录','AI tools directory')}</a>${t('，API 成本见','; API costs in the ')}<a href="${prefix}api-cost/">${t('API 成本计算器','API cost calculator')}</a>${t('。','.')}</p></section>
 ${guideQuestions(t,[
  [t('Gemini 和 ChatGPT 哪个便宜？','Which is cheaper, Gemini or ChatGPT?'),t('主力档接近：AI Pro 19.99 美元对 Plus 20 美元，AI Pro 年付 199.99 美元更省且含 5 TB 存储。低价档 Gemini 4.99 美元对 Go 8 美元，Gemini 更便宜。','Main tiers are close: AI Pro $19.99 vs Plus $20, with AI Pro annual at $199.99 plus 5 TB storage. At entry level Gemini $4.99 beats Go $8.')],
  [t('哪个能生成视频？','Which can generate video?'),t('Gemini 付费档含视频生成；ChatGPT 无视频生成，只有图片与 GIF。','Gemini paid tiers include video generation; ChatGPT has no video generation, only images and GIFs.')],
  [t('额度哪家更宽松？','Whose limits are looser?'),t('官方都不公布固定条数。ChatGPT Instant 文本不限量，轻聊天更宽松；Gemini 一切计入计算额度，但触限后可继续用 Flash-Lite 对话。','Neither publishes fixed counts. ChatGPT Instant text is unlimited, looser for light chat; Gemini counts everything, but Flash-Lite chat continues after you hit the cap.')]])}`
}
let capturedFaq=[],pendingFaq=[],deferFaq=false
function guideQuestions(t,rows){
 if(deferFaq){pendingFaq.push(...rows);return ''}
 capturedFaq=rows
 return `<section class="tg-faq"><h2>${t('常见问题','Common questions')}</h2>${rows.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`
}
function apiGuide({lang:t,en,d,locale}){
 const models=d.arena.models,standard={input:10000,output:1000,count:1000}
 const examples=providerExamples(models)
 const presets=[
  [t('短问答','Short Q&A'),800,180,10000],
  [t('代码审查','Code review'),10000,1000,1000],
  [t('长文分析','Long documents'),80000,4000,100],
  [t('翻译','Translation'),1500,1600,500]
 ]
 const fields=[t('每次输入 Token','Input tokens per call'),t('每次输出 Token','Output tokens per call'),t('请求次数','API calls')]
 const sample=models.find(m=>!m.tiers.length&&!m.timed&&!m.unsupported&&m.context>=1100&&(!m.max||m.max>=100))
 const calc=(m,work)=>markup(costAmount(textQuote(m,work,en).total))
 const bars=examples.map(m=>textQuote(m,standard,en))
 const max=Math.max(...bars.map(q=>q.total||0),1e-10)
 const chart=examples.map((m,j)=>`<div class="tg-bar" data-index="${models.indexOf(m)}"><span>${markup(m.name)}</span><div aria-hidden="true"><i style="width:${100*(bars[j].total||0)/max}%"></i></div><b>${markup(bars[j].error||costAmount(bars[j].total))}</b></div>`).join('')
 const rows=models.map((m,index)=>({m,index,...textQuote(m,standard,en)})).sort((a,b)=>(a.error?Infinity:a.total)-(b.error?Infinity:b.total)).map(({m,index,rate,total,error})=>{
  const tier=m.tiers.length?t('按输入量分档','Input tiers'):''
  const note=[tier,m.timed?t('分时价','Time pricing'):'',m.unsupported?t('另有计费项','Other fees'):''].filter(Boolean).join(' · ')
  return `<tr data-index="${index}"><th scope="row">${topicSource('https://openrouter.ai/'+m.id,m.name)}${note?'<small>'+note+'</small>':''}</th><td>${markup(costAmount(rate.input))}</td><td>${markup(costAmount(rate.output))}</td><td>${markup(error||costAmount(total))}</td></tr>`
 }).join('')
 const data=models.map(({input,output,context,max,tiers})=>({input,output,context,max,tiers}))
 const longModel=models.find(m=>m.tiers.length&&m.tiers.at(-1).min+100<=m.context)
 const threshold=longModel?.tiers.at(-1)?.min
 const longNote=longModel?`<p>${markup(longModel.name)} · ${t('每次输入达到 ','At ')}${threshold.toLocaleString('en-US')}${t(' 个 Token 时，按对应阶梯计算。每次输出 100 个 Token，单次费用约为 ',' input tokens per call, the long-input rate applies. With 100 output tokens, one call costs about ')}${calc(longModel,{input:threshold,output:100,count:1})}${t('。','.')}</p>`:''
 return `<section id="calculator" class="tg-panel tg-calc" data-models="${markup(JSON.stringify(data))}">
 <div class="tg-line"><h2>${t('用量试算','Estimate your bill')}</h2><span>${t('美元 · 文本调用','USD · Text calls')}</span></div>
 <div class="tg-presets" hidden>${presets.map(([caption,...numbers],j)=>`<button type="button" aria-pressed="${j===1}" data-values="${numbers.join(',')}">${caption}</button>`).join('')}</div>
 <div class="tg-fields">${Object.keys(standard).map((key,j)=>`<label>${fields[j]}<input disabled type="number" inputmode="numeric" min="1" max="${key==='count'?100000000:10000000}" step="1" required value="${standard[key]}" name="${key}"></label>`).join('')}</div>
 <noscript><p>${t('以下展示代码审查示例，开启 JavaScript 可修改用量。','The code review example is shown. Enable JavaScript to adjust usage.')}</p></noscript>
 <div id="cost-error" role="alert"></div><div class="tg-results" aria-live="polite" aria-atomic="true">${chart}</div>
 <div class="tg-line"><a href="#rates">${t('对比全部 ','Compare all ')}${models.length}${t(' 款模型',' models')}</a><a href="/?lang=${locale}#arena">${t('订阅与 API 快算','Subscriptions and quick estimate')}</a></div>
 </section>
 <section class="tg-copy"><h2>${t('100 万 Token 多少钱？','How much does one million tokens cost?')}</h2>
 <p>${t('输入和输出分别计费。把每次随请求发送的历史对话、系统提示和文件内容也计入输入。','Input and output have different rates. Count conversation history, system instructions and file text sent with each request as input.')}</p>
 <div class="tg-math">${t('总费用 =（输入量 × 输入单价 + 输出量 × 输出单价）× 请求次数 ÷ 1,000,000','Total = (input tokens × input rate + output tokens × output rate) × calls ÷ 1,000,000')}</div>
 ${sample?`<p>${markup(sample.name)} · ${t('每次输入 1,000、输出 100 个 Token，调用 1,000 次，共计 100 万输入和 10 万输出，预估 ','1,000 calls with 1,000 input and 100 output tokens each use one million input and 100,000 output tokens. Estimated cost is ')}${calc(sample,{input:1000,output:100,count:1000})}</p>`:''}${longNote}</section>
 <section id="rates"><div class="tg-line"><h2>${t('模型 API 价格对比','LLM API pricing comparison')}</h2><span>${topicSource('https://openrouter.ai/models','OpenRouter')}</span></div>
 <p>${t('输入和输出列为每百万 Token 的美元单价，末列是所填用量的总费用。改动输入量会同步切换已知阶梯。','Input and output are USD per million tokens. The last column estimates your full workload. Input rates and output rates reflect known tiers for the selected input size.')}</p>
 <table class="tg-rates"><thead><tr><th scope="col">${t('模型','Model')}</th><th scope="col">${t('输入','Input')}</th><th scope="col">${t('输出','Output')}</th><th scope="col">${t('预估总价','Total')}</th></tr></thead><tbody>${rows}</tbody></table></section>
 ${guideQuestions(t,[
  [t('每天调用一万次，月成本怎么算？','What do 10,000 calls a day cost per month?'),t('先选短问答示例，再把请求次数改为 300,000，即按 30 天估算。若每天输入长度不同，按任务拆分后相加。','Select Short Q&A and set calls to 300,000 for a 30-day month. For mixed traffic, price each workload separately and add the results.')],
  [t('为什么实际账单有差异？','Why might my invoice differ?'),t('本页采用 OpenRouter 快照。缓存读写、额外推理、工具、媒体、请求费与分时调整未计入。核账时请用实际路由的费率和账单用量。','These estimates use an OpenRouter snapshot. Cache reads and writes, extra reasoning, tools, media, per-request fees and time-based adjustments are excluded. Reconcile invoices against the actual route and billed usage.')],
  [t('已有聊天订阅，还要计算 API 吗？','Does my chat subscription cover these calls?'),t('这里计算的是 OpenRouter 文本调用，不扣除个人订阅权益。用其他平台时，先确认实际计费方和可用点数。','These estimates cover OpenRouter text calls without subtracting chat plan benefits. For a different platform, check who bills the request and which credits apply.')]
 ])}`
}
function subscriptionGuide({lang:t,locale,prefix,d,en}){
 const models=providerExamples(d.arena?.models||[])
 const work={input:10000,output:1000,count:1000}
 const costs=models.map(m=>({m,...textQuote(m,work,en)})).sort((x,y)=>(x.error?Infinity:x.total)-(y.error?Infinity:y.total)).map(({m,a,b,total,error})=>`<tr><th scope="row">${markup(m.name)}</th><td>${error?'—':markup(costAmount(a))}</td><td>${error?'—':markup(costAmount(b))}</td><td>${markup(error||costAmount(total))}</td></tr>`).join('')
 return `${renderPlans(en)}
 ${models.length?`<section class="tg-panel"><div class="tg-line"><h2>${t('API 调用成本','API costs for the same workload')}</h2><a href="${prefix}api-cost/">${t('修改用量试算','Calculate your costs')}</a></div>
 <p>${t('假设每次输入 10,000、输出 1,000 个 Token，调用 1,000 次。下表是这批请求的费用明细，单位为美元。','For 1,000 calls with 10,000 input and 1,000 output tokens each, these are the total charges in USD for the entire workload.')}</p>
 <table class="tg-rates"><thead><tr><th scope="col">${t('模型','Model')}</th><th scope="col">${t('输入费','Input')}</th><th scope="col">${t('输出费','Output')}</th><th scope="col">${t('合计','Total')}</th></tr></thead><tbody>${costs}</tbody></table>
 <p class="tg-note">${topicSource('https://openrouter.ai/models','OpenRouter')} · ${markup(fmtStamp(d.arena.asof,en))} · ${t('仅文本。未含缓存、工具和额外推理费用。','Text only. Excludes caching, tools and extra reasoning.')}</p></section>`:''}
 <section class="tg-copy"><details id="subscription-or-api"><summary>${t('选聊天订阅，还是按调用付费？','When does a subscription make sense?')}</summary>
 <p>${t('每天在网页里读文件、写稿或编程，先核对常用功能和额度窗口。若要把模型接到自己的程序里，例如每天自动翻译 500 条商品描述，先抽取一批请求，记录平均输入和输出量，再按每月 15,000 次估算。','If you work in a chat app, check the features you need and how often its limits renew. For a program that translates 500 product descriptions per day, sample the token counts first. Then price 15,000 calls for a 30-day month.')}</p>
 <p>${t('例如，ChatGPT Plus 的月费不包含 OpenAI API 费用。若两种服务都用，预算应分别列出订阅费和接口费。','For example, ChatGPT Plus and the OpenAI API are billed separately. If you use both, budget for the plan and the API workload separately.')}</p></details></section>
 ${guideQuestions(t,[
  [t('价格相近，额度也一样吗？','Do similar prices mean similar limits?'),t('不同服务对长对话、文件、编程工具和周用量的计算方式不同。优先确认最常用的任务是否计入共享额度。','Long conversations, files, coding tools and weekly caps vary across providers. Check which of your usual tasks share an allowance.')+' <a href="'+prefix+'usage-resets/">'+t('对照刷新规则','Check reset windows')+'</a>'],
  [t('如何订阅或续费？','How do I subscribe or renew?'),t('使用上面的官网链接，在服务商的网站确认地区、账号、续费周期和最终价格。Aitown 不接收付款信息。','Use the official links above. Confirm your account, region, renewal terms and final price with the provider. Aitown does not collect payment details.')],
  [t('如何比较其他 API 模型？','How can I compare more API models?'),'<a href="/?lang='+locale+'#api">'+t('打开完整模型对比','Open the full model comparison')+'</a> '+t('可同时查看上下文、输入输出单价和预计总价。','to compare context limits, token prices and total estimates.')]
 ])}
 <details id="plan-references"><summary>${t('套餐定价依据','Plan references')}</summary><div class="tg-sources">${Object.values(planBook.brands).map(([brand,url])=>topicSource(url,brand)).join('')}${topicSource(planBook.sources.one,'Google One')}${topicSource(planBook.sources.pro,'ChatGPT Pro')}${topicSource(planBook.sources.x,'The X Subscription')}</div></details>`
}
function loadTracker(){
 try{
  const raw=files['/reset-tracker-history.json']?.[1]
  const parsed=raw?JSON.parse(raw):null
  if(parsed&&typeof parsed.coverage==='object'&&parsed.coverage&&Array.isArray(parsed.records))return parsed
 }catch{}
 return {coverage:{},records:[],upcoming:[],supplementLinks:{},directory:{error:'missing'},when:{error:'missing'},missing:true}
}
function resetGuide({lang:t,i,locale,d}){
 const events=[...new Map(JSON.parse(files['/reset-news.json'][1]).map(r=>[r.id,r])).values()]
 const tracker=loadTracker()
 const now=Date.now()
 const china=s=>s.length===10?s:new Date(Date.parse(s)+28800000).toISOString().slice(0,16).replace('T',' ')
 const kinds={manual:t('手动重置','Manual reset'),auto:t('自动重置','Automatic reset'),notice:t('预告','Announcement'),boost:t('临时加量','Promotion'),change:t('规则调整','Rule change')}
 const rules=renewalRules(t)
 const ruleList=rules.map(([name,copy,url])=>`<section class="tg-rule"><h3>${markup(name)}</h3><p>${markup(copy)}</p>${topicSource(url,t('官方规则','Official guidance'))}</section>`).join('')
 const stateText=(r,state)=>state==='past'?(r.archived&&!r.expired&&!r.end?t('已归档','Archived'):t('已过期','Expired')):state==='soon'?t('预告待确认','Pending confirmation'):kinds[r.kind]
 function entry(r){
  const status=resetState(r,now)
  r=resetDisplay(r,status)
  const guide=resetReadingPath(d.news,r,locale)
  const stamp=quotaStamp(r,locale)
  const bounds=[r.start?t('开始 ','Starts ')+china(r.start):'',r.end&&!r.approx?t('结束 ','Ends ')+china(r.end):''].filter(Boolean)
  const refs=roundFacts[r.id]?[]:[topicSource(r.url,t('原文','Original source'))]
  if(r.id==='google-antigravity-gemini-dec28-2026')refs.push(topicSource('https://x.com/rodydavis/status/2137659071079829785','Rody Davis'))
  const trackerRow=tracker.records.find(row=>row.url===r.url)
  if(trackerRow){
   refs.push(topicSource(trackerRow.site,t('维护记录','Tracker record')))
  }
  const sourceId=r.url?.match(/\/status\/(\d+)/)?.[1]
  const crossCheck=sourceId&&tracker.supplementLinks?.['x:'+sourceId]
  if(crossCheck)refs.push(topicSource(crossCheck,'When AI Reset'))
  if(r.progress?.url)refs.push(topicSource(r.progress.url,r.id.endsWith('round-2')?t('延迟更新','Delay update'):t('第三方执行观测','Independent execution observation')))
  if(r.announcement?.url&&r.announcement.url!==r.url)refs.push(topicSource(r.announcement.url,t('最初预告','Initial forecast')))
  if(guide)refs.push('<a class="tg-link" href="'+markup(guide)+'">'+(r.phase?t('回顾第二轮 Plus 重置','Earlier Plus reset in round two'):t('查看资格与算例','Eligibility and examples'))+'</a>')
  // A newer lead post can retain an older reply in the source feed.
  const replyLabel=Date.parse(r.followUp?.date)<Date.parse(r.date)
   ?t('此前回复','Earlier reply')+' · '+quotaPT(r.followUp.date,locale)+' / '+quotaBJ(r.followUp.date,locale)
   :t('后续说明','Follow-up')
  for(const [href,label] of [[r.estimate?.url,t('预告时间依据','Original target')],[r.followUp?.url,replyLabel],[r.identity,t('身份依据','Role')],[r.guide,t('官方指南','Official guide')]]){
   if(href&&href!==r.url&&!(r.id.endsWith('daily')&&href===r.estimate?.url))refs.push(topicSource(href,label))
  }
  return `<details class="tg-event ${status}" id="${markup(r.id)}"><summary>
  <span class="tg-event-meta"><b>${markup(r.phase?.[i]||stateText(r,status))}</b>${markup(r.brand)} · <time datetime="${markup(r.date)}">${markup(stamp)}</time></span>
  <strong>${markup(r.title[i])}</strong>${bounds.length?'<small>'+markup(bounds.join(' · '))+'</small>':''}</summary>
  ${quotaDetails(r,locale,markup)}${resetTimeline(r,locale,markup)}<p>${markup(r.tip[i])}</p>
  <div class="tg-sources">${r.source==='leader'?markup(r.author)+' · '+markup(r.role[i]):t('官方公告','Official announcement')}${refs.join('')}</div></details>`
 }
 const sorted=events.sort(quotaOrder)
 const recent=sorted.filter(r=>resetState(r,now)!=='past')
 const history=sorted
 const companyFor=brand=>brand.startsWith('Google')?'Google':brand==='Claude'?'Anthropic':brand==='Grok Bot'?'xAI':brand
 const existing=new Set(events.map(r=>r.url))
 const localGrant='tracker-claude-anthropic-2026-12-21-holiday-reset'
 const tracked=[...new Map(tracker.records.map(r=>[r.id,r])).values()].filter(r=>r.id!==localGrant&&(!existing.has(r.url)||!r.url?.includes('/status/')))
 const order=[...new Set(['OpenAI','Google','Anthropic','xAI',...Object.values(tracker.coverage).map(r=>r.company),...history.map(r=>companyFor(r.brand)),...tracked.map(r=>r.company)])]
 const checked=value=>value?t(quotaPT(value,'zh'),quotaPT(value,'en')):t('未核实','Unavailable')
 const trackerCalendarIds=new Set(['tracker-kimi-kimi-weibo-5290613022657831','tracker-grok-2119871982946971659'])
 const datedCompanies=new Set([
  ...events.filter(r=>r.calendar||['codex-tibo-dec19','openai-tibo-christmas-2026','openai-tibo-christmas-2026-round-2','openai-tibo-christmas-2026-daily'].includes(r.id)).map(r=>companyFor(r.brand)),
  ...tracked.filter(r=>trackerCalendarIds.has(r.id)).map(r=>r.company),
  ...(tracker.upcoming||[]).map(u=>Object.values(tracker.coverage).find(c=>c.site===u.site)?.company).filter(Boolean)
 ])
 const hasUpcoming=Boolean(tracker.upcoming?.length||recent.some(r=>r.calendar?.status==='announced'))
 const trackerStatus=r=>r.kind==='policy'?t('规则或政策','Policy or rules'):
  r.type==='banked'?t('重置资格记录','Reset grant reported'):
  r.verification==='curated'?t('追踪源收录的重置','Reset listed by tracker'):
  t('追踪源暂定记录','Provisional tracker record')
 const trackedEntry=r=>{
  const isNov24Conflict=r.id==='tracker-codex-2125299248782778588'
  const conflictNote=isNov24Conflict?' '+t('到期日核对：OpenAI 官方帮助页载明 11 月 24 日 Business 赠送自各账户收到起 7 天过期（未设统一到期日）；SI 追踪源将同帖 Fast 模式截止日 Dec 31 误标为重置截止，此处不写死到期日。','Expiry check: OpenAI Help states the Nov 24 Business grant expired 7 days after being added to each eligible account (no single fixed date); SI Resets misapplied the Dec 31 Fast mode end date from the same post, so no fixed expiry date is shown here.'):''
  const expiryLine=!isNov24Conflict&&r.usableUntil?'<p>'+t('使用截止 ','Use by ')+markup(r.usableUntil.length===10?r.usableUntil:checked(r.usableUntil))+'</p>':''
  return `<details class="tg-event" id="${markup(r.id)}"><summary><span class="tg-event-meta"><b>${trackerStatus(r)}</b><time datetime="${markup(r.reported)}">${markup(r.reported.length===10?r.reported:checked(r.reported)+' / '+china(r.reported)+' '+t('北京时间','Beijing time'))}</time></span><strong>${markup(r.product)}</strong></summary>
 <p>${t('上方为来源记录时间。执行、适用范围与个人领取情况请查原文。','The date above is the source record time. See the original for execution, eligibility and individual redemption.')}${conflictNote}</p>
 ${expiryLine}
 <div class="tg-sources">${r.url?topicSource(r.url,t('原文及适用范围','Original source and eligibility')):''}${topicSource(r.site,t('追踪记录','Tracker history'))}${r.supplement?topicSource(r.supplement,'When AI Reset'):''}</div></details>`
 }
 const groupList=order.map(company=>{
  const coverage=Object.values(tracker.coverage).find(c=>c.company===company)
  const local=history.filter(r=>companyFor(r.brand)===company)
  const evidence=tracked.filter(r=>r.company===company).sort((a,b)=>Date.parse(b.reported)-Date.parse(a.reported))
  const product=r=>r.product||(/codex|tibo/.test(r.id)?'Codex':company==='OpenAI'?'ChatGPT':r.brand)
  const category=r=>r.kind==='manual'||r.type==='banked'?t('手动领取','Manual claims'):
   ['notice','auto','reset'].includes(r.kind)?t('临时重置','Temporary resets'):t('规则与加量','Rules and boosts')
  const buckets=new Map()
  for(const r of [...local,...evidence]){
   const key=product(r)+' · '+category(r)
   if(!buckets.has(key))buckets.set(key,{notices:[],records:[]})
   buckets.get(key)[r.reported?'records':'notices'].push(r)
  }
  const sections=[...buckets].map(([label,{notices,records}])=>{
   const months=new Map()
   for(const r of records){
    const month=quotaDay({date:r.reported}).slice(0,7)
    if(!months.has(month))months.set(month,[])
    months.get(month).push(r)
   }
   const older=[...months].map(([month,rows])=>'<details class="rc-month"><summary>'+month+' · '+t('追踪记录','Tracker records')+' ('+rows.length+')</summary>'+rows.map(trackedEntry).join('')+'</details>').join('')
   return '<details class="rc-product"'+(notices.some(r=>roundFacts[r.id])?' open':'')+'><summary>'+markup(label)+'</summary>'+notices.map(entry).join('')+older+'</details>'
  }).join('')
  const stale=coverage?.checkedAt&&now-Date.parse(coverage.checkedAt)>86400000
  const freshness=coverage?.error||stale?t('历史追踪记录','Historical tracker records'):
   coverage?.checkedAt?t('接口最近获取 ','API last fetched ')+checked(coverage.checkedAt):t('来源尚未获取','Source has not been fetched')
  const calNote=datedCompanies.has(company)?'':' · '+t('无月历日期，仅历史记录','No calendar dates · archive only')
  return `<details class="tg-event quota-company"${company==='OpenAI'||company==='Google'?' open':''}><summary><strong>${markup(company)} · ${local.length} ${t('公告','notices')} · ${evidence.length} ${t('追踪记录','tracker records')}</strong><small>${markup(freshness+calNote)}</small></summary>${sections}</details>`
 }).join('')
 const missingNotice=tracker.missing?`<p class="tg-note">${t('追踪源快照缺失或不可读，当前仅显示本站归档记录。','Tracker snapshot missing or unreadable; showing site archive records only.')}</p>`:''
 const attribution=`<p>${t('历史数据改编自','History data adapted from')} ${topicSource('https://si-resets.com/','SI Resets')} ${topicSource('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')} · ${t('补充核对','Cross-check')} ${topicSource('https://whenaireset.com/','When AI Reset')} · ${t('目录生成','Directory generated')} ${markup(checked(tracker.directory?.generatedAt))} · ${t('补充源数据更新','Supplement data updated')} ${markup(checked(tracker.when?.updatedAt))}${tracker.when?.error||!tracker.when?.checkedAt||now-Date.parse(tracker.when.checkedAt)>86400000?'':''}</p>`
 const upcomingBanner=hasUpcoming?'':t('当前无已核实预告。','No verified upcoming announcements.')
 return `<reset-calendar lang="${locale}"><h2>${t('额度重置月历（太平洋时间）','Usage reset calendar (Pacific Time)')}</h2><p>${t('圣诞五轮已全部落地（12 月 25–29 日）。最新：Tibo 12 月 31 日预告 1 月 1 日还有一轮。','All five Christmas rounds landed Dec 25–29. Latest: Tibo signaled one more round on Jan 1.')}</p>${['daily','round-4','round-5'].map((suffix,n)=>'<a href="#openai-tibo-christmas-2026-'+suffix+'">Codex 12/'+(27+n)+' PT</a>').join(' · ')}</reset-calendar>
 ${announcementStream(locale,markup,now)}
 <details class="archive-fold"><summary>${t('历史记录、规则与来源','History, rules and sources')}</summary><div class="tg-line tg-jump"><a href="#windows">${t('各家规则','Reset windows')}</a><a href="#updates">${t('近期公告','Recent notices')} · ${recent.length}</a><a href="#archive">${t('历史记录','Archive')} · ${history.length} ${t('公告','notices')}</a><a href="/?lang=${locale}#resets">${t('按厂商筛选','Filter by provider')}</a></div>
 <section id="archive"><h2>${t('按厂商查额度变动记录','Usage limit history by provider')}</h2><p>${t('第三方 RESET 表示追踪站记录到变化。个人能否使用，请查看账户用量。','RESET is a tracker label. Check your account to see whether you can use the service.')}</p>${missingNotice}${attribution}<p>${t('包括临时重置、领取资格和变更记录。未明确事件日期的记录仅列于此。','Includes temporary resets, claim grants and changes. Entries with no specific event date appear here.')} ${upcomingBanner}</p>${groupList}${checkedPostLinks(locale,markup)}</section>
 <section id="updates"><h2>${t('临时重置与限时活动','Temporary resets and limited-time offers')}</h2><ul>${recent.map(r=>'<li><a href="#'+markup(r.id)+'">'+markup(resetDisplay(r,resetState(r,now)).title[i])+'</a></li>').join('')}</ul></section>
 ${quotaOverview(locale,events,now)}
 <section id="windows"><h2>${t('常规额度多久刷新？','How often do regular limits refresh?')}</h2><div class="tg-rules">${ruleList}</div>
 <p class="tg-note">${t('同一账户可能同时受多个限制。即便五小时窗口已刷新，周额度用完仍可能无法继续。具体时间以账户用量页为准。','Several limits may apply at once. A five-hour refresh may leave a weekly cap in place. Your account usage page gives the applicable reset time.')}</p></section>
 ${guideQuestions(t,[
  [t('Claude Code 提示达到上限，五小时后就能用吗？','Does Claude Code always unlock after five hours?'),t('先在用量页看会话和周额度分别剩多少。如果两项都耗尽，较早刷新的窗口恢复后仍可能受另一项限制。','Check the session and weekly meters separately. If both are exhausted, the other limit may still apply after the first one resets.')],
  [t('Codex 临时重置会改变常规刷新时间吗？','Does a Codex grant change my usual reset time?'),t('请核对该次公告的适用账户和有效期。单次恢复记录无法预测下次发放时间，常规刷新以账户显示为准。','Check eligibility and expiry in the specific announcement. A one-time grant cannot predict the next one. Use the schedule shown in your account.')],
  [t('活动加量会清空已用额度吗？','Does a boost erase prior usage?'),t('提高上限、减少新请求的用量消耗和清空已用额度是不同操作。若公告要求手动领取，先核对账户里的领取按钮和截止时间。','A higher cap, lower usage per request and a reset have different effects. If a claim is required, check for a claim button and deadline in your account.')]
 ])}</details>`
}
