import { r as ingestToTable } from "./ingest-Dtl_7105.mjs";
// Intranet adaptation: use the DSH workspace filesystem for selected documents.
import { defineTool } from "@deepseek-ai/dsh-tools";
import Schema from "@deepseek-ai/schemastery";
//#region src/config.ts
const Config = Schema.object({
	timeoutMs: Schema.number().default(6e4).description("工具超时预算（毫秒）。"),
	headerScanRows: Schema.number().default(6).description("向下扫描多少行来判定表头；超过这个范围的表头会被判为「无表头」。"),
	previewRows: Schema.number().default(10).description("确认预览默认返回多少行数据。")
});
//#endregion
//#region src/view.ts
const FORMAT_OF = {
	docx: "docx",
	xlsx: "xlsx",
	xlsm: "xlsx",
	csv: "csv",
	tsv: "csv"
};
/**
* Derive the display format from a file name.
*
* @param target - the file path or name.
* @returns a short format label, or `unknown`.
*/
function formatOf(target) {
	const dot = target.lastIndexOf(".");
	if (dot === -1) return "unknown";
	return FORMAT_OF[target.slice(dot + 1).toLowerCase()] ?? "unknown";
}
/**
* Render one ingest attempt into the shape the model reads.
*
* @param result - the ingest outcome, successful or not.
* @param target - the file the result came from.
* @param plugin - the plugin name, echoed for traceability.
* @returns the projection plus a human-readable markdown summary.
*/
function buildView(result, target, plugin) {
	const format = formatOf(target);
	const columns = result.table?.columns ?? [];
	const rowCount = result.table?.rows.length ?? 0;
	const lines = [];
	lines.push(`# 表格摄取 · ${target}`);
	lines.push("");
	lines.push(`- 格式：${format}`);
	lines.push(result.ok ? `- 结果：抽到 ${result.candidates.length} 张表，选定第 ${result.table?.tableIndex ?? 0} 张` : "- 结果：未能确定主表");
	if (result.ok) {
		lines.push(`- 置信度：${result.confidence}`);
		lines.push(`- 表头：第 ${(result.table?.headerRows ?? []).join("、")} 行`);
		lines.push(`- 规模：${rowCount} 行 × ${columns.length} 列`);
		lines.push(`- 列名：${columns.join(" | ")}`);
	}
	lines.push("");
	if (!result.ok) {
		lines.push("## 需要你指定");
		lines.push("");
		lines.push(result.error ?? "无法自动判定主表。");
		if (result.candidates.length > 0) {
			lines.push("");
			lines.push("候选表：");
			for (const [index, candidate] of result.candidates.entries()) lines.push(`- 第 ${index} 张（${candidate.tableId}）：${candidate.rows} 行 × ${candidate.cols} 列` + (candidate.headerRow === null ? "，未识别出表头" : `，表头第 ${candidate.headerRow} 行`) + (candidate.caption === "" ? "" : `，标题「${candidate.caption}」`));
			lines.push("");
			lines.push("用 tableIndex 指定其中一张后重试。");
		}
	} else {
		lines.push("## 预览");
		lines.push("");
		lines.push(result.preview);
		lines.push("");
		lines.push("> 请确认「抽到的是不是这张表」。表抽错时，下游规则会报出并不存在的差异。");
	}
	if (result.warnings.length > 0) {
		lines.push("");
		lines.push("## 提示");
		lines.push("");
		for (const warning of result.warnings) lines.push(`- ${warning}`);
	}
	lines.push("");
	return {
		plugin,
		target,
		format,
		ok: result.ok,
		confidence: result.confidence,
		tableIndex: result.table?.tableIndex ?? 0,
		headerRow: result.table?.headerRows[0] ?? 0,
		columns,
		rowCount,
		candidateCount: result.candidates.length,
		preview: result.preview,
		warnings: [...result.warnings],
		error: result.error ?? "",
		tableJson: result.table === void 0 ? "" : JSON.stringify(result.table),
		markdown: lines.join("\n")
	};
}
//#endregion
//#region src/index.ts
const name = "dsh-table-ingest";
const inject = ["tools", "fs"];
/** Tool id exposed to the model, and the row id in `cordis.patch.yml`. */
const TOOL_NAME = "table_ingest";
/**
* Build the ingest hint from tool arguments.
*
* Every field is optional: an empty hint means "decide for yourself and tell me
* what you decided", which is the common case. A supplied field overrides the
* heuristic rather than merely biasing it.
*
* @param args - the tool arguments.
* @param config - validated configuration, used for the preview default.
* @returns a hint carrying only the fields the caller actually set.
*/
function hintOf(args, config) {
	const hint = {};
	if (args.tableIndex !== void 0) hint.tableIndex = args.tableIndex;
	if (args.headerRow !== void 0) hint.headerRow = args.headerRow;
	if ((args.expectedColumns ?? []).length > 0) hint.expectedColumns = args.expectedColumns;
	if ((args.captionKeywords ?? []).length > 0) hint.captionKeywords = args.captionKeywords;
	hint.previewRows = args.previewRows ?? config.previewRows;
	return hint;
}
/**
* Register the ingest tool.
*
* Registration is an effect: `ctx.tools.register` returns the disposer that
* removes the tool when this plugin unloads, which is what keeps the plugin
* hot-reloadable.
*
* @param ctx - plugin context, with `tools` already available.
* @param config - validated configuration.
*/
function apply(ctx, config) {
	return ctx.tools.register(defineTool({
		name: TOOL_NAME,
		description: "把 docx / xlsx / csv 文件转成规则检查器能吃的表格 JSON。会给出候选表、表头行、置信度与一张预览表，让调用方确认「抽到的是不是这张表」。本工具只做结构转换，不做任何业务判断；抽不出表或表头判不出时会明确说明，不猜。",
		parameters: {
			file: {
				type: "string",
				description: "工作区文件路径（.docx / .xlsx / .xlsm / .csv / .tsv）。"
			},
			tableIndex: {
				type: "number",
				description: "指定第几张表（0 基）。留空则自动判定；多表歧义时本工具返回候选而不猜。"
			},
			headerRow: {
				type: "number",
				description: "指定表头行（1 基）。留空则按排版信号自动判定。"
			},
			expectedColumns: {
				type: "array",
				items: { type: "string" },
				description: "期望的列名。传入后选表与表头判定以它为主信号，是提升准确率最有效的参数。"
			},
			captionKeywords: {
				type: "array",
				items: { type: "string" },
				description: "表标题可能包含的关键词，如「监理日志」「评分」。"
			},
			previewRows: {
				type: "number",
				description: "预览表返回多少行数据，默认取自配置。"
			}
		},
		output: {
			schema: {
				type: "object",
				additionalProperties: false,
				properties: {
					plugin: { type: "string" },
					target: { type: "string" },
					format: { type: "string" },
					ok: { type: "boolean" },
					confidence: { type: "string" },
					tableIndex: { type: "integer" },
					headerRow: { type: "integer" },
					columns: {
						type: "array",
						items: { type: "string" }
					},
					rowCount: { type: "integer" },
					candidateCount: { type: "integer" },
					preview: { type: "string" },
					warnings: {
						type: "array",
						items: { type: "string" }
					},
					error: { type: "string" },
					tableJson: { type: "string" },
					markdown: { type: "string" }
				}
			},
			render: (_args, value) => [{
				type: "text",
				text: value.markdown
			}]
		},
		timeoutMs: config.timeoutMs,
		isConcurrencySafe: () => true,
		async execute(args, exec) {
			if (args.file === void 0 || args.file.trim() === "") throw new Error("必须提供 file（工作区文件路径）");
			const cwd = exec.agent?.session?.header?.cwd;
			if (!cwd) throw new Error("需要有工作区的会话");
			const options = { cwd, signal: exec.signal };
			const root = await ctx.fs.resolve(".", options);
			const file = await ctx.fs.resolve(args.file, options);
			if (!ctx.fs.contains(root, file)) throw new Error("请选择当前工作区内的文档");
			const path = ctx.fs.processPath(file);
			if (formatOf(path) === "unknown") throw new Error("仅支持 Word、Excel、CSV、TSV 文档");
			exec.signal.throwIfAborted();
			const buffer = Buffer.from(await ctx.fs.readBytes(file, exec.signal, 32 * 1024 * 1024));
			exec.signal.throwIfAborted();
			return buildView(ingestToTable(buffer, path, hintOf(args, config)), path, name);
		}
	}));
}
//#endregion
export { Config, TOOL_NAME, apply, inject, name };
