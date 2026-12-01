# 日常工程与协作

本目录收录 19 个独立社区 DSH 插件。每个条目有固定版本的已发布代码、原许可证和 SOURCE.json 原包完整性记录。安装方式以发行包总说明为准。

| 插件 | 固定版本 | 许可 | 市场收藏参考（仓库星数） |
| --- | --- | --- | ---: |
| 工程代码评审（brooks-lint） | 2.1.0 | MIT | 1595 |
| 报告引文核对（dsh-citelint） | 0.1.5 | MIT | 0 |
| 文稿数字格式核对（dsh-numberlint） | 0.1.4 | MIT | 0 |
| Markdown 表格检查（dsh-tablelint） | 0.2.2 | MIT | 0 |
| README 审阅与润色（dsh-readme-polish） | 0.1.2 | MIT | 无快照 |
| 双语文档补漏（dsh-plugin-bilingual-readme） | 0.1.0 | MIT | 无快照 |
| 业务数据质量检查（dsh-data-quality） | 0.3.30 | Apache-2.0 | 56 |
| 逐行修改对照（dsh-edit-diff） | 0.4.5 | MIT | 14 |
| 仓库结构盘点（dsh-repo-scanner） | 0.1.3 | MIT | 0 |
| 商品主数据校验（dsh-pim-lint） | 0.2.2 | Apache-2.0 | 3 |
| 长文与小说用词分析（dsh-novel-quality-analyzer） | 1.1.1 | MIT | 无快照 |
| 接口契约评审（@jojonadam/dsh-api-contract） | 0.1.1 | MIT | 0 |
| JSON 树形预览（dsh-json-tree-preview） | 1.4.3 | MIT | 0 |
| 对话代码块排版（dsh-markdown-code-style） | 0.0.1 | MIT | 无快照 |
| 跨会话团队待办（dsh-global-todo） | 0.23.3 | MIT | 12 |
| 用户消息排版（dsh-markdown-bubble） | 0.2.1 | MIT | 无快照 |
| 对话分支树（dsh-chat-tree） | 0.2.2 | MIT | 15 |
| 任务看板与定时执行（@linxin666/dsh-client-ui-task-board） | 0.4.21 | Apache-2.0 | 10696 |
| 结构化补丁编辑（dsh-patch-edit-plus） | 0.4.13 | MIT | 7 |

仓库星数取自 2026-12-02 收录时的市场快照，部分同仓插件共享该指标。下载量、统计区间与快照时间保存在逐包来源记录。

## 工程代码评审

用七项评审技能审查代码改动、模块边界和技术债，要求为结论给出证据。

- 用法。让助手用 brooks-review 检查待合并的 diff，列出违反的约定、位置及可验证的修改建议。
- 权限。通过宿主技能读取选定的项目资料；涉及本地工具的步骤沿用宿主授权。
- [离线源码](./brooks-lint/package/) · [原始版本与修改记录](./brooks-lint/SOURCE.json) · [许可](./brooks-lint/package/LICENSE)

## 报告引文核对

从 Markdown 正文查找引文断号、重复来源、列出却未引用的条目。

- 用法。把研究纪要正文提交给 /citelint/api，按返回的引用编号修改。命令行还能从文件所在目录核对相对路径。
- 权限。同源 HTTP 接收报告正文；本地 CLI 可读取所选文档并检查相对链接。
- [离线源码](./dsh-citelint/package/) · [原始版本与修改记录](./dsh-citelint/SOURCE.json) · [许可](./dsh-citelint/package/LICENSE)

## 文稿数字格式核对

找出一份交付物中同一数值的不一致写法以及混用的区间连接号。

- 用法。复核月报里 4,985 与 4985、12% 与 12 % 的混用，按列出的行号统一格式。
- 权限。同源 HTTP 接收正文；CLI 读取指定本地文档。
- [离线源码](./dsh-numberlint/package/) · [原始版本与修改记录](./dsh-numberlint/SOURCE.json) · [许可](./dsh-numberlint/package/LICENSE)

## Markdown 表格检查

识别错列、空表头、重复表头和缺少数据行的表格。

- 用法。将需求对照表正文提交到 /tablelint/api，修复第一张列数不齐的表。
- 权限。同源 HTTP 读取提交的文本；CLI 可读指定本地 Markdown。
- [离线源码](./dsh-tablelint/package/) · [原始版本与修改记录](./dsh-tablelint/SOURCE.json) · [许可](./dsh-tablelint/package/LICENSE)

## README 审阅与润色

以读者任务为线索审阅 README 的定位、安装、最小示例和维护说明。

- 用法。调用 readme-polish 技能，把库的 README 改成同事按步骤能跑通的入门指南。
- 权限。使用宿主技能；自带 Python 文档核查脚本，执行脚本须有本地 Python。
- [离线源码](./dsh-readme-polish/package/) · [原始版本与修改记录](./dsh-readme-polish/SOURCE.json) · [许可](./dsh-readme-polish/package/LICENSE)

## 双语文档补漏

从当前会话记录的文件活动检查 README 是否配齐中文版本。

- 用法。写完英文 README 后运行插件命令，查看本轮会话中缺少中文对应件的文件。
- 权限。只读当前会话元数据，检查范围取决于本轮可见信息。
- [离线源码](./dsh-plugin-bilingual-readme/package/) · [原始版本与修改记录](./dsh-plugin-bilingual-readme/SOURCE.json) · [许可](./dsh-plugin-bilingual-readme/package/LICENSE)

## 业务数据质量检查

针对表格运行列分布、缺失和重复值检查，并用可配置规则核验数据质量。

- 用法。在财务台账的副本上检查主键唯一性、金额列格式和跨列约束，再查违规行。
- 权限。通过宿主访问指定数据；启用清洗或导出时写本地结果，依赖随发行包提供。
- [离线源码](./dsh-data-quality/package/) · [原始版本与修改记录](./dsh-data-quality/SOURCE.json) · [许可](./dsh-data-quality/package/LICENSE)

## 逐行修改对照

在编辑和写文件工具卡片中去除上下两区重复的行，突出行内变化。

- 用法。查看一次小范围函数重命名，直接在工具卡片读出哪些词或参数变了。
- 权限。由浏览器端展示宿主工具事件里的改动；可在插件配置中指定其他工具卡片。
- [离线源码](./dsh-edit-diff/package/) · [原始版本与修改记录](./dsh-edit-diff/SOURCE.json) · [许可](./dsh-edit-diff/package/LICENSE)

## 仓库结构盘点

从本地仓库整理语言、项目入口、目录、依赖关系与变更范围。

- 用法。接手旧服务时使用 repo-scanner-runbook，要求给出入口文件、主要模块和需要读的配置。
- 权限。读取指定仓库，变更分析可调用本地只读 Git 命令。
- [离线源码](./dsh-repo-scanner/package/) · [原始版本与修改记录](./dsh-repo-scanner/SOURCE.json) · [许可](./dsh-repo-scanner/package/LICENSE)

## 商品主数据校验

核对商品目录中的重复 SKU、必填列、商品条码校验位和价格。

- 用法。将发版商品清单交给校验工具，先确认重复 SKU 和错误的 GTIN，再回源表修正。
- 权限。本地分析所提供的目录数据；校验位工具无需访问第三方商品库。
- [离线源码](./dsh-pim-lint/package/) · [原始版本与修改记录](./dsh-pim-lint/SOURCE.json) · [许可](./dsh-pim-lint/package/LICENSE)

## 长文与小说用词分析

用本地规则分析重复用词、句式节奏和其他写作信号。

- 用法。把两个章节分别提交分析，对照报告中重复的表达，决定哪些地方值得重写。
- 权限。分析输入文本并返回统计；结果是文体线索，不能直接判断作品质量。
- [离线源码](./dsh-novel-quality-analyzer/package/) · [原始版本与修改记录](./dsh-novel-quality-analyzer/SOURCE.json) · [许可](./dsh-novel-quality-analyzer/package/LICENSE)

## 接口契约评审

提供围绕接口设计、兼容性变更、错误契约和文档示例的一组六项技能。

- 用法。让助手比较旧版和新版订单接口，列出破坏现有客户端的改动，并拟定迁移说明。
- 权限。技能使用宿主模型与用户给出的契约内容；示范命令已指向本机示例地址。
- [离线源码](./jojonadam-dsh-api-contract/package/) · [原始版本与修改记录](./jojonadam-dsh-api-contract/SOURCE.json) · [许可](./jojonadam-dsh-api-contract/package/LICENSE)

## JSON 树形预览

用可折叠节点查看 JSON 文件，可筛选键值、复制节点路径或整个子树。

- 用法。打开一份本地配置 JSON，过滤目标字段，复制嵌套路径到评审意见。
- 权限。读取宿主文档预览中的 JSON；展开状态保存在浏览器，复制使用剪贴板。
- [离线源码](./dsh-json-tree-preview/package/) · [原始版本与修改记录](./dsh-json-tree-preview/SOURCE.json) · [许可](./dsh-json-tree-preview/package/LICENSE)

## 对话代码块排版

为回答中的代码块提供更易读的卡片、语言标签和复制入口。

- 用法。查看一条带多种语言代码块的回答，确认语言后只复制所需的一段。
- 权限。浏览器端调整已有代码块的展现，复制由用户触发。
- [离线源码](./dsh-markdown-code-style/package/) · [原始版本与修改记录](./dsh-markdown-code-style/SOURCE.json) · [许可](./dsh-markdown-code-style/package/LICENSE)

## 跨会话团队待办

多个工作区会话可以维护同一份本地任务清单，关联产出与后续行动。

- 用法。把交接事项记成一条待办，关联本地说明文件；换到下一次会话后继续跟进。
- 权限。宿主读写共享任务库，可配置位置，关联链接由用户选择打开。
- [离线源码](./dsh-global-todo/package/) · [原始版本与修改记录](./dsh-global-todo/SOURCE.json) · [许可](./dsh-global-todo/package/LICENSE)

## 用户消息排版

让用户发出的 Markdown 也以格式化正文展示，便于回看长需求和表格。

- 用法。发一条带任务列表和表格的需求说明，回看时按小节核对原文。
- 权限。浏览器读取已显示的用户消息，使用宿主界面渲染；内网版本屏蔽远程图片。
- [离线源码](./dsh-markdown-bubble/package/) · [原始版本与修改记录](./dsh-markdown-bubble/SOURCE.json) · [许可](./dsh-markdown-bubble/package/LICENSE)

## 对话分支树

把同一会话的不同分支画成可定位的树，并支持收藏和自定义标记。

- 用法。对同一设计保留两个备选分支，标出待比较的一支，再从树上切回对应节点。
- 权限。读取同源会话信息，保存收藏及标记；本版复用宿主的配置 schema。
- [离线源码](./dsh-chat-tree/package/) · [原始版本与修改记录](./dsh-chat-tree/SOURCE.json) · [许可](./dsh-chat-tree/package/LICENSE)

## 任务看板与定时执行

把后台任务分成卡片，在宿主账本中追踪状态，支持一次性和周期性执行。

- 用法。建一张「每周整理本地发布记录」卡片，先手动验证提示词，再设置工作日执行时间。
- 权限。读写宿主看板、附件和任务会话，可按计划使用宿主模型及工具。内网版关闭市场遥测，未附第三方 Issue 同步扩展。
- [离线源码](./linxin666-dsh-client-ui-task-board/package/) · [原始版本与修改记录](./linxin666-dsh-client-ui-task-board/SOURCE.json) · [许可](./linxin666-dsh-client-ui-task-board/package/LICENSE)

## 结构化补丁编辑

在工作区应用统一差异或结构化补丁，保留文件路径、上下文行和修改意图。

- 用法。请助手把两份本地说明里的旧命令统一替换，先查看补丁路径和上下文，再由宿主执行修改。
- 权限。通过宿主文件系统和沙箱执行补丁，可创建、修改、移动或删除授权范围内的文件。
- [离线源码](./dsh-patch-edit-plus/package/) · [原始版本与修改记录](./dsh-patch-edit-plus/SOURCE.json) · [许可](./dsh-patch-edit-plus/package/LICENSE)

## 离线验收

在仓库根目录使用 Node.js 24 运行 `node collection/testing/verify.mjs`。脚本校验 19 个固定版本条目的安装入口、许可证和原始完整性字段，并阻止测试进程发出 TCP 或 fetch 请求。功能夹具覆盖引用、数字和表格检查、双语说明配对、仓库符号、商品条码及重复项、写作技能和重复用词分析。

任务看板的跨周末调度及结构化补丁编辑的两种补丁语法均纳入自检。任务看板固定在兼容目标宿主的 0.4.21，解析 Markdown 所需的 marked 随包提供。
