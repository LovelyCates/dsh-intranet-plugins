# 把重复步骤保存为技能

`dsh-skill-manage@0.2.2` · MIT

## 使用

让 Agent 用 `skill_manage` 和 project 作用域创建一条团队检查清单，复核后可启用、修改、固定或停用。先用 list 对照现有技能名。

## 数据与权限

可写用户 ~/.dsh/skills 或项目 .dsh/skills，支持新增、修改、停用和受保护的删除，供宿主文件系统技能提供方热加载。上游默认作用域为 user。新增脚本附件以文件形式保存。

## 内网调整

保留创建标记、固定标记、路径和符号链接检查。团队项目可显式使用 scope=project。 随包说明里的远程图片已移除或改为文本，打开文档时无需加载公网图片。

## 来源

上游项目 `fuxin123z/dsh-skill-manage` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
