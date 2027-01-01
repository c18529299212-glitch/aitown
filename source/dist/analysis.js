// Editorial commentary keyed by exact source URL. Examples are illustrative.
const newsAnalysis = {
"https://openai.com/index/opening-an-openai-office-in-canada":[
['OpenAI · 在多伦多扩充团队','12 月 22 日，OpenAI 宣布计划在多伦多开设办公室。负责 OpenAI for Countries 的 George Osborne 谈到在当地扩大招聘，让加拿大人才可以留在本国发展。按 OpenAI 的统计，加拿大已进入其全球 API 开发者市场前十。','OpenAI · A larger team in Toronto','On December 22, OpenAI announced plans for a Toronto office. George Osborne, who leads OpenAI for Countries, described local hiring as a way to build a career in AI within Canada. The company counts Canada among its ten largest markets for API developers.'],
['一件商品在哪里，一笔交易凭什么','Loblaw 的 Robin 助手提醒店长留意有库存却没上架的商品。KPMG 加拿大已向超过 3,000 名员工提供 ChatGPT Enterprise，交易咨询团队还用 Codex 查阅数千页财务和交易材料。这两个数字分别描述部署范围和材料规模，公告没有给出节省的工时。','A missing product and a paper trail','Loblaw’s Robin helps managers notice products left in the stockroom. KPMG Canada made ChatGPT Enterprise available to over 3,000 staff. Its deal advisers use Codex across thousands of pages of transaction and financial records. These figures describe reach and document volume, leaving hours saved open.'],
['创业和社区服务','公告还介绍了两项合作。Creative Destruction Lab 网络里的创业者可以获得技术支持和使用额度。地方新闻网络 Village Media 则通过 Open Door 等工具帮居民寻找食物援助、住房和医疗服务。','Founders and local services','Creative Destruction Lab connects founders with credits and technical advice. Local publisher Village Media works on tools including Open Door to help people locate food assistance, housing and health services.'],
['Aitown 假设 · 库存案例里，先看还没到的货','假设仓库里只剩 80 件商品，过去一周卖出 120 件。只看这两个数字，采购员可能急着补货。但如果明天还有 200 件入库，今天追加订单就可能形成积压。一个有用的助手需要同时列出现货、在途数量、预计到货日和已承诺的订单，让采购员知道建议依赖哪些条件。','Aitown example · The shipment that changes the answer','Suppose a shop has 80 units left after selling 120 last week. That might trigger a reorder. If 200 units arrive tomorrow, another order could create excess stock. A useful recommendation would show inventory, incoming shipments, delivery dates and existing commitments together so a buyer can challenge its assumptions.'],
['财务文件里，先找到差异','例如合同写明分两期付款，发票却列出了全部金额。助手可以先标出两份文件各自的页码、条款和数字，财务人员再判断是否另有补充协议。试用时，可以抽取已经人工核对过的旧单据，比较漏掉的差异和复核时间。','Finding discrepancies in documents','A contract may specify two installments while an invoice requests the full amount. An assistant could point to the relevant pages and amounts. A reviewer can then look for an amendment. Previously reviewed files make a useful test set for measuring missed discrepancies and review time.'],
['公告还没回答什么','这些数字和流程是为说明应用场景而设的例子。仅凭当前公告摘要，还无法判断具体企业节省了多少成本，也无法推断新办公室的招聘规模或产品交付时间。','Limits of the announcement','These figures and workflows are illustrative. The announcement summary does not establish measured savings for individual customers, the size of the Toronto team or a product delivery schedule.']],
"https://huggingface.co/blog/LiquidAI/lfm3-dflash2":[
['先拆开“最高 4.5 倍”','Liquid AI 给出的是最高加速值。读这个数字前，先确定计时从哪里开始。用户点下发送、看到第一个字、等到完整回答，是三个不同的时刻。即使生成阶段明显加快，加载模型和处理长输入仍可能占掉大部分等待时间。','What does “up to 4.5×” measure?','Liquid AI reports a peak speedup. Start by asking where the timer starts and stops. Pressing send, seeing the first word and receiving a complete answer are different events. Model loading and long prompts can dominate the wait even when generation speeds up.'],
['草稿模型如何帮忙','可以把草稿模型理解成先写出一段候选内容的助手，再由主模型检查哪些部分可以采用。候选内容经常被采用时，一轮检查就能推进多个词元。如果候选频繁被退回，起草和检查本身也需要时间。这解释了为什么同一设备上不同任务的体验可能有差别。','Where a draft model helps','A draft model proposes a continuation for the main model to check. If much of the draft is accepted, one check can advance several tokens. When proposals are frequently rejected, the work of drafting and checking takes time of its own. Different prompts can therefore produce very different experiences.'],
['一个端到端的算例','假设加载和处理输入共用 4 秒，生成回答用 9 秒，总共 13 秒。即使生成部分达到 4.5 倍速度，整次等待也要 4 加 2 秒，约为原来的 46%。这是说明计时口径的假设算例，并非发布方的设备实测。','An end-to-end example','Suppose loading and prompt processing take four seconds and generation takes nine. At 4.5 times the generation speed, the whole request still takes six seconds instead of thirteen. That is about 46% of the original wait. This is an illustration, not a published device measurement.'],
['手机上值得再测一轮','用同一台手机分别试短问答、长文摘要和连续多轮对话。固定输入和输出长度，分开记录首次启动与热启动的耗时，再观察连续使用后的温度和耗电。对离线助手来说，十分钟后的速度可能比第一次演示更有参考价值。','Testing a phone over time','Use the same phone for short questions, long summaries and repeated conversation. Match input and output lengths across runs, time cold and warm starts separately, and check heat and battery use over repeated requests. Sustained performance may matter more than the first demonstration.']],
"https://techcrunch.com/2026/12/22/are-we-in-the-middle-of-the-next-crypto-war/":[
['TechCrunch · Lucas Ropek · 2026 年 12 月 22 日 07:00 PST','12 月 2 日，美国国家安全局（NSA）警告，AI 在数学领域的进展可能影响数字安全。12 月 5 日，OpenAI 与 Anthropic 发表联合声明。三天后，两家公司披露已限制部分密码学研究使用其前沿模型。争论随之转向一个政策问题：谁有权决定哪些研究者能继续使用这些工具？','TechCrunch · Lucas Ropek · December 22, 2026 · 07:00 PST','On December 2, the US National Security Agency warned that advances in AI mathematics could affect digital security. OpenAI and Anthropic issued a joint statement on December 5. Three days later, they disclosed limits on the use of their leading models for some cryptography research. The ensuing policy debate centered on who decides which researchers retain access.'],
['公开信与另一种质疑','12 月 11 日，近 300 名密码学研究者联署公开信，呼吁实验室重新考虑限制。联署人、密歇根大学助理教授 Paul Grubbs 担心，长期限制会让权力集中到政府手里。没有联署的安全研究者 Christopher Soghoian 也批评了限制，但他更质疑政府如何向公众描述风险，以及紧迫感如何影响国会拨款。这是他对政府动机的判断。','Two critics with different concerns','Nearly 300 cryptographers signed a December 11 letter asking the labs to reconsider. Signatory Paul Grubbs of the University of Michigan feared a lasting shift in power toward government. Christopher Soghoian, who did not sign, also criticized the restrictions. He questioned how officials presented the risk and argued that the sense of urgency helped secure congressional funding. That account of government motives is his interpretation.'],
['为什么旧争论又回来了','Ropek 回顾了上世纪九十年代的 Clipper 芯片争议。当时的焦点是执法部门应否获得读取加密通信的特殊权限。2013 年，斯诺登披露的文件又让 NSA 的相关秘密项目受到公众审视。这一次，争论发生在研究工具的提供环节，实验室的服务规则会直接影响谁能参与独立研究。','Why the dispute sounds familiar','Ropek traces the debate to the 1990s controversy over the Clipper chip and special access to private communications for law enforcement. The Snowden disclosures in 2013 brought secret NSA programs under fresh scrutiny. Today, the dispute also concerns the role of private labs whose service rules shape participation in independent research.'],
['Aitown 假设 · 如果审稿期间规则变了','假设研究团队按资助方要求留存了记录，期刊半年后请作者补交材料，此时服务商已经修改使用规则。资助方的许可、期刊的复核要求和服务商的授权可能各不相同。编辑可以请作者列出规则生效日、受影响的材料及仍可供核对的记录，再决定是否调整复核要求。这是编辑设想的案例。','Aitown hypothetical · A policy changes during peer review','Imagine a team that keeps the records required by its funder. Six months later a journal asks for more evidence, but the provider has changed its terms. The funder, journal and provider may have different requirements. An editor could ask when the change took effect, which materials it affected and what records remain available before revising the review request. This is an illustrative scenario.']],
"https://techcrunch.com/2026/12/22/indian-nonprofit-asks-competition-regulator-to-block-muse-on-whatsapp-unless-rival-ai-assistants-are-allowed/":[
['TechCrunch · Jagmeet Singh · 2026 年 12 月 22 日 05:33 PST','据 Jagmeet Singh 查阅的 505 页投诉文件，印度非营利组织 Together We Fight Society 首先要求印度竞争委员会责令 Meta 恢复第三方 AI 助手和智能体接入 WhatsApp。如果委员会不下达这项命令，投诉方才要求在第三方仍被排除期间，暂停在印度 WhatsApp 内提供或推广 Muse。','TechCrunch · Jagmeet Singh · December 22, 2026 · 05:33 PST','In a 505-page filing reviewed by Singh, Together We Fight Society asked India’s competition authority to require Meta to readmit third-party AI assistants and agents to WhatsApp. The nonprofit proposed a fallback if the authority declined. For as long as competitors remained excluded, Muse would be barred from distribution and promotion inside WhatsApp in India.'],
['印度的投诉进展到哪一步','WhatsApp 在 2025 年 10 月修改商业平台条款，限制于 2026 年 1 月生效，影响了 OpenAI、Perplexity 和微软等公司的助手。投诉方指称 Meta 借即时通信市场地位让自家助手独享分发渠道。知情人士告诉记者，委员会已确认收件，尚未要求补件。报道刊发时，Meta 和委员会均未回应置评请求，报道也未提及印度已下达禁令。','Where the Indian complaint stands','WhatsApp revised its business platform rules in October 2025. Restrictions took effect in January 2026, affecting OpenAI, Perplexity and Microsoft, among others. The nonprofit alleges that Meta used its position in messaging to reserve a distribution channel for its own assistant. A source said the commission had acknowledged receipt without requesting more information. Neither Meta nor the commission responded to the reporter. Singh reported no Indian order suspending Muse.'],
['英国、欧盟和巴西采取了哪些措施','据报道，英国竞争与市场管理局在 12 月要求 Meta 在调查期间允许竞争对手的助手和智能体继续运行。欧盟委员会 6 月的临时措施要求恢复竞争性通用 AI 助手的免费接入。巴西监管机构此前已要求恢复接入，又在报道刊发前一周启动正式程序。这些措施各有适用地区，印度的投诉仍须由当地机构处理。','How other regulators responded','In December, the UK competition authority ordered Meta to let rival assistants and agents keep operating during its inquiry. A June interim order from the European Commission called for free access for competing general-purpose assistants. Brazil’s regulator had already ordered access restored and opened formal proceedings the week before publication. Each measure applies in its own jurisdiction. India’s authority must consider the complaint separately.'],
['Aitown 假设 · 两个助手都能选，就够了吗','假设一款聊天应用允许用户手动选中三条聚会消息，交给两个助手中的一个整理时间。可以比较两条操作路径需要点击几次、用户能否看清将要分享的内容，以及如何撤销授权。这个例子用来说明接入条件怎样影响选择，不代表 WhatsApp 已提供这种界面，也不表示任何助手可以读取群聊。','Aitown hypothetical · What would a choice look like?','Imagine a messaging app where someone manually selects three messages about a gathering and chooses an assistant to extract the time. Compare the taps required, whether people can preview what they share and how they withdraw permission. This example makes no claim that WhatsApp offers such a screen or that any assistant can read group chats.']],
"https://www.theverge.com/tech/1060907/google-admits-ai-reducing-search-traffic-websites":[
['看见答案之后，还会不会点开网站？','The Verge 引用了一篇后来被删除的 Google Cloud 文章。要理解其中的流量争议，可以把搜索拆成两个环节。第一步是网页出现在搜索结果里，第二步才是读者点进去。答案直接出现在结果页时，网页仍然可能获得曝光，站点却未必收到访问。','Will readers still click?','The Verge cites a Google Cloud article that was later removed. Search visibility and website visits are separate events. A page may receive an impression while a reader gets enough information from an answer on the results page and leaves without visiting the site.'],
['站长可以怎样核对','举个假设例子，同一组查询每周有一万次展示，点击率从 5% 降到 3%，就少了 200 次访问。要解释下降原因，还要对照搜索排名、季节变化和查询类型。直接问日期的读者与寻找完整评测的读者，点击意愿可能很不一样。文章被删除这件事本身无法证明流量变化的原因。','A check for publishers','At 10,000 weekly impressions, a fall in click-through rate from 5% to 3% means 200 fewer visits. That example still needs controls for ranking, seasonality and query type. Someone checking a date has a different reason to click than someone comparing full reviews. Removal of the article alone cannot establish causation.']],
"https://www.wired.com/story/expired-tired-wired-hollywood-ai/":[
['WIRED 评论 · 两个版本的《奥德赛》','2026 年 12 月 22 日，Angela Watercutter 用同一部史诗的两种改编开篇。诺兰的电影上映数周后，观众还在抢 IMAX 票。几个月后，Grok 生成的版本却遭到嘲讽。她由此追问，片厂想靠 AI 加快后期制作，观众在银幕上又看到了什么？','WIRED opinion · Two takes on Homer','Angela Watercutter opens her December 22, 2026 column with a contrast. IMAX tickets for Christopher Nolan’s Odyssey were still in demand weeks into its run. A Grok adaptation drew ridicule months later. As studios look to speed up postproduction, what do viewers see on screen?'],
['观众什么时候才去查制作过程','Parrot Analytics 团队分析了 YouTube 和 Reddit 上约 1.5 万条评论。有人照样买票，看到画面不自然才回头查制作方法。研究人员发现，即使没有使用 AI，观众也可能用这个词批评片方敷衍。','When viewers look up the credits','Parrot Analytics examined roughly 15,000 YouTube and Reddit comments. Some viewers bought tickets and only investigated production methods when a shot felt strange. Researchers found that viewers sometimes invoked AI to criticize perceived corner-cutting even when a film used none.'],
['Aitown 分析 · 一张电影票能说明什么','WIRED 这篇评论把年度票房和观众对生成内容的态度放在一起讨论。票房记录了人们愿意为哪些电影买票，但同一张票可能来自对演员的喜爱、对系列作品的熟悉，或一次家庭出行。仅凭购票行为，很难分离出观众对某种制作工具的态度。','Aitown analysis · What can a ticket tell us?','WIRED considers annual box office results alongside attitudes to generated material. Ticket sales capture choices influenced by actors, franchise familiarity and family outings. Isolating an opinion about production tools from a purchase alone is difficult.'],
['把问题落到具体镜头','设想两种用途。一种是清理镜头边缘的杂物，另一种是生成演员从未表演过的对白。同一个观众可能接受前者，却希望后者明确披露并取得演员同意。读这类评论时，可以留意受访者看过什么、知道哪些制作信息，以及他们是在评价成片还是评价制作过程。','Ask about a specific scene','Consider removing an object at the edge of a frame versus generating dialogue an actor never performed. A viewer might accept one and want disclosure and consent for the other. Look at what participants saw, what they knew and whether they judged the film or its production process.']],
"https://www.theverge.com/tech/1060822/meta-muse-agent-network-shared-spaces":[
['The Verge 摘要与 Meta 公告','The Verge 12 月 22 日的摘要提到，不同用户的 Muse 可以为共同目标协作。以下细节来自 Meta 2026 年 12 月 21 日的 Muse Network 公告。每个人保留自己的助手和偏好，助手之间可以比对日历、传话和跟进安排。','The Verge summary and Meta’s announcement','The December 22 summary from The Verge describes personal Muses working together. The details here come from Meta’s December 21, 2026 Muse Network announcement. Each participant keeps a personal assistant and preferences. Assistants can compare calendars, relay messages and follow up on plans.'],
['接受邀请后会看到什么','打开 Muse 应用侧栏里的 Network，或请自己的助手代发邀请。对方接受后，你就能认识对方的 Muse，看到它的名字、头像和个性设定。双方仍各自使用自己的助手。','After an invitation','Open Network in the Muse app’s side menu or ask your Muse to send an invitation. Once the other person accepts, you meet their Muse and see its name, avatar and personality. Each of you continues to use your own assistant.'],
['谁可以参与，哪些信息可以共享','据 Meta 介绍，用户选择连接对象、控制助手能分享的内容，并可在互动过程中审批。空间可以设为公开或私密。以结伴看演出为例，创建者可以邀请朋友一起维护演出清单，在同一处协调购票和当晚的行程。','Who gets to join','Meta says users choose connections, control what a Muse may share and can approve interactions along the way. Spaces can be public or private. A concertgoer can invite friends to maintain a shortlist of shows, coordinate tickets and plan the evening in one shared space.'],
['Aitown 示例 · 找空档和订位','假设两人约饭，甲提出三个时间，乙只回复周六可行。双方已经能定日期，无需解释其他日程。接下来若要支付订金，应先核对金额和取消条件。这个例子说明两种授权的区别，实际试用时还要检查对方收到了哪些信息。','Aitown example · Finding a time and booking','Suppose one friend suggests three dinner dates and the other replies that Saturday works. Neither needs to explain the conflicts. A deposit calls for a separate review of the amount and cancellation terms. In a trial, check what the other person actually received.']],
"https://simonwillison.net/2026/Dec/21/claude-5-6/":[
['Simon Willison · 升级要看任务','2026 年 12 月 21 日，Willison 写道，Sonnet 5.6 和 Opus 5.6 各自沿用上一代定价。他特别关注 Anthropic 联合创始人 Sam McCandlish 对新版 Opus 的说明。公司计划限制用它研究大模型预训练，担心模型帮助发现用同样算力训练更强模型的方法。','Simon Willison · The task matters','On December 21, 2026, Willison reported unchanged pricing for each successor. He highlighted Anthropic cofounder Sam McCandlish’s plan to restrict the new Opus in LLM pretraining research over concerns that it could help others train stronger models on the same compute budget.'],
['谁还能做这类研究','据 McCandlish 介绍，公司内部研究模型不受同样限制。Willison 认为，这一差异也会影响外部团队参与竞争的机会。他讨论的是特定研究用途，不能据此推断日常编程都会受阻。','Who retains access','McCandlish said internal research models were exempt. Willison saw competitive implications for outside teams. The announcement he discussed concerned a specific research use. It provides little evidence about routine programming.'],
['旧金山机场如何站起来','Willison 在 iPhone 版 Claude 里选择 Opus 5.6 和中档推理强度，要求模型先查旧金山国际机场布局，再让航站楼合成一台能迈步的巨型机器人。他要求动作符合物理规律。模型交付了 HTML 和 JavaScript 动画，还加了显示重心的模式。Willison 录下了动画。重心可视化让人能检查动作，单凭它还无法证明模拟准确。','An airport gets to its feet','In Claude on his iPhone, Willison set Opus 5.6 to medium effort. He asked it to research San Francisco International Airport’s layout, then animate the terminals assembling into a walking robot with plausible physics. The HTML and JavaScript animation included a mode showing the center of mass. Willison recorded the result. The overlay makes the motion easier to inspect but cannot establish physical accuracy on its own.'],
['骑车的鹈鹕能测出什么','Willison 让两个模型分别用五档推理强度绘制一只骑自行车的鹈鹕，输出 SVG。最高档的两幅图连车篮里的鱼都相似。另一段视频出自 Anthropic 的 Alex Albert。他另写提示词，让 Opus 5.6 自由发挥，并允许使用 Blender 等工具。视频与 Willison 的 SVG 测试条件不同。','What a cycling pelican reveals','Willison asked both models for an SVG of a cycling pelican at five effort settings. At maximum effort even the fish in the baskets looked alike. Anthropic’s Alex Albert used his own open-ended prompt for a separate Opus 5.6 video demonstration with tools including Blender. Its results cannot be compared directly with Willison’s SVGs.'],
['Aitown 建议 · 用旧工单复测','例如挑一张已解决的图表导出工单，固定输入文件和可用工具，检查生成的 SVG 能否打开、标签是否完整，再记录重试次数和总费用。这样才能看出单价相同的两次升级，是否降低了交付一张合格图表的成本。','Aitown suggestion · Replay a ticket','Take a resolved chart export ticket. Keep the input and tools fixed, open the resulting SVG and check every label. Count retries and total charges to see whether unchanged rates translate into a lower cost per usable chart.']],
"https://www.theverge.com/policy/1060680/congress-chip-export-controls-nvidia":[
['331 票之后还有哪些问题','报道记录了美国众议院的表决结果，并提到法案已经送交总统。票数能说明参与表决者的支持程度。采购团队更关心的却是另一组问题，包括哪些产品在范围内、适用哪些地区、从何时开始实施。这些问题要回到最终文本和后续公告核对。','What follows the vote?','The reported House vote and transmission to the president describe a legislative stage. Procurement teams need additional details about covered products, destinations and dates. Those questions require the final text and subsequent notices.'],
['从一笔采购看时间差','假设一家公司已经签了订单，尚未发货，设备要在下季度到达。签约、出货和交付是三个不同日期。只知道表决日，无法判断这笔订单会受到什么影响。后续阅读可以优先寻找生效条款和过渡安排，暂时不要把表决日期当作执行日期。','Why timing matters','Consider equipment ordered today for delivery next quarter. The contract date, shipment date and arrival date differ. The vote alone does not resolve how the order will be treated. Look for effective dates and transitional provisions before drawing conclusions.']],
"https://techcrunch.com/2026/12/21/microsoft-ceo-blasts-ai-labs-for-creating-a-cybersecurity-crises-then-cashing-in-on-it/":[
['争议集中在谁承担成本','据 TechCrunch 转述，纳德拉在个人博客中批评部分 AI 实验室从自己带来的安全问题中获利。这是一项有明确立场的指控。要评估它，需要分别看风险如何产生、谁负责降低风险，以及客户额外购买的服务究竟提供了什么。','Who bears the cost?','TechCrunch reports a criticism made by Nadella in a personal post. To evaluate that claim, separate how the risk arose, who can mitigate it and what customers actually receive when they buy additional services.'],
['拿采购清单做一次对照','例如一家企业同时购买助手和管理套件。采购人员可以列出基础版本已经提供的权限控制、升级后新增的审计记录，以及需要自己承担的人工复核时间。把这三项逐一对照，才看得出新增费用花在哪里。仅凭一篇博客的评价，还不能判断某家厂商的实际收入或动机。','Compare the purchase orders','A company buying an assistant and an administration package could list included permissions, paid audit features and hours spent on manual review. That comparison makes the extra cost visible. A personal post alone cannot establish a vendor’s revenue or motives.']]
}

function analysisSections(snapshot,item,english){
 const row=snapshot.translations?.[item.url]
 const sections=editedTranslation(row,item)&&row.sections?.length?row.sections:null
 if(sections)return sections.map(s=>english?[s.headingEn,s.bodyEn]:[s.heading,s.body])
 if(item.kind==='community')return []
 if(Object.hasOwn(newsAnalysis,item.url))return newsAnalysis[item.url].map(s=>english?s.slice(2):s.slice(0,2))
 const mention=snapshot.editions?.flatMap(issue=>issue.items||[]).find(entry=>entry.url===item.url)
 if(!mention)return []
 return english?[['From the briefing',mention.bodyEn],['Why it matters',mention.whyEn]]:[['早晚报回顾',mention.body],['值得关注',mention.why]]
}

function sourceInfo(snapshot,item){
 const row=snapshot.translations?.[item?.url]
 return editedTranslation(row,item)?row?.sourceInfo:null
}
function articleDay(snapshot,item){
 const info=sourceInfo(snapshot,item)
 return info?.published||info?.issueDate||(item.time||item.date||'').slice(0,10)
}
function sourceDateline(snapshot,item,en){
 const info=sourceInfo(snapshot,item)
 if(info?.publishedUtc)return (en?'Published ':'原文发布 ')+info.published+' '+info.publishedUtc+' UTC'
 const label=info?.published?(en?'Published ':'原文日 '):info?.issueDate?(en?'Issue ':'期号日 '):info&&item.time?.endsWith('Z')?(en?'Feed date (UTC) ':'稿源日（UTC） '):''
 return label+articleDay(snapshot,item)
}
function creditText(snapshot,item,en){
 const row=snapshot.translations?.[item.url]
 if(item.standalone&&editedTranslation(row,item))return row.credit[+en]
 const info=sourceInfo(snapshot,item)
 if(!info)return ''
 const parts=[]
 const people=names=>names.length>1?names.slice(0,-1).join(en?', ':'、')+(en?' and ':' 和 ')+names.at(-1):names[0]
 if(info.author)parts.push((info.joint?(en?'Joint statement by ':'联合发布 '):(en?'By ':'原文署名 '))+people(info.author)+(info.others?(en?' et al.':' 等'):''))
 if(info.host)parts.push((en?'Hosted by ':'主持人 ')+people(info.host))
 if(info.updated)parts.push((en?'Updated ':'原文更新 ')+info.updated)
 if(info.beijing)parts.push((en?'Beijing time ':'北京时间 ')+info.beijing)
 if(info.issueDate&&info.published)parts.push((en?'Issue date ':'期号日 ')+info.issueDate)
 // Only documented cross-midnight differences are shown. Erroneous duplicate
 // feed stamps remain available in the original data for editorial auditing.
 if(info.feedTime&&item.time?.endsWith('Z'))parts.push((en?'Feed timestamp ':'稿源时间 ')+item.time.slice(0,19).replace('T',' ')+' UTC')
 return parts.join(' · ')
}
function submittedSource(snapshot,item,en,link,label){
 if(!item.original)return ''
 const row=snapshot.translations?.[item.url]
 if(editedTranslation(row,item)){
  if(row.post?.[0]===item.original)return link(row.post[1],row.post[en?3:2])
  if(row.reference?.[0]===item.original)return link(item.original,row.reference[en?2:1])
 }
 return link(item.original,label)
}
function mediaCaption(item,en){
 return item?.task&&mediaGuide(item)?.editorial?(en?'Editorial illustration. No model output is shown.':'编辑概念图，非模型实测输出'):''
}
function discussionNote(en,edited){
 const byline=edited?(en?'Aitown wrote this headline. ':'标题由 Aitown 拟写。'):''
 return byline+(en?'Posts and comments reflect their authors’ views. Scores and comment counts show interest at the time of collection.':'帖子和评论代表各自作者的观点。积分与评论数只反映采集时的讨论热度。')
}
function editorialSources(snapshot,item,en,link){
 const row=snapshot.translations?.[item.url]
 if(!editedTranslation(row,item)||!Array.isArray(row?.links))return ''
 return row.links.filter(x=>Array.isArray(x)&&/^https:\/\//.test(x[0])).map(([href,zh,eng])=>link(href,en?eng:zh)).join('')
}
function releaseLinks(item,en,link){
 if(item.noon&&item.extraSources)return item.extraSources.map(([url,zh,english])=>link(url,en?english:zh)).join('')
 if(item.id==='dec25-policy')return link('https://www.theguardian.com/technology/2026/dec/24/openai-sam-altman-ai',en?'AP via The Guardian':'《卫报》转载美联社')
 if(['dec25-orca','dec25-demolab','horizon-news-digest'].includes(item.id))return link('https://github.com/trending',en?'GitHub Trending · live chart':'GitHub 日榜 · 实时页面')
 if(item.id==='kling-45-draft')return link('https://help.aliyun.com/zh/model-studio/newly-released-models',en?'Model Studio releases':'百炼上架记录')+link('https://help.openai.com/en/articles/6825453-chatgpt-release-notes',en?'ChatGPT release notes':'ChatGPT 更新日志')
 if(item.id==='llm-openai-via-codex')return link('https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform',en?'OpenAI billing':'OpenAI 账单说明')+link('https://developers.openai.com/codex/pricing/',en?'Codex usage limits':'Codex 用量限制')
 if(item.id==='kimi-k3-2-flash'&&!item.dawn)return link('https://platform.kimi.com/docs/pricing/chat',en?'Kimi API availability and pricing':'Kimi API 状态与价格')
 if(item.id==='codex-0-180-0-mcp-progress')return link('https://github.com/openai/codex/pull/68370',en?'Effort controls':'推理强度')+link('https://github.com/openai/codex/pull/68618',en?'Compaction check':'压缩判断')
 return ''
}

// Prefer the credited publication or issue. A review date alone says nothing
// about publication, and a thread timestamp only dates the discussion.
function readerDateline(snapshot,item,en){
 const info=sourceInfo(snapshot,item)
 if(item.checked)return [storyStamp(snapshot,item,en),(en?'Aitown checked ':'本站核对 ')+item.checked].filter(Boolean).join(' · ')
 if(item.kind==='community')return storyStamp(snapshot,item,en)
 if(info?.published||info?.issueDate)return sourceDateline(snapshot,item,en)
 const day=articleDay(snapshot,item)
 if(item.person&&item.date)return (en?'Source date ':'原文日期 ')+item.date.slice(0,10)
 return day?(en?'Feed date ':'稿源日期 ')+day+(item.time?.endsWith('Z')?' UTC':''):''
}

function articleCopy(d,x,en,escape,anchor){
 const parts=d.translations[x.url].inline[+en]
 return parts.map(v=>{let p='',last=0
 for(const m of v.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)|`([^`]+)`/g)){
 p+=escape(v.slice(last,m.index))+(m[3]?'<code style="overflow-wrap:anywhere">'+escape(m[3])+'</code>':anchor(m[2],m[1]));last=m.index+m[0].length
 }
 return '<p>'+p+escape(v.slice(last))+'</p>'}).join('')
}

// Paragraph splitting for readability (2027-01-01 user feedback: article body
// was one wall of text). Groups sentences 2-3 per paragraph; respects
// existing blank-line breaks. Shared by SPA editions, single-article pages,
// static reader pages (worker bundle includes this file) and briefing email.
function splitSentences(text){
 const s=String(text??'').trim();if(!s)return[]
 const out=[];let buf=''
 for(let i=0;i<s.length;i++){
  const c=s[i];buf+=c
  if('。！？!?'.includes(c)){
   // absorb closing quotes/brackets
   while(i+1<s.length&&'」』）)】"\'”’'.includes(s[i+1]))buf+=s[++i]
   out.push(buf.trim());buf=''
  }else if(c==='.'&&i+1<s.length&&/\s/.test(s[i+1])&&/[A-Z"“(]/.test(s[i+2]||'')){
   // English sentence end; decimals like 5.32 and $2.40 have no space after
   const prev=s.slice(Math.max(0,i-4),i)
   if(!/\b(Mr|Mrs|Ms|Dr|St|vs|etc|U\.S|e\.g|i\.e)$/.test(prev)){out.push(buf.trim());buf='';i++}
  }
 }
 if(buf.trim())out.push(buf.trim())
 return out.filter(Boolean)
}
function paragraphs(text){
 const blocks=String(text??'').split(/\n{2,}/).map(x=>x.trim()).filter(Boolean)
 const result=[]
 for(const block of blocks){
  const sentences=splitSentences(block.replace(/\n/g,' '))
  if(sentences.length<=2){result.push(block.replace(/\n/g,' '));continue}
  let cur=[]
  for(const sentence of sentences){
   cur.push(sentence)
   const len=cur.join('').length
   if(cur.length>=3||(cur.length>=2&&len>=170)){result.push(cur.join(/[\u4e00-\u9fff]/.test(sentence)?'':' '));cur=[]}
  }
  if(cur.length){
   // avoid a lone trailing sentence: merge into previous paragraph
   if(cur.length===1&&result.length)result[result.length-1]+=(/[\u4e00-\u9fff]/.test(cur[0])?'':' ')+cur[0]
   else result.push(cur.join(/[\u4e00-\u9fff]/.test(cur[0])?'':' '))
  }
 }
 return result
}
function paragraphHtml(text,escape,cls){
 return paragraphs(text).map(p=>'<p'+(cls?' class="'+cls+'"':'')+'>'+escape(p)+'</p>').join('')
}

// Time display rule (2027-01-01 user): Chinese pages show Beijing time,
// English pages show US Eastern time, always labeled — never bare UTC.
function fmtStamp(iso,en){
 const d=new Date(iso)
 if(!Number.isFinite(+d))return String(iso||'').slice(0,16).replace('T',' ')
 const tz=en?'America/New_York':'Asia/Shanghai'
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d)
 const get=k=>parts.find(p=>p.type===k)?.value||''
 return get('year')+'-'+get('month')+'-'+get('day')+' '+get('hour')+':'+get('minute')+(en?' ET':' 北京时间')
}
