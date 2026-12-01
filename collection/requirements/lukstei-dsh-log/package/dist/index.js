import { appendFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { format } from "node:util";
import Schema from "@deepseek-ai/schemastery";
// src/index.ts
const name = "file-log";
const levels = Schema.dict(Schema.number()).description("Log severity per logger name; `default` is the catch-all, -1 silences.");
const Config = Schema.object({ outputs: Schema.array(Schema.union([Schema.object({
	target: Schema.const("stdout").required(),
	levels: levels.required()
}), Schema.object({
	target: Schema.const("file").required(),
	filePath: Schema.string().required().description("Log file path; a leading `~` expands to home."),
	levels: levels.required()
})])).description("Destinations; each receives the loggers its levels admit.") });
function formatMessage(message) {
	const ts = new Date(message.ts).toISOString();
	const type = String(message.type).toUpperCase().padEnd(5);
	const text = format(...message.args);
	return `${ts} [${type}] [${message.name}] ${text}\n`;
}
function expandHome(filePath) {
	return filePath === "~" || filePath.startsWith("~/") ? path.join(homedir(), filePath.slice(1)) : filePath;
}
function createFileWriter(rawPath) {
	const filePath = expandHome(rawPath);
	let dirEnsured = false;
	return (content) => {
		try {
			if (!dirEnsured) {
				mkdirSync(path.dirname(filePath), { recursive: true });
				dirEnsured = true;
			}
			appendFileSync(filePath, content, "utf8");
		} catch {}
	};
}
function apply(ctx, config) {
	for (const output of config.outputs) {
		const write = output.target === "stdout" ? (line) => process.stdout.write(line) : createFileWriter(output.filePath);
		const exporter = {
			colors: false,
			levels: output.levels,
			export: (message) => write(formatMessage(message))
		};
		ctx.logger.exporter(exporter);
	}
}
export { Config, apply, createFileWriter, expandHome, formatMessage, name };
