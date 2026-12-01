/**
 * Locale dictionaries for dsh-prompt-history (zh/en). The active language
 * follows the DSH app locale; `en` is the key-parity mirror of `zh`.
 */
/** The plugin's locale namespace. */
export declare const NS = "dsh-prompt-history";
/** zh dictionary — the authoritative key set. */
declare const zh: {
    readonly 'settings.title': ">_ 终端式输入";
    /** Settings-nav label (the `>_` glyph lives in the nav icon slot instead). */
    readonly 'settings.nav': "终端式输入";
    readonly 'settings.groupInput': "输入补全";
    readonly 'settings.groupClipboard': "剪贴板";
    readonly 'settings.groupNav': "会话导航";
    readonly 'sideChat.group': "侧聊（实验）";
    readonly 'sideChat.toggle': "启用侧聊：在右栏 / 分屏 / 浮窗里再开一条线程，与主会话并行干活（共享同一工作区，可写文件）";
    readonly 'sideChat.open': "打开侧聊";
    readonly 'sideChat.guideDesc': "与主会话并行干活的第二条线程（同工作区）";
    readonly 'sideChat.disabledHint': "侧聊未启用：设置 → 终端式输入 → 侧聊（实验）";
    readonly 'sideChat.title': "侧聊";
    readonly 'sideChat.thread1': "线程 1";
    readonly 'sideChat.newFork': "带上下文本线程";
    readonly 'sideChat.newBlank': "空白线程";
    readonly 'sideChat.empty': "还没有侧聊线程：新建一条即可与主会话并行干活（同工作区，可写文件）";
    readonly 'sideChat.input': "给这条线程发指令…（Enter 发送，Shift+Enter 换行）";
    readonly 'sideChat.send': "发送";
    readonly 'sideChat.stop': "停止";
    readonly 'sideChat.close': "关闭线程";
    readonly 'sideChat.float': "浮动为独立小窗";
    readonly 'sideChat.dock': "停靠回右栏";
    readonly 'sideChat.split': "分屏（右栏再开一栏）";
    readonly 'sideChat.closeTab': "关闭此标签页";
    readonly 'sideChat.unread': "未读完成";
    readonly 'sideChat.running': "运行中";
    readonly 'sideChat.origin.fork': "侧聊";
    readonly 'panel.hint': "Tab 补全";
    readonly 'sideChat.origin.blank': "侧聊";
    readonly 'sideChat.placeholder': "侧聊面板已接入（消息流与输入框正在实现中）";
    readonly 'sideChat.note': "注意：侧聊与主会话共享工作区，请避免两侧同时修改同一个文件。";
    readonly 'sideChat.guardToggle': "并行写冲突提醒（只提醒，不阻止）";
    readonly 'sideChat.guardParallel': "主会话与侧聊正在同时执行：避免两侧修改同一文件。";
    readonly 'sideChat.guardClash': "两侧都动过这些文件，注意覆盖：";
    readonly 'bridge.label': "预测桥接";
    readonly 'bridge.on': "已连接";
    readonly 'bridge.off': "不可用（宿主未提供 remote 服务）";
    readonly 'settings.copyGroup': "复制方式（选中文字时）";
    readonly 'copyMode.toolbar': "工具栏复制（推荐）";
    readonly 'copyMode.auto': "选中即自动复制";
    readonly 'paste.toggle': "右键直接粘贴：输入框上右键即粘贴剪贴板内容（终端风格，不弹菜单）";
    readonly 'history.global': "跨会话历史记忆：↑/↓ 历史在会话间保持（存于浏览器本地，上限 200 条）";
    readonly 'completion.toggle': "历史补全：打字时淡色补全历史里匹配的提示词，Tab 或 → 接受";
    readonly 'completion.aiToggle': "AI 续写：历史没有匹配时，停顿后让模型顺着你已打的半句补完后半句（Tab 或 → 接受，每次停顿一次小请求）";
    readonly 'completion.hint': "提示词补全（Tab 接受）";
    readonly 'suggest.toggle': "上下文预测：空输入框时用当前会话模型预测你下一句，浅色显示，Tab 或 → 接受（每轮最多一次，消耗少量模型额度）";
    readonly 'quote.commentLabel': "评论";
    readonly 'quote.save': "保存";
    readonly 'quote.commentPlaceholder': "写一句评论（可选）…";
    readonly 'quote.perItem': "让模型逐条回应";
    readonly 'quote.cancel': "取消";
    readonly 'quote.submit': "引用";
    readonly 'quote.toggle': "引用时先写评论（引用与评论合成一段带出处的引用块）";
    readonly 'quote.yieldToggle': "装了其他引用插件时让出划词工具栏（避免两条工具栏重叠）";
    readonly 'enhance.toggle': "提示词增强（✨）：把草稿改写为结构化提示词（不自动应用，可撤销）";
    readonly 'enhance.title': "提示词增强";
    readonly 'enhance.working': "正在改写草稿…";
    readonly 'enhance.workingHint': "用当前会话模型改写，草稿在应用前不会被改动。";
    readonly 'enhance.original': "原文";
    readonly 'enhance.result': "增强后";
    readonly 'enhance.apply': "应用";
    readonly 'enhance.copy': "复制";
    readonly 'enhance.cancel': "取消";
    readonly 'enhance.retry': "重试";
    readonly 'enhance.undo': "撤销";
    readonly 'enhance.applied': "已应用增强";
    readonly 'enhance.neverAutoApplied': "不会自动发送，也不会自动替换草稿";
    readonly 'enhance.errFailed': "这次改写没有拿到结果，草稿未被改动。";
    readonly 'enhance.errEmpty': "输入框是空的，先写点什么再增强。";
    readonly 'enhance.errBusy': "正在发送，稍后再试。";
    readonly 'enhance.errBridge': "宿主模型服务不可用。";
    readonly 'enhance.tooLong': "草稿过长，请先缩短再增强。";
    readonly 'suggest.pending': "正在预测下一条…";
    readonly 'suggest.keys': "键位：Tab 或 → 接受补全/预测 · Ctrl+R 反向搜索 · Ctrl+Shift+Space 立即预测一条";
    readonly 'suggest.accept': "按 Tab 键接受";
    readonly 'settings.note': "历史（↑/↓、前缀搜索、Ctrl+R）始终开启。设置存于浏览器本地，修改立即生效。";
    readonly 'toolbar.copy': "复制";
    readonly 'toolbar.quote': "引用";
    readonly 'toolbar.sideChat': "侧聊追问";
    readonly 'sideChat.sendToMain': "发回主会话";
    readonly 'sideChat.sentToMain': "已发回主会话草稿";
    readonly 'sideChat.askHint': "已把引用送入侧聊，输入你的问题即可";
    readonly 'pill.copied': "已复制";
    readonly 'pill.quoted': "已引用";
    readonly 'quote.selected': "所选文本";
    readonly 'quote.count': "条注";
    readonly 'quote.notes': "条注释";
    readonly 'quote.view': "查看引用";
    readonly 'quote.edit': "编辑";
    readonly 'quote.delete': "删除";
    readonly 'quote.clear': "清除全部引用";
    readonly 'search.noMatch': "无匹配";
    readonly 'tpl.toggle': "提示词模板（📋）：在输入框旁加一枚按钮，一键把常用提示词写进草稿";
    readonly 'tpl.title': "提示词模板";
    readonly 'tpl.count': "{n} 条";
    readonly 'tpl.close': "关闭";
    readonly 'tpl.filter': "筛选…";
    readonly 'tpl.empty': "还没有模板：在输入框里写好提示词，再点「存为模板」";
    readonly 'tpl.noMatch': "没有匹配的模板";
    readonly 'tpl.edit': "编辑";
    readonly 'tpl.delete': "删除";
    readonly 'tpl.deleteConfirm': "确认删除";
    readonly 'tpl.cancel': "取消";
    readonly 'tpl.saveAction': "保存";
    readonly 'tpl.saveCurrent': "存为模板";
    readonly 'tpl.saveHint': "点一行即可插入草稿";
    readonly 'tpl.noDraft': "输入框是空的，先写点什么";
    readonly 'tpl.namePlaceholder': "模板名";
    readonly 'tpl.bodyPlaceholder': "模板正文（插入到输入框的内容）";
    readonly 'tpl.bodyHint': "正文会原样插入到光标处";
    readonly 'tpl.seedReview.name': "代码审查";
    readonly 'tpl.seedReview.body': "请审查以下代码，按严重程度排序指出问题（正确性 → 可维护性 → 性能），每项给出具体位置和修改建议：\n\n";
    readonly 'tpl.seedExplain.name': "解释代码";
    readonly 'tpl.seedExplain.body': "请解释这段代码在做什么，分三层：整体意图、关键数据流、容易误解的细节：\n\n";
    readonly 'tpl.seedTests.name': "写测试";
    readonly 'tpl.seedTests.body': "为下面的代码设计测试用例，覆盖正常路径、边界值与失败场景；先给用例清单，再给最小可运行的测试代码：\n\n";
    readonly 'tpl.seedEdge.name': "找边界情况";
    readonly 'tpl.seedEdge.body': "找出这段实现可能出错的边界情况（输入、并发、空值、溢出、时区、编码），逐条说明触发条件：\n\n";
    readonly 'tpl.seedRefactor.name': "重构建议";
    readonly 'tpl.seedRefactor.body': "重构下面这段代码：先指出坏味道，再给出重构后的完整代码，对外行为保持不变：\n\n";
};
/** en dictionary (key parity enforced). */
declare const en: Record<keyof typeof zh, string>;
/** Key union of the plugin's copy. */
export type PromptHistoryKey = keyof typeof zh;
/** Merge the namespace into the slot locale table (typed `t` seat + typed `bind`). */
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        'dsh-prompt-history': PromptHistoryKey;
    }
}
export { zh, en };
//# sourceMappingURL=locales.d.ts.map