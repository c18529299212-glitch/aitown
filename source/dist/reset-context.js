// Reader context from the notice feed and the archived 21:24 Beijing-time source verification receipt.
const quotaContext={
 'openai-tibo-christmas-2026-round-5':{
  product:['Codex','Codex'],scope:['套餐、地区和额度窗口未说明','Plans, regions and limit windows unspecified'],
  type:['临时重置（12 月 29 日已启动）','Temporary reset (started Dec 29)'],
  posted:'2026-12-29T00:58:05.862Z',checked:'2026-12-29T15:38:11.558Z'},
 'openai-tibo-christmas-2026-round-4':{
  product:['Codex','Codex'],scope:['套餐、地区和额度窗口未说明','Plans, regions and limit windows unspecified'],
  type:['临时重置（12 月 28 日已启动）','Temporary reset (started Dec 28)'],
  event:'2026-12-28T16:00:00-08:00',posted:'2026-12-28T23:03:48.171Z',checked:'2026-12-29T15:38:06.946Z'},
 'google-antigravity-gemini-dec28-2026':{
  product:['Antigravity 内的 Gemini','Gemini in Antigravity'],scope:['原帖称全部 Antigravity 用户，分套餐/地区细则未说明','Post says all Antigravity users; plan/region details unspecified'],
  type:['临时自动重置（已启动），原每周周期不变','Temporary automatic reset (started), weekly schedule unchanged'],
  posted:'2026-12-28T21:11:06.622Z',checked:'2026-12-29T15:38:10.231Z'},
 'openai-tibo-christmas-2026-daily':{
  product:['Codex','Codex'],scope:['套餐、地区和额度窗口未说明','Plans, regions and limit windows unspecified'],
  type:['临时重置（已启动）','Temporary reset (started)'],
  event:'2026-12-27T16:00:00-08:00',posted:'2026-12-28T00:04:56Z',
  checked:'2026-12-29T15:38:07.864Z'},
 'openai-tibo-christmas-2026-round-2':{
  product:['Codex','Codex'],scope:['仅确认 Plus，具体额度窗口未说明','Plus confirmed. Limit windows unspecified'],
  type:['临时自动重置','Temporary automatic reset'],reported:'2026-12-27T01:21:00Z',checked:'2026-12-29T15:38:07.144Z'},
 'google-antigravity-gemini-holiday-2026':{
  product:['Antigravity 内的 Gemini','Gemini in Antigravity'],scope:['套餐和地区未说明','Plans and regions unspecified'],
  type:['临时自动重置，原每周周期不变','Temporary automatic reset, weekly schedule unchanged'],
  reported:'2026-12-24T22:54:00Z',checked:'2026-12-29T14:05:40.249Z'},
 'claude-holiday-reset-2026':{
  product:['Claude / Claude Code','Claude / Claude Code'],scope:['符合资格的 Pro、Max、Ultra 和部分组织席位','Eligible Pro, Max, Ultra and certain organization seats'],
  type:['手动领取，适用的五小时和每周额度','Manual claim for applicable five-hour and weekly limits']},
 'grok-bot-data-sharing-reset-2026':{
  product:['Grok Bot 桌面版','Grok Bot desktop'],scope:['完整套餐和地区范围未说明','Full plan and regional scope unspecified'],
  type:['一次性手动重置，有账户条件','One-time manual reset, subject to account eligibility']},
 'grok-bot-weekly-double-dec22':{
  product:['Grok Bot','Grok Bot'],scope:['团队和企业待确认','Team and enterprise eligibility unconfirmed'],
  type:['每周上限临时加量','Temporary increase to weekly limit'],checked:'2026-12-28T13:24:10.913Z'}
}
function quotaPT(value,lang,withSeconds=false){
 const opts={timeZone:'America/Los_Angeles',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}
 if(withSeconds)opts.second='2-digit'
 return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-US',opts).format(new Date(value))+' PT'
}
function quotaBJ(value,lang,withSeconds=false){
 const opts={timeZone:'Asia/Shanghai',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}
 if(withSeconds)opts.second='2-digit'
 return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-US',opts).format(new Date(value))+(lang==='zh'?' 北京时间':' Beijing time')
}
function quotaDetails(row,lang,escape,calendar=false){
 if(roundFacts[row.id])return roundEvidence(row,lang,escape)+resetProof(row,lang,escape)
 const facts=quotaContext[row.id]
 if(!facts)return ''
 const en=lang!=='zh', t=(zh,english)=>en?english:zh, i=Number(en)
 const items=[
  [t('产品','Product'),facts.product[i]],
  [t('适用范围','Scope'),facts.scope[i]],
  [t('额度类型','Limit type'),facts.type[i]],
  facts.event&&[t('事件时间','Event time'),quotaPT(facts.event,lang)+' / '+quotaBJ(facts.event,lang)],
  facts.posted&&[t('原帖发布时间','Post published'),quotaPT(facts.posted,lang,true)+' / '+quotaBJ(facts.posted,lang,true)],
  facts.reported&&[t('确认发布于','Confirmation posted'),quotaPT(facts.reported,lang)+' / '+quotaBJ(facts.reported,lang)],
  [t('原帖最近复核','Source last checked'),facts.checked?quotaPT(facts.checked,lang):t('此条暂无可引用的复核时点','No check timestamp recorded for this notice')]
 ].filter(Boolean)
 return '<dl class="quota-facts">'+items.map(([label,value])=>'<div><dt>'+escape(label)+'</dt><dd>'+escape(value)+'</dd></div>').join('')+'</dl>'
}

// Timeline layout: one time, one sentence per line; image on the right.
// Entries may carry timeline:[[ [timeZh,textZh],... ],[ [timeEn,textEn],... ]];
// without it, body sentences become lines so patrol updates stay readable.
const resetShots={
 'google-antigravity-gemini-newyear-2027':'2139131737057951781',
 'openai-tibo-newyear-2027-round-6':'2138805081932001443',
 'openai-tibo-christmas-2026-round-5':'2138086935554113935',
 'openai-tibo-christmas-2026-round-4':'2137685978311720999',
 'google-antigravity-gemini-dec28-2026':'2137657618319728735',
 'openai-tibo-christmas-2026-daily':'2137338978378641753',
 'openai-tibo-christmas-2026-round-2':'2136995950824673692',
 'openai-tibo-christmas-2026':'2136595292728484104',
 'google-antigravity-gemini-holiday-2026':'2136233307503525904',
 'chatgpt-business-fast-standard-2026':'2125299248782778588',
 'grok-bot-weekly-double-dec22':'2135511441415491678',
 'grok-bot-us-referral-dec19':'2134352582831165901',
 'codex-tibo-dec19':'2134413765903069224',
 'chatgpt-skydive-holiday-2026':'2134029835479499198',
 'claude-holiday-reset-2026':'2135101202266481127',
 'claude-holiday-boost-2026':'2135099285721289000',
 'google-ai-ultra-coding-pilot-2026':'2130825738446078054',
 'claude-fable-52-resets-2026':'2119868704544711108',
}
const resetArt={
 'OpenAI':['/art/guide-usage-resets-zh.jpg','/art/guide-usage-resets-en.jpg'],
 'Google Antigravity':['/art/guide-usage-resets-zh.jpg','/art/guide-usage-resets-en.jpg'],
 'Google AI Ultra':['/art/guide-usage-resets-zh.jpg','/art/guide-usage-resets-en.jpg'],
 'Claude':['/art/guide-usage-resets-zh.jpg','/art/guide-usage-resets-en.jpg'],
 'Grok Bot':['/art/guide-usage-resets-zh.jpg','/art/guide-usage-resets-en.jpg']
}
function resetTimeline(r,lang,escape){
 const i=Number(lang==='en')
 let lines=r.timeline?.[i]
 if(!lines?.length){
  const body=String(r.body?.[i]||'')
  lines=body.split(/(?<=[。！？])\s*|(?<=\.)\s+(?=[A-Z])/).map(x=>x.trim()).filter(Boolean).map(x=>['·',x])
 }
 const items=lines.map(([when,text])=>'<li><time>'+escape(when)+'</time><span>'+escape(text)+'</span></li>').join('')
 const shot=resetShots[r.id]
 const art=shot?'/art/reset-shots/'+r.id+'.jpg':(resetArt[r.brand]||['/art/guide-usage-resets-zh.jpg','/art/guide-usage-resets-en.jpg'])[i]
 const alt=shot?(lang==='zh'?'原帖截图':'Original post screenshot'):(lang==='zh'?'额度重置示意图':'Usage reset illustration')
 const caption=shot?(lang==='zh'?'原帖截图 · 点击看原帖':'Original post · tap to view'):(lang==='zh'?'示意图 · 无原帖截图':'Illustration · no original post screenshot')
 const img='<img class="'+(shot?'reset-shot-img':'reset-illustration-img')+'" loading="lazy" width="640" height="'+(shot?640:336)+'" src="'+escape(art)+'" alt="'+escape(alt)+'">'
 const media=shot?'<a href="https://x.com/i/status/'+shot+'" target="_blank" rel="noopener noreferrer">'+img+'</a>':img
 return '<div class="reset-entry"><ol class="reset-lines">'+items+'</ol>'+
  '<figure class="reset-art">'+media+'<figcaption>'+escape(caption)+'</figcaption></figure></div>'
}

// Verified facts by event ID. A source URL alone cannot identify a round.
const quotaRounds={
 'openai-tibo-christmas-2026-daily':{when:'2026-12-27T16:00:00-08:00',status:'started'},
 'openai-tibo-christmas-2026-round-4':{when:'2026-12-28T16:00:00-08:00',status:'started'},
 'openai-tibo-christmas-2026-round-5':{when:'2026-12-29T18:00:00-08:00',status:'started'},
 'google-antigravity-gemini-dec28-2026':{when:'2026-12-28',status:'started'},
 'openai-tibo-christmas-2026-round-2':{when:'2026-12-26',status:'confirmed'},
 'openai-tibo-christmas-2026':{when:'2026-12-25',status:'confirmed'},
 'codex-tibo-dec19':{when:'2026-12-19',status:'confirmed'}
}
function quotaEvent(r){
 const fixed=quotaRounds[r.id]
 if(!fixed)return r.calendar
 return {...r.calendar,...fixed}
}
function quotaCopy(row,passed){
 if(row.id==='grok-bot-weekly-double-dec22')return {...row,
  title:['Grok Bot 周额度翻倍，持续至 1 月 4 日','Grok Bot doubles weekly limits through January 4'],
  body:[row.body[0].replace('，配图只列个人套餐',''),row.body[1].replace(', while its graphic specifies individual plans','')]}
 if(!quotaRounds[row.id])return row
 const r={...row,calendar:quotaEvent(row)}
 if(r.id.endsWith('2026-round-5')){
  r.phase=['已落地','Landed']
  r.title=['第五轮 · 12 月 29 日已落地','Round 5 · Landed Dec 29']
 }
 if(r.id==='openai-tibo-christmas-2026-daily')r.title=['第三轮 · Tibo 称 16:00 PT 触发重置','Round 3 · Tibo reported triggering the reset at 16:00 PT']
 if(r.id==='openai-tibo-christmas-2026-round-4')r.title=['第四轮 · 12 月 28 日已落地','Round 4 · Landed Dec 28']
 if(r.id==='google-antigravity-gemini-dec28-2026')r.title=['Google 发帖称正在重置 Gemini，周刷新不变','Google reported a Gemini reset underway. Weekly schedule unchanged']
 return r
}
function quotaDay(r){
 const event=quotaEvent(r)
 const value=event?.when||r.date
 return value.length===10?value:new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date(value))
}
function quotaOrder(a,b){
 return quotaDay(b).localeCompare(quotaDay(a))||Date.parse(b.date)-Date.parse(a.date)
}
function quotaStamp(r,lang){
 const zh=lang==='zh'
 const when=roundFacts[r.id]?.[0]||r.date
 const posted=when.length===10?(zh?'来源日期 ':'Source date ')+when:
  (zh?'发帖 ':'Posted ')+quotaPT(when,lang,true)+' / '+quotaBJ(when,lang,true)
 return (quotaEvent(r)?.when?quotaDay(r)+' PT · ':'')+posted
}
function quotaOverview(lang,events,now){
 const fifth=events.find(r=>r.id.endsWith('2026-round-5'))
 const expired=fifth&&resetState(fifth,now)==='past'
 const t=(zh,en)=>lang==='zh'?zh:en
 const row=(label,id,body)=>'<p><b>'+label+'</b> <a href="#'+id+'">'+body+'</a></p>'
 return '<section class="quota-overview" aria-labelledby="quota-overview-title"><h2 id="quota-overview-title">'+t('近期重置进度','Recent reset updates')+'</h2>'+
  '<p>'+t('以下是有证据的临时重置与预告。个人常规刷新以账户用量页为准，公开来源仍有覆盖缺口。','These are temporary resets and announcements with source evidence. Check your usage page for your regular renewal; public source coverage is incomplete.')+'</p><div class="quota-overview-grid">'+
  '<div><h3>Codex</h3>'+
  row(t('第六轮 · 已落地','Round 6 · Landed'),'openai-tibo-newyear-2027-round-6',t('太平洋 12 月 31 日 17:00 新年全量重置，Tibo 17:10 发帖确认','New Year full reset Dec 31, 17:00 PST; Tibo confirmed at 17:10'))+
  row(t('第五轮 · 已落地','Round 5 · Landed'),'openai-tibo-christmas-2026-round-5',t('12 月 29 日 18:00 PT 前传播','Propagated by Dec 29, 18:00 PT'))+
  row(t('第四轮 · 已落地','Round 4 · Landed'),'openai-tibo-christmas-2026-round-4',t('12 月 28 日 16:00 PT 前启动','Started by Dec 28, 16:00 PT'))+
  row(t('第三轮 · 已落地','Round 3 · Landed'),'openai-tibo-christmas-2026-daily',t('12 月 27 日 16:00 PT 启动','Started Dec 27, 16:00 PT'))+
  '</div>'+
  '<div><h3>Antigravity · Gemini</h3>'+
  row(t('新年重置 · 已落地','New Year reset · Landed'),'google-antigravity-gemini-newyear-2027',t('1 月 1 日 14:48 PT（北京 1 月 2 日 06:48）发帖称全部 Gemini 额度已重置，套餐与周刷新未说明','Posted Jan 1, 14:48 PT (Jan 2, 06:48 Beijing): all Gemini quota reset; plans and weekly refresh unspecified'))+
  row(t('启动声明','Launch report'),'google-antigravity-gemini-dec28-2026',t('12 月 28 日 13:11:06 PT（北京 29 日 05:11:06）发帖称正在重置。实际开始与完成时间未知，周刷新不变。','Posted Dec 28 at 13:11:06 PT (Dec 29, 05:11:06 Beijing). The reset was described as underway. Start and completion times unknown. Weekly schedule unchanged.'))+
  row(t('此前已确认 · 24日','Prior confirmed · Dec 24'),'google-antigravity-gemini-holiday-2026',t('12 月 24 日 14:54 PT 官方展示确认，到账时点未知','Official confirmation shown Dec 24, 14:54 PT. Rollout time unspecified.'))+
  '<p>'+t('原每周周期不变。下次临时重置未核实。','Weekly schedule stays in place. No further temporary reset verified.')+'</p>'+
  '<h3>Google Flow</h3><p>'+t('常规月度积分按账单周期刷新，未用完不结转。尚无已核实的临时重置。','Monthly credits renew with your billing cycle and do not carry over. No temporary reset verified.')+
  ' <a href="https://support.google.com/flow/answer/16526234?hl=en">'+t('官方规则','Official rules')+'</a></p></div>'+
  '<div><h3>Claude / Claude Code</h3>'+
  row(t('已核实方案','Verified offer'),'claude-holiday-reset-2026',t('节日手动领取已结束，个人使用情况不公开','Holiday manual claim ended. Individual redemption is private.'))+
  '<p>'+t('下次临时重置未核实。','No upcoming temporary reset verified.')+'</p></div>'+
  '<div><h3>Grok Bot</h3>'+
  row(t('历史手动重置','Historical manual reset'),'grok-bot-data-sharing-reset-2026',t('官方变更日志记载一次性机会','Release notes describe a one-time option'))+
  row(t('临时加量','Temporary boost'),'grok-bot-weekly-double-dec22',t('每周上限加量，不代表已用额度清零','Higher weekly cap. No reset confirmation.'))+
  '<p>'+t('下次临时重置未核实。','No upcoming temporary reset verified.')+'</p></div></div></section>'
}

// Keep old notice fragments and expose the matching disclosure when followed.
if(typeof window!=='undefined'&&typeof document!=='undefined'&&typeof window.addEventListener==='function'){
 const revealQuotaNotice=()=>{
  const target=document.getElementById(window.location.hash.slice(1))
  if(!target)return
  if(!target.matches?.('details.tg-event')){
   const fold=target.closest?.('.archive-fold')
   if(fold){fold.open=true;target.scrollIntoView({block:'start'})}
   return
  }
  target.open=true
  for(let ancestor=target.parentElement;ancestor;ancestor=ancestor.parentElement)if(ancestor.tagName==='DETAILS')ancestor.open=true
  target.scrollIntoView({block:'start'})
 }
 window.addEventListener('hashchange',revealQuotaNotice)
 revealQuotaNotice()
}

function codexResetReadingLinks(locale){
 const zh=locale==='zh'
 return [
  ['daily',zh?'第三轮 · 已落地':'Round three · Landed'],
  ['round-4',zh?'第四轮 · 已落地':'Round four · Landed'],
  ['round-5',zh?'第五轮 · 已落地':'Round five · Landed']
 ].map(([suffix,label])=>'<a class="read-row" href="/'+locale+'/usage-resets/#openai-tibo-christmas-2026-'+suffix+'">'+label+'</a>').join('')
}

// Facts attach to a round, never to the tweet alone. One post can cover two rounds.
const roundFacts={
 'openai-tibo-christmas-2026-round-2':['2026-12-27T01:21:52.798Z','Plus 已确认','Plus confirmed','12/26 16:00 前 PT · 北京 12/27 08:00 前','By Dec 26 16:00 PT · Dec 27 08:00 Beijing',null,'2026-12-27T01:21:52.798Z'],
 'openai-tibo-christmas-2026-daily':['2026-12-28T00:04:56Z','已落地','Landed','12/27 16:00 PT · 北京 12/28 08:00','Dec 27 16:00 PT · Dec 28 08:00 Beijing','2026-12-28T00:00:00Z',null,'2026-12-28T00:02:32Z'],
 'openai-tibo-christmas-2026-round-4':['2026-12-28T23:03:48.171Z','已落地','Landed','12/28 16:00 前 PT · 北京 12/29 08:00 前','By Dec 28 16:00 PT · Dec 29 08:00 Beijing',null,null,'2026-12-28T23:32:02Z'],
 'openai-tibo-christmas-2026-round-5':['2026-12-29T00:58:05.862Z','已落地','Landed','推算 12/29 PT · 北京 12/29 16:00 至 12/30 16:00，原帖未重申时区','Inferred Dec 29 PT · Dec 29 16:00 to Dec 30 16:00 Beijing. Zone unstated'],
 'google-antigravity-gemini-dec28-2026':['2026-12-28T21:11:06.622Z','已落地','Landed',null,null,null,null]
}
function roundEvidence(r,lang,escape){
 const a=roundFacts[r.id],en=lang==='en',t=(z,e)=>en?e:z
 if(!a)return ''
 const both=v=>v?quotaPT(v,lang,true)+' / '+quotaBJ(v,lang,true):t('未见明确时间','No documented time')
 const link=(url,title)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(title)+'</a>'
 const third=r.id.endsWith('daily'), g=r.id.startsWith('google')
 const rows=[
 [t('计划','Target'),a[en?4:3]||t('未公布','Unspecified')],
 [t('启动','Launch'),g?t('发帖时称正在重置，开始时刻未知','Underway at posting. Start time unknown'):both(a[5])],
 [t('完成确认','Completion'),a[6]?both(a[6])+t('（仅 Plus）',' (Plus only)'):t('后续轮次已接续','Followed by later rounds')],
 [t('范围','Scope'),quotaContext[r.id].scope[+en]],
 [t('原帖','Source'),link(r.url,(g?'Varun Mohan':'Tibo')+' · '+both(a[0]))],
 [t('原帖核对','Post checked'),both(quotaContext[r.id].checked)]]
 if(g)rows.push([t('后续','Follow-up'),t('引用帖均指回同一启动声明。原每周刷新时间不变。','The follow-ups quote the same launch statement. Weekly reset times are unchanged.')])
 if(third)rows.splice(1,0,[t('预告依据','Forecast'),link(r.estimate?.url||'https://x.com/thsottiaux/status/2136995950824673692',t('第二轮 Plus 确认帖后半段','Second half of the Plus confirmation for round two'))])
 if(r.id.endsWith('round-5'))rows.push([t('对话','Thread'),link('https://x.com/mgeorgi/status/2137687779848888470',t('上一级帖子','Parent post'))])
 return '<dl class="quota-facts">'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'+
 (a[7]?'<aside class="rc-independent"><b>'+link('https://codex-reset.com/timeline',t('第三方追踪','Independent tracker'))+' · '+both(a[7])+'</b><p>'+
 (third?t('轮次待核。归档记录误链第二轮 Plus 帖。该帖后半仅预告第三轮。','Round uncertain. The archive links to the Plus confirmation for round two. Only the forecast concerns round three.'):t('SI Resets 另记 15:25 PT（北京 29 日 07:25），标为暂定。','SI Resets provisionally lists 15:25 PT (Dec 29, 07:25 Beijing).'))+
 t(' 站方观测（operator-observed），来源字段为空，验证待定（pending）。追踪时间不能证明官方确认或全员到账。',' Operator-observed, no observation sources listed, verification pending. Tracker times establish neither official confirmation nor delivery to every account.')+' '+link('https://codex-reset.com/codexreset-release',t('记录方法','Methodology'))+'</p></aside>':'')
}
const resetImages={
 "https://x.com/thsottiaux/status/2137714741552595054": [
  {
   "src": "/art/reset-2137714741552595054.png",
   "zh": "Tibo 北京时间12月29日08:58回复明天会再重置。",
   "en": "Tibo replies “We will reset again tomorrow” at 08:58 Beijing time on Dec 29."
  },
  {
   "src": "/art/reset-2137714741552595054-context.png",
   "zh": "上方为 Matthias Georgi 追问为何不早预告。Tibo 北京时间12月29日08:58回复明天会再重置。",
   "en": "Matthias Georgi asks why the notice was not earlier. Tibo replies “We will reset again tomorrow” at 08:58 Beijing time on Dec 29."
  }
 ]
}
const checkedPosts=[["ClaudeDevs", "https://x.com/ClaudeDevs/status/2135099285721289000", "2026-12-21T19:45:12.599+00:00", "2026-12-29T15:39:58.176+00:00"], ["claudeai", "https://x.com/claudeai/status/2135101202266481127", "2026-12-21T19:52:49.539+00:00", "2026-12-29T15:39:57.393+00:00"], ["bot", "https://x.com/bot/status/2135511441415491678", "2026-12-22T23:02:58.174+00:00", "2026-12-29T15:40:00.455+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136595292728484104", "2026-12-25T22:49:48.464+00:00", "2026-12-29T15:39:10.374+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136713824992731588", "2026-12-26T06:40:48.758+00:00", "2026-12-29T15:39:56.212+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136950463580999714", "2026-12-26T22:21:07.794+00:00", "2026-12-29T15:38:06.944+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136950577896870018", "2026-12-26T22:21:35.049+00:00", "2026-12-29T15:39:11.714+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136995593327456383", "2026-12-27T01:20:27.564+00:00", "2026-12-29T15:39:57.301+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136995607223169235", "2026-12-27T01:20:30.877+00:00", "2026-12-29T15:39:56.642+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136995636528726368", "2026-12-27T01:20:37.864+00:00", "2026-12-29T15:39:59.850+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2136995950824673692", "2026-12-27T01:21:52.798+00:00", "2026-12-29T15:38:07.144+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2137338978378641753", "2026-12-28T00:04:56.940+00:00", "2026-12-29T15:38:07.864+00:00"], ["mattyp", "https://x.com/mattyp/status/2137600478431064481", "2026-12-28T17:24:03.411+00:00", "2026-12-29T15:39:58.985+00:00"], ["_mohansolo", "https://x.com/_mohansolo/status/2137657618319728735", "2026-12-28T21:11:06.622+00:00", "2026-12-29T15:38:10.231+00:00"], ["rodydavis", "https://x.com/rodydavis/status/2137659071079829785", "2026-12-28T21:16:52.987+00:00", "2026-12-29T15:38:12.411+00:00"], ["antigravity", "https://x.com/antigravity/status/2137659072765911178", "2026-12-28T21:16:53.389+00:00", "2026-12-29T15:38:12.370+00:00"], ["_anshulr", "https://x.com/_anshulr/status/2137659122913022246", "2026-12-28T21:17:05.345+00:00", "2026-12-29T15:38:11.802+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2137685978311720999", "2026-12-28T23:03:48.171+00:00", "2026-12-29T15:38:06.946+00:00"], ["mgeorgi", "https://x.com/mgeorgi/status/2137687779848888470", "2026-12-28T23:10:57.691+00:00", "2026-12-29T15:38:08.094+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2137714741552595054", "2026-12-29T00:58:05.862+00:00", "2026-12-29T15:38:11.558+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2137716780995125550", "2026-12-29T01:06:12.103+00:00", "2026-12-29T15:38:09.520+00:00"], ["thsottiaux", "https://x.com/thsottiaux/status/2137718503365054966", "2026-12-29T01:13:02.748+00:00", "2026-12-29T15:39:16.537+00:00"]]
function resetProof(r,lang,escape){
 return (resetImages[r.url]||[]).map((img,i)=>{
  const label=lang==='zh'?(i?'展开上下文':'放大原帖'):(i?'View thread':'Enlarge post')
  return '<button type="button" class="rc-zoom" data-post="'+escape(r.url)+'" aria-haspopup="dialog"><img loading="lazy" src="'+escape(img.src)+'" alt="'+escape(img[lang])+'"><span>'+label+'</span></button>'
 }).join('')
}
function checkedPostLinks(lang,escape){
 const zh=lang==='zh'
 const groups=[
  [0,3,'Claude 与 Grok 加量','Claude and Grok boosts'],
  [3,11,'Codex 首轮与第二轮，含后续预告','Codex rounds 1–2 and forecasts'],
  [11,12,'第三轮启动','Round 3 launch'],
  [12,13,'Grok 回顾','Grok recap'],
  [13,17,'Google 启动帖及三条引用','Google launch and three quotes'],
  [17,18,'第四轮预告','Round 4 forecast'],
  [18,20,'第五轮回复与父帖','Round 5 reply and parent'],
  [20,22,'其他讨论，未确认重置','Other discussions, no reset confirmation']
 ]
 return '<details class="rc-register"><summary>'+(zh?'原帖核对清单 · 22 帖':'Source checks · 22 posts')+'</summary><p>'+
 (zh?'截至北京 12 月 29 日 23:41:51。发帖时间按 X 编号换算。引用、回复和旁证不另计轮次。':'As of Dec 29, 23:41:51 Beijing time. Post times derived from X IDs. Quotes, replies and context are not separate resets.')+'</p>'+
 groups.map(([a,b,z,e])=>'<h3>'+(zh?z:e)+'</h3>'+checkedPosts.slice(a,b).map(([name,url,posted,checked])=>
 '<p><a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">@'+escape(name)+' · '+quotaPT(posted,lang,true)+'</a> / '+quotaBJ(posted,lang,true)+'<br><small>'+(zh?'核对于 ':'Checked ')+quotaBJ(checked,lang,true)+'</small></p>').join('')).join('')+'</details>'
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('error',e=>{
 const button=e.target.closest?.('.rc-zoom')
 if(button)button.remove()
},true)
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
 const b=e.target.closest?.('.rc-zoom')
 if(!b)return
 const d=document.createElement('dialog'),close=document.createElement('button')
 const x=window.scrollX,y=window.scrollY,zh=document.documentElement.lang.startsWith('zh')
 const source=document.createElement('a'),photo=b.querySelector('img').cloneNode(true)
 const viewport=document.createElement('div'),zoom=document.createElement('button')
 source.href=b.dataset.post
 source.target='_blank'
 source.rel='noopener noreferrer'
 source.textContent=zh?'Tibo 原帖 ↗':'Tibo on X ↗'
 viewport.className='rc-photo'
 d.className='rc-view'
 close.textContent=zh?'关闭 · Esc':'Close · Esc'
 close.onclick=()=>d.close()
 zoom.textContent=zh?'原尺寸':'Actual size'
 zoom.onclick=()=>{
  const large=viewport.classList.toggle('large')
  zoom.textContent=large?(zh?'适应窗口':'Fit'):(zh?'原尺寸':'Actual size')
 }
 photo.loading='eager'
 photo.onerror=()=>{
  viewport.textContent=zh?'图片未载入，请查看原帖。':'Image unavailable. Open the original post.'
  zoom.hidden=true
 }
 viewport.append(photo)
 d.append(close,zoom,source,viewport)
 document.body.append(d)
 d.onclose=()=>{
  d.remove()
  const focus=b.isConnected?b:document.querySelector('a[href="'+source.href+'"]')
  focus?.focus({preventScroll:true})
  window.scrollTo(x,y)
 }
 d.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();d.close()}}
 d.showModal()
})

const announcementGroups=[
 {
  "brand": "OpenAI",
  "product": "Codex",
  "cards": [
   {
    "key": "openai-tibo-newyear-2027-round-6",
    "author": "Tibo",
    "user": "thsottiaux",
    "url": "https://x.com/thsottiaux/status/2138805081932001443",
    "posted": "2027-01-01T01:10:43+00:00",
    "quote": "Enjoy a full usage reset to start the year in style.",
    "status": [
     "第六轮 · 已落地",
     "Round 6 · Landed"
    ],
    "when": [
     "12/31 17:00 PT · 北京 1/1 09:00",
     "Dec 31 17:00 PT · Jan 1 09:00 Beijing"
    ],
    "copy": [
     "新年全量重置已落地，Tibo 17:10 PT 发帖确认。原帖未列套餐与地区，到账以账户用量页为准。",
     "New Year full reset landed; Tibo confirmed at 17:10 PT. Plans and regions were not listed; check your usage page."
    ]
   },
   {
    "key": "openai-tibo-christmas-2026-round-5",
    "author": "Tibo",
    "user": "thsottiaux",
    "url": "https://x.com/thsottiaux/status/2137714741552595054",
    "posted": "2026-12-29T00:58:05.862+00:00",
    "quote": "We will reset again tomorrow",
    "status": [
     "第五轮 · 已落地",
     "Round 5 · Landed"
    ],
    "when": [
     "12/29 PT · 北京 12/29 16:00 至 12/30 16:00 前",
     "Dec 29 PT · Dec 29 16:00 to Dec 30 16:00 Beijing"
    ],
    "copy": [
     "12 月 29 日 17:37 PT Tibo 称已启动，18:00 PT 前传播；后续第六轮已于 1 月 1 日落地。",
     "Started Dec 29, propagated by 18:00 PT; round 6 followed on Jan 1."
    ]
   },
   {
    "key": "openai-tibo-christmas-2026-round-4",
    "author": "Tibo",
    "user": "thsottiaux",
    "url": "https://x.com/thsottiaux/status/2137685978311720999",
    "posted": "2026-12-28T23:03:48.171+00:00",
    "quote": "we're going to stick to the script and ship a reset by 4pm PST.",
    "status": [
     "第四轮 · 已落地",
     "Round 4 · Landed"
    ],
    "when": [
     "12/28 16:00 PT 前 · 北京 12/29 08:00 前",
     "By Dec 28 16:00 PT · Dec 29 08:00 Beijing"
    ],
    "copy": [
     "12 月 28 日 16:00 PT 前启动，后续第五轮已接续。",
     "Launched by Dec 28, 16:00 PT; round 5 followed."
    ]
   },
   {
    "key": "openai-tibo-christmas-2026-daily",
    "author": "Tibo",
    "user": "thsottiaux",
    "url": "https://x.com/thsottiaux/status/2137338978378641753",
    "posted": "2026-12-28T00:04:56.940+00:00",
    "quote": "At 4pm PST today, something was pressed. It takes 10-15 minutes for the world to notice.",
    "status": [
     "第三轮 · 已宣告启动",
     "Round 3 · Launch reported"
    ],
    "when": [
     "12/27 16:00 PT · 北京 12/28 08:00",
     "Dec 27 16:00 PT · Dec 28 08:00 Beijing"
    ],
    "copy": [
     "Tibo 称已触发重置，预计 10 至 15 分钟后可见；后续轮次已接续。",
     "Visible within 10–15 minutes per Tibo; later rounds followed."
    ]
   },
   {
    "key": "openai-tibo-christmas-2026-round-2",
    "author": "Tibo",
    "user": "thsottiaux",
    "url": "https://x.com/thsottiaux/status/2136995950824673692",
    "posted": "2026-12-27T01:21:52.798+00:00",
    "quote": "Plus reset got a bit stuck, but done now.",
    "status": [
     "第二轮 · 仅确认 Plus",
     "Round 2 · Plus confirmed"
    ],
    "when": [
     "12/26 17:21:52 PT 发帖 · 北京 12/27 09:21:52",
     "Posted Dec 26 17:21:52 PT · Dec 27 09:21:52 Beijing"
    ],
    "copy": [
     "Plus 延迟后已恢复。同帖后半段是第三轮预告，其他套餐未获确认。",
     "The confirmation covers Plus only. The later forecast in the same post refers to round 3."
    ]
   },
   {
    "key": "openai-tibo-christmas-2026",
    "author": "Tibo",
    "user": "thsottiaux",
    "url": "https://x.com/thsottiaux/status/2136595292728484104",
    "posted": "2026-12-25T22:49:48.464+00:00",
    "quote": "Mostly propagated. Second reset landing tomorrow by 4pm PST.",
    "status": [
     "第一轮 · 大部分生效",
     "Round 1 · Mostly applied"
    ],
    "when": [
     "12/25 14:49:48 PT 发帖 · 北京 12/26 06:49:48",
     "Posted Dec 25 14:49:48 PT · Dec 26 06:49:48 Beijing"
    ],
    "copy": [
     "首轮已大部分生效。后一句预告的是第二轮，没有说明首轮全部完成时间。",
     "The first round had no confirmed finish time. The next sentence forecasts a separate round."
    ]
   }
  ]
 },
 {
  "brand": "Google",
  "product": "Antigravity · Gemini",
  "cards": [
   {
    "key": "google-antigravity-gemini-newyear-2027",
    "author": "Varun Mohan",
    "user": "_mohansolo",
    "url": "https://x.com/_mohansolo/status/2139131737057951781",
    "posted": "2027-01-01T22:48:43+00:00",
    "quote": "Hi, I am Varun and I'm starting the year with a reset for all Gemini quota on Antigravity. 2026 had so many updates to the product but 2027 will make it seem like a slow year 😀",
    "status": ["新年重置 · 已落地","New Year reset · Landed"],
    "when": ["1/1 14:48 PT · 北京 1/2 06:48","Jan 1 14:48 PT · Jan 2 06:48 Beijing"],
    "copy": ["Varun 称以全部 Gemini 额度重置开启新年。套餐、地区、额度窗口及每周刷新是否变化未公布。","All Gemini quota on Antigravity reset to start the year. Plans, regions, windows and any weekly-refresh change unspecified."]
   },
   {
    "key": "google-antigravity-gemini-dec28-2026",
    "author": "Varun Mohan",
    "user": "_mohansolo",
    "url": "https://x.com/_mohansolo/status/2137657618319728735",
    "posted": "2026-12-28T21:11:06.622+00:00",
    "quote": "Resetting Gemini quota again for all Antigravity users without changing weekly refresh time!",
    "status": [
     "已落地",
     "Landed"
    ],
    "when": [
     "12/28 13:11:06 PT 发帖 · 北京 12/29 05:11:06",
     "Posted Dec 28 13:11:06 PT · Dec 29 05:11:06 Beijing"
    ],
    "copy": [
     "Varun 称正为全部 Antigravity 用户重置 Gemini 额度。实际起止时间未知，周刷新时间不变。",
     "The post covers Gemini in Antigravity. Neither the actual start nor completion time is known."
    ]
   }
  ]
 },
 {
  "brand": "Anthropic",
  "product": "Claude",
  "cards": [
   {
    "key": "claude-holiday-boost-2026",
    "author": "Claude",
    "user": "claudeai",
    "url": "https://x.com/claudeai/status/2135101202266481127",
    "posted": "2026-12-21T19:52:49.539+00:00",
    "quote": "we’re increasing usage limits up to 2x on eligible paid plans until Jan 3, 4pm PT.",
    "status": [
     "节日加量 · 最高两倍",
     "Holiday boost · Up to 2×"
    ],
    "when": [
     "截至 1/3 16:00 PT · 北京 1/4 08:00",
     "Until Jan 3 16:00 PT · Jan 4 08:00 Beijing"
    ],
    "copy": [
     "符合条件的付费套餐可享临时加量。已用额度不会清零，API 和另购点数不在范围内。",
     "Existing usage stays on the meter. The offer excludes API usage and separately purchased credits."
    ]
   }
  ]
 },
 {
  "brand": "xAI",
  "product": "Grok Bot",
  "cards": [
   {
    "key": "grok-bot-weekly-double-dec22",
    "author": "Grok Bot",
    "user": "bot",
    "url": "https://x.com/bot/status/2135511441415491678",
    "posted": "2026-12-22T23:02:58.174+00:00",
    "quote": "We've doubled weekly limits for all Grok Bot users through January 4.",
    "status": [
     "周额度翻倍 · 限时加量",
     "Weekly allowance · 2× boost"
    ],
    "when": [
     "至 1/4 · 原帖未注明截止时区",
     "Through Jan 4 · Cutoff zone unspecified"
    ],
    "copy": [
     "公告称面向全部 Grok Bot 用户。团队及企业席位仍待核实。",
     "Team and enterprise coverage remains unverified."
    ]
   }
  ]
 }
]
function shortEvent(key,lang){
 const a=announcementGroups.flatMap(g=>g.cards).find(c=>c.key===key)
 const i=Number(lang==='en')
 return a?a.when[i]+' · '+a.copy[i]:''
}

function announcementStream(lang,esc,now=Date.now()){
 const zh=lang==='zh',i=Number(!zh)
 const t=(a,b)=>zh?a:b
 const groups=announcementGroups.map(g=>{
  const cards=g.cards.map(c=>{
   const past=c.key.endsWith('round-5')&&resetState({id:c.key},now)==='past'
   const status=c.status[i]
   const images=resetProof(c,lang,esc).match(/<button[\s\S]*?<\/button>/g)||[]
   const shot=resetShots[c.key]?'<a class="reset-shot" href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" width="640" height="640" src="/art/reset-shots/'+esc(c.key)+'.jpg" alt="'+t('原帖截图','Original post screenshot')+'"><span>'+t('原帖截图 · 点击看原帖','Original post · tap to view')+'</span></a>':''
   const gallery=shot?shot+(images[1]?'<details><summary>'+t('查看同一回复的上下文','Show the reply in context')+'</summary>'+images[1]+'</details>':''):(images.length?images[0]:'')
   const official=c.key==='claude-holiday-boost-2026'?'<a class="post-rule" target="_blank" rel="noopener noreferrer" href="https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion">'+t('活动规则 ↗','Offer terms ↗')+'</a>':''
   return '<article class="post-pair" data-event="'+esc(c.key)+'"><div class="post-event"><strong>'+esc(status)+'</strong><time>'+esc(c.when[i])+'</time><p>'+esc(c.copy[i])+'</p>'+official+'</div>'+
    '<div class="source-post"><a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.author)+' · @'+esc(c.user)+' ↗</a>'+
    '<time datetime="'+esc(c.posted)+'">'+t('发帖 ','Posted ')+quotaPT(c.posted,lang,true)+' / '+quotaBJ(c.posted,lang,true)+'</time>'+
    '<blockquote lang="en" cite="'+esc(c.url)+'">'+esc(c.quote)+'</blockquote>'+gallery+'</div></article>'
  }).join('')
  return '<section class="post-company" data-company="'+esc(g.brand)+'"><h3>'+esc(g.brand)+'<span>'+esc(g.product)+'</span></h3>'+cards+'</section>'
 }).join('')
 return '<section id="announcements" class="post-stream"><h2 class="post-title">'+t('公告与预告','Announcements and previews')+'</h2>'+groups+'</section>'
}
