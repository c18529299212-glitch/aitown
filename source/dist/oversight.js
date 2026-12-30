// One reviewed feature shared by the site and its standalone reader.
// The blog's publication date differs from the feed timestamp. Keep both.
const oversightStory = (() => {
 const url='https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/'
 const paper='https://deepmind.google/documents/63/SecurityOversightAgent.pdf'
 const published='2026-12-21'
 const authors='Pushmeet Kohli &amp; Raluca Ada Popa'

 // White paper, table 6.4. Values are percentages, averaged equally over waves.
 const results=[
  ['无运行时防护','No runtime protection',1.287],
  ['仅用原有防护','Existing safeguards',0.999],
  ['原有防护加实时监督','With oversight added',0.445]
 ]
 function chart(en){
  const rows=results.map(([cn,eng,rate])=>
   `<div class="report-bar"><span>${en?eng:cn}</span><span class="report-track" aria-hidden="true"><i style="width:${(rate/results[0][2]*100).toFixed(2)}%"></i></span><strong>${rate.toFixed(3)}%</strong></div>`
  ).join('')
  return `<figure class="report-data">
   <figcaption><span>${en?'White paper · Table 6.4':'白皮书补充 · 表 6.4'}</span>
   <strong>${en?'How often did an attack succeed?':'三种防护配置下的攻击成功率'}</strong></figcaption>
   <div class="report-plot">${rows}</div>
   <p class="report-caption">${en?'Gray Swan IPI Black · Gemini 3.8 Flash · 223,738 attempts across 32 scenarios. Each rate is the unweighted mean of three rounds.':'Gray Swan IPI Black 评测使用 Gemini 3.8 Flash，覆盖 32 个场景，共 223,738 次尝试。图中每个数值都是三轮成功率的算术平均值。'}</p>
   <p class="report-note"><b>${en?'Editor’s note':'编者核对'}</b>${en?
    'The blog describes a nearly threefold difference against existing safeguards. Table 6.4 gives that ratio only against the unprotected baseline (1.287 ÷ 0.445 ≈ 2.9). Starting from existing safeguards, the drop is 0.554 percentage points, or 55.5% relative to the starting rate.':
    '博客将“近 3 倍”的差距归于与原有防护的比较。按表 6.4，只有用无运行时防护的 1.287% 除以 0.445%，才得到约 2.9 倍。若从原有防护的 0.999% 算起，成功率下降了 0.554 个百分点，相对降幅约为 55.5%。'}</p>
  </figure>`
 }

 const zh={
  title:'Google DeepMind 为 AI 智能体引入实时安全监督',
  summary:'DeepMind 在智能体执行命令、访问网站或发送文件前检查风险。Google 内部一周检查了超过 3,000 万次工具调用，约 99% 没有被打断。在一项第三方测试中，加入实时监督后，攻击成功率从 0.999% 降至 0.445%。',
  body:`<p>设想你让智能体读一份文档，文档里却夹着一句话，要求它把文件发到别处。智能体有权读文件，也能访问网络。要是它把这句话当成你的指令，等你看到回复，文件可能早已发出。</p>
  <p>这就是自主智能体面对的间接提示注入风险。网页、文档和代码仓库都可能把外来的指令带进一次正常任务。Google DeepMind 为此引入了一个安全监督智能体。每当负责执行任务的智能体准备调用工具时，监督智能体就有机会介入。</p>
  <p>日常操作可以直接通过。遇到明确的威胁，系统会尝试自动拦截。如果智能体准备向陌生网站发送数据，或删除还没保存的工作成果，系统可以暂停任务，请用户确认，必要时直接阻止操作。</p>

  <h2>关键结果</h2>
  <p>研究团队分别在对抗测试和日常开发中评估这套系统。前者衡量攻击还能得逞多少次，后者记录工程师的工作被打断的频率。</p>
  <p><strong>与纯 AI 监督相比。</strong>在白皮书表 6.2 的直接对抗测试中，研究人员把无防护时的攻击成功率设为 100。只用大模型判断时，这项相对指标是 76.9，换成混合监督系统后降至 19.2，约为前者的四分之一。两项数字都是相对值，不能当作实际攻击成功率。</p>
  <p><strong>与已有防护相比。</strong>第三方机构 Gray Swan 分三轮组织测试。使用 Gemini 3.8 Flash 时，加入实时监督的系统在每一轮中都比仅用原有防护的系统更少被攻破。下图列出了三种配置的结果。</p>
  ${chart(false)}
  <p><strong>面对反复尝试的攻击。</strong>在白皮书第 6.1 节的自动化测试中，多个 AI 智能体协作，并根据此前的结果调整下一次尝试。每项任务最多尝试 10 次。以 Gemini 4 Hydrogen 为基础模型时，至少被成功攻破一次的已完成任务占比从 18.2% 降至 10.2%。</p>
  <p><strong>回到日常工作。</strong>团队在 Google 内部观察了数千名开发者一周的工作，检查了超过 3,000 万次去重后的工具调用。其中 1.43% 被标记为需要复核，既包括明确违反规则的操作，也包括系统拿不准或检查超时的情况。这个比例反映工作受干扰的程度，不能用来推算系统能识别多少攻击。</p>

  <h2>实时监督在多层防护中负责什么</h2>
  <p>Google 原有的防护已经覆盖模型训练、运行环境和数据访问等环节。沙箱限制程序能影响的范围，身份和权限控制决定智能体能接触哪些资源，数据防泄漏规则则限制敏感信息的流向。</p>
  <p>即使这些限制都生效，仍然有一个问题需要当场判断。用户允许智能体读取文件，也允许它上网查资料，这两项权限加在一起，是否就代表用户同意它把文件上传到网站？实时监督要结合当前任务，在上传发生前作出判断。</p>

  <h2>如何决定哪些操作交给 AI 检查</h2>
  <p>固定规则擅长处理边界明确的操作，却很难穷尽用户用自然语言表达的意图。反过来，如果让一个大模型从头到尾读完对话、独自作出所有决定，它可能在漫长的任务中遗漏早先的约束，也可能被同一段外来指令误导。</p>
  <p>DeepMind 把检查拆开。先由代码处理能直接判定的情况。需要确认外部信息时，系统可以调用 Google 持续更新的安全工具，例如通过 Open Source Insights 核对软件包，在已知恶意代码运行前将其拦下。只有还需要理解上下文的问题，才交给模型做针对性的判断。</p>
  <p>监督系统还会在一次会话里追踪文件和数据的来路。在白皮书第 17 页的示例中，开发者只要求在本地生成摘要，智能体随后却打算把摘要上传。即使单看文件名没有异常，监督系统仍可依据生成摘要时读取的资料和用户最初的要求，判断上传超出了授权范围。</p>
  <aside class="report-supplement"><b>白皮书补充 · 第 5.1 节</b><p>在上述一周的内部部署中，65.5% 的调用无需大模型参与。所有检查的耗时中位数不到 1 毫秒，平均值却是 1.20 秒。两者的差距来自耗时较长的复杂检查。按耗时从短到长排列，排在第 95 百分位的检查需要 4.42 秒。</p></aside>

  <h2>哪些产品已经开始使用</h2>
  <p>截至原文发布时，Google 已开始为部分个人用户开放这项功能。在 Google Antigravity 的自动模式下，首批受监督的操作包括执行命令和访问网页链接。Gemini 应用也开始把这套机制用于代码执行。</p>
  <p>团队还会逐步扩大覆盖范围。作者强调，单靠这一层无法拦住所有攻击。如何在更复杂的任务里继续降低风险，同时把重要决定留给用户，仍是接下来的研究重点。</p>`
 }
 const englishCopy={
  title:'How Google DeepMind checks AI actions before they run',
  summary:'Google reports that nearly 99% of internal tool calls went uninterrupted during a week of monitoring. In a separate Gray Swan evaluation, adding oversight to existing safeguards lowered the mean attack success rate from 0.999% to 0.445%.',
  body:`<p>Suppose a user asks an assistant to read a document. Inside it, another instruction asks the assistant to forward a file. If the assistant treats those words as permission, the file may leave the computer long before the user reads the final answer.</p>
  <p>This is the risk of indirect prompt injection. Material from websites, documents and software repositories can change what an agent does with permissions it already has. DeepMind built a second agent to review proposed actions at the moment a tool is about to run.</p>
  <p>Routine requests can proceed quietly. The monitor can reject a clear violation or pause for approval when an operation could send information to a new destination or destroy unsaved work.</p>
  <h2>What the evaluations found</h2>
  <p><strong>Against a model-only monitor.</strong> In a direct challenge, researchers assigned the unprotected agent an index of 100. A language model acting alone scored 76.9 on this measure of attack success. The hybrid system scored 19.2, about a quarter as much. These are relative scores, not raw percentages.</p>
  <p><strong>On top of existing safeguards.</strong> Gray Swan ran three rounds of human testing. For Gemini 3.8 Flash the added check reduced the success rate in each round.</p>
  ${chart(true)}
  <p><strong>Repeated attempts.</strong> In an automated evaluation using Gemini 4 Hydrogen, cooperating agents had up to ten tries per task. The share of completed tasks compromised at least once fell from 18.2% to 10.2%.</p>
  <p><strong>Everyday work.</strong> Google observed thousands of engineers for seven days, covering over 30 million tool calls after deduplication. The system flagged 1.43% for review. These included violations, uncertain decisions and failed or timed-out checks. That figure measures friction, not the share of attacks detected.</p>
  <h2>Where oversight fits</h2>
  <p>Sandboxing, access controls, model safeguards and data loss prevention already limit what an agent can do. A question remains even within those limits. If the user permits file reading and web browsing separately, did they authorize uploading that file to a website?</p>
  <h2>When to involve a model</h2>
  <p>Rules handle clear boundaries quickly but struggle to interpret open-ended instructions. A model reading a long conversation can lose track of an earlier restriction or be influenced by untrusted text.</p>
  <p>DeepMind uses code for routine decisions and checks current information through services such as Open Source Insights to identify known harmful software. The model takes on narrower questions that require context.</p>
  <p>The monitor also retains information about where data came from. In a paper example, the developer asked for a local summary. When the assistant proposed an upload, the monitor could compare the source material and the user’s request to determine that sending the file was outside the assignment.</p>
  <aside class="report-supplement"><b>White paper · Section 5.1</b><p>During the week at Google, 65.5% of calls needed no language model. The median check took under a millisecond. Slower reviews brought the mean to 1.20 seconds, with a 95th percentile of 4.42 seconds.</p></aside>
  <h2>Where it is rolling out</h2>
  <p>At publication, Google had begun enabling oversight for individuals using Auto mode in Antigravity, initially covering commands and web links. A rollout for code execution in the Gemini app was also underway.</p>
  <p>The authors plan to expand coverage in both products. They describe this as an early assessment of one layer of protection. Some attacks still succeed, and keeping users in control remains an open research problem.</p>`
 }
 function format(en){
  const {title,summary,body}=en?englishCopy:zh
  const heading=`<div class="report-heading">
    <div class="kicker"><a href="${url}" target="_blank" rel="noopener noreferrer">Google DeepMind</a> · <time datetime="${published}">${en?'December 21, 2026':'2026 年 12 月 21 日'}</time></div>
    <h1>${title}</h1>
    <p class="report-byline"><span>${en?'Original by':'原文作者'} ${authors}</span><span>${en?'Adapted by Aitown':'Aitown 编译'}</span></p>
   </div>`
  const content=`<div class="report-summary"><h2>${en?'Summary':'摘要'}</h2><p>${summary}</p></div>
   <div class="report-copy">${body}</div>
   <p class="report-credit">${en?'Project leads named in the acknowledgments':'项目负责人（据原文致谢）'} · Laurent Simon, Krishnamurthy (Dj) Dvijotham, Kamalika Chaudhuri</p>`
  return {title,summary,published,heading,content,paper,url}
 }
 const chinese=format(false),english=format(true)
 return (item,en)=>item.url===url?(en?english:chinese):null
})()
