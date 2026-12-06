# DSH 内网插件集

本目录收录 100 个 npm 包和 1 个内源包。安全复核后从本地源码树、安装包和目录删除了 18 个插件。可按工作需要逐个安装到现有 DSH。验证环境为 Windows x64、Node.js 24.16.0、pnpm 11.25.0、官方 DSH 0.2.2-rc.5。[移除清单与保留能力](evidence/release-removals.md)

| 从这里开始 | 能找到什么 |
| --- | --- |
| [离线 HTML 选型目录](DSH-插件目录.html) | 按下载量、市场名次或中文名称排序，筛选首批、新增和可比榜前 100。每包附试用方法、权限与安装命令 |
| [工作流与技能开发](collection/workflow/README.md) | 每个插件的使用入口、可读写的数据、内网修改、上游固定版本和许可 |
| [办公与会话效率](collection/productivity/README.md) | 文档生成与回读、表格抽取、数据分析、报告检查、知识与会话管理，以及实测样例 |
| [桌宠、专注与团队分享](collection/companion/README.md) | 大肥鱼项目辨析、原画许可、可离线替换的素材、拟人组合和使用方法 |
| [Agent 研发工作台](collection/requirements/README.md) | 技能浏览与维护、会话归档、工作流画布、多 Agent 协作和团队交接 |
| [日常工程与协作](collection/testing/README.md) | 团队看板、笔记整理、写作和数据校验、编辑审阅 |
| [界面、创作与分享](collection/chat/README.md) | 聊天导航、皮肤、互动、写作和会话交付 |
| [安装包与摘要](packages/catalog.json) | 所有包的来源版本、离线版本、SHA-256、原始发布归档 SHA-512 和内置依赖 |
| [内源 MiniMax 生图](collection/chat/dsh-minimax-image-internal/package/README.md) | 配置团队的内网 MiniMax 图片接口，由 DSH Agent 生图并在对话里返回附件 |

## 带到内网

将整个发布 ZIP 复制到内网并解压到一个固定目录。目标机需要已有的 DSH、Node 和可用的 pnpm。打开 PowerShell，进入解压后的目录，执行以下命令可列出插件并安装内源 MiniMax 生图。

```powershell
.\Install-Plugin.ps1 -List
.\Install-Plugin.ps1 -Name 'dsh-minimax-image-internal'
dsh web
```

安装器会先核对选中包的 SHA-256，再通过官方 `dsh plugin --profile web add --offline --ignore-scripts` 安装。DSH 的 profile 会记录本地归档路径，保留解压目录便于修复和重装。若内网限制 PowerShell 脚本，也可以在该目录用官方命令直接安装单个包。

```powershell
dsh plugin --profile web add --offline --ignore-scripts .\packages\dsh-skill-eval-1.26.0+intranet.1.tgz
```

安装器支持按名称选取多个插件。按分册安装可用 -Group workflow、productivity、companion、requirements、testing、chat 或 spotlight。分册目录名沿用原工程命名，HTML 中按实际用途归类。CLI 的 Web 界面使用 `web` profile；官方桌面端使用独立的 `desktop` profile。在目标机上先启动一次桌面端，再完全退出，然后给安装器加 `-Profile desktop`，安装后重新打开。此发行实测的是 CLI Web profile。其他宿主版本由 DSH 自身检查兼容性。

卸载示例为 `dsh plugin --profile web remove dsh-skill-eval`。插件写入的点评、角色卡和记忆属于用户数据，卸载前可按分册中的位置备份。

## 按你的工作来选

| 场景 | 建议组合 | 如何判断有用 |
| --- | --- | --- |
| 同一套 Skill 在多个仓库开发 | `@lanfeng97/dsh-skill-groups`、`dsh-skill-eval` | 先给项目启用一组相关技能，完成一次实际任务后打开 `/skill-eval`。比较样本数、工具错误和人工纠正，再决定改哪段指令。内网版默认遮盖纠正原文。 |
| 把个人经验变成团队流程 | `@lukstei/dsh-yaml-workflow`、`dsh-workflow-map` | 把随附的技能回归样例放进项目的 `.agents/wf/`，审核后运行。流程停在人工确认点时可以检查证据，工作流地图能定位对应步骤和工具调用。[三步回归样例](examples/skill-regression.yml) |
| 迭代较大的 Agent 变更 | `dsh-planning-with-files`、`@michengai/dsh-code-review` | 用项目文件保留计划，再用 `/review` 选择差异范围。审查使用本地 Git，并将选中的上下文交给宿主配置的模型。 |
| 把评测结果写成可分享的报告 | `dsh-table-ingest`、`dsh-csv-analyst`、`dsh-plugin-mermaid-gb-svg`、`dsh-office-tools` | 从测试文档取表，按字段汇总 CSV，将流程画成 SVG，最后生成并回读报告。各步骤有独立输入输出，便于定位问题。 |
| 日常协作与交接 | `dsh-prompt-snippets`、`dsh-plugin-highlight-notes`、`dsh-plugin-share` | 保存常用模板、给回复选段加批注，交接时分享插件选择。分享码携带包名和版本；收件人缺少的包从本发行目录安装。 |
| 工间放松 | `dsh-pomodoro-box` 或 `dsh-plugin-2048` | 想按时休息可用番茄盲盒；想在模型执行时玩一局可单装 2048。两者使用本地浏览器存储。 |

技能回归样例的调用方式为 `/wf-validate skill-regression`，通过后运行 `/wf skill-regression skill=你的技能名`。维护者可以把 YAML 和一条脱敏失败样例一起放入团队仓库评审。

## 大肥鱼与其他模型

从 `dsh-dafeiyu`、`dsh-character-cards`、`dsh-fish-mood` 三个包开始。大肥鱼将 DSH 的思考、工作、等待和完成事件表现为动作。角色卡控制某个会话的身份、语气和表达习惯，心情插件则在送给模型的提示词中加入随时间演化的状态。

```powershell
.\Install-Plugin.ps1 -Name 'dsh-dafeiyu','dsh-character-cards','dsh-fish-mood'
```

在「设置 → 角色卡」导入样例，在输入框旁选中它，再选择团队已有的内网模型。独立置顶窗口是可选项，需要本机预装 Python 和 PySide6。原作动画的许可记录存在冲突，发行包采用有明确 MIT 授权的鲸鱼娘立绘重做 16 种姿态，共 64 帧。默认页内桌宠可直接显示。[蓝鲸同事角色卡](collection/companion/examples/蓝鲸同事.dshcd) · [实际渲染截图](collection/companion/examples/大肥鱼-思考状态.png) · [美术许可](collection/companion/dsh-dafeiyu/package/assets/ARTWORK-LICENSE.txt)

模型验证使用合成任务。DSH 向 `gpt-6-luna` 发起了一次正式 Responses API 请求，发送前的系统消息包含心情规则和测试身份，并带有三个心情工具；模型回复成功。这个结果可验证上下文能够随模型路由传递。角色语气是否符合团队偏好，仍要用你们的模型和样例体验。内网地址、协议与模型 ID 可以沿用现有 DSH 配置，也可以参考模板。若使用 Luna 并启用工具，已验证的是 `openai-responses`。[实测记录](evidence/openai-persona.json) · [内网网关模板](examples/intranet-model.example.yml)

## 数据边界与维护

- 会话导出允许用户按需导出原始日志。技能评估和便签也会在本机保存数据。各分册列有数据位置和触发条件。
- 普通 npm 依赖随包提供，宿主服务由目标机提供。模型功能使用宿主模型路由。采用本地或内网模型时，将路由指向组织批准的服务。
- `collection/` 是可维护的本地发布树，保留源码或已发布 JavaScript、许可证及来源记录。`packages/` 的成品加有 `+intranet.1`，移除开发与发布脚本并标作私有。外部来源包附 `UPSTREAM.json`，内源包附 `PROVENANCE.json`。普通第三方依赖的固定归档在 `vendor/`。在项目根目录执行 `node tools/build.mjs` 可离线重建。
- [逐包实测](evidence/individual.json)记录每个包在独立 Web profile 中的离线安装、宿主挂载和成品 SHA-256。检测在临时工作区运行，Node 的非本机 TCP 在宿主检查中受到拦截。每个功能在不同内网模型上的表现仍取决于配置。
- [九包组合浏览器实测](evidence/browser-starter.json)涵盖技能浏览、技能组、YAML 工作流、评估和地图、Office，以及大肥鱼的三个配套插件。7 个客户端工厂完成执行，点开了技能组与评估两个面板，未观察到公网请求、页面脚本错误或 HTTP 错误。
- 上一版全量安装后宿主挂载 100/100 个包。浏览器执行了 70 个客户端插件入口，并实测了技能组、技能评估、2048、便签和番茄精灵五个面板。测试中未观察到页面脚本错误、HTTP 错误或公网请求。[宿主检查](evidence/host-current.json) · [浏览器检查](evidence/browser-current.json) · [新增内源 MiniMax 验证](evidence/minimax-image-internal.json)

## 下载热度与入选范围

最初一批按场景与离线条件选取。现仍收录的首批插件中，排名最高的是代码审查，第 124。本版共有 10 个包进入同窗可比榜前 100。

统计区间为 2026 年 11 月 1 至 30 日。社区目录快照 2026.1201.30268 含 14,109 条记录，其中 7,264 个不同 npm 包有同一统计区间的有效下载数。排名按下载量降序计算，并列显示相同名次。快照缺项用 npm 同月下载数补查，仅展示次数。统计覆盖同一包的所有版本，可能计入 CI 及重复下载。[逐包数量、名次和来源](evidence/popularity.json)
