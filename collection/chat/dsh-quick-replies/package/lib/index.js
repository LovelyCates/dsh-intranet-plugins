import z from "@deepseek-ai/schemastery";
//#endregion
//#region src/host/settings.ts
/**
* The reply library's Config schema; also the settings form's field set.
*
* Every field is volatile, so `settings.mutate` commits a new library into the
* running references without a remount. The `items` default carries the four
* built-in replies, which is the composition `base` a fresh profile shows and
* what a field clear reverts to — deleting every chip stores `items: []`, which
* is a user override and never falls back to the built-ins.
*
* The explicit annotation is load-bearing in two ways: without it the inferred
* schema type references schemastery's internal `Dict` from cosmokit, which the
* emitted `.d.ts` cannot name (TS2883) and the build fails; and the second type
* argument has to admit the volatile wrapper, because a `.volatile()` field's
* output is a stable reference rather than the bare value the input side takes.
*/
const Config = z.object({
	schemaVersion: z.number().default(1).volatile(),
	items: z.array(z.object({
		id: z.string(),
		label: z.string(),
		content: z.string(),
		enabled: z.boolean()
	})).default([...[
		{
			id: "qr-default-continue",
			label: "继续",
			content: "继续",
			enabled: true
		},
		{
			id: "qr-default-interrupted-continue",
			label: "中断了请继续",
			content: "中断了请继续",
			enabled: true
		},
		{
			id: "qr-default-what-next",
			label: "下一步该做什么？",
			content: "下一步该做什么？",
			enabled: true
		},
		{
			id: "qr-default-restarted-continue",
			label: "已重启请继续",
			content: "已重启请继续",
			enabled: true
		}
	]]).volatile()
});
/**
* Suppress the auto-generated settings page for this entry.
*
* `autoGenerate` defaults to true, which would put a second, generic form for
* the reply array beside the plugin's own management dialog. Registering the
* policy is the documented move for a plugin that owns its preference UI
* (`ui-theme`, `ui-chat`, `ui-conversation` all do exactly this), and the
* namespace row stays in `settings.describe()` either way — the browser half
* still reads and writes it.
*
* Guarded twice: a deployment without the settings service never runs the
* inject callback (the plugin stays inert with no card), and a refused policy
* registration is contained instead of taking the plugin down.
*
* @param ctx - Host plugin context owning the entry's page policy.
*/
function installPagePolicy(ctx) {
	try {
		ctx.inject(["settings"], (child) => {
			child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
		});
	} catch (error) {
		console.error("[dsh-quick-replies] settings page policy registration failed:", error);
	}
}
//#endregion
//#region src/host/index.ts
const name = "dsh-quick-replies";
/** No required services: settings presence is optional (see installPagePolicy). */
const inject = [];
function apply(ctx) {
	installPagePolicy(ctx);
}
//#endregion
export { Config, apply, inject, name };
