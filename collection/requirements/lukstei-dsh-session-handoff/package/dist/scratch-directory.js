// MIT, @lukstei/dsh-scratch-dir; attribution in ../third-party/.
import path from "node:path";
export function scratchDirectory(cwd, sessionId) {
	const root = path.resolve(cwd, ".agents", "scratch");
	const dir = path.resolve(root, sessionId);
	if (path.dirname(dir) !== root) return void 0;
	return dir;
}
