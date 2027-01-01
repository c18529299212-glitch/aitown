'use strict'
// Classic script. Keep local UI state separate from the feed and its filters.
const arenaUI=(()=>{
 const catalogue=()=>d.arena?.models?.length?d.arena:window.ARENA_SEED
 const state={input:10000,output:1000,count:1000,ids:[],filter:'all',sort:'cost',query:'',expanded:false}
 const presets=[[800,180,10000],[10000,1000,1000],[80000,4000,100]]
 const brand={openai:'OpenAI',anthropic:'Anthropic',google:'Google',deepseek:'DeepSeek',qwen:'Qwen',moonshotai:'Moonshot AI','x-ai':'xAI',mistralai:'Mistral AI','meta-llama':'Meta Llama',minimax:'MiniMax','z-ai':'Z.ai',amazon:'Amazon','prime-intellect':'Prime Intellect',meta:'Meta',xiaomi:'Xiaomi',liquid:'Liquid AI'}
 const tones=['#65ebd3','#b5a5ff','#ffbf79','#6bbcff']
 const capabilities=()=>({image:t('图像输入','Vision'),audio:t('音频','Audio'),video:t('视频','Video'),file:t('文件','Files'),tools:t('工具调用','Tools'),reasoning:t('推理参数','Reasoning'),json:t('结构化输出','Structured output'),open:t('开放权重','Open weights')})
 const money=costAmount
 const rankOf=m=>m.rank?'#'+m.rank:'—'
 const linkTo=m=>'https://openrouter.ai/'+m.id
 function chosen(){
  const models=catalogue().models
  if(!state.ids.length)state.ids=examples().slice(0,3).map(m=>m.id)
  return state.ids.map(id=>models.find(m=>m.id===id)).filter(Boolean)
 }
 function examples(){return providerExamples(catalogue()?.models||[])}
 function quote(m){return textQuote(m,state,en)}
 function move(m){
  const prev=catalogue().history.at(-2)?.ranks[m.id]
  if(!prev||!m.rank)return '—'
  return prev===m.rank?'=':prev>m.rank?'+'+(prev-m.rank):String(prev-m.rank)
 }
 function breakdown(m,maxTotal){
  const {a,b,total,error,rate}=quote(m),labels=capabilities()
  const notes=[m.timed?t('分时价 · 按基础价估算','Time pricing · base estimate'):'',m.unsupported?t('可能另有计费规则','Other rates may apply'):'',rate!==m?t('已用长输入价','Long input rate'):''].filter(Boolean)
  const metric=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`
  return `<div class="ar-total">${error?`<strong class="ar-error">${error}</strong>`:`<strong>${money(total)}</strong><small>${t('预计总价','Estimated total')}</small>`}</div>
   <div class="ar-bar"><i style="width:${error?0:100*a/maxTotal}%"></i><i style="width:${error?0:100*b/maxTotal}%"></i></div>
   <div class="ar-legend"><span>${t('输入','Input')} ${error?'—':money(a)}</span><span>${t('输出','Output')} ${error?'—':money(b)}</span></div>
   <dl>
    ${metric(t('输入 / 百万','Input / 1M'),money(rate.input))}
    ${metric(t('输出 / 百万','Output / 1M'),money(rate.output))}
    ${metric(t('上下文窗口','Context window'),num(m.context))}
    ${metric(t('最大输出','Max output'),num(m.max))}
    ${m.speed?metric(t('输出速度','Throughput'),esc(m.speed)+' tok/s')+metric(t('测速端点数','Endpoints'),num(m.samples)):''}
   </dl>
   <div class="ar-tags">${m.flags.map(f=>'<span>'+labels[f]+'</span>').join('')||t('文本','Text')}</div>
   ${notes.length?'<p class="ar-note">'+notes.join(' · ')+'</p>':''}
   <div class="ar-actions">${external(linkTo(m),t('查看报价','Pricing'))}${m.speed?external('https://openrouter.ai/api/v1/models/'+m.id+'/endpoints',t('速度来源','Speed data')):''}</div>`
 }
 function slot(m,i){
  const options=catalogue().models.map(o=>{
   const attr=o.id===m.id?'selected':state.ids.includes(o.id)?'disabled':''
   return `<option value="${esc(o.id)}" ${attr}>${o.id===m.id?'':esc(brand[o.provider]||o.provider)+' · '}${esc(o.name)}</option>`
  }).join('')
  return `<section class="ar-slot" id="ar-slot-${i}" aria-label="${esc(m.name)}" style="--series:${tones[i]}">
   <div class="ar-line"><strong>${esc(brand[m.provider]||m.provider)}</strong>${state.ids.length>2?`<button aria-label="${t('移除','Remove')} ${esc(m.name)}" data-ar-remove="${i}">×</button>`:''}</div>
   <select aria-label="${t('对比模型','Model')} ${i+1}" data-ar-select="${i}">${options}</select>
   <div id="ar-amount-${i}">${breakdown(m,maximum())}</div></section>`
 }
 function maximum(){return Math.max(...chosen().map(x=>quote(x).total||0),1e-16)}
 function plot(){
  const {history}=catalogue(),selected=chosen()
  const maxRank=Math.max(2,...history.flatMap(h=>Object.values(h.ranks)))
  function draw(compact){
  const width=compact?310:675
  const scaleX=i=>38+i*((width-66)/Math.max(history.length-1,1))
  const scaleY=r=>18+(r-1)*145/(maxRank-1)
  const grid=[...new Set([1,Math.ceil(maxRank/2),maxRank])].map(rank=>`<text x="3" y="${scaleY(rank)+5}">#${rank}</text><line x1="38" x2="${width-28}" y1="${scaleY(rank)}" y2="${scaleY(rank)}"/>`).join('')
  const days=history.map((h,i)=>(!i||i===history.length-1||(compact?i===Math.floor(history.length/2)&&history.length>2:history.length<=6||i%3===0&&i<history.length-2))?`<text text-anchor="middle" y="190" x="${scaleX(i)}">${esc(h.date.slice(5))}</text>`:'').join('')
  const lines=selected.map((model,s)=>{
   let last=''
   return history.map((h,i)=>{
    const rank=h.ranks[model.id]
    if(!rank){last='';return ''}
    const here=scaleX(i)+','+scaleY(rank)
    const join=last&&Date.parse(h.date)-Date.parse(history[i-1].date)===86400000
    const dot=`<circle cx="${scaleX(i)}" cy="${scaleY(rank)}" fill="${tones[s]}" r="${compact?3.6:4.5}"><title>${esc(h.date)} · ${esc(model.name)} #${rank}</title></circle>`
    const line=join?`<path d="M${last} L${here}" stroke="${tones[s]}" stroke-width="2.4" fill="none"/>`:''
    last=here
    return line+dot
   }).join('')
  }).join('')
  return `<svg class="${compact?'ar-small-plot':'ar-wide-plot'}" viewBox="0 0 ${width} 202" role="img" aria-label="${t('近 14 天成本排名','Cost ranks in the past 14 days')}">${grid+lines+days}</svg>`
  }
  return `<section class="box ar-history"><div class="ar-line"><h2>${t('价格名次变化','Cost rank history')}</h2><small>${history.length} / 14 ${t('天','days')} · UTC</small></div>
    <p>${t('固定比较每次 10,000 输入和 1,000 输出 Token 的基础报价，价格低者在前。每个 UTC 日保留最后一次有效采样。','Fixed basket of 10,000 input and 1,000 output tokens, lowest base cost first. Last successful sample per UTC day.')}</p>
    <div class="ar-track"><div>${selected.map((m,i)=>`<div class="ar-key" style="--series:${tones[i]}"><span>${esc(m.name)}</span><b>${rankOf(m)}</b><em>${move(m)}</em></div>`).join('')}
    <p>${t('变化值相对上个采样日，正数表示名次上升。模型进出样本也会影响名次。','Positive changes indicate improvement since the prior sample. Changes in the model set can affect rank.')}</p></div>
    <div class="ar-chart">${history.length>1?draw(false)+draw(true):
      `<div class="ar-first">${selected.map((m,i)=>`<div style="--series:${tones[i]}"><i style="width:${m.rank?100*(maxRank+1-m.rank)/maxRank:0}%"></i><span>${rankOf(m)}</span></div>`).join('')}<p>${t('首日基线。下个 UTC 日采集成功后生成折线。','First observation. Trend lines need a second UTC date.')}</p></div>`}</div></div>
    ${history.length>1?`<details><summary>${t('查看历史数据','View history')}</summary><div class="ar-scroll" tabindex="0" role="region" aria-label="${t('历史名次','Rank history')}"><table><thead><tr><th>UTC</th>${selected.map(m=>'<th>'+esc(m.name)+'</th>').join('')}</tr></thead><tbody>${history.map(h=>'<tr><td>'+esc(h.date)+'</td>'+selected.map(m=>'<td>'+(h.ranks[m.id]?'#'+h.ranks[m.id]:'—')+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details>`:''}
   </section>`
 }
 function table(){
  const models=catalogue().models
  const rows=models.filter(m=>(state.filter==='all'||m.flags.includes(state.filter))&&(m.id+' '+m.name+' '+brand[m.provider]).toLowerCase().includes(state.query.toLowerCase().trim()))
  const value=m=>state.sort==='cost'?quote(m).total??Infinity:state.sort==='context'?-m.context:state.sort==='speed'?-(m.speed||0):state.sort==='rank'?m.rank||Infinity:quote(m).rate[state.sort]
  rows.sort((a,b)=>value(a)-value(b)||a.name.localeCompare(b.name))
  const metricHeader=[t('模型','Model'),t('本次估算','Estimate'),t('输入 / 百万','In / 1M'),t('输出 / 百万','Out / 1M'),t('上下文','Context'),t('固定成本名次','Basket rank'),t('对比','Compare')]
  const speeds=models.some(m=>m.speed)
  if(speeds)metricHeader.splice(5,0,'tok/s')
  const member=m=>state.ids.includes(m.id)
  return `<div class="ar-scroll"><table><thead><tr>${metricHeader.map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
   <tbody>${rows.slice(0,state.expanded?rows.length:10).map(m=>{
    const {rate,total,error}=quote(m)
    const stats=[error||money(total),money(rate.input),money(rate.output),num(m.context),...(speeds?[num(m.speed)]:[]),rankOf(m)]
    return `<tr><td><a rel="noopener noreferrer" target="_blank" href="${esc(linkTo(m))}">${esc(m.name)}</a><small>${esc(brand[m.provider]||m.provider)}${m.timed||m.unsupported?' *':''}</small></td>
      ${stats.map((value,i)=>`<td data-label="${metricHeader[i+1]}" class="${error&&i===0?'ar-warn':''}">${value}</td>`).join('')}
      <td><button data-ar-pick="${esc(m.id)}" ${member(m)?'disabled':''}>${member(m)?t('已选','Selected'):state.ids.length<4?t('加入','Add'):t('替换第 4 项','Replace #4')}</button></td></tr>`
   }).join('')}</tbody></table></div>
   ${rows.length===0?'<p>'+t('没有匹配的模型，试试其他名称或能力。','No matches. Try another model or capability.')+'</p>':''}
   ${rows.length>10?'<button class="more" data-ar-more="1">'+(state.expanded?t('收起','Show fewer'):t('查看全部 ','Show all ')+rows.length)+'</button>':''}`
 }
 function summary(){
  const ms=chosen().filter(m=>quote(m).total!==null).sort((a,b)=>quote(a).total-quote(b).total)
  if(ms.length<2)return t('至少两款模型满足长度限制后可比较总价。','Choose a workload that fits at least two models.')
  const diff=quote(ms.at(-1)).total-quote(ms[0]).total
  if(diff<1e-10)return t('可用模型的总价估算相同。','Eligible models have equal estimates.')
  return `<b>${esc(ms[0].name)}</b> ${t('在可用的所选模型中费用最低，与最高价相差 ','is the least expensive eligible selection. The price spread is ')}<b>${money(diff)}</b>`
 }
 function selectRow(k,dict){
  return '<select data-ar-key="'+k+'" aria-label="'+(k==='sort'?t('排序','Sort'):t('能力筛选','Filter'))+'">'+Object.entries(dict).map(([key,label])=>'<option value="'+key+'" '+(key===state[k]?'selected':'')+'>'+label+'</option>').join('')+'</select>'
 }
 function overview(){
  return chosen().map((m,i)=>{
   const {total,error}=quote(m)
   return `<button data-ar-goto="${i}" aria-controls="ar-slot-${i}" style="--series:${tones[i]}"><span>${esc(m.name)}</span><b>${error||money(total)}</b></button>`
  }).join('')
 }
 const isPreset=i=>presets[i].every((v,n)=>v===[state.input,state.output,state.count][n])
 function priceRows(estimate){
  const rows=examples()
  if(!rows.length)return '<p>'+t('当前没有报价','Prices unavailable')+'</p>'
  const usd=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:6})
  return `<table class="rates"><thead><tr><th scope="col">${t('模型','Model')}</th><th scope="col">${t('输入','Input')}</th><th scope="col">${t('输出','Output')}</th>${estimate?'<th scope="col">'+t('预估总价','Estimate')+'</th>':''}</tr></thead>
  <tbody>${rows.map(m=>{
   const {rate,total,error}=estimate?quote(m):{rate:m}
   return `<tr><th scope="row">${esc(m.name)}</th><td>${usd(rate.input)}</td><td>${usd(rate.output)}</td>${estimate?'<td><b>'+(error||money(total))+'</b></td>':''}</tr>`
  }).join('')}</tbody></table>`
 }
 function rateStrip(){
  if(!examples().length)return ''
  return `<a href="#api" class="box rate-strip"><div class="head"><h2>${t('API 单价','API prices')}</h2><span class="link">${t('试算','Estimate')} ↗</span></div><small>USD / 1M tokens · ${esc(catalogue().asof.slice(0,10))}</small>${priceRows(false)}</a>`
 }
 function field(key,label,max){
  return `<label>${label}<input type="number" required inputmode="numeric" min="1" max="${max}" step="1" value="${state[key]}" data-ar-field="${key}"></label>`
 }
 function inputs(){
  return `<div class="ar-inputs">${field('input',t('每次输入 Token','Input tokens per call'),10000000)}${field('output',t('每次输出 Token','Output tokens per call'),10000000)}${field('count',t('请求次数','API calls'),100000000)}</div>`
 }
 function quickPage(){
  const src=catalogue()
  return `<div class="arena" id="quick-api"><section class="box ar-calc"><div class="ar-line"><h2>${t('API 调用成本','API cost calculator')}</h2><a href="#api" class="link">${t('比较更多模型','Compare more models')} →</a></div>
  <p>${t('按文本用量单独估算，单价为美元 / 百万 Token，不抵扣订阅权益。','Text rates in USD per million tokens. Estimates exclude subscription credits.')}</p>
  ${inputs()}<div id="ar-summary" role="status"></div><div id="quick-prices" aria-live="polite">${priceRows(true)}</div>
  <div class="ar-line"><small><a class="link" target="_blank" rel="noopener noreferrer" href="https://openrouter.ai/models">OpenRouter ↗</a> · ${esc(src.asof.slice(0,16).replace('T',' '))} UTC</small>
  <a class="link" href="/${en?'en':'zh'}/api-cost/">${t('单价与计算方法','Rates & methodology')} →</a></div>
  <p>${t('含已知长输入阶梯价。缓存、工具、额外推理、媒体和分时费用另计。','Known input tiers apply. Caching, tools, extra reasoning, media and time-based adjustments are excluded.')}</p>
  </section></div>`
 }
 function pageHTML(){
  const src=catalogue()
  if(!src?.models?.length)return '<section class="box">'+t('尚无可用的模型报价。','No model prices are available.')+'</section>'
  const {models,asof}=src,ms=chosen(),speeds=models.some(m=>m.speed)
  const sortOptions={cost:t('估算从低到高','Lowest estimate'),input:t('输入价优先','Cheapest input'),output:t('输出价优先','Cheapest output'),context:t('上下文最长','Longest context'),rank:t('固定成本名次','Basket rank')}
  if(speeds)sortOptions.speed=t('已测速优先','Highest throughput')
  const presetNames=[t('短问答','Short Q&A'),t('文档摘要','Summaries'),t('长文分析','Long context')]
  return `<div class="arena" id="arena">
    <section class="box ar-calc">
     <div class="ar-line"><h2>${t('API 成本对比','API cost comparison')}</h2><small>OpenRouter · ${src.ok?'':t('沿用上次数据 · ','Cached · ')}${esc(asof.slice(0,16).replace('T',' '))} UTC</small></div>
     <p>${t('选择 2 至 4 个模型，按实际工作量比较美元成本、上下文和接口能力。','Compare 2–4 models by estimated USD cost, context and API features.')} <a class="link" href="/${en?'en':'zh'}/api-cost/">${t('全部模型单价与用量示例','All rates and sample workloads')}</a></p>
     <div class="ar-line ar-presets">${presets.map((p,i)=>`<button data-ar-preset="${i}" aria-pressed="${isPreset(i)}">${presetNames[i]}</button>`).join('')}</div>
     ${inputs()}
     <div class="ar-summary" id="ar-summary" aria-live="polite">${summary()}</div>
     <div id="ar-overview" class="ar-overview">${overview()}</div>
     <div class="ar-slots" style="--n:${ms.length}">${ms.map(slot).join('')}</div>
     <div class="ar-line ar-add"><p>${t('单价为美元 / 百万 Token。色条分别表示输入与输出费用。','Prices in USD per million tokens. Bars show input and output charges.')}</p>${ms.length<4?'<button data-ar-add="1">'+t('＋ 增加模型','＋ Add model')+'</button>':''}</div>
     <p>${t('按基本文本报价及已知的长输入档位估算。带 * 或分时计费的模型只计基础价。未含缓存、额外推理、搜索和媒体费用，路由与地区可能影响实付金额。','Uses base text prices and published prompt-length tiers. * denotes time-based or special pricing estimated at base rates. Caching, extra reasoning, search, media and routing fees are excluded.')}</p>
    </section>
    ${plot()}
    <section class="box ar-board">
     <div class="ar-line"><h2>${t('模型报价表','Price explorer')} · ${models.length}</h2>${external('https://openrouter.ai/api/v1/models',t('数据源','Source'))}</div>
     <p>${t('在 16 个模型系列中，每个系列取最多两款近期上架、有正价的常规文本模型。能力标签来自目录字段，不代表能力评分。','Up to two recent paid text models per provider family across 16 families. Capability tags reflect API metadata, not quality scores.')}</p>
     <p>${speeds?t('速度按普通端点近 30 分钟输出吞吐量 P50 的中位数统计。','Speed uses the median of available standard endpoint p50 throughputs over 30 minutes.'):t('本次未获取有效的近 30 分钟端点吞吐量，暂不显示速度。','No valid 30-minute endpoint data. Speed is unavailable.')}</p>
     <div class="ar-filters"><input type="search" value="${esc(state.query)}" data-ar-search="1" placeholder="${t('搜索模型或厂商','Search model or provider')}" aria-label="${t('搜索报价','Search prices')}">${selectRow('filter',{all:t('全部能力','All capabilities'),...capabilities()})}${selectRow('sort',sortOptions)}</div>
     <div id="ar-table">${table()}</div>
    </section>
   </div>`
 }
 function strip(){
  const source=catalogue()
  if(!source?.models?.length)return ''
  return `<a class="ar-strip" href="#arena"><b>${t('API 成本对比','API cost comparison')}</b><span>${t('比较 ','Compare ')}${source.models.length}${t(' 款模型的价格和上下文',' models by cost and context')}</span><i aria-hidden="true"><s></s><s></s><s></s></i></a>`
 }
 function updateTable(){
  const el=document.getElementById('ar-table')
  if(el)el.innerHTML=table()
 }
 function updateAmounts(){
  const quick=document.getElementById('arena')?.querySelector?.('#quick-prices')
  if(quick){
   document.getElementById('ar-summary').textContent=''
   quick.innerHTML=priceRows(true)
   return
  }
  chosen().forEach((m,i)=>{document.getElementById('ar-amount-'+i).innerHTML=breakdown(m,maximum())})
  document.getElementById('ar-summary').innerHTML=summary()
  document.getElementById('ar-overview').innerHTML=overview()
  document.getElementById('arena').querySelectorAll?.('[data-ar-preset]').forEach((b,i)=>b.setAttribute('aria-pressed',isPreset(i)))
  updateTable()
 }
 function focusCard(index){
  const card=document.getElementById('ar-slot-'+index)
  if(!card)return
  card.querySelector?.('select')?.focus({preventScroll:true})
  card.scrollIntoView?.({inline:'start',block:'nearest',behavior:'instant'})
 }
 function rebuild(){
  const root=document.getElementById('arena')
  if(!root)return
  const historyOpen=root.querySelector?.('.ar-history details')?.open
  const offset=root.querySelector?.('.ar-slots')?.scrollLeft||0
  root.outerHTML=pageHTML()
  const fresh=document.getElementById('arena')
  const history=fresh.querySelector?.('.ar-history details')
  if(history)history.open=!!historyOpen
  const slots=fresh.querySelector?.('.ar-slots')
  if(slots)slots.scrollLeft=offset
 }
 document.addEventListener('input',e=>{
  const a=e.target.dataset
  if(!a)return
  if(a.arSearch){
   state.query=e.target.value.slice(0,120)
   state.expanded=false
   return updateTable()
  }
  if(!a.arField)return
  const valid=[...document.querySelectorAll('[data-ar-field]')].every(input=>input.validity.valid&&Number.isSafeInteger(input.valueAsNumber))
  if(!valid){
   document.getElementById('ar-summary').textContent=t('请填写有效正整数。下方保留上一次结果。','Use positive integers. Results below reflect the last valid entries.')
   return
  }
  for(const input of document.querySelectorAll('[data-ar-field]'))state[input.dataset.arField]=input.valueAsNumber
  updateAmounts()
 })
 document.addEventListener('change',e=>{
  const a=e.target.dataset
  if(!a)return
  if(a.arSelect!==undefined){
   state.ids[+a.arSelect]=e.target.value
   rebuild()
   return focusCard(+a.arSelect)
  }
  if(a.arKey){
   state[a.arKey]=e.target.value
   state.expanded=false
   updateTable()
  }
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button'),a=b?.dataset
  if(!a)return
  if(a.arMore){
   state.expanded=!state.expanded
   updateTable()
   const toggle=document.getElementById('ar-table').querySelector?.('[data-ar-more]')
   toggle?.focus({preventScroll:true})
   if(!state.expanded)toggle?.scrollIntoView({block:'nearest',behavior:'instant'})
   return
  }
  if(a.arGoto!==undefined)return focusCard(+a.arGoto)
  if(a.arPreset!==undefined)[state.input,state.output,state.count]=presets[+a.arPreset]
  else if(a.arRemove!==undefined&&state.ids.length>2)state.ids.splice(+a.arRemove,1)
  else if(a.arAdd&&state.ids.length<4)state.ids.push(catalogue().models.find(m=>!state.ids.includes(m.id)).id)
  else if(a.arPick&&!state.ids.includes(a.arPick)&&catalogue().models.some(m=>m.id===a.arPick)){
   state.ids[Math.min(state.ids.length,3)]=a.arPick
  }else return
  rebuild()
  if(a.arPreset!==undefined)document.getElementById('arena').querySelector?.(`[data-ar-preset="${a.arPreset}"]`)?.focus({preventScroll:true})
  else if(a.arRemove!==undefined)focusCard(Math.min(+a.arRemove,state.ids.length-1))
  else focusCard(state.ids.length-1)
 })
 return {pageHTML,strip,rateStrip,quickPage}
})()
function arenaPage(){return arenaUI.pageHTML()}
function arenaStrip(){return arenaUI.strip()}
