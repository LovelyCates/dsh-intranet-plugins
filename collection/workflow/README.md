# DSH 工作流插件

11 个独立社区 npm 发布包。下表的使用说明逐项列出功能入口、数据读写、内网调整和上游地址。离线部署共用仓库根目录提供的安装器。

| 使用说明 | npm 名称 | 版本 | 许可 |
|---|---|---|---|
| [跨会话任务计划](dsh-planning-with-files/README.md) | `dsh-planning-with-files` | 1.0.1 | MIT |
| [需求拆解与任务规划模式](dsh-task-planning-preset/README.md) | `dsh-task-planning-preset` | 1.3.0 | MIT |
| [提示词历史与输入补全](dsh-prompt-history/README.md) | `dsh-prompt-history` | 1.13.4 | MIT |
| [模板片段库](dsh-prompt-snippets/README.md) | `dsh-prompt-snippets` | 1.5.0 | MIT |
| [技能执行评估](dsh-skill-eval/README.md) | `dsh-skill-eval` | 1.26.0 | MIT |
| [把重复步骤保存为技能](dsh-skill-manage/README.md) | `dsh-skill-manage` | 0.2.2 | MIT |
| [会话工作流地图](dsh-workflow-map/README.md) | `dsh-workflow-map` | 1.1.1 | MIT |
| [按工作区切换技能组](lanfeng97-dsh-skill-groups/README.md) | `@lanfeng97/dsh-skill-groups` | 0.1.11 | MIT |
| [按需加载技能子目录](lihuu-dsh-skill-bundle/README.md) | `@lihuu/dsh-skill-bundle` | 0.1.1 | MIT |
| [YAML 顺序工作流](lukstei-dsh-yaml-workflow/README.md) | `@lukstei/dsh-yaml-workflow` | 0.2.2-rc.5.18 | MIT |
| [独立 Agent 代码审查](michengai-dsh-code-review/README.md) | `@michengai/dsh-code-review` | 1.0.17 | Apache-2.0 |

## 来源和维护

每个目录的 `package/` 保存本地发行内容，`SOURCE.json` 保存 npm 固定 tarball、上游 SHA-512、许可证和修改清单。该 SHA-512 对应下载时核验的上游原包。两个发布包未随附许可文本，已从各自上游仓库取回，来源链接列于各自 SOURCE.json。已发布的宿主和客户端入口可直接载入。使用模型的插件继承 DSH 的模型路由，内网部署应选择已配置的内网提供方。

## 功能验收

运行 `node collection/workflow/verify.mjs`。Windows 使用 npm 全局安装的 DSH，也可在命令后传入本机 @deepseek-ai/dsh/package.json 的绝对路径。脚本以 Node 的宿主依赖树加载每个入口，检查 JavaScript 语法、Cordis 补丁及许可证，再用固定输入测试评估取样和评分、YAML 步骤展开及结束状态、代码审查范围和报告行号、技能元数据解析与分组。

2026-12-02 使用 Node 24.16.0 与 DSH 0.2.2-rc.5，15 项通过。验收输入不需要模型或外部服务。模型回答质量和桌面交互需在目标环境体验。
