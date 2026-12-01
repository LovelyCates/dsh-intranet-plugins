# 独立 Agent 代码审查

`@michengai/dsh-code-review@1.0.17` · Apache-2.0

## 使用

输入 `/review`，在工作树、提交、基线和自定义范围中选择，接收按优先级排列并带文件行号的审查报告。

## 数据与权限

运行本地 git 解析仓库、引用与合并基线，审查子 Agent 可读取被选项目及其差异，使用宿主授权的审查工具和模型。需要宿主提供相应的 subagent、模型和会话服务。

## 内网调整

保留 Apache-2.0 的上游 LICENSE、NOTICE 及 OpenAI 审查标准的固定版本署名。发布已含 JavaScript，移除 prepack；各语言 README 已标明移除远程图片。 此本地包已移除 `prepack` 钩子。 随包说明里的远程图片已移除或改为文本，打开文档时无需加载公网图片。

## 来源

上游项目 `MichengAI/dsh-code-review` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
