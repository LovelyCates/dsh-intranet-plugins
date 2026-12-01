import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
// src/index.ts
const name = "scratch-dir";
const inject = ["systemPrompt", "workingDirectory"];
const SECTION_NAME = "lukstei-dsh-plugins:scratch-directory";
const SECTION_ORDER = 10300;
const GITIGNORE = "*\n";
function scratchDirectory(cwd, sessionId) {
	const root = path.resolve(cwd, ".agents", "scratch");
	const dir = path.resolve(root, sessionId);
	if (path.dirname(dir) !== root) return void 0;
	return dir;
}
async function ensureScratchDirectory(cwd, sessionId) {
	const dir = scratchDirectory(cwd, sessionId);
	if (dir === void 0) return void 0;
	const root = path.dirname(dir);
	await mkdir(dir, { recursive: true });
	try {
		await writeFile(path.join(root, ".gitignore"), GITIGNORE, { flag: "wx" });
	} catch (error) {
		if (!(error instanceof Error) || !("code" in error) || error.code !== "EEXIST") throw error;
	}
	return dir;
}
function apply(ctx) {
	const logger = ctx.logger("scratch-dir");
	ctx.on("agent/created", async ({ agent }) => {
		let dir;
		try {
			dir = await ensureScratchDirectory(ctx.workingDirectory.get(agent.session), String(agent.session.id));
		} catch (error) {
			logger.warn(`scratch-dir: could not prepare directory for ${agent.id}: ${String(error)}`);
			return;
		}
		if (dir === void 0) {
			logger.warn(`scratch-dir: unsafe session id "${agent.id}"; no scratch directory created`);
			return;
		}
		agent.ctx.systemPrompt.section({
			name: SECTION_NAME,
			order: SECTION_ORDER,
			text: `The scratch directory is located at ${dir}.`,
			interpolate: false
		});
	});
}
export { apply, inject, name, scratchDirectory };
