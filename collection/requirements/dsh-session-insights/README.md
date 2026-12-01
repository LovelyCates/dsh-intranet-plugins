# 会话运行洞察

`dsh-session-insights@0.8.3` · MIT

根据本机会话记录生成 HTML 复盘报告，对比项目耗时、工具失败和重试。

## 使用

在 DSH 输入 /session-insights --days 30 --locale zh-CN --deterministic，打开生成的 HTML 报告，查看近期工具失败和重试。

## 数据与权限

读取本地会话元数据和事件，将报告写入本机；确定性模式无需模型调用。

本插件源自 npm 固定发行包，来源和校验值保存在本地 SOURCE.json，随包保留上游许可证。
