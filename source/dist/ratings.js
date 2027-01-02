// Arena Text, 2026-12-28. Global rank, model, lab, license, score, rank spread, source.
const textRatings=[
[1,"GPT-6.3 Astra (Max)","OpenAI","Proprietary","1,551± 10","1 – 1","https://arena.ai/leaderboard/chat/text/models/gpt-6.3-astra-max-uaqj"],
[2,"Gemini 4 Carbon (High)","Google","Proprietary","1,531± 6","2 – 3","https://arena.ai/leaderboard/chat/text/models/gemini-4-carbon-high-pzpi"],
[3,"Gemini 4 Argon (High)","Google","Proprietary","1,523± 5","2 – 4","https://arena.ai/leaderboard/chat/text/models/gemini-4-argon-high-0p8w"],
[4,"Gemini 4 Neon (xHigh)","Google","Proprietary","1,519± 6","3 – 5","https://arena.ai/leaderboard/chat/text/models/gemini-4-neon-xhigh-m0ck"],
[5,"Muse Wonder (Max)","Meta","Proprietary","1,514± 5","4 – 6","https://arena.ai/leaderboard/chat/text/models/muse-wonder-max-j0hb"],
[6,"Claude Fable 5 (High)","Anthropic","Proprietary","1,504± 4","6 – 17","https://arena.ai/leaderboard/chat/text/models/claude-fable-5-high-vm2k"],
[7,"Claude Fable 5.2 (Max)","Anthropic","Proprietary","1,504± 7","5 – 20","https://arena.ai/leaderboard/chat/text/models/claude-fable-5.2-max-n8f7"],
[8,"Claude Opus 5.5 (High)","Anthropic","Proprietary","1,503± 5","6 – 19","https://arena.ai/leaderboard/chat/text/models/claude-opus-5.5-high-kmtk"],
[9,"Claude Opus 4.6 (High)","Anthropic","Proprietary","1,503± 3","6 – 17","https://arena.ai/leaderboard/chat/text/models/claude-opus-4.6-high-3xmo"],
[10,"Claude Opus 4.7 (High)","Anthropic","Proprietary","1,501± 4","6 – 20","https://arena.ai/leaderboard/chat/text/models/claude-opus-4.7-high-7fkd"],
[11,"Claude Fable 5.1 (Max)","Anthropic","Proprietary","1,500± 5","6 – 22","https://arena.ai/leaderboard/chat/text/models/claude-fable-5.1-max-nmbu"],
[12,"Gemini 4 Hydrogen (xHigh)","Google","Proprietary","1,498± 6","6 – 25","https://arena.ai/leaderboard/chat/text"],
[13,"Gemini 3.8 Flash (High)","Google","Proprietary","1,498± 3","6 – 23","https://arena.ai/leaderboard/chat/text/models/gemini-3.8-flash-high-7fs6"],
[14,"Muse Spark 1.3 (Max)","Meta","Proprietary","1,498± 4","6 – 23","https://arena.ai/leaderboard/chat/text/models/muse-spark-1.3-max-nudd"],
[15,"Gemini Helium (xHigh)","Google","Proprietary","1,496± 10","6 – 34","https://arena.ai/leaderboard/chat/text/models/gemini-helium-xhigh-u26j"],
[37,"MiMo-V2.6-Pro","Xiaomi","MIT","1,481± 10","17 – 61","https://arena.ai/leaderboard/chat/text/models/mimo-v2.6-pro-5kse"],
[43,"Muse Ember 1.0 (Max)","Meta","Proprietary","1,475± 6","29 – 66","https://arena.ai/leaderboard/chat/text/models/muse-ember-1.0-max-uv1c"],
[75,"DeepSeek-V4-Pro","DeepSeek","MIT","1,458± 4","62 – 95","https://arena.ai/leaderboard/chat/text/models/deepseek-v4-pro-37lx"],
[90,"Gemma 4 31B","Google","Apache 2.0","1,452± 7","67 – 112","https://arena.ai/leaderboard/chat/text/models/gemma-4-31b-we23"],
[92,"MiMo-V2.6-Flash","Xiaomi","MIT","1,450± 4","75 – 109","https://arena.ai/leaderboard/chat/text/models/mimo-v2.6-flash-u5nc"],
[119,"DeepSeek-V4-Flash","DeepSeek","MIT","1,436± 4","103 – 137","https://arena.ai/leaderboard/chat/text/models/deepseek-v4-flash-utv1"],
[122,"Qwen3.8-27B","Alibaba","Apache 2.0","1,435± 4","104 – 138","https://arena.ai/leaderboard/chat/text/models/qwen3.8-27b-at81"],
[304,"Granite 4.1 8B","IBM","Apache 2.0","1,304± 10","282 – 318","https://arena.ai/leaderboard/chat/text/models/granite-4.1-8b-6pkw"]
]
let ratingView=location.hash==='#models/downloads'?'hf':'all',boardExpanded=false
// API reference prices from the OpenRouter snapshot in the arena catalogue.
// Exact normalized-name matches only: a different version must never inherit a price.
const priceKey=name=>String(name||'').replace(/\([^)]*\)/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const priceCatalogue=()=>d.arena?.models?.length?d.arena:window.ARENA_SEED
let priceIndex=null
function priceFor(name){
 const cat=priceCatalogue();if(!cat?.models?.length)return null
 if(!priceIndex||priceIndex.asof!==cat.asof){
  const map=new Map()
  for(const m of cat.models){map.set(priceKey(m.name),m);map.set(priceKey(String(m.id||'').split('/')[1]),m)}
  priceIndex={asof:cat.asof,map}
 }
 return priceIndex.map.get(priceKey(String(name||'').split('/').at(-1)))||null
}
const priceDate=()=>String(priceCatalogue()?.asof||'').slice(0,10)
const pricePair=m=>costAmount(m.input)+' / '+costAmount(m.output)
function priceCell(name){
 const m=priceFor(name)
 if(m)return `<span class="rated-price" title="${t('输入 / 输出 · 美元/百万 Token','Input / output · USD per 1M tokens')}">${pricePair(m)}<small>${t('输入/输出 $/1M','in/out $/1M')}</small></span>`
 return `<span class="rated-price none"><a href="/${t('zh','en')}/api-cost/">${t('查 API 价','API prices')} →</a><small>${t('暂无参考价','No reference price')}</small></span>`
}
const priceNote=()=>'<p class="desk-meta price-note">'+t('API 参考价为输入/输出美元单价（$/百万 Token），来自 OpenRouter 快照（'+priceDate()+'）。未收录的模型可到 ','API reference prices are input/output USD per 1M tokens from the OpenRouter snapshot ('+priceDate()+'). For models without a price, see the ')+'<a href="/'+t('zh','en')+'/api-cost/">'+t('API 成本页','API cost page')+'</a>'+t(' 查全部单价与用量试算。',' for all rates and a cost calculator.')+'</p>'
const boardRows=rows=>boardExpanded?rows:rows.slice(0,10)
const labBadge=lab=>{const ini=String(lab||'?').replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase()||'?';let h=0;for(const c of String(lab))h=(h*31+c.charCodeAt(0))%360;return `<span class="lab-badge" style="--hue:${h}" aria-hidden="true">${esc(ini)}</span>`}
const modelIntro=(name,lab,open,kind)=>t(lab+' 的'+kind+'模型'+(open?'，开放权重可下载自部署，点原站看权重、许可与用法':'，通过官方产品或 API 使用')+'。',lab+' '+kind+' model'+(open?'; open weights for self-hosting — see the original site for weights, licence and usage':', available via the official product or API')+'.')
const boardMore=total=>total>10?`<button class="more board-more" data-expand-board="1" aria-expanded="${boardExpanded}">${boardExpanded?t('收起，只看前 10','Show top 10 only'):t('展开全部 '+total+' 款','Show all '+total)}</button>`:''
function ratingTabs(){
 return deskTabs('rating',[['all',t('总榜','Overall')],['closed',t('闭源榜','Closed')],['open',t('开源榜','Open')],['hf',t('下载趋势','HF trends')]],ratingView)
}
function inRatingView(open){
 return ratingView==='all'||ratingView===(open?'open':'closed')
}
function textBoard(){
 const list=textRatings.filter(r=>inRatingView(r[3]!=='Proprietary'))
 return `<section class="box ratings text-ratings"><div class="desk-top"><h2>${t('大模型 · 文本对话','Language models · Chat')}</h2>${external('https://arena.ai/leaderboard/chat/text','Arena ↗')}</div>
 <p class="desk-meta">${t('2026-12-28 · 选录 23 款模型，按匿名对战偏好分排序。保留原榜名次，开源按 MIT 或 Apache 2.0 许可筛选。分差较小时可展开查看排名区间。','Dec 28, 2026 · 23 selected models by blind chat preference. Original ranks shown. Open includes MIT and Apache 2.0. Expand to compare rank ranges.')}</p>
 <div class="rated-head" aria-hidden="true"><span>${t('名次','Rank')}</span><span>${t('模型','Model')}</span><span>${t('API 参考价','API reference price')}</span><span>${t('评分','Score')}</span><span></span></div>
 ${boardRows(list).map(([rank,name,lab,license,score,range,url])=>`<details><summary><b>#${rank}</b><span class="rated-name">${labBadge(lab)}<span>${esc(name)}<small>${esc(lab)} · ${license==='Proprietary'?t('闭源','Closed'):esc(license)}</small></span></span>${priceCell(name)}<strong>${score.replace('±',' ±')}</strong></summary><div>${modelIntro(name,lab,license!=='Proprietary',t('文本对话','chat'))} ${t('原榜排名区间','Rank range')} ${range} · ${(()=>{const m=priceFor(name);return m?t('API 参考价 输入 ','API reference price: input ')+costAmount(m.input)+t(' / 输出 ',' / output ')+costAmount(m.output)+t('（$/百万 Token，OpenRouter 快照 ',' (USD per 1M tokens, OpenRouter snapshot ')+t('）· ',') · ')+external('https://openrouter.ai/'+m.id,'OpenRouter'):t('暂无 API 参考价，','No API reference price yet. ')+'<a href="/'+t('zh','en')+'/api-cost/">'+t('到 API 成本页查全部单价','See all rates on the API cost page')+'</a>'})()} · ${external(url,license==='Proprietary'?t('模型评分详情','Score details'):t('去原站看模型','Open original model page'))}</div></details>`).join('')}${boardMore(list.length)}${priceNote()}</section>`
}
const mediaSources={
 video:['video/leaderboard/text-to-video','video/leaderboard/image-to-video'],
 'text-to-image':['image/leaderboard/text-to-image'],
 'text-to-speech':['text-to-speech/leaderboard/provider-voice'],
 'automatic-speech-recognition':['speech-to-text/non-streaming?error-rate=word-error-rate'],
 'text-to-audio':['music/leaderboard/instrumental']
}
function mediaName(name,lab,open){
 return `<span class="rated-name">${labBadge(lab)}<span>${esc(name)}<small>${esc(lab)} · ${open?t('开放权重','Open weights'):t('闭源','Closed')}</small></span></span>`
}
// Both source boards use Kling 3.0 1080p (Pro) as the 1000-point anchor.
// Rank before filtering. Equal scores share a place and incomplete pairs stay unranked.
function sampleRanks(rows,ascending=false){
 const sorted=rows.filter(r=>r.score!==null).sort((a,b)=>ascending?a.score-b.score:b.score-a.score)
 let rank=0
 return sorted.map((r,i)=>{
  if(!i||r.score!==sorted[i-1].score)rank=i+1
  return {...r,rank}
 })
}
function videoScores(){
 const data=mediaRatings.video.map(([name,lab,open,text,image])=>({
  name,lab,open,text,image,score:text&&image?(text[1]+image[1])/2:null
 }))
 return [...sampleRanks(data),...data.filter(r=>r.score===null)]
}
function videoRows(){
 const rows=videoScores().filter(r=>inRatingView(r.open))
 const textLabel=t('文生','Text'),imageLabel=t('图生','Image')
 const cell=(label,part)=>`<span class="component"><small>${label}</small>${part?num(part[1]):'—'}</span>`
 const breakdown=(label,part)=>part?`<span>${label} · #${part[0]} · ${num(part[1])} ± ${part[2]} · ${t('排名区间','Rank range')} ${part[3]}</span>`:''
 return rows.map(r=>`<details class="video-result"><summary>
 <b>${r.rank?'#'+r.rank:'—'}</b>${mediaName(r.name,r.lab,r.open)}
 ${cell(textLabel,r.text)}${cell(imageLabel,r.image)}
 <strong><small>${t('综合','Average')}</small>${r.score===null?t('单项','N/A'):num(r.score)}</strong>
 </summary><div>${modelIntro(r.name,r.lab,r.open,t('视频生成','video generation'))} ${breakdown(t('文生视频','Text to video'),r.text)}${breakdown(t('图生视频','Image to video'),r.image)}</div></details>`)
}
function speechRecognitionRows(cat=''){
 const rows=mediaRatings['automatic-speech-recognition'].map(([name,lab,open,score,speed])=>({name,lab,open,score,speed}))
 return sampleRanks(rows,true).filter(r=>inRatingView(r.open)).map(r=>`<details>
 <summary><b>#${r.rank}</b>${mediaName(r.name,r.lab,r.open)}${cat?'<small>'+cat+'</small>':''}<strong>${r.score.toFixed(2)}%</strong></summary>
 <div>${modelIntro(r.name,r.lab,r.open,t('语音转文字','speech-to-text'))} ${t('每秒可转写的音频时长（中位数）','Audio transcribed per second (median)')} · ${r.speed} ${t('秒','seconds')}</div></details>`)
}
function preferenceRows(task,cat=''){
 return mediaRatings[task].filter(r=>inRatingView(r[3])).map(([rank,name,lab,open,elo,margin,range,samples])=>`<details>
 <summary><b>#${rank}</b>${mediaName(name,lab,open)}${cat?'<small>'+cat+'</small>':''}<strong>${num(elo)}${margin?' ± '+margin:''}</strong></summary>
 <div>${modelIntro(name,lab,open,task==='text-to-image'?t('图像生成','image generation'):task==='text-to-speech'?t('语音合成','speech synthesis'):t('音乐生成','music generation'))} ${t('原榜排名区间','Rank range')} ${range} · ${t('样本数','Samples')} ${num(samples)}${margin?'':t(' · 基准模型',' · Anchor model')}</div></details>`)
}
function ratingBoard(task){
 if(task==='llm')return textBoard()
 if(task==='audio'){
  const groups=[
   preferenceRows('text-to-speech',t('语音合成','Speech synthesis')),
   speechRecognitionRows(t('语音转文字','Speech to text')),
   preferenceRows('text-to-audio',t('音乐生成','Music generation'))]
  const rows=boardExpanded?groups.flat():groups.flatMap(g=>g.slice(0,4))
  const total=groups.reduce((n,g)=>n+g.length,0)
  return `<section class="box ratings"><div class="desk-top"><h2>${t('语音模型','Speech models')}</h2><div class="rating-sources">${external('https://artificialanalysis.ai/','Artificial Analysis')}</div></div>
 <p class="desk-meta">2026-12-31 · ${t('选录 ','Sample of ')}${total}${t(' 款，含语音合成、语音转文字与音乐生成，每条标注所属类别；不同类别指标不同，不跨类比较名次。开源榜按开放权重收录，商用须核对许可。',' models across synthesis, transcription and music; each listing states its category and ranks are not compared across categories. Open means weights are available. Check commercial terms.')}</p>
 ${rows.join('')}${boardMore(total)}</section>`
 }
 const video=task==='video',asr=task==='automatic-speech-recognition'
 const labels={
  video:t('视频生成 · 综合榜','Video generation · Combined'),
  'text-to-speech':t('语音合成 · 原生音色','Speech synthesis · Native voices'),
  'automatic-speech-recognition':t('语音转文字 · 词错率','Transcription · Word error rate'),
  'text-to-image':t('图像生成 · 文生图','Image generation · Text to image'),
  'text-to-audio':t('音乐生成 · 纯音乐','Music generation · Instrumental')
 }
 const source=mediaSources[task].map((path,i)=>external('https://artificialanalysis.ai/'+path,video?[t('文生来源','Text source'),t('图生来源','Image source')][i]:'Artificial Analysis')).join(' ')
 const method=video?t('Aitown 将文生、图生两项有声视频盲测 Elo 各计 50%。单项成绩列在末尾，不参与综合排名。','Aitown averages text and image Elo equally for videos with sound. Single-task results appear last without a combined rank.'):
  asr?t('按非流式转写的词错率排序，越低越好。名次仅限所选样本，同一模型的不同服务商可能表现不同。','Lower non-streaming word error rates rank higher in this sample. Results can vary by provider.'):
  t('按盲测偏好分 Elo 排序，保留原榜名次。展开查看排名区间和样本数。','Ranked by blind preference Elo with original ranks. Expand for rank ranges and sample sizes.')
 return `<section class="box ratings"><div class="desk-top"><h2>${labels[task]}</h2><div class="rating-sources">${source}</div></div>
 <p class="desk-meta">${asr?'2026-12-27':'2026-12-31'} · ${t('选录 ','Sample of ')}${mediaRatings[task].length}${t(' 款。',' models. ')}${method} ${t('开源榜按开放权重收录，商用须核对许可。','Open means weights are available. Check commercial terms.')}</p>
 ${(()=>{const rows=video?videoRows():asr?speechRecognitionRows():preferenceRows(task);return boardRows(rows).join('')+boardMore(rows.length)})()}</section>`
}
