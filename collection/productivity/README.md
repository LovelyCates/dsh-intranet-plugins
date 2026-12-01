# 办公、会话与开发效率插件

各目录中的 package 是可维护的 DSH bundle。清单记录 npm 固定版本、原始发布压缩包的 SHA-512 SRI、源仓库以及当前内网副本修改过的文件。[来源与修改清单](./provenance.json)

目标宿主为 DeepSeek Harness 0.2.2-rc.5。插件沿用原包名，扩展通过自身的 cordis.patch.yml 注册。已去除包清单内的上游安装、准备和打包等自动钩子。上游文档中的公网徽标和截图引用已移除；包内保留许可证、本地资源和可用的构建产物。源码仓库链接仅供维护人员查阅。上游安装命令可能引用公网，内网部署请按发行包总说明操作。

## 生成与回读 Office 文件

**dsh-office-tools@1.0.9** · MIT。 npm 固定版本 · 上游项目 `kw78/dsh-office-tools` · [许可证](./dsh-office-tools/package/LICENSE)

- 在会话中让助手用 word_create 写一份项目周报，用 excel_create 创建预算表，最后用 ppt_create 生成汇报稿。让助手用相应的 read 工具核对内容。
- 权限与数据位置。通过宿主 fs 读写当前会话工作区，可追加 Word 段落、按地址更新 Excel 单元格。PPT 里的本地图片通过链接引用，移动演示稿时须一起移动图片。
- 内网改动。补全运行时使用的宿主 schema 对等依赖。

## 检查 Markdown 报告结构

**dsh-outline-lint@0.1.6** · MIT。 npm 固定版本 · 上游项目 `zjukop3/dsh-verify-kit` · [许可证](./dsh-outline-lint/package/LICENSE)

- 将报告正文提交给 POST /outline-lint/api 的 text 字段，可定位标题跳级、空标题，检查摘要与复现步骤。命令行可直接运行 node bin/cli.js 报告.md --json。
- 权限与数据位置。HTTP 入口处理不超过 1 MiB 的正文；本地 CLI 只读传入的文件。规则适合需要结论与复现说明的报告。
- 内网改动。HTTP 端改为直接收正文，避免客户端传服务器文件路径；保留文件模式 CLI。

## 把流程图导出成 SVG

**dsh-plugin-mermaid-gb-svg@0.1.5** · MIT。 npm 固定版本 · 上游项目 `sandyyst/dsh-plugin-mermaid-gb-svg` · [许可证](./dsh-plugin-mermaid-gb-svg/package/LICENSE)

- 让助手调用 mermaid_to_gb_svg，传入 source 和 out，例如 source 为 flowchart TD 加一行 A[收件] --> B[归档]，out 为 process.svg。大图可指定纸幅。
- 权限与数据位置。读选中的流程图文件，或接收内联文本。通过宿主 fs 写入 SVG，可按 A4/A3 分页，支持宿主批准的一次性写入升权。
- 内网改动。保留本地布局和自检，取消结果里邀请将源码贴至公网的问题反馈提示。

## 跨会话找回决策

**dsh-plugin-fact-vault@0.1.0** · MIT。 npm 固定版本 · 上游项目 `121212165/dsh-plugin-fact-vault` · [许可证](./dsh-plugin-fact-vault/package/LICENSE)

- 输入 /fact save 报告周期按自然周#周报；另开会话输入 /fact find 周报。模型也可用 fact_find 和 fact_save。
- 权限与数据位置。读写单个 JSONL，并临时写入锁。默认 ~/.dsh/fact-vault/facts.jsonl，可在 bundle 行用 libraryPath 指定内部存储。记录可被共用该库的会话检索。
- 内网改动。补全宿主 schema 和 tools 对等依赖。

## 给回复添加批注

**dsh-plugin-highlight-notes@0.2.0** · MIT。 npm 固定版本 · 上游项目 `raven3005672/dsh-plugin-highlight-notes` · [许可证](./dsh-plugin-highlight-notes/package/LICENSE)

- 选中回答中的一段话，右键选择批注，写下补充问题。可在右侧栏定位原文，或将原文连同备注放回输入框。
- 权限与数据位置。读取当前页的选区与会话 ID，按会话写入浏览器 localStorage。由用户发送引用。
- 内网改动。复用宿主的 schema 模块，去掉上游重复打包的实现。

## 导出当前会话

**dsh-plugin-session-archive@0.1.2** · MIT。 npm 固定版本 · 上游项目 `SSHOOTING/dsh-plugin-session-archive` · [许可证](./dsh-plugin-session-archive/package/LICENSE)

- 输入 /session-export，复制生成的 Markdown；/session-export json --max-kb=64 可控制格式和上限。
- 权限与数据位置。读取当前会话的内存事件，返回文本；不自动写文件。规则会替换部分常见敏感字段。达到上限后结果会截断，截断的 JSON 不宜直接解析。
- 内网改动。保留上游字段白名单与输出行为。

## 用方向键找回输入

**dsh-plugin-message-history@1.0.6** · MIT。 npm 固定版本 · 上游项目 `Domush/dsh-plugin-message-history` · [许可证](./dsh-plugin-message-history/package/LICENSE)

- 发送一段提问后，在输入框开头按 ↑ 调回，按 ↓ 或 Esc 恢复草稿。
- 权限与数据位置。记录新会话事件至 DSH_HOME/message-history.json；浏览器读取宿主同源 /api/message-history。显式 POST 导入接口可汇总已有会话历史，最多保留 100 条。
- 内网改动。关闭启动时自动扫描历史；保留实时收录、显式导入与草稿恢复。

## 抽取 Word、Excel 与 CSV 表格

**dsh-table-ingest@0.2.6** · Apache-2.0。 npm 固定版本 · 上游项目 `PerryLink/dsh-table-ingest` · [许可证](./dsh-table-ingest/package/LICENSE)

- 用 table_ingest 读取招标文件，传 expectedColumns 指定预期列名，查看候选表、列名、置信度和预览，再供后续规则检查使用。
- 权限与数据位置。仅通过宿主 fs 读取当前会话工作区内指定的 DOCX、XLSX、XLSM、CSV、TSV，每文件上限 32 MiB；结果返回到会话。
- 内网改动。将进程级绝对路径读取换成宿主解析、范围检查和限量读取。保留上游 quickstart 的 DOCX 样例。

## 把便笺留在侧边栏

**dsh-sticky-note-panel@1.0.11** · MIT。 npm 固定版本 · 上游项目 `stallenlu/dsh-sticky-notes` · [许可证](./dsh-sticky-note-panel/package/LICENSE)

- 点右侧便笺标签，记下交接待办，也可直接粘贴剪贴板中的图片。侧栏和浮窗使用同一份内容。
- 权限与数据位置。备注、设置和粘贴的图片存于浏览器 localStorage；图片以 data URL 存储，容量受浏览器限制。
- 内网改动。含图片标记或 HTML 起始符的正文按纯文本显示，避免预览加载外部图片；剪贴板插图仍可显示。样式改用宿主颜色变量与包内便笺样式。

## 用精确小数汇总 CSV

**dsh-csv-analyst@0.1.1** · MIT。 npm 固定版本 · 上游项目 `ningbonb/dsh-csv-analyst` · [许可证](./dsh-csv-analyst/package/LICENSE)

- 用 csv_inspect 预览表头，再让 csv_query 按部门分组对金额求和。金额 0.1 与 0.2 汇总应得到字符串 0.3。
- 权限与数据位置。通过宿主工作目录与 fs 只读 CSV，结果含字节数和 SHA-256。应根据用途配置允许的文件范围与输出上限。
- 内网改动。保留上游 CSV 解析与精确十进制计算，运行依赖见包清单。

## 实际验证范围

2026-12-02 使用 Node 24.16.0，在独立临时目录内配置合成会话及文档。宿主测试使用官方 0.2.2-rc.5 的工具定义和 LocalFileSystem，按 bundle 入口调用 apply，将注册的工具、命令、HTTP 处理函数接入测试上下文。测试替换了联网入口，执行中发生的网络连接尝试为零。

| 执行入口 | 已核对的结果 |
| --- | --- |
| word_create、word_read | 实际写出 DOCX，回读标题与正文 |
| POST /outline-lint/api | 合法报告通过；只传服务器路径返回 400 |
| mermaid_to_gb_svg | 两节点流程图写出 SVG，包含结束节点文本 |
| /fact save、fact_find | 新建本地 JSONL 后按关键词召回记录 |
| /session-export json | 从合成会话导出包含指定消息的 JSON |
| session/event、GET /api/message-history | 新消息进入历史接口 |
| prompt_shortcuts | 保存后的快捷指令可从列表读回 |
| table_ingest | 抽取 DOCX 样例的 4 行 3 列，拒绝工作区外路径；官方 quickstart 与上游预期 JSON 一致 |
| kanban_add_card、kanban_get | 创建卡片后从看板读回 |
| csv_query | 两笔金额 0.1 与 0.2 的小数求和为 0.3 |
| 回复批注、侧栏便笺 | 在 React DOM 与 jsdom 中加载真实 client bundle，检查会话批注读回、便笺新增与存储；含外链图片的便笺仅显示文本 |

完整桌面交互、宿主自身的模型或遥测配置，以及每个工具的所有参数组合均在这组功能样例的覆盖范围之外。