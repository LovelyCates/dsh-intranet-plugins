# 跨会话任务计划

`dsh-planning-with-files@1.0.1` · MIT

## 使用

在项目中输入 `/pwf release-notes` 创建具名计划，写下阶段和进度。用 `/pwf-status` 查看当前阶段，后续轮次可继续使用相同材料。

## 数据与权限

在工作区读取或写入 task_plan.md、findings.md、progress.md 和 .planning/ 下的项目文件，监听工具完成、上下文压缩与回合事件。计划内容会进入当前会话的宿主模型。可选 gated 模式可能延长回合。

## 内网调整

保留发布实现，补入上游仓库的 MIT 许可。计划文本由上游封装为不可信资料。无需访问外部服务。 此本地包已移除 `prepublishOnly` 钩子。

## 来源

上游项目 `OthmanAdi/planning-with-files` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
