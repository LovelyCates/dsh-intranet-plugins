# 按需加载技能子目录

`@lihuu/dsh-skill-bundle@0.1.1` · MIT

## 使用

调用随包 dsh-skill-bundle-guides 的根技能，再使用 skill_browse 查看其子技能。维护者可用本地 boxesDir 收纳团队的一组关联技能。

## 数据与权限

读取本地 boxesDir 的根和子目录 SKILL.md，向宿主登记技能提供方与浏览工具。子技能内容经宿主按需进入对话。默认示例已随包提供。

## 内网调整

将包内安装子技能改为使用内网已批准分发包；保留配置本地技能目录的指引。运行依赖 yaml 与 @deepseek-ai/schemastery。 此本地包已移除 `prepare` 钩子。

## 来源

上游项目 `lihuu/dsh-lazy-skill` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
