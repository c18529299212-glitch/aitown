// These annotations apply to the reviewed source snapshot only.
const cases = [
 ['qodo','Qodo 代码审查少用一半 Token，API 费用能省多少？','Qodo cut code review tokens in half. What happens to API costs?',
 'Qodo 用 GPT-5.6 对比 GPT-5.5，单次审查约少用一半 Token，速度达到原来的 1.5 倍。要把用量换算成账单，还得拆开看输入和输出。',
 'Qodo reports 50% fewer tokens per review and 1.5× the speed with GPT-5.6 versus GPT-5.5. The bill depends on how many tokens go in and how many come out.',
 ['怎样判断审查是否有效','据 OpenAI 12 月 18 日发布的客户案例，Qodo 用已核实缺陷和违规项的合并请求做测试。模型既要说对问题，也要指对位置。团队同时记录延迟和开销，并报告 GPT-5.6 的准确率有所提高。','How Qodo checked the reviews','In OpenAI’s December 18 customer story, Qodo describes testing pull requests with known bugs and rule violations. A finding had to pinpoint both the defect and its location. Qodo tracked latency and cost alongside precision, which it says improved with GPT-5.6.'],
 ['另一个 20% 衡量什么','从 GPT-5.6 Sol 换到 GPT-6 Sol 后，开发者采取行动的缺陷提示占比相对提高约 20%。例如，原来每百条处理 25 条，相对提升 20% 就是 30 条。这里的基数是假设值，这次比较也没有测量节省了多少 Token。','What rose by 20%?','In a separate switch from GPT-5.6 Sol to GPT-6 Sol, the share of bug reports that prompted action rose about 20% in relative terms. If developers acted on 25 in 100 before, that would mean 30 afterward. Those counts illustrate the arithmetic. Qodo did not give that baseline.'],
 ['试算 1,000 次审查','假设每百万输入和输出 Token 分别收 2 和 10 美元。每次输入 9,000、输出 1,000，千次共 28 美元。若输入缩到 4,000、输出不变，总用量减半，账单为 18 美元，降幅约 36%。这是教学假设。复测时用实际分项单价，另记重试和漏报。','A budget for 1,000 reviews','Assume illustrative rates of $2 per million input tokens and $10 per million output tokens. At 9,000 in and 1,000 out per review, the batch costs $28. Cut input to 4,000 and keep output fixed. Total tokens halve, yet the bill falls to $18, down about 36%. Substitute your actual rates and track retries and missed bugs.']],
 ['llm-openai-via-codex','用 Codex 插件调用模型，扣订阅额度还是 API 余额？','Does llm-openai-via-codex use your subscription or API balance?',
 'Simon Willison 的 0.1a1 版插件沿用已有 Codex 或 ChatGPT 会话。排查限额前，先确认这次请求用了哪种登录方式。',
 'Simon Willison’s 0.1a1 plugin reuses a Codex or ChatGPT session. Check which credentials handled a request before looking for a usage reset.',
 ['0.1a1 改了什么','Simon Willison 在 12 月 18 日的发布说明中说，这次修复让插件兼容新版 LLM 命令行工具。按他描述的登录方式，模型请求计入已有订阅。这个说明只适用于该插件的这条调用路径。','What changed in 0.1a1','Simon Willison’s December 18 release note describes a compatibility fix for recent versions of the LLM command-line tool. He says requests through this plugin use the existing subscription when they reuse the signed-in session. Other LLM plugins can use different credentials.'],
 ['同一台电脑上的两笔用量','假设你用插件总结日志，又让脚本用 OpenAI API 密钥处理同一份日志。前者先查订阅用量，后者查密钥所属的 API 项目。OpenAI 分开管理 ChatGPT 和 API 账单。两次都在终端运行，不能据此判断它们共用额度。','Two calls from one laptop','Imagine summarizing a log through the plugin, then running a script with an OpenAI API key on the same file. Check subscription usage for the first call and the API project behind the key for the second. OpenAI bills ChatGPT and its API separately, even when both requests start in one terminal.'],
 ['提示达到上限后怎么查','先记下报错、时间和当前账户。查看 Codex 用量面板，或在运行中的 Codex CLI 会话输入 /status 查看剩余额度。如果面板给出恢复时间，按所示时区核对。临时加量公告只适用于公告列明的范围，无法据此推算个人刷新时间。','Where to check a limit','Record the error, time and active account. Open the Codex usage dashboard or run /status inside an active Codex CLI session to see remaining capacity. If the dashboard lists a reset time, check its time zone. A temporary grant for some accounts cannot tell you when yours will reset.']],
 ['tokeneconomizer-learning-from-experience-to-make-ai-coding-agents-more-efficient','TokenEconomizer 如何降低编程智能体反复修错的成本','How TokenEconomizer cuts the cost of repeated coding tasks',
 '微软研究院在 277 个修错任务上测试了五组智能体和模型。平均每项成本下降 18.4% 至 30.9%，整体成功率大致稳定。',
 'Microsoft Research tested five agent and model pairings on 277 bug fixes. Mean cost per task fell 18.4% to 30.9%, with broadly stable success rates.',
 ['成本花在了哪里','Aaron J. Li 等人在 11 月 16 日介绍了早期排查。他们先分析 Claude Code 的 60 个任务。同一仓库完成至少五项任务后，约 30% 的工具调用重复了以往操作。失败任务只占 17%，却消耗了 32% 的费用。','Where the money went','In their November 16 report, Aaron J. Li and colleagues first examined 60 Claude Code tasks. After five or more completed jobs in a repository, about 30% of tool calls repeated an earlier action there. Failed tasks made up 17% of the sample but consumed 32% of spending.'],
 ['哪些经验可以留下','插件从会话日志提取反复验证过的仓库操作，压成一句提示，后续证据冲突时再撤下。它暂时隐藏少用的工具，保留命令和编辑能力。若智能体反复失败，另一个模型会判断有无进展，先提示换方法，仍然卡住才提醒开发者。','What carries into the next session','The plugin turns recurring observations from logs into short instructions and retires them when later evidence conflicts. It hides rarely used tools while keeping shell and editing functions available. A second model checks repeated failures for progress. The plugin suggests another approach and alerts the developer if the loop persists.'],
 ['怎样在自己的仓库复测','研究报告的节省额已计入插件自身的模型调用。复测时可让两组从同一提交出发，按同一顺序修复一批问题，只让一组积累经验。保留失败开销，用总费用除以通过测试的修复数。另列首个任务和后续任务，避免把熟悉仓库后的收益套到一次性项目。','How to test it on your repository','The reported costs include the plugin’s own model calls. Start two runs at the same commit and replay fixes in the same order, enabling the plugin in one run. Divide total spend, including failures, by fixes that pass tests. Report the first task separately to see how much a one-off project might gain.']]
]
export function annotateCosts(d){
 if(d.asof!=='2026-12-23T12:06:26.772Z')return
 for(const [id,title,titleEn,summary,summaryEn,...parts] of cases){
  const x=d.news.find(row=>row.id===id)
  if(!x||d.translations[x.url]?.sections?.length)continue
  d.translations[x.url]={original:x.title,title,titleEn,summary,summaryEn,sections:parts.map(([heading,body,headingEn,bodyEn])=>({heading,body,headingEn,bodyEn}))}
 }
}
