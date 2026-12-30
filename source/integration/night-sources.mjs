// Keep the approved raw news snapshot intact. Add verified attribution and reader links to the public edition.
const sources=new Map([
 ['https://www.wired.com/story/google-gemini-ai-gems-are-becoming-skills-and-theyre-free-for-everyone-to-use/',[
  'David Nield',['https://support.google.com/gemini/answer/18560919?hl=en','Google 迁移时间和文件限制','Google migration dates and file limits']]],
 ['https://www.wired.com/story/youll-need-to-update-your-phone-more-often-now/',[
  'Kate O’Flaherty',['https://support.apple.com/en-us/118575','Apple 系统更新说明','Apple update instructions'],['https://support.google.com/android/answer/7680439?hl=en','Android 版本和更新状态','Android versions and update status']]]
])
export function noteSources(d){
 for(const x of d.news){
  const facts=sources.get(x.url)
  if(!facts)continue
  const row=d.translations[x.url]
  if(row?.original!==x.title)continue
  const [author,...links]=facts
  row.sourceInfo={author:[author],published:'2026-12-26'}
  row.links=links
  x.illustration=true
 }
 return d
}
