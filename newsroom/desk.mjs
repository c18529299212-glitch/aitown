import {rank,canonical} from '../source/overseas/rank.mjs'
import {editionKey,publish} from '../source/worker/editor.mjs'

const hour=3600000
const clean=(s,n=110)=>String(s||'').replace(/https?:\/\/\S+|[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/gi,' ').replace(/\s+/g,' ').trim().slice(0,n)
const relevant=/\b(ai|llms?|agents?|anthropic|claude|codex|openai|qwen\w*|gemini|gpt|models?|deepseek|huggingface|gpu|worldflow|machine learning|neural|inference|diffusion|transformers?)\b/i
const key=x=>canonical(x.original||x.url)
const fresh=(time,at)=>Number.isFinite(Date.parse(time)) && Date.parse(time)<=at+6*60000 && Date.parse(time)>=at-48*hour
const social=x=>x.channel==='hn'||x.channel==='hn3'
export function prepare({primary,h},base,at,noon=[]) {
  const ok=new Set(primary.reports.filter(r=>r.ok&&r.at===primary.asof).map(r=>r.key))
  const usableMain=ok.size>0 && Math.abs(Date.parse(primary.asof)-at)<5*60000
  const usableH=Math.abs(Date.parse(h.captured)-at)<5*60000 && Object.keys(h.feeds).length>0
  const ranked=usableH?rank(base,h):[]
  const records=new Map(), origin=new Map()
  function add(x) {
    const k=key(x)
    if(!k||!canonical(x.url)||!x.title||!fresh(x.time,at))return
    const old=records.get(k)
    if(!old)records.set(k,x)
    else if(old.via!==x.via)old.also=[...new Set([...(old.also||[]),x.via])]
  }
  for(const [channel,feed] of Object.entries(h.feeds)){
    for(const row of feed.items)origin.set(channel+'|'+row.url,row)
  }
  for(const g of ranked){
    const i=g.items[0], raw=origin.get(i.source+'|'+i.url)
    if(!raw)continue
    const channel=i.source,source=({github:'GitHub',hn:'Hacker News',google:'Google News',reddit:'Reddit'})[channel]
    if(!source)continue
    add({url:i.url,title:i.title,time:i.time,channel,source,via:'Horizon',observed:h.captured,
      kind:channel==='hn'||channel==='reddit'?'community':channel==='github'?'project':'media',
      context:raw.context,points:raw.score,comments:raw.descendants,today:raw.stars_period,
      discussion:i.discussion,provider:i.provider,priority:g.score,correction:g.update,related:g.related,prerelease:i.prerelease})
  }
  if(usableMain){
    for(const x of primary.news)if(ok.has(x.channel))
      add({...x,via:'primary',observed:primary.asof})
    for(const section of ['trending','models','repos','launch'])if(ok.has(section)){
      for(const x of primary[section])add({...x,source:section==='models'?'Hugging Face':'GitHub',
        via:'primary',kind:section==='models'?'model':'project',channel:section,
        time:primary.asof,observed:primary.asof})
    }
  }
  if(!records.size)throw Error('No fresh observations from this run. No issue created.')
  const current=records.size
  for(const x of noon) add({...x,carried:true,via:'14/'+x.via})
  return {records:[...records.values()],ranked,current,ok:usableMain?[...ok]:[],usableH}
}

// Only measured metadata or a verbatim match to an existing bilingual edit may
// create draft copy. Discovery headlines alone require a human/agent editor.
function copy(x,base) {
  const title=clean(x.title,85), url=x.url
  if(!title||x.prerelease||x.correction||x.channel==='google'||x.channel==='reddit')return
  const t=base.translations?.[url]
  if(t?.original===x.title&&t.summary&&t.summaryEn&&t.title&&t.titleEn&&/[\u3400-\u9fff]/.test(t.summary+t.title)&&!social(x)&&x.channel!=='hn'){
    const note=t.sections?.findLast(s=>/建议|复核|验证|示例|举例|局限/.test(s.heading)&&s.body&&s.bodyEn&&s.headingEn)
    const cn=note&&note.heading+' · '+note.body
    const en=note&&note.headingEn+' · '+note.bodyEn
    const reusable=note&&cn.length<=360&&en.length<=360&&clean(cn,360)===cn&&clean(en,360)===en
    return {url,title:clean(t.title),titleEn:clean(t.titleEn),body:clean(t.summary,560),bodyEn:clean(t.summaryEn,560),
      why:reusable?cn:'复核原文日期、适用对象及后续更正，再判断这条变动是否影响当前工作。',
      whyEn:reusable?en:'Check the original date, eligibility and subsequent corrections before changing a workflow.'}
  }
  if(social(x)&&relevant.test(title)&&Number.isSafeInteger(x.points)&&Number.isSafeInteger(x.comments)){
    return {url,title:'社区讨论｜'+title,titleEn:'HN discussion · '+title,
      body:'Hacker News 上的「'+title+'」在采集时为 '+x.points+' 分、'+x.comments+' 条评论。分数反映社区关注度，帖子时间只代表讨论开始时间。',
      bodyEn:'The Hacker News thread “'+title+'” had '+x.points+' points and '+x.comments+' comments at capture. The post dates the discussion, not the original work.',
      why:'核对被引用的研究、样本和测试条件，再看高分评论是否提出了可复现的反例。',
      whyEn:'Compare the cited work and its test conditions with any reproducible counterexamples raised in comments.'}
  }
  if(x.kind==='project'&&Number.isSafeInteger(x.today)&&relevant.test(title+' '+(x.context||x.desc||''))&&/^[\w.-]+\/[\w.-]+$/.test(title)){
    const g=base.guides?.[url]
    return {url,title:'开源观察｜'+title,titleEn:'Repository watch · '+title,
      body:((g?.intro?clean(g.intro,150).replace(/[。！]$/,'')+'。':'')+'GitHub 日榜采样时，'+title+' 显示当天新增 '+x.today+' 星。这是榜单读数，不能据此推算安装量。').trim(),
      bodyEn:((g?.en?clean(g.en,240).replace(/[.!]$/,'')+'. ':'')+'GitHub Trending showed '+x.today+' stars today for '+title+' at capture. The figure measures attention, not installations.').trim(),
      why:'采用前先核对仓库许可和最近正式版本，再用一组脱敏输入检查结果和人工修正量。该试验尚未执行。',
      whyEn:'Check the license and latest stable release. A suggested, untested trial is to measure corrections on a redacted sample.'}
  }
  if(x.kind==='model'&&Number.isSafeInteger(x.downloads)&&Number.isSafeInteger(x.likes)){
    return {url,title:'模型观察｜'+title,titleEn:'Model watch · '+title,
      body:'Hugging Face 的文本生成模型 '+title+' 在采样时显示 '+x.downloads+' 次下载和 '+x.likes+' 个赞。下载次数不能说明有多少独立用户。',
      bodyEn:'Hugging Face listed '+x.downloads+' downloads and '+x.likes+' likes for the text generation model '+title+' at capture. Downloads do not count unique users.',
      why:'先读模型卡中的许可和硬件要求，再用同一批提示词比较响应时间与错误率。尚未实测。',
      whyEn:'Check the license and hardware requirements on the model card. A matched latency and error-rate trial is still needed.'}
  }
}

export function validate(issue,records,asof) {
  const allowed=new Map(records.filter(x=>x.channel!=='google'&&canonical(x.url)).map(x=>[x.url,x]))
  const news=[],trending=[],models=[]
  for(const x of allowed.values()){
    if(['model','project'].includes(x.kind)){
      const {source,...row}=x
      if(x.kind==='model')models.push(row)
      else trending.push({...row,stars:x.stars??0})
    }else news.push(x)
  }
  const d={news,trending,models,launch:[],repos:[],editions:[],asof}
  const out=publish(d,{news:{},guides:{}},{type:'report',revision:asof,asof,issue},Date.parse(asof))
  return out.editions[0]
}

export function draft(records,base,asof,recent=[]) {
  const identity=x=>canonical(x.original||x.url).replace(/^github\.com\/[^/]+\/[^/]+/i,s=>s.toLowerCase())
  const used=new Set(recent.map(identity))
  const choices=records.map(x=>({x,item:copy(x,base)})).filter(c=>c.item&&!used.has(identity(c.x))&&!used.has(canonical(c.x.discussion)))
  const sources=new Set(),items=[]
  for(const {x,item} of choices){
    if(sources.has(x.source))continue
    items.push(item)
    sources.add(x.source)
    if(items.length===4)break
  }
  if(items.length<3&&sources.size>=2){
    for(const {item} of choices)if(!items.includes(item)){items.push(item);break}
  }
  if(items.length<3)throw Error('Not enough sourced bilingual items. Review candidates and retry.')
  const key=editionKey(asof),am=key.endsWith('-am')
  return validate({key,title:'Aitown '+(am?'早报':'晚报')+'｜'+items[0].title.slice(0,80),
    titleEn:'Aitown '+(am?'AM':'PM')+' | '+items[0].titleEn.slice(0,90),
    lead:'本期跟踪 '+items.length+' 条 AI 线索，来源包括 '+[...sources].join('、')+'。关注度数据均以各自采样时刻为准。',
    leadEn:'This issue tracks '+items.length+' AI leads from '+[...sources].join(', ')+'. Activity figures reflect each source at capture.',
    takeaway:'优先核对原始证据和适用条件，再决定试用哪些项目。社区热度和下载量不能证明实际效果。',
    takeawayEn:'Check primary evidence and eligibility before choosing what to trial. Popularity and downloads cannot establish performance.',
    items},records,asof)
}
