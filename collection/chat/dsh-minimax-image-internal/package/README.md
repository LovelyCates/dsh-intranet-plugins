# 内源 MiniMax 生图

在 DSH 的「插件 → dsh-minimax-image-internal」中填入内网 API 地址、模型 ID 和可选的专用 Key。回到当前对话说「用内源 MiniMax 画一只鲸鱼」，在 DSH 对话里允许一次后，图片会作为会话附件返回。

| 接口格式 | API 地址可填 | 响应 |
| --- | --- | --- |
| MiniMax 原生 | API 根地址，例如 `http://minimax.intranet:8000/v1`，或完整 `/image_generation` 地址 | `data.image_base64` |
| Images 兼容 | API 根地址或完整 `/images/generations` 地址 | `data[0].b64_json` |

填写服务实际使用的模型 ID。接口只接收当前已确认的提示词、画幅和所配置的模型。服务支持 HTTP 和 HTTPS，地址须解析到私有地址或回环地址。HTTPS 使用系统证书验证。网关需要把图片作为 Base64 返回。

使用独立的 DSH 凭据引用按生成地址保存 Key。插件启动、打开设置和保存配置均不访问模型服务；生成过程不跟随重定向、不下载结果外链，也没有公开服务默认地址、遥测、模型发现或在线更新。

本内源变体保留 MiniMax 文生图与 DSH 原生对话附件，使用独立包名。维护源码和来源记录随离线发行一起保留。
