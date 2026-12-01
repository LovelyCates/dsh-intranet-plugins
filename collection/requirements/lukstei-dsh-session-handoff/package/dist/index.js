import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createUserMessage } from "@deepseek-ai/dsh-llm";
import Schema from "@deepseek-ai/schemastery";
import { scratchDirectory } from "./scratch-directory.js";
// src/handoff.ts
/**
* Bounds on quoted text. The Goal and older turns quote a head and a tail of the user's
* ask; the last RECENT_TURNS use a larger budget so the receiving agent still reads the
* actual words.
*/
const ASK_HEAD = 500;
const ASK_TAIL = 300;
const OUTCOME_LIMIT = 240;
const FAILURE_HEAD = 120;
const FAILURE_TAIL = 80;
const RECENT_TURNS = 5;
const RECENT_HEAD = 1200;
const RECENT_TAIL = 400;
/** The last turn is quoted in full up to this cap, split head/tail like the others. */
const LAST_HEAD = 15e3;
const LAST_TAIL = 5e3;
const SCRATCH_FILE_MAX = 100;
/** The first line of every handoff follow-up; names the parent session and its brief. */
const INSTRUCTION_LINE = /^The handoff brief for session (\S+) is at (.+)\.$/;
/**
* Id of the session whose brief this session was started from, read from the
* handoff follow-up it received.
*/
function parentSessionId(snapshot) {
	for (const event of snapshot.events) {
		if (event.type !== "user/message" || event.data.source.kind !== "user") continue;
		const text = blockText(event.data.content);
		if (text === "") continue;
		const match = INSTRUCTION_LINE.exec(text.split("\n", 1)[0]);
		return match === null ? void 0 : match[1];
	}
}
/**
* Renders one brief for a handoff chain.
* @param snapshots - Session logs, oldest ancestor first, the handed-off session last.
*/
function renderHandoff(snapshots, scratchFiles = /* @__PURE__ */ new Map()) {
	const turns = [];
	const failures = [];
	let goal = "";
	let eventCount = 0;
	for (const snapshot of snapshots) {
		const sessionId = String(snapshot.session.id);
		const byId = /* @__PURE__ */ new Map();
		const callNames = /* @__PURE__ */ new Map();
		let open;
		let sawUserMessage = false;
		eventCount += snapshot.events.length;
		for (const event of snapshot.events) switch (event.type) {
			case "turn/start": {
				const opened = {
					turn: event.data.turn,
					sessionId,
					index: 0,
					firstSeq: event.seq,
					lastSeq: event.seq,
					asks: [],
					outcome: void 0,
					reason: void 0,
					isHandoff: false
				};
				turns.push(opened);
				byId.set(event.data.turn, opened);
				open = opened;
				break;
			}
			case "user/message": {
				if (event.data.source.kind !== "user") break;
				const text = blockText(event.data.content);
				if (text === "") break;
				const instruction = sawUserMessage ? null : INSTRUCTION_LINE.exec(text.split("\n", 1)[0]);
				sawUserMessage = true;
				if (instruction !== null) {
					if (open !== void 0) open.isHandoff = true;
					break;
				}
				if (goal === "") goal = elide(flatten(text), ASK_HEAD, ASK_TAIL);
				if (open !== void 0) {
					open.asks.push({
						text,
						seq: event.seq
					});
					open.lastSeq = event.seq;
				}
				break;
			}
			case "assistant/message": {
				const arc = byId.get(event.data.turn);
				if (arc === void 0) break;
				arc.outcome = {
					text: blockText(event.data.message.content),
					seq: event.seq
				};
				arc.lastSeq = event.seq;
				break;
			}
			case "turn/end": {
				const arc = byId.get(event.data.turn);
				if (arc === void 0) break;
				arc.reason = event.data.reason;
				arc.lastSeq = event.seq;
				break;
			}
			case "tool/call":
				callNames.set(event.data.callId, event.data.name);
				break;
			case "tool/result": {
				const arc = byId.get(event.data.turn);
				if (arc === void 0) break;
				arc.lastSeq = event.seq;
				if (event.data.message.isError !== true) break;
				if (arc.isHandoff) break;
				const callId = event.data.message.toolCallId;
				const name = callNames.get(callId);
				failures.push({
					arc,
					seq: event.seq,
					text: `tool \`${name === void 0 ? callId : name}\`: ${elide(flatten(errorReason(event.data.error)), FAILURE_HEAD, FAILURE_TAIL)}`
				});
				break;
			}
		}
	}
	const work = turns.filter((turn) => !turn.isHandoff);
	work.forEach((turn, index) => {
		turn.index = index + 1;
	});
	const current = snapshots[snapshots.length - 1];
	const id = String(current.session.id);
	const cwd = current.session.cwd;
	return {
		markdown: `${[
			`# Handoff — ${id}`,
			"",
			`- session: \`${id}\``,
			...snapshots.length > 1 ? [`- chain: ${snapshots.map((snapshot) => `\`${String(snapshot.session.id)}\``).join(" → ")}`] : [],
			`- cwd: \`${cwd === void 0 ? "unknown" : cwd}\``,
			`- created: ${new Date(current.session.createdAt).toISOString()}`,
			`- events: ${eventCount}`,
			`- turns: ${work.length}`,
			"",
			"Cut text (`[N chars omitted]`) and omitted turns, messages or failures are still in the session logs. When the brief lacks context you need, look it up with the session tools if they are available: `session_event_read` (`session_id`, `seq`) reads one event in full, `session_event_search` (`session_id`, `query`, `seq_from`, `seq_to`) searches a seq range. Seqs count per session: always pass the `session_id` from the `### Session` heading above a seq; without it the tools read your own session.",
			"",
			"## Goal",
			"",
			goal === "" ? "none" : goal,
			"",
			"## Turns",
			"",
			work.length === 0 ? "none" : turnList(work),
			"",
			"## Failures",
			"",
			failures.length === 0 ? "none" : failureList(failures),
			"",
			"## Scratch files",
			"",
			scratchSection(snapshots, scratchFiles)
		].join("\n")}\n`,
		turns: work.length
	};
}
function handoffInstruction(sessionId, file) {
	return [
		`The handoff brief for session ${sessionId} is at ${file}.`,
		"",
		"Read that file now, then reply with a short Markdown summary in this exact structure and stop:",
		"- **Goal:** <1-2 sentences>",
		"- **State:** <1-2 sentences>",
		"- **Next:** <1-2 sentences; if multiple options exist, list them as indented sub-bullets>",
		"",
		"Do not start the work until the user confirms the next action."
	].join("\n");
}
/** Consecutive runs of items that share a session, in order. */
function sessionRuns(items, sessionOf) {
	const runs = [];
	for (const item of items) {
		const sessionId = sessionOf(item);
		const last = runs.at(-1);
		if (last !== void 0 && last.sessionId === sessionId) last.items.push(item);
		else runs.push({
			sessionId,
			items: [item]
		});
	}
	return runs;
}
/** Seqs count per session, so every seq sits under the heading naming its session. */
function sessionHeading(sessionId, blocks) {
	return [`### Session \`${sessionId}\``, ...blocks].join("\n\n");
}
/**
* The last turn in full, RECENT_TURNS before it at length, OLDER_TURNS before those
* flattened, the rest counted per session with their seq range.
*/
function turnList(work) {
	const firstKept = Math.max(work.length - 35, 0);
	const tier = (position) => position === work.length - 1 ? "last" : position >= work.length - RECENT_TURNS ? "recent" : "older";
	return sessionRuns(work, (turn) => turn.sessionId).map(({ sessionId, items }) => {
		const dropped = items.filter((turn) => turn.index - 1 < firstKept);
		const blocks = items.filter((turn) => turn.index - 1 >= firstKept).map((turn) => turnBlock(turn, tier(turn.index - 1)));
		if (dropped.length > 0) blocks.unshift(`… ${dropped.length} earlier turns omitted (seq ${dropped[0].firstSeq}–${dropped[dropped.length - 1].lastSeq})`);
		return sessionHeading(sessionId, blocks);
	}).join("\n\n");
}
/** The newest FAILURE_MAX failures grouped by session, the rest counted. */
function failureList(failures) {
	const kept = failures.slice(-20);
	const dropped = failures.length - kept.length;
	const groups = sessionRuns(kept, (failure) => failure.arc.sessionId).map(({ sessionId, items }) => sessionHeading(sessionId, [items.map(({ arc, seq, text }) => `- **T${arc.index}** (seq ${seq}) ${text}`).join("\n")]));
	if (dropped > 0) groups.unshift(`- … ${dropped} older failures omitted`);
	return groups.join("\n\n");
}
/**
* The last turn quotes every user message and the reply in full, recent turns quote every
* ask and the reply at length, older turns flatten the first ask and the reply. Roles are
* labelled so an unanswered ask is never mistaken for a reply; each label names its seq.
*/
function turnBlock(turn, tier) {
	const kind = turn.reason === void 0 ? "unfinished" : turn.reason.kind;
	const quote = (text) => tier === "last" ? elide(text, LAST_HEAD, LAST_TAIL) : elide(text, RECENT_HEAD, RECENT_TAIL);
	const asks = tier === "older" ? turn.asks.slice(0, 1) : turn.asks;
	const user = asks.map(({ text, seq }) => tier === "older" ? `**User (seq ${seq}):** ${elide(flatten(text), ASK_HEAD, ASK_TAIL)}` : `**User (seq ${seq}):**\n\n${quote(text)}`);
	const skipped = turn.asks.slice(asks.length);
	if (skipped.length > 0) user.push(`… ${skipped.length} more user messages omitted (seq ${skipped.map(({ seq }) => seq).join(", ")})`);
	const outcome = turn.outcome;
	const reply = outcome === void 0 || outcome.text.trim() === "" ? "**Assistant:** (no reply)" : tier === "older" ? `**Assistant (seq ${outcome.seq}):** ${clip(outcome.text, OUTCOME_LIMIT)}` : `**Assistant (seq ${outcome.seq}):**\n\n${quote(outcome.text)}`;
	return `#### T${turn.index} [${kind}] (seq ${turn.firstSeq}–${turn.lastSeq})\n\n${[...user, reply].join("\n\n")}`;
}
function blockText(blocks) {
	const parts = [];
	for (const block of blocks) if (block.type === "text") parts.push(block.text);
	return parts.join("\n");
}
/** Collapses whitespace so a quote fits on one line, then cuts it. */
function clip(value, limit) {
	const flat = flatten(value);
	if (flat.length <= limit) return flat;
	return `${flat.slice(0, limit)} … [${flat.length - limit} chars omitted]`;
}
function flatten(value) {
	return value.replace(/\s+/g, " ").trim();
}
/**
* Keeps `head` chars from the start and `tail` chars from the end, naming how much was
* dropped. Raw text is preserved so the Tail keeps the shape of code blocks and tables.
*/
function elide(value, head, tail) {
	const trimmed = value.trim();
	if (trimmed.length <= head + tail) return trimmed;
	const omitted = trimmed.length - head - tail;
	return `${trimmed.slice(0, head)} … [${omitted} chars omitted] … ${trimmed.slice(-tail)}`;
}
function errorReason(error) {
	if (error === void 0) return "failed";
	if (error.reason === void 0) return error.code;
	return error.reason;
}
/** One group per session with files: its id, its directory once, then the file names. */
function scratchSection(snapshots, scratchFiles) {
	const groups = [];
	for (const snapshot of snapshots) {
		const sessionId = String(snapshot.session.id);
		const listing = scratchFiles.get(sessionId);
		if (listing === void 0 || listing.names.length === 0) continue;
		groups.push({
			sessionId,
			dir: listing.dir,
			names: [...listing.names]
		});
	}
	if (groups.length === 0) return "none";
	let dropped = groups.reduce((sum, group) => sum + group.names.length, 0) - SCRATCH_FILE_MAX;
	const omitted = Math.max(dropped, 0);
	while (dropped > 0) {
		const first = groups[0];
		const cut = Math.min(dropped, first.names.length);
		first.names.splice(0, cut);
		dropped -= cut;
		if (first.names.length === 0) groups.shift();
	}
	const blocks = groups.map(({ sessionId, dir, names }) => `### Session \`${sessionId}\`\n\nDirectory: \`${dir}/\`\n\n${names.map((name) => `- \`${name}\``).join("\n")}`);
	if (omitted > 0) blocks.unshift(`- … ${omitted} files omitted`);
	return blocks.join("\n\n");
}
// src/launch.ts
/**
* First line of the launch result. A slash command has no structured return
* channel, so the Host encodes the new Session id here and the client reads it
* back out of the durable `command/done` record.
*/
const LAUNCH_PREFIX = "Handoff launched: ";
function formatLaunchResult(sessionId) {
	return `${LAUNCH_PREFIX}${String(sessionId)}`;
}
// src/limits.ts
/** Name of the page global the Host fills with the validated config. */
const CONFIG_GLOBAL = "__DSH_SESSION_HANDOFF_CONFIG__";
// src/index.ts
const name = "session-handoff";
const inject = [
	"commands",
	"sessionQuery",
	"workingDirectory",
	"sessionController",
	"sessionTitle",
	"workspaceRegistry",
	"llm"
];
const HANDOFF_FILE = "HANDOFF.md";
const RESUMED_SUFFIX = " (Resumed)";
const tokens = (what) => Schema.natural().description(`${what} (tokens).`);
const limitOverride = Schema.object({
	warmSoft: tokens("Warm cache: context size that shows the amber ring"),
	warmStrong: tokens("Warm cache: context size that shows the red ring"),
	coldSoft: tokens("Cold cache: context size that shows the amber ring"),
	coldStrong: tokens("Cold cache: context size that shows the red ring"),
	cacheTtlMs: Schema.natural().description("Idle milliseconds after which the provider's prompt cache counts as cold.")
});
const Config = Schema.object({
	defaults: limitOverride.description("Applies to every model."),
	providers: Schema.dict(limitOverride).description("Per provider id; overrides `defaults`."),
	models: Schema.dict(limitOverride).description("Per \"provider/model\"; overrides `providers`.")
});
function apply(ctx, config) {
	ctx.on("webserver/index-inject", (table) => {
		table.push({
			kind: "global",
			name: CONFIG_GLOBAL,
			value: config
		});
	});
	ctx.commands.register({
		name: "handoff",
		description: "Hand this session off to a new one (bare: pick the model from a list)",
		input: { hint: "[provider/model]" },
		handler: (invocation) => handoff(ctx, invocation)
	});
}
/**
* Split `provider/model` at the first slash: provider ids have none, model ids may.
* @internal exported for the unit test only.
*/
function parseModelArg(raw) {
	const text = raw.trim();
	const slash = text.indexOf("/");
	if (slash <= 0 || slash === text.length - 1) return void 0;
	return {
		provider: text.slice(0, slash),
		model: text.slice(slash + 1)
	};
}
/**
* Check the route against the registered providers and the provider's own model
* resolution, the same check subagent routes get, so a typo fails here and not
* on the new session's first turn.
* @returns an error text, or `undefined` when the route resolves.
*/
async function modelError(ctx, model, signal) {
	try {
		const providers = ctx.llm.listProviders();
		if (!providers.some((provider) => provider.id === model.provider)) {
			const available = providers.map((provider) => provider.id).join(", ");
			return `LLM provider '${model.provider}' is not registered; available providers: ${available || "(none)"}`;
		}
		await ctx.llm.resolveCallConfig({
			provider: model.provider,
			model: model.model
		}, signal);
		return;
	} catch (error) {
		return error instanceof Error ? error.message : String(error);
	}
}
async function handoff(ctx, invocation) {
	const raw = invocation.rawInput.trim();
	let model;
	if (raw !== "") {
		model = parseModelArg(raw);
		if (model === void 0) return {
			kind: "error",
			text: `Expected "<provider>/<model>", got "${raw}"; run bare /handoff to pick one.`
		};
		const invalid = await modelError(ctx, model, invocation.signal);
		if (invalid !== void 0) return {
			kind: "error",
			text: invalid
		};
	}
	const agent = invocation.agent;
	const targetId = agent.session.id;
	try {
		const snapshot = await ctx.sessionQuery.readSession(targetId);
		const chain = await readChain(ctx, snapshot, invocation.signal);
		const rendered = renderHandoff(chain, await readScratchFiles(chain, ctx.workingDirectory.get(agent.session)));
		if (rendered.turns === 0) return {
			kind: "error",
			text: "This session has no turns to hand off."
		};
		return {
			kind: "success",
			text: formatLaunchResult((await createBeside(ctx, agent, targetId, rendered.markdown, snapshot, invocation.signal, model)).sessionId)
		};
	} catch (error) {
		return {
			kind: "error",
			text: `Handoff failed: ${error instanceof Error ? error.message : String(error)}`
		};
	}
}
/**
* The handed-off session preceded by every ancestor it was itself handed off from,
* oldest first, so the brief keeps what earlier briefs summarized.
*/
async function readChain(ctx, snapshot, signal) {
	const chain = [snapshot];
	const seen = /* @__PURE__ */ new Set([String(snapshot.session.id)]);
	let parent = parentSessionId(snapshot);
	if (parent === void 0) return chain;
	const known = new Set((await ctx.sessionQuery.listSessions(signal)).map((session) => String(session.header.id)));
	while (parent !== void 0 && !seen.has(parent) && known.has(parent)) {
		seen.add(parent);
		const ancestor = await ctx.sessionQuery.readSession(parent);
		chain.unshift(ancestor);
		parent = parentSessionId(ancestor);
	}
	return chain;
}
function isMissingDir(error) {
	return error instanceof Error && "code" in error && (error.code === "ENOENT" || error.code === "ENOTDIR");
}
async function listTopLevelScratchFiles(dir) {
	try {
		return (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isFile() && !entry.name.startsWith(".") && entry.name !== HANDOFF_FILE).map((entry) => entry.name).sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
	} catch (error) {
		if (isMissingDir(error)) return [];
		throw error;
	}
}
/**
* List top-level regular files in each session's scratch directory, skipping hidden
* files and `HANDOFF.md` so deliverables linked only in chat still carry forward.
*/
async function readScratchFiles(chain, currentCwd) {
	const bySession = /* @__PURE__ */ new Map();
	for (let i = 0; i < chain.length; i++) {
		const snap = chain[i];
		const sessionId = String(snap.session.id);
		const cwd = i === chain.length - 1 || snap.session.cwd === void 0 ? currentCwd : snap.session.cwd;
		const dir = scratchDirectory(cwd, sessionId);
		if (dir === void 0) continue;
		const names = await listTopLevelScratchFiles(dir);
		if (names.length > 0) bySession.set(sessionId, {
			dir,
			names
		});
	}
	return bySession;
}
/**
* Write the brief into the agent's own scratch directory and queue the follow-up
* turn that tells it to read that file.
* @param ctx - Host context.
* @param agent - Agent that receives the brief and the follow-up.
* @param targetId - Durable id of the handed-off session.
* @param markdown - Rendered brief.
* @returns absolute path of the written brief.
*/
async function deliver(ctx, agent, targetId, markdown) {
	const dir = scratchDirectory(ctx.workingDirectory.get(agent.session), String(agent.session.id));
	if (dir === void 0) throw new Error(`Unsafe session id "${String(agent.session.id)}"; no handoff written.`);
	await mkdir(dir, { recursive: true });
	const file = path.join(dir, HANDOFF_FILE);
	await writeFile(file, markdown, "utf8");
	agent.followup(createUserMessage({
		content: [{
			type: "text",
			text: handoffInstruction(targetId, file)
		}],
		source: { kind: "user" }
	}));
	return file;
}
function workspaceOf(ctx, sessionId) {
	for (const workspace of ctx.workspaceRegistry.list()) if (workspace.sessionIds.includes(sessionId)) return workspace;
}
function kanbanLinkArgs(snapshot) {
	const all = [];
	for (const event of snapshot.events) {
		if (event.type !== "command/run" || event.data.name !== "kanban") continue;
		const args = event.data.args;
		if (args === void 0) continue;
		try {
			const parsed = JSON.parse(args);
			if (typeof parsed === "object" && parsed !== null && "action" in parsed && parsed.action === "add-link") all.push(args);
		} catch {}
	}
	return all;
}
/**
* Create the resumed session beside this one: same workspace, same preset, the
* source's model or the given one, the brief in its own scratch directory, and one follow-up turn that
* tells it to read that brief.
* @param ctx - Host context.
* @param source - Session the command runs in.
* @param targetId - Durable id of the handed-off session.
* @param markdown - Rendered brief.
* @param snapshot - Source session log, the origin of the kanban links to copy.
* @param signal - Cancellation signal of the invoking command.
* @param model - Model the new session starts on; the source's own when absent.
* @returns the created session identity.
*/
async function createBeside(ctx, source, targetId, markdown, snapshot, signal, model) {
	const selection = model === void 0 ? source.model.current() : model;
	const agentPreset = source.session.header.agentPreset;
	const workspace = workspaceOf(ctx, source.session.id);
	const created = await ctx.sessionController.create(workspace === void 0 ? {
		cwd: ctx.workingDirectory.get(source.session),
		agentPreset
	} : {
		workspaceId: workspace.id,
		agentPreset
	});
	const resolved = await ctx.sessionController.resolveAgent(created.sessionId);
	if ("error" in resolved) throw new Error(resolved.error.message);
	const agent = resolved.agent;
	if (selection !== void 0) agent.model.select(selection);
	const sourceTitle = ctx.sessionTitle.get(source.session);
	ctx.sessionTitle.rename(agent.session, sourceTitle === void 0 ? `Handoff ${targetId}` : sourceTitle.title);
	if (sourceTitle !== void 0 && !sourceTitle.title.endsWith(RESUMED_SUFFIX)) ctx.sessionTitle.rename(source.session, `${sourceTitle.title}${RESUMED_SUFFIX}`);
	await ctx.commands.execute(agent, `/kanban ${JSON.stringify({
		action: "init",
		createdAt: Date.now()
	})}`, [], signal);
	for (const args of kanbanLinkArgs(snapshot)) await ctx.commands.execute(agent, `/kanban ${args}`, [], signal);
	const sourceLink = {
		action: "add-link",
		label: `Resumed from ${targetId}`,
		url: `dsh://sessions/${targetId}`,
		priority: 0
	};
	await ctx.commands.execute(agent, `/kanban ${JSON.stringify(sourceLink)}`, [], signal);
	await deliver(ctx, agent, targetId, markdown);
	return created;
}
export { Config, apply, inject, name, parseModelArg };
