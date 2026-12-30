// Copy edits apply only to the checked edition and the original URLs, never to future revisions.
const edits={
 'codex-thread-switch':['Which model will your next Codex message use?', 'From Dec. 23, sending a message in an older GPT-5.6 thread switches Sol to GPT-6.2 Sol and Terra to GPT-6.1 Terra.'],
 'codex-0-180-0-mcp-progress':['Codex CLI 0.180.0 lets you set reasoning effort and follow long-running tools', 'Set --effort in codex exec and codex review. Compatible MCP tools can now show progress while you wait.'],
 'kimi-k3-2-flash':['Kimi K3.2 Flash can read images and video in a million-token context', 'Kimi is rolling out video input in its apps. On Dec. 23, its public API page still listed Flash as unavailable.'],
 'no-human-in-the-loop':['What does AI-led learning look like at Alpha School?', 'The Verge follows a student at Alpha School. Timeback’s founder praises the software, but the excerpt offers no independent measure of learning gains.',
 ['How to read the claim','The available account describes a child using the product. It does not tell us how students performed against a comparable class or how much help they got from adults. Those details matter if a school is deciding whether to change its teaching model.','如何看待这项主张','现有片段描述了一名学生的使用情境，未说明与同等条件的其他班级相比，学生成绩如何，也没有量化成人提供的帮助。学校在考虑改变教学方式时，需要这些信息。'],
 ['Aitown analysis · What to ask a school','Ask for a sample lesson, a follow-up assessment several weeks later and the time teachers spent helping individual students. Compare the results with a class studying the same material. A shorter lesson alone tells you little about retention.','Aitown 分析 · 可以向学校了解什么','可以索取一节样课、几周后的复测结果，以及教师对学生的个别辅导时间。再和学习同一内容的班级对照。仅凭课程缩短，难以判断学生记住了多少。']],
 'violet-phone-vibe-code-ai-apps-os':['The $99 Violet Phone lets owners build apps with AI', 'The Verge reports that Immortal Protocols lets buyers customize much of the phone’s software by describing the apps they want.',
 ['What the price buys','The $99 figure is the reported price of the phone. The report describes a way to create apps, but the available details do not establish which parts of the operating system users can replace or how long a custom app will keep working.','99 美元对应什么','99 美元是报道所列的手机价格。现有信息介绍了应用创建方式，尚不能确认系统中哪些部分可以替换，或自制应用能使用多久。'],
 ['Aitown analysis · Try one small task','Imagine a shop owner building a stock counter. Start with ten fictional items. Change a quantity, restart the phone and export the list. Check that the totals survive and the app never asks for unrelated permissions. These are proposed checks, not results from a device test.','Aitown 分析 · 从一个小任务开始','假设店主想做库存计数器，可以先输入十件虚构商品。修改数量后重启手机，再导出清单。检查总数是否保留，应用有没有索取无关权限。这是试验建议，未经真机测试。']],
 'former-student-tricked-me-for-new-york-times-story-about-ai':['What the cheating debate misses about AI in college', 'A WIRED contributor argues that a focus on cheating leaves a larger question unanswered. What can students do on their own after using AI?'],
 'ainews-openhands-micro1':['Why buyers are approaching software teams for their code', 'Latent Space reports a $25,000 offer for a codebase and a separate approach to buy OpenHands. Neither account establishes a completed sale.',
 ['Two different offers','The first account concerns access to a founder’s code. The second concerns a customer interested in buying a company. A proposed price for a codebase cannot tell us what that company is worth, and the reports do not establish a market price for training data.','两种不同的报价','前一件事涉及一名创始人的代码库，后一件事涉及一位客户有意收购公司。代码库的报价不能用来估算整家公司的价值，已有报道也无法确定训练数据的市场价。'],
 ['Aitown analysis · Before licensing code','A team considering such an offer could list which files it owns, which contain customer material and which are subject to third-party licenses. Ask whether the buyer wants one-time evaluation rights, ongoing updates or training rights before comparing offers.','Aitown 分析 · 授权前要弄清什么','考虑这类报价时，可以先列明哪些文件属于团队，哪些包含客户材料，哪些受第三方许可约束。比较报价前还要确认买方想要一次性评估、持续更新还是训练使用权。']],
 'meet-the-eus-russia-hawk-who-wants-to-target-crypto-to-put-putin-in-his-place':['Estonia’s prime minister proposes tighter controls on crypto to pressure Russia','WIRED reports that the 2027 proposals also cover travel by Russian citizens and exports of alumina.'],
 'llm-anthropic':['llm-anthropic 0.32 adds Claude Opus 5.6 and Sonnet 5.6','Simon Willison’s update adds both models to the LLM plugin. Access still depends on the account you use.'],
 'grammarly-expert-review-ai-lawsuit-settlement':['Grammarly’s parent agrees to settle lawsuit over AI expert reviews','The Verge reports a $3 million to $3.5 million settlement over allegations that Superhuman used experts’ names without permission.'],
 'friends-ai-pendant-now-does-errands-for-a-whopping-999-a-month':['Friend adds web browsing and shopping to its AI pendant','TechCrunch reports that the company is adding online errands as it moves to a premium subscription.']
}
export function editEnglish(d){
 if(d.asof!=='2026-12-23T12:06:26.772Z')return d
 for(const x of d.news){
  const row=d.translations[x.url],copy=edits[x.id]
  if(!Array.isArray(copy)||row?.original!==x.title)continue
  const [titleEn,summaryEn,...parts]=copy
  Object.assign(row,{titleEn,summaryEn})
  if(parts.length&&!row.sections?.length)row.sections=parts.map(([headingEn,bodyEn,heading,body])=>({headingEn,bodyEn,heading,body}))
 }
 for(const issue of d.editions){
  if(issue.key==='2026-12-23-pm')Object.assign(issue,{
   titleEn:'Aitown PM: Who watches an AI agent at work?',
   leadEn:'When an agent operates a computer, someone has to decide what it can read, what it can change and when to stop it. Tonight we look at monitoring tools, the evidence behind safety decisions and what changes when a model runs locally.',
   takeawayEn:'Pick one tool your agent can use. List the files it can read, what it can change, where it can send data and who approves each action. Then check how to undo a mistake.'})
  if(issue.key==='2026-12-23-am')Object.assign(issue,{
   titleEn:'Aitown AM: How do you check an AI system’s work?',
   leadEn:'A financial analyst needs to trace a figure to a filing. A developer needs to reproduce a fix. A robotics team needs a way to stop a task. This morning we look at the evidence each team needs before it trusts a result.',
   takeawayEn:'For one task, save the input, the expected result and the evidence a reviewer would need. Decide in advance when to intervene and how to restore the previous version.'})
 }
 return d
}
