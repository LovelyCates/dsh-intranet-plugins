# Agent 研发工作台

本目录收录 22 个可独立选择的社区 DSH 包，覆盖任务澄清、技能维护、多 Agent 编排、调试、会话交接和复盘。包名、发布版本、许可证与使用说明如下。

| 说明 | 包名 | 上游版本 | 许可证 |
|---|---|---|---|
| [需求与验收追溯](dsh-requirement-review/README.md) | `dsh-requirement-review` | 0.1.1 | MIT |
| [计划批注](dsh-plan-note/README.md) | `dsh-plan-note` | 0.1.2 | MIT |
| [多 Agent 编排画布](dsh-workflow-canvas/README.md) | `dsh-workflow-canvas` | 1.7.4 | MIT |
| [会话任务锚点](dsh-task-anchor/README.md) | `dsh-task-anchor` | 0.4.1 | Apache-2.0 |
| [技能调用开关](dsh-skill-toggles/README.md) | `dsh-skill-toggles` | 0.6.2 | MIT |
| [对话待办与到期提醒](dsh-todo-checklist/README.md) | `dsh-todo-checklist` | 1.5.12 | MIT |
| [会话运行洞察](dsh-session-insights/README.md) | `dsh-session-insights` | 0.8.3 | MIT |
| [任务提示澄清](dsh-prompt-clarifier/README.md) | `dsh-prompt-clarifier` | 0.3.6 | MIT |
| [技能来源浏览器](linxin666-dsh-client-ui-skill-explorer/README.md) | `@linxin666/dsh-client-ui-skill-explorer` | 0.4.21 | BSD-3-Clause |
| [Agent 成员定义库](linxin666-dsh-agents/README.md) | `@linxin666/dsh-agents` | 0.4.21 | Apache-2.0 |
| [协作团队与成员信箱](nanmicoder-dsh-agent-teams/README.md) | `@nanmicoder/dsh-agent-teams` | 0.1.32 | MIT |
| [跨会话委派工具](ryuu-64-dsh-session-tools/README.md) | `@ryuu-64/dsh-session-tools` | 0.10.1 | MIT |
| [跨会话待办板](dsh-todo-board/README.md) | `dsh-todo-board` | 1.0.0 | MIT |
| [工作区规则编辑器](dsh-workspace-rules/README.md) | `dsh-workspace-rules` | 0.3.1 | MIT |
| [会话临时工作目录](lukstei-dsh-scratch-dir/README.md) | `@lukstei/dsh-scratch-dir` | 0.2.2-rc.5.18 | MIT |
| [会话交接简报](lukstei-dsh-session-handoff/README.md) | `@lukstei/dsh-session-handoff` | 0.2.2-rc.5.18 | MIT |
| [Agent 调试与转录](lukstei-dsh-debug/README.md) | `@lukstei/dsh-debug` | 0.2.2-rc.5.18 | MIT |
| [多会话分屏](lukstei-dsh-client-split-view/README.md) | `@lukstei/dsh-client-split-view` | 0.2.2-rc.5.18 | MIT |
| [任务状态页签标识](lukstei-dsh-client-favicon/README.md) | `@lukstei/dsh-client-favicon` | 0.2.2-rc.5.18 | MIT |
| [本地日志导出](lukstei-dsh-log/README.md) | `@lukstei/dsh-log` | 0.2.2-rc.5.18 | MIT |
| [本机与项目技能管理器](michengai-dsh-skills-manager/README.md) | `@michengai/dsh-skills-manager` | 1.5.7 | Apache-2.0 |
| [会话归档与检索](michengai-dsh-archive-manager/README.md) | `@michengai/dsh-archive-manager` | 1.5.1 | Apache-2.0 |

## 来源和验证

每个包的 SOURCE.json 保存固定 tarball、npm SHA-512 及本地修改清单。中文说明不依赖网络。浏览器资源和接口检查区分了包内静态链接、同源宿主请求及远程调用。技能浏览器的市场遥测已经移除。使用模型的能力依赖宿主配置的内网提供方。

以 Node 24 和 DSH 0.2.2-rc.5 运行 `node collection/requirements/verify.mjs`。验收逐包导入入口并核查 Cordis 声明、来源及许可，还覆盖技能注册和追溯、工作流重试上限、调试转录、交接参数、本地技能创建、远程入口关闭和闲置会话筛选。

2026 年 11 月整月的 npm 下载统计与市场快照保存在 [popularity.json](popularity.json)。统计对象为全部版本的包下载次数。上游发行来源及对照哈希保存在各包 SOURCE.json。
