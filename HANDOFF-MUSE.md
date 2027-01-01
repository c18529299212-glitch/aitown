# Aitown 接管手册 · Muse 版

核对日期：2026-12-31（北京时间）。站点 https://aitown.work/，仓库 c18529299212-glitch/aitown。
本文记录 2026-12-31 Muse 全面接管后的现状与流程，与旧 `HANDOFF.md`、`HANDOFF-FULL.md` 配合使用；排程与流程以本文为准，旧文档中「排程停用、原 Mac 流水线」等描述已过时。

## 接管概况

- 2026-12-31 凌晨起，内容、配图、代码、部署、变现优化全部由 Muse 负责；用户只做需要其账号的操作（注册、验证、收款）和点头确认。
- 原 Mac 上的 Orca / Codex 桌面排程已全部停用，不再依赖原机材料。内容流水线已在 Muse 侧重建为定时任务（cron），见下节。
- 部署走 GitHub Actions：推 `main` 自动构建并部署到 Cloudflare Worker。文档类提交带 `[skip ci]`，不触发部署。
- 代码推送用 GitHub 细粒度令牌（仅本仓库 Contents 读写），存放在 Muse 安全存储 `custom.github-aitown`，helper 在 Muse 侧 `~/workspace/custom-connectors/custom.github-aitown/bin/github_put.py`（`put <仓库路径> <本地文件> <提交信息>`）。令牌归用户所有，随时可在 GitHub 撤销；撤销后 Muse 即失去写权限。

## 定时排程清单（Muse cron，Asia/Shanghai）

| 排程名 | 时间 | 作用 |
|---|---|---|
| `aitown-briefing-am` | 每日约 08:00 | 早报出刊：采集核源、双语写稿、配图、主页同步、构建推送部署、中文汇报 |
| `aitown-briefing-mid` | 每日约 14:00 | 午班只备候选不发刊：采集候选存 `~/workspace/goals/aitown-work-100/hidden_files/candidates-YYYY-MM-DD.md`，供晚报取用 |
| `aitown-briefing-pm` | 每日约 20:00 | 晚报出刊：先看午班候选再补采，排除早报同链接同事件，其余同早报流程 |
| `aitown-quota-patrol` | 每 2 小时 | 额度重置巡检：查 Tibo / Antigravity / Claude / Grok 原帖与观测站，有变化才更新部署，无变化不打扰 |
| `aitown-weekly-optimization` | 每周一约 10:00 | 变现优化周检：查收录、流量、内容新鲜度，推进变现清单下一项并汇报 |

注：邮件发刊不是 Muse cron，而是 Cloudflare Worker 自身的 cron trigger（见邮件订阅节）。

## 日报流水线（早晚报）

### 批次格式

范例：`source/am1231/`（2026-12-31 恢复刊）。每期新建批次目录，早报 `source/amMMDD/`、晚报 `source/pmMMDD/`，含三个文件：

- `briefing.json`：`key=YYYY-MM-DD-am|pm`，`title/titleEn` 以 Aitown 开头，`lead/takeaway` 双语，`items` 双语字段，`snapshotOnly:true`。
- `articles.json`：每条新闻 `row + translation`。
- `edition.mjs`：幂等合入脚本。在 `source/digest.mjs` 中 import，并包在 `supplementPublished` 的 issue 链最外层。

### 采编口径

- 每期 5–8 条，官方博客 / RSS / GitHub / Hacker News / 主流媒体一手源；英文先写、中文自然改写；每条带真实来源链接与日期。
- 区分官方披露 / 厂商自报 / 媒体统计；不确定就标注缺口，禁止编造；避免与最近两期重复。
- **禁止跑 `collect.mjs`**（会全量重写 `dist/data.js`，与 digest 断言冲突，见已知缺口），不要手改 `dist/data.js`。

### 配图规范

- 每条新闻一张配图：科技高清写实风，深色台面静物、无文字水印，与站内既有封面风格一致（范例 `briefing-1231-am-01..06`）。
- 规格：1280×720 jpg + webp，另 640×640 缩略图；放 `source/dist/art/news/`。
- 在 `source/dist/paths.js` 的 plates 机制接线：双语 alt、期号封面、新闻卡片图。注意核对映射，避免错配到旧图（如曾出现的红色插画、示意图覆盖新图）。
- 历史旧图（示意图 / 插画风）逐步替换为写实风；只改映射，旧文件保留不删。

### 主页同步（重要，漏了会出现「日报新、主页旧」）

出刊批次每条必须同步进主页资讯流：

- `edition.mjs` 里每条 row 加 `standalone:true`、`illustration:true`（`kind=project` 转 `company`）；
- translation 带 `credit` 双语字段；
- 更新 `data.asof` 到出刊日（reader overlay 需带 `baseData.asof`，`source/reader-build.mjs` 已修复）；
- 部署后验证线上 `https://aitown.work/data.js` 前几条是本期条目、asof 为当天、图片 URL 返回 200。

### 构建与推送

1. 仓根 `node build.mjs`，然后 `cd source && node reader-test.mjs`，必须全过。
2. 推前用 GitHub API 查 Actions 无在途部署（同组 concurrency 会替换待处理任务）。
3. 用 helper 依次推批次文件、`digest.mjs`、`paths.js` 和图片到 `main`，触发自动部署。
4. 等 Actions 成功，验证 aitown.work 出现新一期且主页资讯流更新，再中文汇报。

## 榜单与价格刷新（日报班次顺带）

早报班次出刊时顺带刷新以下四项，晚报只在早报失败时补刷。全部外科手术式更新，禁止用 `collect.mjs` 全量重写 `dist/data.js`（与 digest 断言冲突）。推前先拉最新 `main`、查 Actions 无在途；`data.js` 若被并行任务改动，先合并最新再替换字段。改完仓根 `node build.mjs` + `source` 下 `node reader-test.mjs` 全过再推，部署后验证线上 `https://aitown.work/data.js` 的 `arena.asof` 为当天。

1. **API 价格**（OpenRouter catalog）：`cd source && node collect-arena.mjs`。只替换 `dist/data.js` 的 `arena` 字段并同步种子 `dist/arena-data.js`，打印调价/新增/下线模型；采集失败退出且不写文件，沿用旧快照并在汇报中说明。速度样本（endpoint throughput）可能为 0，不影响价格。
2. **文本榜**（Arena Text）：`cd source && node collect-ratings.mjs`。数据源是 Arena 官方 HF 数据集 `lmarena-ai/leaderboard-dataset`（`text_style_control` 配置、`latest` split、`overall` 类别，经 datasets-server filter API 分页拉取）；选录总榜前 15 + 脚本内 `EXTRAS` 策展名单，排名区间按置信区间重叠计算（与 arena.ai 显示一致），模型详情链接按名称保留旧值、新进榜模型暂链榜单主页。**原榜发布日常比当天旧几天（如 2026-12-31 刷新时最新发布为 12-28），页面日期必须写原榜发布日，禁止标成当天。**
3. **媒体下载趋势**（Hugging Face）：`cd source && node collect-media.mjs`，重写 `dist/media-models.js`（6 类各 8 款）。
4. **媒体评分**（Artificial Analysis）：无公开数据集/API，手工转录原榜表格到 `dist/media-ratings.js`，并同步 `dist/ratings.js` 里媒体榜 meta 日期。榜单 URL 见 `ratings.js` 的 `mediaSources`（视频文生/图生、文生图、语音合成、音乐）；选录口径为各榜前列 + 既有策展名单，新进前 12（音乐新榜首）补入，开放权重以原榜 HF/GitHub 图标为准。**ASR 榜原站只有图表、无表格可转录**，保留旧行并单独标注其日期，不要把 ASR 日期跟着其他榜一起改新；AA FAQ 只给前五名 WER、无速度因子，不足以更新整行。

刷新后在日报汇报里写明四项各自的日期与模型数；哪项失败或原榜未更新（如文本榜发布日未变）要明说，不要用旧数据冒充新刷新。

## 额度重置巡检

- 排程 `aitown-quota-patrol`，每 2 小时一次。
- 盯 OpenAI Tibo `@thsottiaux`、Google Antigravity `@_mohansolo`/`@antigravity`、Claude/Anthropic、Grok Bot 最近 48 小时公告；X 原帖优先，gpt-resets.com、si-resets、reset-tracker 等观测站作交叉核对。
- **用户口径：Tibo 说的重要信息都要更新，有预告、有期待。** 重置预告、暗示（如「see you tomorrow」）、致歉/解释、额度政策变化、新模型/新功能预告，即使只是预告也要及时上站，不要等落地。额度页条目标 phase 为预告，写清原话与出处；重大预告同时进下一期日报候选。理由：读者靠预告做期待和安排，这正是关注点。
- 数据口径：官方原帖与第三方观测严格分开；同事件保持 ID；未证实过期归档保留；套餐/地区/额度窗口未公布就写未公布；观测站时间推测不得写成官方承诺；找不到原帖标观测/未证实，禁止编造。
- 数据文件 `source/dist/reset-news.json`；改后跑 `node reset-calendar-test.mjs`、`node reset-feed.mjs`（在 `source/`），构建 + reader-test，推送部署，验证 https://aitown.work/en/usage-resets/ 。
- **重置提醒邮件（2026-12-31 上线）：巡检不需要调用任何接口、也不需要鉴权密钥。** 照常把新预告/落地写进 `reset-news.json` 并部署即可：同事件保持同一 `id`，`calendar.status` 按 `announced`（预告）→ `started`（已启动）→ `confirmed`（已确认）推进（`banked` 为重置资格到账）；没有 calendar 时 `kind=notice` 按预告、`auto/manual` 按已启动处理，`boost/change`（加量/规则调整）不发提醒。Worker 每 15 分钟的 cron 对比打包内的 reset-news 与 D1 状态（`mail_kv` 的 `mail/v1/reset-state`），新事件或 phase 推进时自动给 topics 含 `resets` 的已确认订阅者发双语提醒（按订阅语言，带原文链接、额度页链接、退订删除链接）。防重复：事件 `id+phase` 只入队一次（phase 只进不退），订阅者行记录已发 key，Resend 幂等键兜底；首次上线时旧事件只做基线不群发，仅 24 小时内的新鲜事件会发；之后新补录的 7 天前历史事件也不发。限额保护 Resend 免费额度（100 封/天，确认信+日报+提醒共用）：提醒每轮最多 10 封、每天（UTC）最多 60 封，超限排队到下一轮/次日；单地址连续失败 3 次跳过，不堵队列。状态检查：https://aitown.work/api/mail/reset-status 返回 seeded/pending/sentToday/last（仅聚合，不含订阅者信息）。改提醒逻辑后跑 `node reset-mail-test.mjs`（在 `source/`，含 dry-run 断言，不真发信）。
- 背景实例：2026-12-25~29 Tibo 圣诞连重置 5 波，第 5 轮称「近期最后一轮」；12-31 致歉并预告下一轮（「Tomorrow = Reset」→「5pm PST」），第六轮已于太平洋 12-31 17:00 落地、Tibo 17:10 PT 发帖确认新年全量重置（原帖 2138805081932001443，巡检时 X 直读 403，经 gpt-resets.com 回链转引核实），条目 `openai-tibo-newyear-2027-round-6` 已推进为 confirmed。

## 邮件订阅

- 服务商 Resend，域名 aitown.work 已验证（Cloudflare 一键 DNS），发件地址 `briefing@aitown.work`。
- 复用站内原有邮件组件（double opt-in、退订删除、限流、隐私说明），接管时补齐三处：订阅者存现有 D1 新表 `mail_kv`（无 R2 时自动用 D1）；reader 入口放行 `POST /api/mail/subscribe|confirm|delete`；前端 `#subscribe` 页显示中英文订阅表单（语言/频率/同意勾选）+ RSS，导航与页脚入口为「邮件订阅 / Subscribe」。
- 自动发刊：Worker cron trigger `30 0,12 * * *`（UTC），即北京时间 08:30 / 20:30 把早晚报发给已确认订阅者。配置在 `reader.template.jsonc` 的 triggers 与 vars（`MAIL_FROM`、`MAIL_ORIGIN`）。
- 订阅分类 topics 含 `am`（早报）/`pm`（晚报）/`resets`（额度重置提醒），偏好存在订阅者行 `active.topics`；只选 resets 的人不收日报。重置提醒发送机制、巡检写法与限额见「额度重置巡检」节（Worker cron `*/15 * * * *` 对比 reset-news 自动发，巡检不需调用接口）。
- 密钥：`RESEND_API_KEY` 存在 GitHub 仓库 Secrets，由 deploy workflow 在部署时注入 Worker secret（不打印到日志）。状态检查：https://aitown.work/api/mail/status 返回 `{"enabled":true}` 为启用；无 key 时表单禁用、端点返回 disabled，优雅降级。
- 隐私：只存邮箱、语言、频率、同意/确认时间、投递状态；未确认不发信；每封带退订删除链接；未确认申请 24 小时过期；同邮箱 1 小时内不重发确认信。

## 变现页面与入口

均走 `source/worker/topics.mjs` 的 topic 页机制（中英文双语、进 sitemap、canonical/hreflang/结构化数据齐全），页脚入口在 `source/dist/growth.js`：

- `/en/advertise/`、`/zh/advertise/`：赞助页。日报冠名、榜单固定位、订阅对比页推荐位、工具收录；起价 $50/期，周包折扣，早期赞助商续订锁价；联系 ads@aitown.work；声明赞助/联盟链接标注、不影响排名。
- `/en/about/`、`/zh/about/`：关于页，数据原则与联系方式。
- `/en/tools/`、`/zh/tools/`：AI 工具目录页，收录与读者相关工具（双语介绍、价格、适合谁、官网链接）；返佣链接待用户申请账号后替换，代码留 affiliate 占位，页面标注部分链接未来可能含返佣。
- `/en/token-counter/`、`/zh/token-counter/`：Token 计数 + 成本估算小工具，纯前端，中英文分别估算并注明为估算，按现有价格数据算多模型成本对比；SEO 长尾词 token counter / cost calculator。
- 赞助/联盟槽位组件原有（`dist/growth.js` + `worker/growth.mjs`，`SPONSOR_*` / `AFFILIATE_*` 变量），启用前需核实 reader 构建下真正接线。

## 邮箱与收录

- `ads@aitown.work`：Cloudflare Email Routing 转发到用户 Gmail，已开通并测试成功。注意 Resend 的 DKIM/SPF 记录与 Email Routing 的 MX 并存，改 DNS 时不要动 MX。
- Google Search Console：站点已验证（用户账号），2026-12-31 数据：已编入索引 763 页、未编入 206 页、搜索点击 4 次。sitemap https://aitown.work/sitemap.xml 已提交且包含新页面。Bing Webmaster Tools 此前亦已验证。IndexNow 指纹材料在原 Mac，未交接。

## 部署与回滚

- 工作流 `.github/workflows/deploy.yml`：推 `main` 或手动 `workflow_dispatch` 触发；Node 24 仓根 `node build.mjs` 生成 `build/d1.mjs` 等；以仓库 Secret 替换 `reader.template.jsonc` 的 D1 占位符生成 `reader.production.jsonc`；cloudflare/wrangler-action v3 + Wrangler 4.177.0 执行 `deploy --config reader.production.jsonc`；并注入 `RESEND_API_KEY` 为 Worker secret。
- GitHub Secrets（只列名）：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`D1_DATABASE_ID`、`RESEND_API_KEY`。
- 并发组 `deploy-aitown`，`cancel-in-progress: false`；新运行可能替换待处理任务。推送前确认无在途部署；文档提交带 `[skip ci]`；不要手动重跑部署，不要根据提交 SHA 推断公网已更新，要查 Actions 结论并验证线上页面。
- 部署失败排查：先查 run 日志定位步骤；超时/失败可能发生在切流之后，先查部署状态再决定是否重跑；不要改 DNS 修内容问题。
- 回滚：在有权限环境、配置正确、上一版本已核实后，`wrangler rollback "$PREVIOUS_VERSION" --config reader.production.jsonc`，再查 deployments status 并复检主要路由。注意回滚 Worker 不恢复 Git main、不恢复 D1 数据，下一次 GitHub 发布可能覆盖回滚；修 main 用正常提交，不强推。
- D1：生产 Worker `aitown-reader` 绑定 `READERSHIP` → `aitown-readership`，图片走 `ASSETS`，workers.dev 与预览 URL 关闭。Actions 无建库/迁移/备份步骤；生产 SQL 另经批准；不同日 UV 不相加。

## 账号清单（归用户所有）

| 账号 | 用途 | Muse 权限 |
|---|---|---|
| Cloudflare | Worker / D1 / 域名 DNS / Email Routing | 仅经 GitHub Secrets 的部署 Token（用户创建，可撤销） |
| GitHub `c18529299212-glitch` | 仓库与 Actions | 细粒度令牌，仅 aitown 仓库 Contents 读写，可撤销；无 Workflows 权限，改 workflow 需用户/Codex 提交 |
| Resend | 邮件订阅发信 | API key 在 GitHub Secrets，由 workflow 注入 |
| Google Search Console / Bing | 收录监测 | 无直接权限，用户账号查看 |
| Gmail（用户） | ads@ 转发目的地、订阅测试 | 无 |

原则：账号都在用户名下；Muse 不持有密码；所有令牌可撤销；花钱、注册付费服务、对外发邮件/消息需用户确认。

## 变现现状与下一步

- 变现清单与文案草稿在 Muse 侧：`~/workspace/your_files/aitown-monetization-checklist.md`、`aitown-monetization-drafts.md`；赞助外联名单（20 家，已查证联系方式，中英文模板，未发送）在 `~/workspace/goals/aitown-work-100/files/aitown-sponsor-outreach.md`。目标约 $100/周，不做自媒体，流量靠搜索、目录收录与邮件名单。
- 已落地：Advertise/About 页、ads@ 邮箱、邮件订阅、工具目录、Token 小工具、日报与额度数据更新恢复。
- 下一步（按优先级）：
  1. 返佣账号申请（ElevenLabs 22%、n8n 30%、HeyGen、Writesonic 等），替换工具目录官网链接为返佣链接并标注；
  2. 赞助外联：用户确认名单后先发前 5 家新品小厂商（$50/期档）；
  3. 收款：注册 Creem（或 Dodo）接付费层（重置提醒、日报 Pro、小工具付费额度），先验证付费意愿再建；
  4. 榜单/订阅价格/额度数据持续刷新，SEO 监测排程补建。

## 性能架构（2026-12-31）

- `/data.js` 是首屏瘦身快照（`partial:true`，gzip 约 118KB）：只带标题、近 80 条摘要、期刊导语与榜单行。正文 sections、旧摘要、archive、完整 guides/editions 在 `/data-extra.json`，客户端首屏后 idle 拉取合并；直达文章/期刊/搜索时先显示加载态再渲染。拆分逻辑在 `source/worker/site.mjs` 的 `splitSnapshot`，合并在 `source/dist/app.js` 的 `loadExtra`；reader-test 断言 core+extra 精确重构全量快照且 core gzip <150KB。出刊验证看 `/data.js` 前几条与 asof 仍有效；查正文完整性要看 `/data-extra.json`。
- 瘦身快照的译文行用 `edited:true`/`hasSections:true` 代替被去掉的 `original`/`sections`，判定统一走 `source/dist/paths.js` 的 `editedTranslation`；服务端 discovery 仍用全量数据。
- 缓存：图片 `public, max-age=2592000, immutable`（静态图在仓根 `build.mjs` 的 ASSETS 分支与 `site.mjs`，print SVG 因内容可变只给 30 天+SWR 不加 immutable）；HTML、`data.js`、`data-extra.json` 与其它静态文本 `public, max-age=60, stale-while-revalidate=300` + ETag 协商（304）；reader 指纹 bundle 仍一年 immutable。改同名图片文件内容不会刷新浏览器缓存，换图要换文件名或改映射。

## 已知缺口

- `collect.mjs` 全量重写 `dist/data.js` 与 digest 断言冲突：当前日报走批次合入绕开它；主页资讯流靠 standalone 标记同步。长期需重构采集与合入链，统一数据入口。
- 原 Mac 材料缺失：采编队列/审稿回执、Horizon 环境、SEO 登录态、IndexNow 指纹、图片原件、额度巡检独立源、生产回退配置。现以公开仓 + 搜索采集替代，配图为新生成。
- Actions 部署无时效/独立审稿/IndexNow 门禁，推 main 即上线，改内容需更小心，构建与 reader-test 必须本地先过。
- 赞助/联盟开关变量在代码中有提示，reader 下是否真正接线启用前需核实。
- 额度数据官方完成确认帖常缺失，到账靠第三方观测；各轮适用套餐官方常未公布，站上保持标注。
- GitHub 令牌无 Workflows 权限：`.github/workflows/` 改动需用户或 Codex 提交。

## SEO 每周监测（2026-12-31 建立）

- 归属：并入周优化排程 `aitown-weekly-optimization`（每周一约 10:00），不单独建排程。Search Console 已验证但无 API，Muse 用公开检查法，用户不定期报告 Search Console 数字补录。
- 基线（2026-12-31）：Search Console 已索引 763 页、未索引 206 页、搜索点击 4 次（用户报告）；sitemap.xml 共 1243 个 URL（news 866、project 176、model 156、edition 22、专题/栏目 22、根页 1，无 lastmod）；robots.txt 白名单制正常；抽查 8 页 title/description/canonical/hreflang 均正常；site: 查询在公开搜索工具中无结果，收录有但曝光极低。
- 每周检查项：① `site:aitown.work` 及带词查询（token counter/tools/usage resets）记录出现页面，无结果只记工具结果不下未收录结论；② sitemap URL 总数与分类增减、抽查本周新页是否进 sitemap；③ robots 白名单与 Sitemap 行，新增根路径先加白名单；④ 抽 5–8 页查 200/title/description/canonical 自指/hreflang 互指/无 noindex；⑤ 真实路径专题页（tools/token-counter/advertise/about/usage-resets/subscriptions/api-cost）收录情况，`#` 锚点路由改造后重点看榜单/模型/社区页开始收录；⑥ 结果追加对比表，异常在周汇报置顶。
- 对比表与完整清单：Muse 侧 `~/workspace/goals/aitown-work-100/hidden_files/seo-weekly.md`（含基线明细与每周一行对比表）。
- 已知 SEO 问题：根 `/` 无 hreflang；`www.aitown.work` 无法访问无跳转；sitemap 无 lastmod；榜单/模型/社区 `#` 锚点路由不进 sitemap（真实路径改造待定顺序，见变现现状与下一步）。

## 状态更新（2027-01-01 凌晨，最新，以本节为准）

### 已完成

- **页面**：Advertise/About/Tools/Token Counter/GitHub/Models/Community 双语真实路径页上线，进 sitemap；主导航 News、Briefings、GitHub、Models、Subscriptions、Resets、Token、Tools，社区在页脚。榜单默认 Top 10 可展开；主页轮播 5 秒；data.js 首屏瘦身 1.7MB→354KB、图片长缓存；GitHub 24 小时星标增长已修复；模型榜带参考价（OpenRouter 输入/输出 $/1M）。
- **邮件订阅**：Resend 启用，发件 briefing@aitown.work，double opt-in，分类 morning/evening/resets；入口为醒目按钮跳专用订阅页（不占阅读版面，额度页按钮在顶部）；Worker 08:30/20:30 发早晚报；重置提醒发送已接通（Worker 每 15 分钟对比 reset-news，防重复，每日上限 60 封）。
- **赞助外联**：首批 5 封已于 2026-12-31 晚经用户 Gmail 发出——Muart、NeatAPI、Kie.ai、Atlas Cloud、WaveSpeedAI，$50/期 founding 价。草稿在 Muse 侧 `~/workspace/proactivity/aitown-sponsor-first-batch.md`，20 家名单与模板在 `~/workspace/goals/aitown-work-100/files/aitown-sponsor-outreach.md`。赞助槽位已接线，无赞助时显示招募占位；真赞助只需设 `SPONSOR_*` 变量。
- **返佣**：ElevenLabs 已通过并上线（工具目录链接已换返佣链接，带 `rel="sponsored nofollow"`，披露文案已更新；toolDirectory 条目末尾加标记 `1` 即自动带 sponsored）。Murf 已提交待审核（20%，24 个月，PartnerStack）。n8n 申请被拒（新站，偏好创作者，流量起来再申）。Writesonic 申请页 affiliates.writesonic.com 一直卡住，未提交。HeyGen 现为创作者计划（需 5000+ 粉丝、排除 SEO/博客推广），不申请。
- **收款**：PayPal 已注册并升级企业账户（个人卖家），可发发票/要求付款；「开具」曾 404，可用「要求付款」代替或换浏览器。绑借记卡提现未确认。
- **SEO**：4 篇长尾指南上线——`/en/guides/ai-subscription-prices/`、`/en/guides/codex-usage-resets/`、`/en/guides/chatgpt-plus-vs-claude-pro/`、`/en/guides/gemini-vs-chatgpt/`（后两篇 2027-01-01 上线），双语、进 sitemap、带 FAQ 与内链。模型名口径：GPT-6.3 Astra / Claude Opus·Sonnet 5.6 / Gemini Helium 为当前主力，旧名勿写；三家额度均 5 小时+周、官方不公布固定条数。sitemap 已加 lastmod（2526 处）。首页与 /en/ 标题重复已修（/en/、/zh/ 改为归档目录标题）。www 重定向代码已加（301 到主域），但 www DNS 未配，见待办。
- **历史旧图**：主页 14 张已全部科技高清写实；深层批次 8+10 张，2027-01-01 最后一批 16 张（最老 4 期剩余 7 张唯一图 + 9 张 print-SVG 兜底项目，`histimg-0101-01..16`，映射在 paths.js `histimg0101Plates`）已替换。旧图待办清零。
- **谷歌热词**：2026-12-31 数据 ChatGPT 100 / Gemini 47 / Claude 23，三家占 AI 搜索 94%，Claude 同比 +450%。已加入午班排程：每天查 Google Trends AI 上升热词，记入候选文件「热词」节，突破词建议 SEO 选题。SEO 文章围绕三大家长尾写。
- **额度**：圣诞五轮（12-25~29 太平洋）已落地；第 6 轮 Tibo 12-31 预告（「Tomorrow = Reset」，指太平洋 12-31），截至 2026-12-31 22:26 巡检仍未启动，盯落地。
- **Gmail**：已连接 Muse，赞助邮件由此发出；回复在 Gmail 查。

### 待办（按优先级）

1. **赞助回复跟进**：盯 Gmail 五家回复；谈成定日期/文案/链接，PayPal 发发票，付款后上槽位标 Sponsored。7 天无回复跟进一次（外联需用户确认）。下一批候选 Novita/MiniMax/Moonshot 等，发送前用户确认。
2. **Murf 通过后换链接**：toolDirectory 换返佣链接 + 标记 1，部署验证。
3. **Writesonic 重试**：换浏览器/时段再试 affiliates 页；通过后同上换链接。
4. **www DNS（用户操作）**：Cloudflare 给 www 加 DNS 记录并绑 Worker 路由，代码 301 已就绪。
5. **PartnerStack 多重验证**：2027-01-14 前开启，否则佣金与支付设置被锁（用户操作）。
7. **工具目录返佣申请**：目录已扩至 32 个（2027-01-01，卡片网格+分类筛选语音/视频/图像/写作/编程/自动化/研究+站内搜索+价格区间，价格核查 2027-01-01）。新增 Speechify/Jasper/DeepL/Fireflies/Otter/Replit/Lovable/Bolt/v0/Windsurf/Leonardo/Ideogram/Kling/Luma/Zapier/Airtable。有返佣优先申请：Speechify 30%、Fireflies 最高30%、Lovable 最高$100/订阅、Ideogram 20%、Zapier $100/付费客户、Otter、Airtable（PartnerStack）；通过后 toolDirectory 换链接+标记1。
8. **SEO 文章持续**：围绕 ChatGPT/Gemini/Claude 长尾（价格对比、额度、Plus vs Pro），结合每日热词与 Search Console 点击加深。
9. **流量统计 403 未解**：`/api/stats?days=7` 需 `Authorization: Bearer <STATS_KEY>`（Worker secret，64 位，Codex 实测 200）；Muse 侧密钥存安全存储 `custom.aitown-stats`，helper `~/workspace/custom-connectors/custom.aitown-stats/bin/stats.py`，请求仍 403，疑密钥注入或 Cloudflare 拦截 Muse 出口。无密钥请求返回 404 符合预期。暂靠 Codex/用户截图看流量。
10. **其他**：PayPal 绑借记卡确认；隐私页上线状态确认；ASR 榜源更新；参考价覆盖扩容（现精确匹配 3/31）；collect/digest 断言根治；部署门禁/冒烟/死链巡检。

### 定时任务清单（最新）

| 排程 | 时间（Asia/Shanghai） | 作用 |
|---|---|---|
| `aitown-briefing-am` | 每日约 08:00 | 早报出刊+配图+主页同步+榜单价格刷新 |
| `aitown-briefing-mid` | 每日约 14:00 | 候选清单 + 谷歌热词检查，不发刊 |
| `aitown-briefing-pm` | 每日约 20:00 | 晚报出刊+配图+主页同步 |
| `aitown-quota-patrol` | 每 2 小时 | 额度巡检，观测站接口优先，Tibo 预告也上站 |
| `aitown-weekly-optimization` | 每周一约 10:00 | 变现优化+SEO 周检 |
| Worker cron | 08:30/20:30 | 早晚报邮件发送 |
| Worker cron | 每 15 分钟 | 重置提醒检查发送 |

### 账号与密钥位置（只记位置，不记值）

- GitHub 令牌：Muse 安全存储 `custom.github-aitown`（仅本仓库 Contents 读写，无 Workflows 权限）。
- GitHub Secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`D1_DATABASE_ID`、`RESEND_API_KEY`。
- Cloudflare Worker `aitown-reader` secrets：`RESEND_API_KEY`（workflow 注入）、`STATS_KEY`（64 位）。
- Muse 安全存储 `custom.aitown-stats`：STATS_KEY 副本（403 未解）。
- 账号归用户：Cloudflare、GitHub、Resend、Search Console、PayPal 企业账户、Gmail、PartnerStack。Muse 不持有密码；令牌均可撤销。
- ads@aitown.work 经 Cloudflare Email Routing 转发用户 Gmail；改 DNS 勿动 MX。

### 操作规范（用户要求：以后要做的事都写 md，任何人接手都知道）

- 本文件为唯一交接入口；状态变化、待办增减及时更新本节并推 main（文档提交带 `[skip ci]`）。本地副本 `~/workspace/goals/aitown-work-100/files/aitown-todo.md` 同步。
- 推代码前拉最新 main、查 Actions 无在途；仓根 `node build.mjs` + `source` 下 `node reader-test.mjs` 全过再推；部署后验证线上，不凭 SHA 推断。
- 禁止跑 `collect.mjs` 全量重写 data.js；榜单/价格外科手术式更新，原榜日期如实标注。
- 内容口径：官方与第三方观测分开，未公布写未公布，每条带来源链接与日期，禁止编造；Tibo 预告/暗示也要及时上站。
- 配图科技高清写实、深色台面静物、无文字水印；订阅入口按钮式不挡阅读；榜单 Top 10。
- 花钱、付费注册、对外发邮件/消息需用户确认；不向用户索要密码/验证码/卡号/密钥明文，走安全入口与 Secrets。
- 目标约 $100/周，不做自媒体；流量靠搜索、目录、邮件名单；变现顺序赞助/返佣先行，付费层待名单验证。

## 快速变现收费口（2027-01-01 上线）
- 工具提交页 /en/submit-tool/ /zh/submit-tool/：免费排队 + $19 快速收录（48h 上线、30 天分类展示），邮件 ads@aitown.work 提交，PayPal 发票付款。工具目录页已加入口。
- 数据产品页 /en/data/ /zh/data/：AI 价格数据 CSV $9，邮件订购 + PayPal 发票，付款后邮件发 CSV（需人工打包发送）。Creem 未注册，注册后换自动结账链接。
- 用户目标：先赚第一个 10 美元；能做的事立刻做不等待。

## 双线计划（2027-01-01，用户拍板）

- **两条线同步**：X 博主发帖（海外自媒体可以做，不做国内平台）+ aitown 网站，都是 AI 相关互相引流。详细计划在 Muse 侧 `~/workspace/goals/aitown-work-100/files/two-track-plan.md`；X 分成研究 `x-creator-revenue.md`、快速变现 `quick-monetization.md` 同目录。
- **参考账号 @fzc8848848 拆解**：2.2 万粉丝，简介大一+分享工具玩法+合作 DM；高频每数小时一帖，AI 工具/开源/Muse 玩法，数字标题+emoji+分点长帖+图视频；普通工具帖 0.86–1.49 万观看，收入复盘帖 12.25 万破圈，置顶 Muse 一人公司工具栈曾 24.4 万。我们学形式不搬运，内容用自有数据（额度重置预告、价格对比、双语）。
- **目标阶梯**：第一个 $10（2–4 周，收录$19/数据$9/返佣/赞助$50 任一）；第 4 周 300 粉+名单 50；第 12 周 1,500 粉+名单 300；第 6 月 5,000 粉+名单 1,000+周 $100（赞助/收录/返佣/数据混合，订阅等名单 1,000）。
- **X 节奏**：每日 4 帖草稿（08:30 早报精选、13:00 工具实测、20:30 晚报/价格、重置预告不定时），英文主帖+中文串，链 aitown 页；每天回复大号 5–10；每周复盘帖。Muse 起草、用户确认发布，不自动批量发、不喊互关、不搬运。
- **X 分成卡点**：Original Content Rewards 需 Premium+500 认证粉+90 天 50 万认证曝光；中国大陆不在支持名单，收款需海外主体——远期 bonus，先赚引流/商单/赞助钱，禁止假地区/借身份。
- **分工**：Muse 做内容/草稿/SEO/返佣换链/部署/周复盘；用户做账号发布确认、返佣申请身份提交、PartnerStack MFA（1/14 前）、www DNS、Creem/Premium 花钱决策。
- Writesonic 返佣已提交待审（2027-01-01，浏览器预填+用户提交，状态 Pending）；Murf 待审；ElevenLabs 已上线。
- Chrome for Testing + chrome-devtools-mcp 已装 Muse VM（`~/workspace/browsers/`，含 README 与本地转发代理），可截图查站、预填表单；身份/密码/验证码/提交仍须用户本人。

## 文章扩写与写作标准（2027-01-01，用户反馈文章太简短）
- 写作标准已写入早/晚报 cron：每条背景/发生了什么/关键数据/影响/明确观点结论；中文 body 420-650 字、why 120-180 字以「我们的判断：」结论；英文 bodyEn 1000-1400、whyEn 300-420 以 Our view: 结论；出刊前校验长度。
- 扩写第 1 批上线：2027-01-01 早报 7 条、2026-12-31 早晚报 13 条、旧 10 期（12-22 至 12-29）全部条目，共 65 个 URL 扩写（中文正文约 400-650 字）。机制：`source/expand0101/expansions.json` + `edition.mjs` 的 applyExpansions 在 digest 最外层覆盖期号 items，并给文章页 translations 加 sections（详细解读+观点与结论）；资讯流卡片摘要保持短版以守核心快照 150KB gzip 上限。
- 扩写第 2 批上线（2027-01-01）：非期号新闻/archive 最近优先 50 条（2026-12-24 至 12-27，跳过 1 条未选重复稿），中文 body 420-534 字、why 122-144 字「我们的判断：」、英文 bodyEn 1030-1399、whyEn 314-419。机制：`source/expand0101/batch2.json`，applyExpansions 用详细解读+观点与结论 sections 替换这 50 条的短 sections；只用已有事实、标注厂商/媒体来源。
- 文章页去重（2027-01-01，用户指出摘要与正文重复）：`edition.mjs` 的 applyExpansions 对有详细解读 sections 的文章把顶部摘要压到 1-2 句（中文 1 句、过短才加第二句；英文最多 2 句），section 正文与摘要逐字相同的也同样压短；无详细版的保持原样。另修复第 1 批扩写被第 2 批推送覆盖的问题：expansions 现在无条件替换短 sections（此前 `if(!t.sections?.length)` 跳过了已有短 sections 的首页文章）。后续扩写批次推送 edition.mjs 时必须保留 shortLead 去重与无条件替换，勿用旧版覆盖。提交 ead17d6，线上抽查 Grok 5 中英文 + 芯片法案篇：顶部 1 句摘要 + 详细解读，不再整段重复。
- 扩写第 3 批上线（2027-01-01）：非期号新闻/archive 最近优先再扩 50 条（2026-12-22 至 12-24，续跳过 1 条未选重复稿），中文 body 420-516 字、why 121-152 字「我们的判断：」、英文 bodyEn 1025-1400、whyEn 303-414。机制：`source/expand0101/batch3.json`，applyExpansions 合并 batch2+batch3 用详细解读+观点与结论 sections 替换短 sections；只用已有事实、标注厂商/媒体来源。线上验证：/zh/news/hn-51039208-t007zd-16k3xse 含详细解读与我们的判断。
- 扩写第 4 批上线（2027-01-01）：非期号新闻/archive 最近优先再扩 50 条（2026-12-17 至 12-22，续跳过 1 条未选重复稿），按新写作标准（数据对比、来源标注、未公布项、摘要不重复）：中文 body 467-615 字、why 110-162 字「我们的判断：」、英文 bodyEn 1106-1400、whyEn 284-429。机制：`source/expand0101/batch4.json`，applyExpansions 合并 batch2+batch3+batch4，shortLead 去重保留。提交 1e0904f（batch4.json）+ 055ce40（edition.mjs）；线上验证 /zh/news/seedance-flash-discount-1pqbbzv-7iudcg 含详细解读与我们的判断。
- 扩写第 5 批上线（2027-01-01，用户明确同意继续处理仓库）：非期号短文章再扩 50 条，新写作标准（中文 body 460-592、why 110-135「我们的判断：」、英文 bodyEn 1151-1392、whyEn 282-419）。机制：`source/expand0101/batch5.json`，applyExpansions 合并 batch2-5，shortLead 去重与首页 rewrite0101 最后覆盖均保留。提交 24a6e3b+24f7636；线上验证 /zh/news/ai-creativity-artists-lessons-2026-cqngxw-13u1kjd 含详细解读与我们的判断。
- 扩写第 6 批上线（2027-01-01）：再扩 50 条（中文 body 464-567、why 111-156、英文 bodyEn 1198-1398、whyEn 293-418），`batch6.json` 合并 batch2-6，去重保留。提交 967a798+05d3ab2；线上验证 /zh/news/daniel-kokotajlo-34d1f0-1o45t6z。
- 扩写第 7 批上线（2027-01-01）：再扩 50 条（中文 body 463-574、why 110-140、英文 bodyEn 1295-1397、whyEn 305-413），`batch7.json` 合并 batch2-7，去重保留。提交 c6d10d8+9e4c097；线上验证 /zh/news/i-let-openai-skydive-loose-on-my-iphone-and-i-could-barely-keep-jokmby-sig4mj。
- 扩写第 8 批上线（2027-01-01，最后一批）：再扩 35 条（中文 body 460-539、why 111-136、英文 bodyEn 1145-1399、whyEn 284-395），`batch8.json` 合并 batch2-8，去重保留。提交 68b92e1+e071f27；线上验证 /zh/news/hn-50921838-ikbrc9-1b39imu。
- 文章扩写清零：非期号短文章（正文<420字）剩余 0 条，仅 1 条「未选重复稿」按惯例跳过；其余未扩的 46 条正文均已 ≥420 字。后续新文章按新写作标准直接详细写作。

## 重置页时间线排版（2027-01-01，用户反馈大段文字太乱）
- 条目排版：一行一个时间一句话，右边配图（`resetTimeline` 在 `source/dist/reset-context.js`，样式 `.reset-entry/.reset-lines/.reset-art` 在 `reset-calendar.css`）。数据在 `reset-news.json` 的 `timeline` 字段（双语 [[时间,句子],...]），无 timeline 时自动按 body 句子拆行。
- 三处渲染都必须走 resetTimeline：静态归档 `source/worker/topics.mjs`、SPA 卡片 `source/dist/desk.js`、日历组件 `source/dist/reset-calendar.js`（2027-01-01 补上，此前漏改导致页面顶部日历区仍是大段文字，用户截图指出）。以后改排版三处一起查，验证要看日历区截图不能只看归档区。
- 配图改原帖截图（2027-01-01，用户反馈示意图与内容无关）：有 X 原帖的 17 条用官方嵌入页（platform.twitter.com/embed/Tweet.html?id=…&theme=dark）截图，统一裁 640×640 方图存 `source/dist/art/reset-shots/<entry-id>.jpg`，`reset-context.js` 的 `resetShots` 映射 entry→帖子ID，点击跳原帖，图注「原帖截图 · 点击看原帖」；右侧固定 300px、1:1，移动端单列居中 max 340px。无原帖的条目用额度指南图并标注「示意图 · 无原帖截图」。新条目巡检时同法补截图加映射。x.com 直达在本环境 403，嵌入页可达。

## UI 优化（2027-01-01）
- 应用 frontend-design + theme-factory（Tech Innovation 适配）：保留信号青绿身份色，在 `source/dist/subscriptions.css` 末尾加 UI polish 层（最后加载确保层叠）。
- 改动：粘性毛玻璃顶栏、标题层级与 text-wrap、分区/卡片间距、卡片克制悬停上浮、订阅入口胶囊按钮、筛选/CTA 44px 触控、移动端节奏、reduced-motion。未改内容数据与功能，未跑 collect.mjs，未改 dist/data.js。
- 验证：`node build.mjs` + `source/reader-test.mjs` 全过（1287 reader URLs）；提交 6600d62 部署后线上 subscriptions.css 含新层，桌面首页与移动端工具页截图核对正常（workspace/browsers/ui-polish-home.png、ui-polish-mobile-tools.png）。

## DevHunt 模仿实施（2027-01-01）
- Advertise 页新增公开数据框架：32 工具、索引约 763 页、搜索点击累计 4、订阅个位数、@CJ2c8 刚起步；每月 1 日更新曝光中位数与名单数；合作后 7 天点击报告。
- submit-tool 三档：免费排队 $0 / 创始包 $29（原价 $49 前 10 家）/ 发布周包 $49；只填网址+邮箱自动出中文草稿；排队数本页更新（当前 0）；精选徽章说明（收录审核非排名）。
- 新增本周新工具栏目 /zh/weekly-tools/ 与 /en/weekly-tools/：每周二一批、可选周，第一批征集中。
- 改动文件 source/worker/topics.mjs；构建+reader-test 通过（1289 URLs）。

## P0 修复 6 项（2027-01-01 上线）
- P0-01 榜单排序一致：API 价格榜按综合价（75% 输入 + 25% 输出）升序并新增综合价列；开源模型在 HF 趋势样本内按下载量降序；GitHub 今日趋势按今日新增星降序、高星/新项目按累计星降序；每榜标题下双语标注排序键+方向+快照日期+来源。渲染层（topics.mjs、app.js ranking）防御性排序，采集层（worker/collect.mjs、worker/arena.mjs）存盘即排序，`source/build.mjs` 构建断言六榜单调性（乱序构建直接失败，已实测拦截）。本次对 `dist/data.js` 只重排了 arena.models/models/trending 三个数组顺序（值未改，字节数不变），`dist/arena-data.js` 同步重排；providerExamples 改为取每家最新模型（旗舰），不受价格序影响。
- P0-02 Tools 默认全部：根因是价格筛选 `all` 被误判为 $50+（只剩 Writesonic/Jasper）。已修单一筛选状态：默认无参显示 32/32（服务端 HTML 即带计数），All/清除按钮清分类+价格+搜索，筛选同步 URL（cat/price/q 可分享复现），空结果有清除按钮；展示分组改按筛选分类，Writesonic/Jasper 归「写作与营销」不再在 Coding & research 下。
- P0-03 短地址 301 + 品牌 404：/github /models /tools /subscriptions /token-counter /community /about /advertise /usage-resets 及 /resets 别名（带/不带尾斜杠）301 到语言版（Accept-Language zh→/zh/，默认 en，query 透传，Vary 头）；/en/resets/、/zh/resets/ 同样 301。未知路径真 404 品牌页（搜索框走 /?q= 深链、热门专题、回首页、订阅 CTA，中英双版），API/静态文件类仍纯文本 404。逻辑在 worker/discover.mjs（shortRedirect/branded404），reader-entry.txt 与 worker/site.mjs 共用。
- P0-04 首页首屏定位：可见唯一 H1「给开发者和 AI 重度用户的早晚报 / The twice-daily AI briefing…」+ 副文案 + 双 CTA（免费订阅早晚报→#subscribe/briefing 预选早晚报；看今天这期→最新一期）+ 免费小字；删去不可见旧 H1 与首页重复的订阅模块。1440×900 与 390×844 首屏均可见定位句、双 CTA 与头条标题。
- P0-05 导航收敛：主导航 News | Models | GitHub | Subscriptions | Tools | More▾（More 收 Briefings/Usage resets/Token counter/Community/API costs/New this week/Advertise/About，键盘可达、Esc/点外关闭、子项当前页时 More 高亮）；桌面搜索收为图标、聚焦展开；导航禁止横滚（去掉 growth.css 的 overflow-x:auto，Subscribe free 标签桌面常显）；≤650px 汉堡展开全量。专题页 tg-tabs 改换行不截断。
- P0-06 窄屏表格卡片化：≤768px 专题榜单表变卡片（排名右上、项目名一行、指标带标签行），数字列全局 nowrap+tabular-nums（榜单/Pulse/指标/价格），语言/许可证按词换行不逐字竖排；Arena 表原本已卡片化未动。
- 验证：仓根 `node build.mjs` + `source/reader-test.mjs` 全过（1289 URLs，含新增 P0 回归断言段）；未跑 collect.mjs。线上 curl 实测：12 条短地址全 301 且 Location 正确、query 保留、zh Accept-Language 跳 /zh/，未知路径 404 品牌页；中英 models/github 榜单逐行单调（综合价 31 行升序、下载 30 行降序、今日趋势 16 行降序）；tools 中英均 32 卡 + 32/32 计数。截图用本地同一构建包（Chrome 无法直连公网，ERR_TUNNEL_CONNECTION_FAILED）在 1920/1440/1024/768/705/390 核对无横滚无截断。已知无关失败：reset-mail-test.mjs 的 sentToday 断言用真实日期 vs 固定测试日，2027-01-01 起必挂，非本次引入，待单独修。

## 首页 hero 缩小 + 日期/RSS/hreflang 修复（2027-01-01 晚，用户投诉）
- 用户投诉 P0-04 hero 占满屏无内容、新闻日期过期（2026-12-28）。修复：`.home-hero` 改紧凑横条（H1 1.45rem 内、副文案同行、CTA 右置 38px、隐藏小字；移动端隐藏副文案），首屏直接见头条+最新快讯。桌面/390 手机截图验证（Muse 侧 workspace/browsers/check0101-home-fixed-*.png）。
- 日期根因：`d.newsAsOf` 停在 2026-12-28，overlay 只更新 asof。`app.js` stamp 改取 newsAsOf 与最新一期 asof 的较大者，线上显示「新闻 2027-01-01 00:12 UTC」。
- RSS：snapshotOnly 期次此前不写 pubDate，feed 首个时间停在 2026-12-28。`worker/discover.mjs` 改按期号日期写 pubDate（am 00:12Z / pm 12:08Z），线上 feed-zh 首条 Fri, 01 Jan 2027 00:12 GMT。
- hreflang：根页 zh 此前指 `/?lang=zh`，改 `/zh/`、en 改 `/en/`（reader-assets.mjs + sitemap 同步），与 /zh/、/en/ 页互指一致。
- www 仍不通（curl 000），需用户在 Cloudflare 加 www DNS 并绑定 Worker 路由，代码侧重定向已就绪。
- 2027-01-01 晚报截至 20:15 北京时间未上线（/zh/edition/2027-01-01-pm 404），晚报 cron 约 20:08 应在运行中，出刊后自动覆盖。
- 提交 fb22fdf/babc74c/3779f0d（skip ci）+ b58eebc 触发部署；build + reader-test 全过（1289 URLs）。

## 文章分段排版（2027-01-01 晚，董事长投诉一大堆没分段）
- 根因：正文 body 是单个字符串，期号页 `<p class="ed-body">`、静态页 note()、单篇 caption()、邮件模板都整段输出，无分段。
- 修复：`source/dist/analysis.js` 新增共享 `paragraphs()/paragraphHtml()`（按句切分、每段 2-3 句、保留已有空行、小数不误切、末尾单句并入上段），worker 打包含 analysis.js 故静态/邮件共用；接线 editions.js（body/why/takeaway）、app.js caption、worker/discover.mjs note+blockquote、worker/mailing.mjs 邮件正文。
- 样式：editions.css `.ed-body p` 段距 14px/行高 1.9/1.05rem（手机 12px/1.85/1.02rem）；style.css `.prose p` 与 `.read-page article p` 同口径。
- 写作标准已加分段要求（Muse 侧 writing-standard-2027-01-01.md）：每段 2-3 句按句意分段，渲染自动分段兜底。

## 导航一套 + 时间时区 + 首页简化（2027-01-01 晚，董事长连续投诉）
- 根因：模型/GitHub/工具跳静态页后只有专题标签、无 AI 热点入口；首页 AI 热点下还有第二行精选/七日热榜/全球等重复导航；静态页版心 1010/780px 与首页 1320px 不一致切换跳动；时间统一 UTC；合作按钮文字被链接色覆盖看不清；免费订阅顶部与 hero 重复。
- 修复：静态页统一顶部主导航（AI 热点/模型榜/GitHub/订阅对比/工具目录/更多，当前页高亮，discover.mjs siteNav + growth.css .site-head），删专题 tg-tabs；首页删第二行 newsViews，七日热榜/全球热点/中国 AI 观察并入顶部更多，精选与全球精选合并；全站版心 min(1320px,92%)（1150px 以下 94%、650px 以下 93%），文章正文限 900px；时间中文北京时间、英文 ET（analysis.js fmtStamp，Asia/Shanghai / America/New_York，含卡片原文时间 storyStamp）；合作/订阅 CTA 强制深色字高对比；hero 免费订阅改额度重置提醒，顶部保留唯一免费订阅；首页删重复 pulse/rate 条、来源筛选、重复故事列表，只留核心板块。
- 验证：build + reader-test 全过（1305 URLs）；线上 curl 与桌面/手机截图（Muse 侧 workspace/browsers/nav-*.png）。

## 1号审核清单5项修复（2027-01-01晚）
- 删静态首页(/zh/ /en/)底部7板块裸链接（GitHub选读/往期/GitHub/高星/近期/大模型/多媒体任务），榜单走导航。
- 首页右侧恢复HF下载榜Top10（#/模型/下载量，完整榜单链/zh/models/，快照日期，与模型页同序同数：下载量降序+标题tie-break），app.js hfTop10()。
- 右侧栏Top10用满空档，版心1320对齐。
- 模型页模型名左对齐，HF表补点赞列（兑现summary承诺）。
- 版心统一删topics.css 1010覆盖，growth.css内页.site-head min-height:76px与首页对齐。
- build+reader-test全过1305 URLs。
- 2号补充：900档(.read-page article/.reader)统一1320，.site-head height:76px，内页右侧加免费订阅pill与语言链接统一控件。

## 2027-01-01 22:55 模型跳动/分类/工具/AI热点闪烁修复
- 根因: 订阅对比走SPA #arena不换壳, 模型榜/GitHub走静态页换壳跳动. 改 nav models/github 回SPA #models/#github, 首页完整榜单 #models, 静态SEO页保留直达.
- 分类榜恢复: 文本推理大模型/视频模型/语音模型/图像模型切换, 标题带分类, 每类排名指标.
- 全球精选统一全球热点/Global trending.
- 工具: chip高亮深色字, 价格badge移到标题下方不溢出.
- AI热点闪烁: 英文SEO fallback在JS开启时隐藏, 无中间页.

## 2027-01-01 晚 模型榜/详情修复
- 下载趋势与总榜/闭源/开源切换保持榜单板块位置不动（锚定板块顶部补偿滚动）。
- 模型与 GitHub 详情：图片 max-width 640px 16/9 适中，新增“这个模型/项目是干什么的”用途介绍，顶部+底部返回榜单按钮。
- 提交 f46b1e0 / af21c86，线上 app.js/growth.css 已验证。

- 2027-01-01 23:03 CST 董事长要求去掉订阅对比“选购指南”入口（点击跳旧静态页）：已删 desk.js planPage 中 /zh|en/subscriptions/ 选购指南链接，中英都不再显示；subscriptions-test 改为断言无选购指南。

- 2027-01-01 23:04 CST：语音模型去掉语音合成/语音转文字/音乐生成三个子分类标签，合并为一个语音模型榜，每条标注所属类别，简介说明含三类；下载趋势点击跳动改按钮锚定+高度锁定，所有模型分类共用 ratingTabs 一处修复。

- 2027-01-01 23:07 CST：开源模型点击直达原站（HF趋势榜/首页Top10外链 target=_blank），每模型一两句简介（榜单pitch/Top10小字/评测榜展开/静态模型页）；选购指南已删确认。根页刷新闪烁根因：CSP script-src 'self' 拦截内联加 js 类脚本，fallback 未隐藏；改 noscript 包裹 SEO fallback，JS 浏览器永不渲染。

## 2027-01-01 首页两榜换位+下载趋势不移位+导航统一
- 首页右侧 GitHub 项目榜在上、开源模型下载榜在下（中英），app.js home() 顺序 resetStrip+ranking+hfTop10。
- 下载趋势板块上移根因：.ratings margin-top:16px 而 .ranking 无，desk.css 加 .model-switch~.ranking{margin-top:16px}，实测点击前后板块 top 255.3125 不变（文本/视频/语音/图像四类）。
- 导航逐个验证：SPA与静态页顶部同高77px、版心同宽、navLeft对齐（静态品牌改同SPA svg/字号，topics.css覆盖.head内边距）。

## 2027-01-01 23:47 文章详情/榜单行/工具目录统一
- 文章详情页去掉顶部留空（reader padding-top 18px、静态 read-page article 14px），原始链接/复制/分享/来源时间（kicker+本站首发）移到正文下方 .article-foot，SPA app.js 与静态 discover.mjs 一致。
- GitHub 项目榜四栏目（今日热门/总星数/新项目/24h涨星）行统一：固定列宽 34/108/1fr/96px、行高 min-height 118px、名称/元信息单行省略、简介两行截断定高，点击不跳。
- 首页开源模型下载榜下方空白去掉：home-side ranking/listing 不再 flex 拉伸。
- 工具目录进 SPA 外壳 #tools（fetch 静态 /zh|en/tools/ 提取筛选+卡片，站内筛选），导航不再跳静态页换壳；静态页导航模型/GitHub/订阅/工具改指 SPA 新版 #models/#github/#arena/#tools，不回旧样子。工具 chip 高亮深色字、价格移到标题下方（topics.css+growth.css）。

## 2027-01-02 00:05 修复
- 第六轮重置补进公告区顶部+晚报第八条+首页新闻（根源：公告区写死列表漏加、晚报选题漏掉）。
- 主导航核心全展示同序：AI热点/模型榜/GitHub/订阅对比/AI工具/早晚报/额度重置/Token计数/广告合作/关于；工具目录改名AI工具，本周新工具并入AI工具页板块；去掉中国AI观察入口。
- Token计数与API调用成本合并为API成本计算（输入文字出token数+各模型费用），导航只留一个。

- 2027-01-02 凌晨版面修复：早晚报订阅横幅在 ed-layout 网格里占宽列导致正文挤进 28% 窄栏，已 grid-column:1/-1 全宽，正文回宽列；锚点 scroll-padding-top:96px 防导航遮按钮，ed-rail top:96px。文章配图全站限宽 640px（.edition-plate / .reader .photo），不再全宽大图。

- 2027-01-02 00:22 CST 董事长要求 API 成本计算页用量试算置顶、常见问题放下面：topics.mjs pricing 页改为 apiGuide（用量试算）先、tokenGuide（粘贴文本）后，两处 FAQ 合并延后到正文最下方一节（guideQuestions deferFaq/pendingFaq），结构化数据 capturedFaq 同步合并。token-counter 旧页保持粘贴文本在前、FAQ 同样合并置底。

- 2027-01-02 00:25-00:30 CST 董事长连报：更多菜单删重复 API 调用成本（discover.mjs navMore 只剩七日热榜/全球热点/社区热议）；更多按钮与导航同高同线、字号粗细统一（growth.css/visual.css，.on 不加粗不放大）；GitHub/模型详情“是干什么的”介绍只剩句号根因 app.js purpose 三元优先级，已加括号修复，详情图 640px 居中；AI 工具页本周新工具改横条（weekly-strip）、找工具筛选紧凑两行（搜索+价格一行、分类一行）。晚报头图 /art/reset-shots/openai-tibo-newyear-2027-round-6.jpg 线上 200，版面已全宽正文+640 居中图。
- 2027-01-02 00:31-00:36 CST 董事长连报续：额度重置顶部公告每轮补右侧原帖截图统一 300px 小图（第六轮已有截图）；API 价格表按预估总价升序（服务端+计算器重排）、列宽紧凑；广告合作改数据卡+价格卡+显眼联系按钮；关于改板块卡片，相关专题去重（删 token-counter 重复 API 成本、删本周新工具）；社区热议紧凑行、数据如实标注范围 2026-12-21–12-27 快照非实时；全球热点排名改连续 #1 起、破图自动隐藏、卡片紧凑；首页焦点图高度降至 300-340px，快讯真实时间（仅日期不显示 00:00）；首页去掉额度重置提醒按钮只留重置卡。均已部署线上验证。

- 2027-01-02 导航复现修复：SPA与静态页统一字号.95rem/粗细550/无内边距/同间距/77px高/1180断点，英文次要项API costs/Advertise/About收More一行不换行。
