# 技能执行评估

`dsh-skill-eval@1.26.0` · MIT

## 使用

使用一个技能并完成一个回合，随后输入 `/skill-eval` 查看工具出错率、样本数及评分。可用 skill_eval_review 审核拟议的技能修改。

## 数据与权限

监听会话、技能和工具运行证据。报告和 JSON 位于 DSH_HOME/skill-eval/<profile> 或管理员设置的 DSH_SKILL_EVAL_DIR。看板通过同一 DSH 服务读取这些资料，目录可能含项目、工具和会话信息。

## 内网调整

默认启用 redactCorrections，将用户纠正原文替换为占位符。保留规则式评分和本地看板。上游 scripts/ 中显式传入目标 URL 的开发/验收命令不会随插件加载。 此本地包已移除 `prepare` 钩子。 随包说明里的远程图片已移除或改为文本，打开文档时无需加载公网图片。

## 来源

上游项目 `carlslin/dsh-skill-eval` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
