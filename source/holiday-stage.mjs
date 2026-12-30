// Change only this edition's reminder. The raw review snapshot stays intact.
export function holidayStage(data,now=Date.now()){
 if(now<Date.parse('2026-12-25T08:00:00Z'))return data
 const item=data.news.find(x=>x.id==='claude-reset-deadline'&&x.time==='2026-12-25')
 if(!item)return data
 const previous=data.translations[item.url]
 const ended=now>=Date.parse('2027-01-04T00:00:00Z')
 const title=ended?'Claude 节日用量活动已结束':'Claude 手动重置已结束，用量减半持续至北京时间 1 月 4 日 08:00'
 const titleEn=ended?'Claude’s holiday usage promotion has ended':'Claude’s manual reset has closed. Half-rate usage runs through January 3 Pacific time'
 const summary=ended?'一次性重置和用量减半均已到期。常规刷新时间未变。':'北京时间 12 月 25 日 15:59 后，未使用的一次性重置已失效。符合条件的新增用量仍按一半计入限额。'
 const summaryEn=ended?'Both offers have expired. The regular reset schedule is unchanged.':'Unused resets expired after December 24 at 11:59 p.m. Pacific. Eligible usage counts at half rate until January 3, 2027 at 4 p.m. Pacific.'
 const sections=[previous.sections[0],{
  heading:'两项活动的时间线',headingEn:'How the two deadlines worked',
  body:'一次性重置的最后使用时间是北京时间 2026 年 12 月 25 日 15:59。它清除适用的五小时和每周用量，保留原定刷新时间。另一项自动加赠按一半计算活动期间的新增用量，截止时间为北京时间 2027 年 1 月 4 日 08:00。两者都不适用于 API。',
  bodyEn:'The one-time reset expired on December 24, 2026 at 11:59 p.m. Pacific. It cleared applicable five-hour and weekly usage without moving scheduled resets. The separate automatic offer counts qualifying usage at half rate for the promotion period ending January 3, 2027 at 4 p.m. Pacific. Both offers exclude API usage.'
 },{
  heading:'Aitown 示例 · 核对报价任务',headingEn:'Aitown example · Reviewing quotes',
  body:'未实测。安排下一批报价时，以用量页的实际余额和常规刷新时间估算工作量。已经失效的重置机会不能计入剩余容量。',
  bodyEn:'Untested scenario. Size the next batch of quotes using the current meter and scheduled refresh. Leave expired resets out of capacity estimates.'
 }]
 const row={...previous,original:titleEn,title,titleEn,summary,summaryEn,sections}
 return {...data,news:data.news.map(x=>x===item?{...item,title:titleEn,summary:summaryEn}:x),translations:{...data.translations,[item.url]:row}}
}
