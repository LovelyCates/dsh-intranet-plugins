import Schema from "@deepseek-ai/schemastery";
//#region src/index.ts
/** 插件名，即配置条目 id。 */
const name = "dsh-edit-diff";
/** 设置命名空间，与包名一致，浏览器半身按同名取配置表单。 */
const NS = "dsh-edit-diff";
/** 配置 schema，默认值直接写在 schema 里。字段加 volatile 才会出现在设置表单中。 */
const Config = Schema.object({ extraTools: Schema.array(Schema.object({
	name: Schema.string().required(),
	pathKey: Schema.string(),
	oldKey: Schema.string(),
	newKey: Schema.string(),
	contentKey: Schema.string()
})).default([]).volatile() });
/**
* 插件 apply：把入口配置声明成设置表单。
* @param ctx - cordis 上下文。
* @param config - 插件配置，解析后的值由浏览器半身经配置表单读取。
*/
function apply(ctx, _config = {}) {
	ctx.inject(["settings"], (settingsCtx) => {
		settingsCtx.effect(() => settingsCtx.settings.configure({ auto: false }, ctx.fiber));
	});
}
//#endregion
export { Config, NS, apply, name };
