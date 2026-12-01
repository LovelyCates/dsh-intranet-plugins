# 模板片段库

`dsh-prompt-snippets@1.5.0` · MIT

## 使用

用 `/snippet add 周报 汇总{{部门}}本周进展` 创建模板，以 `/snippet list` 查看，使用标签、参数和置顶复用。导入前可使用上游的预演选项。

## 数据与权限

读写 DSH_HOME/data/prompt-snippets/snippets.json、原子写入和备份文件。导入导出使用本地 JSON；在文件管理器定位导出文件时显式启动系统文件管理器。手动 AI 优化调用同源 DSH 接口与宿主模型。

## 内网调整

保留本地片段管理、修订历史、参数替换及手动优化。浏览器到宿主的优化请求使用相对路径。 随包说明里的远程图片已移除或改为文本，打开文档时无需加载公网图片。

## 来源

上游项目 `dadazhangn/dsh-prompt-snippets` · npm 固定版本发布包 · [上游完整性与本地修改清单](SOURCE.json) · [许可证](package/LICENSE)
