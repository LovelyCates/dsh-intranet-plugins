# YAML 顺序工作流

`@lukstei/dsh-yaml-workflow@0.2.2-rc.5.18` · MIT

## 使用

将已审核的 YAML 放入项目 .agents/wf/，先 `/wf-validate checklist`，再 `/wf checklist`。可以用 print 输出零模型成本说明，也能设置确认与中止。

## 数据与权限

从用户指定文件、项目 .agents/wf 或用户 ~/.agents/wf 读取 YAML；显式启动后，prompt 和 subagent 步骤使用宿主授权的 Agent、工具和模型，print 步骤只输出文本。上游实现在排队任务开始时会重新读取文件，团队应控制工作流目录的写权限。

## 内网调整

保持原始发布内容。依赖 yaml 和 zod；需要宿主的 commands、sessionProjections、subagents、tools、skills 服务。验收脚本覆盖解析、参数展开、流程结束与错误输入。

## 来源

上游项目 `lukstei/dsh-plugins` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
