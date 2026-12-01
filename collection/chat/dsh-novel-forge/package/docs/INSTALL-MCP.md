# 离线 MCP 配置

本内网版将上游安装说明改为使用随包入口。部署时保留包目录结构。

## 让其他 agent 调用小说工具

dsh-novel-forge 1.11.1 自带 stdio MCP。下例按 Windows 目录示范，先创建专用空目录 F:/NovelWorkspace，并把两个路径改成部署机上的绝对路径。Node 版本需满足包声明的 22.19 以上 22.x 或 24 以上。将以下对象并入支持 mcpServers 的客户端配置，重新连接即可。

```json
{
  "mcpServers": {
    "novel-forge": {
      "command": "node",
      "args": ["F:/20_Projects/Active/DSH/collection/chat/dsh-novel-forge/package/mcp/server.mjs"],
      "env": { "NOVEL_FORGE_ROOT": "F:/NovelWorkspace" }
    }
  }
}
```

服务具备项目写权限。让 agent 先调用 tools/list，再用 novel_project 创建书目，参数为 {"action":"init","book":"sample"}。随后用 {"action":"status","book":"sample"} 读回同一书目。检查同一客户端能看到的范围时，请使用合成书名与单独目录。工作区包含书名、章节与创作审计记录，应按参与者分开授权。服务的传输通道是由客户端创建的子进程标准输入输出。

可在仓库根目录执行 `node collection/chat/check-novel-mcp.mjs`。该检查在新临时目录完成握手、列举 24 个工具、创建并读回示例书目、确认越界书名被拒，再清理本次测试文件。它仅向子进程传入临时书目目录与 Windows 系统目录。
