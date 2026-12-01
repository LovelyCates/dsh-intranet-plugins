// DSH 离线版关闭上游公开市场和远程 Git。
export function unavailable() {
  throw Object.assign(new Error("内网版支持本地技能目录和 ZIP 导入，远程市场与仓库下载已关闭。"), { statusCode: 400, code: "error.repo.invalid" });
}
