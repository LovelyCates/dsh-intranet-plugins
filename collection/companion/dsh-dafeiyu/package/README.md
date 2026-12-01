# 大肥鱼 · 内网适配版

沿用 QCYTSN/dsh-dafeiyu 0.1.23 的会话事件、交互、配置面板、状态映射及 Python 桌宠。资源改用 Sutera-Diffusus 的 MIT 立绘，详见 ASSET_LICENSE.md。本版为非官方适配。

在本机 localhost 或 127.0.0.1 打开 DSH Web。右下角的角色随待机、思考、执行、等待、成功和失败切换。宿主端保持原项目的回环请求校验；其他电脑直接访问这台机器的 LAN 地址时，该插件的本地事件接口会拒绝访问。

页内模式无需 Python。需要独立置顶窗口时在工作站预置 Python 3 和 PySide6 ≥6.7、<7，经内网启动器给 DSH 进程设置 DSH_DAFEIYU_NATIVE=1 及 DSH_DAFEIYU_PYTHON（解释器绝对路径），完全退出后再启动。运行期无需下载安装。内网版不含余额查询、原作人物帧、打包的原生可执行文件。

内置的三个 npm 依赖保留各自的 LICENSE；其开发文档使用文本或手动打开的普通链接展示原远程徽标。
