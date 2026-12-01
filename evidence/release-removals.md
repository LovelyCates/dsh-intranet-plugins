# 安全复核后的发布调整

本次从源码树、插件归档、安装清单和选型目录删除 18 个 npm 包。当前发行收录 100 个包。

| npm 包 | 移除依据 |
| --- | --- |
| `dsh-diff-stat` | 文件读写范围依赖来件指定目录，撤销可删除文件，Windows 编辑器通过 shell 启动 |
| `dsh-kbar` | 浏览器路由可调用宿主命令，涉及会话和命令授权 |
| `dsh-ws-recency` | 原始 HTTP 路由可查询、移动或清除会话数据，来源判断无法建立身份授权 |
| `dsh-agent-team-presets` | 手动执行适配可覆盖其他插件的客户端，随包带有替换代码 |
| `dsh-spec-doc-check` | 检查接口接受宿主账户可读的任意指定路径 |
| `dsh-prd-canvas` | 可将工作区外或 Windows 网络共享路径中的文件复制到画布 |
| `dsh-talk-map` | 原始 HTTP 路由能读取跨会话摘要与地图 |
| `dsh-knowledge-canvas` | 工作区知识读写接口未落实完整的请求身份检查 |
| `dsh-session-bell` | 事件路由可能发送会话标题和提示，缺少自身身份检查 |
| `dsh-inline-image-ref` | 原始 HTTP 路由能写宿主临时文件并返回文件路径 |
| `dsh-input-traffic` | 可改变会话发送状态与宿主会话设置，未见完整的路由鉴权 |
| `dsh-profile-stats` | 快照含账户、主机或跨会话用量信息，缺少来源字段时可以放行 |
| `dsh-project-kanban` | 原始 HTTP 路由可修改共享看板及清理回收站 |
| `@cdredfox/dsh-prompt-shortcuts` | 快捷语库可经原始 HTTP 路由读写，未见完整身份检查 |
| `dsh-workflow-timeline` | 清除历史的路由未核对操作者权限 |
| `dsh-spirit` | 可选向量服务向配置端点发送记忆文本与授权请求 |
| `dsh-companion-memory` | 默认在本机归档新会话原文 |
| `@jiyr0119/dsh-workspace-explorer` | 实际可写文件并启动宿主搜索进程，权限超出选型目录原先描述 |

保留的会话导出由用户触发。YAML 工作流按宿主的模型与工具权限运行。提示澄清可通过已配置的模型路由发起额外模型调用。待办机器人提醒和共享目录功能需要配置相应服务或路径。共享环境中的部署权限、数据保留和出站策略由组织按实际环境验收。
