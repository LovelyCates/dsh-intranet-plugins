import { defineTool } from "@deepseek-ai/dsh-tools";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { ReasoningEffortId, createUserMessage } from "@deepseek-ai/dsh-llm";
import { parentAgentOptionsForDelegation } from "@deepseek-ai/dsh-subagent";
import { z } from "zod";
import { parse } from "yaml";
import crypto from "node:crypto";
// src/skill.ts
const WORKFLOW_SKILL_NAME = "yaml-workflow";
const WORKFLOW_SKILL_DESCRIPTION = "Author, validate, and execute declarative multi-step YAML prompt workflows in DSH.";
const WORKFLOW_SKILL_CONTENT = `
# YAML Workflow Skill

Author, validate, and execute multi-step prompt workflows defined in YAML files.
Workflows provide sequential agent orchestration, typed argument interpolation, human review gates, zero-token status printing, and delegated subagent execution.

## Commands

- \`/wf <workflow.yaml> [key=value ...] [instructions]\`: Execute a workflow.
- \`/wf-resume [instructions]\`: Resume an interrupted workflow or continue from a human review gate.
- \`/wf-abort\`: Discard an active or paused workflow.
- \`/wf-list\`: Discover and list workflows in project (\`.agents/wf\`) and user (\`~/.agents/wf\`) directories.
- \`/wf-validate <workflow.yaml> [key=value ...]\`: Validate syntax and argument coverage without running.

## Agent Tools

- \`wf_validate\`: Validate a workflow file programmatically without executing it:
  \`\`\`json
  { "target": "deploy.yaml", "args": "env=production version=1.0.0" }
  \`\`\`
- \`save_output\`: Save a declared output value during a workflow prompt step:
  - For string output: \`{ "name": "tag", "value": "v1.2.0" }\`
  - For list output: \`{ "name": "items", "value": "[\\"item1\\", \\"item2\\"]" }\`

## Workflow File Schema

\`\`\`yaml
name: "Deploy Service"
description: "Build and deploy service to target environment"
args:
  env:
    type: string
    description: "Target environment (staging | production)"
    required: true
  dryRun:
    type: bool
    default: false
steps:
  - kind: prompt
    name: "Prepare"
    prompt: "Prepare deployment artifacts for {{args.env}}."
    outputs:
      release_tag:
        type: string
        description: "Computed release tag"

  - kind: print
    name: "Status"
    text: "Artifact ready: {{outputs.release_tag}}"

  - name: "Approval"
    gate: "Approve deployment to {{args.env}} with tag {{outputs.release_tag}}?"

  - kind: prompt
    name: "Deploy"
    prompt: "Execute deployment for {{outputs.release_tag}}."
\`\`\`

## Best Practices

1. **Always Validate First**: Before running or scheduling a workflow, test it with the \`wf_validate\` tool to catch schema errors, missing arguments, or invalid template references.
2. **Output Recording**: Prompt steps with declared outputs require calling \`save_output\` for each output before completing the turn.
`.trim();
// src/fold.ts
const WORKFLOW_EVENT_NAME = "wf-event";
function isValidInitPayload(payload) {
	return payload.action === "init" && Boolean(payload.workflow && payload.invocation && payload.invocation.runId === payload.runId);
}
/**
* Purpose: Pure fold over session command/run events to derive the latest workflow run.
* Contract:
* - Inputs: events array in chronological log order, optional targetRunId string.
* - Outputs: latest WorkflowRun if a workflow was initiated, or null.
* - Throws: None.
*/
function foldWorkflowState(events, targetRunId) {
	let current = null;
	for (const { type, data } of events) {
		if (type !== "command/run") continue;
		if (!data || typeof data !== "object") continue;
		const cmd = data;
		if (cmd.name !== "wf-event" || typeof cmd.args !== "string") continue;
		try {
			const payload = JSON.parse(cmd.args);
			if (!payload.runId) continue;
			if (targetRunId && payload.runId !== targetRunId) continue;
			if (isValidInitPayload(payload)) current = {
				workflow: payload.workflow,
				invocation: payload.invocation,
				state: {
					stepIndex: 0,
					status: "running"
				}
			};
			else if (payload.action === "state" && current && payload.runId === current.invocation.runId) {
				const { action: _, sessionId: _sessionId, runId: _runId, ...delta } = payload;
				const nextState = {
					...current.state,
					...delta
				};
				if (delta.status !== void 0 && delta.status !== "aborted") delete nextState.error;
				current = {
					workflow: current.workflow,
					invocation: current.invocation,
					state: nextState
				};
			} else if (payload.action === "output" && current && payload.runId === current.invocation.runId) {
				const outputValue = payload.outputType === "list" ? JSON.parse(payload.value) : payload.value;
				const nextOutputs = {
					...current.state.outputs ?? {},
					[payload.name]: outputValue
				};
				const nextState = {
					...current.state,
					outputs: nextOutputs
				};
				current = {
					workflow: current.workflow,
					invocation: current.invocation,
					state: nextState
				};
			}
		} catch {}
	}
	return current;
}
function initialWorkflowRunSummary() {
	return {
		status: "idle",
		skillInvoked: false
	};
}
function foldWorkflowEvent(state, event) {
	if (event.type === "tool/call") {
		if (state.skillInvoked) return state;
		if (event.data.name === "skill") try {
			if (JSON.parse(event.data.arguments).name === "yaml-workflow") return {
				...state,
				skillInvoked: true
			};
		} catch {}
		return state;
	}
	if (event.type !== "command/run") return state;
	if (event.data.name !== "wf-event") {
		if (event.data.name === "wf" || event.data.name === "wf-validate" || event.data.name === "wf-resume" || event.data.name === "wf-abort" || event.data.name === "wf-list") {
			if (state.skillInvoked) return state;
			return {
				...state,
				skillInvoked: true
			};
		}
		return state;
	}
	if (typeof event.data.args !== "string") return state;
	try {
		const payload = JSON.parse(event.data.args);
		if (!payload.runId) return state;
		if (isValidInitPayload(payload)) return {
			status: "running",
			runId: payload.runId,
			stepIndex: 0,
			skillInvoked: state.skillInvoked
		};
		if (payload.action === "state" && state.runId === payload.runId) return {
			...state,
			status: payload.status ?? state.status,
			stepIndex: payload.stepIndex ?? state.stepIndex
		};
	} catch {}
	return state;
}
function toWorkflowRunSummaryRecord(summary) {
	return summary.status !== "idle" || summary.skillInvoked ? summary : null;
}
// src/types.ts
const FlatChoiceMappingSchema = z.record(z.string().min(1, "Choice key cannot be empty"), z.string()).refine((val) => Object.keys(val).length > 0, { message: "Choice mapping cannot be empty" });
const NestedChoiceMappingSchema = z.record(z.string().min(1, "Derived argument name cannot be empty"), z.record(z.string().min(1, "Choice key cannot be empty"), z.string()).refine((val) => Object.keys(val).length > 0, { message: "Choice mapping cannot be empty" })).refine((val) => Object.keys(val).length > 0, { message: "Choice mapping cannot be empty" });
const ChoiceMappingSchema = z.union([FlatChoiceMappingSchema, NestedChoiceMappingSchema]);
const WorkflowArgSchema = z.discriminatedUnion("type", [
	z.object({
		type: z.literal("string"),
		description: z.string().optional(),
		default: z.string().optional(),
		required: z.boolean().optional()
	}).strict(),
	z.object({
		type: z.literal("choice"),
		description: z.string().optional(),
		choices: z.array(z.string().min(1, "Choice values cannot be empty")).min(1, "Choice argument must define at least one option"),
		default: z.string().optional(),
		required: z.boolean().optional(),
		mapping: ChoiceMappingSchema.optional(),
		mappings: ChoiceMappingSchema.optional()
	}).strict(),
	z.object({
		type: z.literal("bool"),
		description: z.string().optional(),
		default: z.union([z.boolean(), z.string()]).optional(),
		required: z.boolean().optional()
	}).strict()
]).refine((data) => {
	if (data.type === "choice" && data.default !== void 0) return data.choices.includes(data.default);
	if (data.type === "bool" && data.default !== void 0) {
		if (typeof data.default === "boolean") return true;
		if (typeof data.default === "string") {
			const lower = data.default.trim().toLowerCase();
			return lower === "true" || lower === "false";
		}
		return false;
	}
	return true;
}, {
	message: "Default value must be valid for the specified argument type",
	path: ["default"]
}).refine((data) => {
	if (data.type === "choice" && data.mapping !== void 0 && data.mappings !== void 0) return false;
	return true;
}, {
	message: "Cannot specify both 'mapping' and 'mappings'",
	path: ["mappings"]
});
const SubagentConfigSchema = z.object({
	provider: z.string().min(1, "Provider name cannot be empty").optional(),
	llmProvider: z.string().min(1, "LLM provider name cannot be empty").optional(),
	preset: z.string().min(1, "Preset name cannot be empty").optional(),
	model: z.string().min(1, "Model name cannot be empty").optional(),
	thinking: z.string().min(1, "Thinking level cannot be empty").optional()
});
const FileOutputBaseSchema = z.enum(["scratch", "workspace"]);
const StepOutputDefSchema = z.discriminatedUnion("type", [
	z.object({
		type: z.literal("file"),
		path: z.string().min(1, "File path cannot be empty"),
		base: FileOutputBaseSchema.optional()
	}),
	z.object({
		type: z.literal("string"),
		description: z.string().optional()
	}),
	z.object({
		type: z.literal("list"),
		description: z.string().optional(),
		min: z.number().int().nonnegative().optional(),
		max: z.number().int().nonnegative().optional()
	})
]).refine((data) => {
	if (data.type === "list") {
		if (data.min !== void 0 && data.max !== void 0 && data.min > data.max) return false;
	}
	return true;
}, {
	message: "'min' cannot be greater than 'max'",
	path: ["min"]
});
const StepOutputsMapSchema = z.record(z.string().min(1, "Output name cannot be empty"), StepOutputDefSchema);
const WorkflowFileStepSchema = z.union([
	z.string().min(1, "Prompt cannot be empty"),
	z.looseObject({
		kind: z.literal("prompt").optional(),
		name: z.string().optional(),
		if: z.string().min(1, "If condition cannot be empty").optional(),
		prompt: z.string().min(1, "Prompt cannot be empty"),
		gate: z.union([z.boolean(), z.string().min(1, "Gate description cannot be empty")]).optional(),
		subagent: z.union([
			z.boolean(),
			z.string().trim().min(1, "Subagent descriptor cannot be empty"),
			SubagentConfigSchema
		]).optional(),
		foreach: z.string().min(1, "Foreach cannot be empty").optional(),
		outputs: StepOutputsMapSchema.optional(),
		output: z.string().min(1, "Output name cannot be empty").optional()
	}).refine((data) => !(data.output !== void 0 && data.outputs !== void 0), { message: "Step cannot declare both 'output' and 'outputs'" }).refine((data) => !(data.output !== void 0 && (data.subagent === void 0 || data.subagent === false)), { message: "'output' is only allowed on subagent steps" }).refine((data) => !(data.foreach !== void 0 && (data.subagent === void 0 || data.subagent === false)), { message: "'foreach' is only allowed on subagent steps" }).refine((data) => {
		if (!(data.subagent !== void 0 && data.subagent !== false) || !data.outputs) return true;
		return Object.values(data.outputs).every((def) => def.type !== "list");
	}, { message: "Subagent steps cannot declare outputs of type 'list'" }).refine((data) => {
		if (!(data.foreach !== void 0 && data.subagent !== void 0 && data.subagent !== false) || !data.outputs) return true;
		return Object.values(data.outputs).every((def) => def.type === "string");
	}, { message: "Foreach subagent steps only support string outputs" }),
	z.looseObject({
		kind: z.literal("print").optional(),
		name: z.string().optional(),
		if: z.string().min(1, "If condition cannot be empty").optional(),
		text: z.string().min(1, "Text cannot be empty")
	}).refine((data) => !("output" in data && data.output !== void 0), { message: "'output' is only allowed on subagent steps" }).refine((data) => !("foreach" in data && data.foreach !== void 0), { message: "'foreach' is only allowed on subagent steps" }),
	z.looseObject({
		name: z.string().optional(),
		if: z.string().min(1, "If condition cannot be empty").optional(),
		print: z.string().min(1, "Text cannot be empty")
	}).refine((data) => !("output" in data && data.output !== void 0), { message: "'output' is only allowed on subagent steps" }).refine((data) => !("foreach" in data && data.foreach !== void 0), { message: "'foreach' is only allowed on subagent steps" }),
	z.looseObject({
		name: z.string().optional(),
		if: z.string().min(1, "If condition cannot be empty").optional(),
		gate: z.union([z.boolean(), z.string().min(1, "Gate description cannot be empty")]),
		outputs: StepOutputsMapSchema.optional()
	}).refine((data) => !("output" in data && data.output !== void 0) && !("prompt" in data && data.prompt !== void 0), { message: "'output' is only allowed on subagent steps" }).refine((data) => !("foreach" in data && data.foreach !== void 0), { message: "'foreach' is only allowed on subagent steps" })
]);
const WorkflowFileSchema = z.object({
	name: z.string().optional(),
	title: z.string().optional(),
	description: z.string().optional(),
	args: z.record(z.string(), WorkflowArgSchema).optional(),
	steps: z.array(WorkflowFileStepSchema).min(1, "Workflow must contain at least one step")
}).strict();
const WorkflowStatusSchema = z.enum([
	"running",
	"paused",
	"aborted",
	"completed"
]);
const workflowRunSummarySchema = z.object({
	status: z.enum([
		"idle",
		"running",
		"paused",
		"aborted",
		"completed"
	]),
	runId: z.string().optional(),
	stepIndex: z.number().int().nonnegative().optional(),
	skillInvoked: z.boolean().default(false)
});
const WorkflowStateSchema = z.object({
	stepIndex: z.number().int().nonnegative(),
	status: WorkflowStatusSchema,
	pauseReason: z.enum(["gate", "interrupted"]).optional(),
	outputs: z.record(z.string(), z.union([z.string(), z.array(z.string()).readonly()])).readonly().optional(),
	error: z.string().optional()
});
// src/effects.ts
/**
* PURPOSE: Execution effect boundary and Cordis/DSH runtime implementation.
* ALLOWED: Async execution, agent followups, subagent activation, event appending.
* FORBIDDEN: Direct workflow parsing or state transitions (delegate to pure core).
*/
/**
* PURPOSE: Abstract execution effect boundary for workflows.
* CONTRACT:
* - Subclasses define runtime-specific I/O (DSH/Cordis vs. in-memory test runner).
* - Stateless workflow runner delegates all side effects through this contract.
*/
var WorkflowEffectContext = class {
	/** Records a verified workflow output in session events */
	recordOutput(stepIndex, name, value, outputType, base, runId) {
		this.emit({
			action: "output",
			stepIndex,
			name,
			value,
			outputType,
			...base ? { base } : {},
			runId
		});
	}
	/** Retrieves a previously captured output for a step from session events */
	getCapturedOutput(stepIndex, name) {
		const events = this.snapshotEvents();
		for (let i = events.length - 1; i >= 0; i--) {
			const evt = events[i];
			if (evt.type !== "command/run") continue;
			const data = evt.data;
			if (data?.name !== "wf-event" || typeof data.args !== "string") continue;
			try {
				const payload = JSON.parse(data.args);
				if (payload.action === "output" && payload.stepIndex === stepIndex && payload.name === name) return payload.value;
			} catch {}
		}
	}
	/**
	* Purpose: Determines whether a session title has already been set in the event log.
	* Contract:
	* - Inputs: None.
	* - Outputs: True if a session/title event exists; false otherwise.
	*/
	hasTitle() {
		return this.snapshotEvents().some((event) => event.type === "session/title");
	}
	/** Sets the session title */
	setTitle(title) {
		this.appendSessionEvent("session/title", {
			title,
			messageSeqs: [],
			source: { kind: "user" }
		});
	}
	/**
	* Emits a workflow event as paired command/run and command/done records.
	* CONTRACT:
	* - Inputs: workflow lifecycle, request, step, print, or output payload.
	* - Outputs: appends command/run and command/done records to session.
	*/
	emit(event) {
		const commandId = `wf-${event.action}-${this.snapshotEvents().length}`;
		const payload = {
			...event,
			sessionId: this.sessionId
		};
		this.appendSessionEvent("command/run", {
			commandId,
			name: WORKFLOW_EVENT_NAME,
			args: JSON.stringify(payload),
			source: { kind: "user" }
		});
		this.appendSessionEvent("command/done", {
			commandId,
			kind: "success",
			text: `Workflow action '${event.action}' recorded`
		});
	}
};
/**
* PURPOSE: Production effect context binding the runner to DeepSeek Harness / Cordis runtime.
* CONTRACT:
* - Inputs: DshWorkflowEffectContextOptions containing Context, Agent, and optional Logger.
* - Side-effects: Dispatches to Cordis services, reads files via fs/promises, appends to Session.
*/
var DshWorkflowEffectContext = class extends WorkflowEffectContext {
	sessionId;
	ctx;
	agent;
	log;
	activeAbortController;
	constructor({ ctx, agent, log }) {
		super();
		this.ctx = ctx;
		this.agent = agent;
		this.sessionId = agent.id;
		this.log = log;
	}
	watchAbort(controller) {
		this.activeAbortController = controller;
		const eventDispose = this.ctx.on("session/event", (session, event) => {
			if (session === this.agent.session && event.type === "turn/end") {
				if ((event.data?.reason)?.kind === "aborted") controller.abort({ kind: "pause" });
			}
		});
		return () => {
			this.activeAbortController = void 0;
			eventDispose();
		};
	}
	async resolveWorkflowFile(targetPath) {
		const cwd = this.agent.session.header.cwd;
		if (!cwd) throw new Error("Session working directory (agent.session.header.cwd) is missing");
		const baseLocations = path.isAbsolute(targetPath) ? [targetPath] : [
			path.resolve(cwd, targetPath),
			path.resolve(cwd, ".agents/wf", targetPath),
			path.resolve(homedir(), ".agents/wf", targetPath)
		];
		const hasExt = targetPath.endsWith(".yaml") || targetPath.endsWith(".yml");
		for (const base of baseLocations) {
			const candidates = hasExt ? [base] : [
				base,
				`${base}.yaml`,
				`${base}.yml`
			];
			for (const candidate of candidates) try {
				if ((await stat(candidate)).isFile()) return candidate;
			} catch (err) {
				const nodeErr = err;
				if (nodeErr.code !== "ENOENT" && nodeErr.code !== "ENOTDIR") throw err;
			}
		}
		throw new Error(`Workflow file not found for target '${targetPath}'. Checked locations relative to cwd and ~/.agents/wf.`);
	}
	async readWorkflow(targetPath) {
		const resolvedPath = await this.resolveWorkflowFile(targetPath);
		return readFile(resolvedPath, "utf8");
	}
	async listWorkflowFiles(scope) {
		const cwd = this.agent.session.header.cwd;
		if (!cwd) throw new Error("Session working directory (agent.session.header.cwd) is missing");
		const dirPath = scope === "local" ? path.resolve(cwd, ".agents/wf") : path.resolve(homedir(), ".agents/wf");
		return (await scanWorkflowDirectory(dirPath, dirPath)).sort((a, b) => a.target.localeCompare(b.target));
	}
	async dispatchPrompt(effect) {
		this.agent.followup(createUserMessage({
			content: [{
				type: "text",
				text: effect.promptText
			}],
			source: {
				kind: "workflow",
				form: "notice",
				summary: effect.stepLabel
			}
		}));
		await this.agent.whenIdle();
	}
	async dispatchSubagent(effect, signal) {
		const provider = effect.config.provider ?? "spawn";
		const subagentSignal = signal ?? new AbortController().signal;
		const result = await (await this.ctx.subagents.startActivation({
			provider,
			label: effect.stepLabel,
			delivery: "caller",
			signal: subagentSignal,
			parent: this.agent,
			prompt: [{
				type: "text",
				text: effect.promptText
			}],
			...effect.config.preset ? { agentPreset: effect.config.preset } : {},
			...effect.config.llmProvider || effect.config.model || effect.config.thinking ? { agentOptions: {
				...effect.config.llmProvider ? { provider: effect.config.llmProvider } : {},
				...effect.config.model ? { model: effect.config.model } : {},
				...effect.config.thinking ? { reasoningEffort: ReasoningEffortId(effect.config.thinking) } : {}
			} } : {},
			...effect.outputSchema ? { outputSchema: effect.outputSchema } : {}
		})).result;
		if (result.stopReason === "aborted") this.activeAbortController?.abort({ kind: "pause" });
		return {
			outputText: result.output.filter((block) => block.type === "text" && Boolean(block.text)).map((block) => block.text).join("\n").trim(),
			structured: result.structured
		};
	}
	async validateSubagentRoute(config, signal) {
		const provider = config.provider ?? "spawn";
		const subagentProvider = this.ctx.subagents.getProvider(provider);
		if (!subagentProvider) return {
			valid: false,
			message: `Subagent provider '${provider}' is not registered`
		};
		if (config.preset) {
			if (!subagentProvider.capabilities.agentPreset || subagentProvider.inheritsParentContext) return {
				valid: false,
				message: `Subagent provider '${provider}' does not support independent agent preset selection`
			};
			const presets = this.ctx.get("agentPresets");
			if (!presets) return {
				valid: false,
				message: `Cannot validate agent preset '${config.preset}': 'agentPresets' service is unavailable`
			};
			try {
				await presets.readDocument(config.preset);
			} catch (err) {
				const message = err instanceof Error ? err.message : String(err);
				return {
					valid: false,
					message: `Agent preset '${config.preset}' not found: ${message}`
				};
			}
		}
		if (config.llmProvider || config.model || config.thinking) {
			if (!subagentProvider.capabilities.agentOptions) return {
				valid: false,
				message: `Subagent provider '${provider}' does not support custom model options (agentOptions: false)`
			};
			const llm = this.ctx.get("llm");
			if (!llm) return {
				valid: false,
				message: "Cannot validate subagent model: 'llm' service is unavailable"
			};
			const parentOptions = parentAgentOptionsForDelegation(this.agent);
			const effectiveProvider = config.llmProvider ?? parentOptions.provider;
			const effectiveModel = config.model ?? parentOptions.model;
			if (!effectiveProvider) return {
				valid: false,
				message: "Cannot validate subagent model without an effective LLM provider"
			};
			if (!effectiveModel) return {
				valid: false,
				message: "Cannot validate subagent model without an effective model ID"
			};
			const availableProviders = llm.listProviders();
			if (!availableProviders.some((p) => p.id === effectiveProvider)) return {
				valid: false,
				message: `LLM provider '${effectiveProvider}' is not registered; available providers: ${availableProviders.map((p) => p.id).join(", ") || "(none)"}`
			};
			try {
				await llm.resolveCallConfig({
					provider: effectiveProvider,
					model: effectiveModel,
					...config.thinking ? { reasoningEffort: ReasoningEffortId(config.thinking) } : {}
				}, signal);
			} catch (err) {
				return {
					valid: false,
					message: err instanceof Error ? err.message : String(err)
				};
			}
		}
		return { valid: true };
	}
	logInfo(message) {
		if (this.log) this.log.info(message);
	}
	resolveOutputPath(filePath, base) {
		const cwd = this.agent.session.header.cwd;
		if (!cwd) throw new Error("Session working directory (agent.session.header.cwd) is missing");
		if (base === "workspace") return path.resolve(cwd, filePath);
		return path.resolve(cwd, ".agents/scratch", this.sessionId, filePath);
	}
	async checkFileWritten(resolvedPath) {
		try {
			const s = await stat(resolvedPath);
			return s.isFile() && s.size > 0;
		} catch (err) {
			if (err instanceof Error && "code" in err && (err.code === "ENOENT" || err.code === "ENOTDIR")) return false;
			throw err;
		}
	}
	async ensureScratchDirectory() {
		const cwd = this.agent.session.header.cwd;
		if (!cwd) throw new Error("Session working directory (agent.session.header.cwd) is missing");
		const baseScratchDir = path.resolve(cwd, ".agents/scratch");
		let baseExists = false;
		try {
			baseExists = (await stat(baseScratchDir)).isDirectory();
		} catch (err) {
			if (!(err instanceof Error && "code" in err && err.code === "ENOENT")) throw err;
		}
		if (!baseExists) {
			await mkdir(baseScratchDir, { recursive: true });
			await writeFile(path.join(baseScratchDir, ".gitignore"), "*\n", "utf8");
		}
		const sessionScratchDir = path.resolve(baseScratchDir, this.sessionId);
		await mkdir(sessionScratchDir, { recursive: true });
		return sessionScratchDir;
	}
	appendSessionEvent(type, data) {
		this.agent.session.append(type, data);
	}
	snapshotEvents() {
		return this.agent.session.snapshotEvents();
	}
	setStatus(status) {
		this.ctx.emit("agent/status", {
			agent: this.agent,
			status
		});
	}
	whenIdle() {
		return this.agent.whenIdle();
	}
};
/**
* Recursively scans directory for workflow files (.yaml and .yml).
* CONTRACT:
* - Inputs: base directory path and current directory path.
* - Outputs: Array of target identifier relative to base and raw file content.
* - Throws: Re-throws unexpected filesystem errors; returns [] on ENOENT / ENOTDIR.
*/
async function scanWorkflowDirectory(baseDir, currentDir) {
	try {
		const entries = await readdir(currentDir, { withFileTypes: true });
		const results = [];
		for (const entry of entries) {
			const fullPath = path.join(currentDir, entry.name);
			if (entry.isDirectory()) {
				const nested = await scanWorkflowDirectory(baseDir, fullPath);
				results.push(...nested);
			} else if (entry.isFile() && (entry.name.endsWith(".yaml") || entry.name.endsWith(".yml"))) {
				const relPath = path.relative(baseDir, fullPath);
				const content = await readFile(fullPath, "utf8");
				results.push({
					target: relPath,
					content
				});
			}
		}
		return results;
	} catch (err) {
		const nodeErr = err;
		if (nodeErr.code === "ENOENT" || nodeErr.code === "ENOTDIR") return [];
		throw err;
	}
}
// src/boolean.ts
/**
* PURPOSE: Pure boolean parsing, template interpolation, and gate resolution helper functions.
* ALLOWED: Pure computation, string parsing, template interpolation.
* FORBIDDEN: No I/O, no framework dependencies, no side effects.
*/
/**
* Converts a boolean, string, or unknown value into a strict boolean (true/false) or undefined if not a boolean representation.
* CONTRACT:
* - Input: unknown value (boolean, string, undefined, null, etc.).
* - Output: boolean true for true / "true" (case-insensitive), false for false / "false" (case-insensitive), undefined otherwise.
*/
function parseBoolean(value) {
	if (typeof value === "boolean") return value;
	if (typeof value === "string") {
		const trimmed = value.trim().toLowerCase();
		if (trimmed === "true") return true;
		if (trimmed === "false") return false;
	}
}
/**
* Interpolates {{args.<name>}} and {{outputs.<name>}} template variables in a text string.
* CONTRACT:
* - Input: raw template string, args map, and optional outputs map.
* - Output: string with all {{args.*}} and {{outputs.*}} variables replaced.
* - Throws: Error if an {{args.*}} variable is unresolvable.
*/
function interpolateTemplate(template, args, outputs, context) {
	let result = template.replace(/\{\{args\.([a-zA-Z0-9_-]+)\}\}/g, (_match, key) => {
		const value = args[key];
		if (value === void 0) throw new Error(`Unresolved workflow argument: {{args.${key}}}`);
		return value;
	});
	if (context?.item !== void 0) result = result.replace(/\{\{item\}\}/g, context.item);
	if (outputs !== void 0) result = result.replace(/\{\{outputs\.([a-zA-Z0-9_-]+)\}\}/g, (_match, key) => {
		const val = outputs[key];
		if (val === void 0) return String(val);
		if (Array.isArray(val)) {
			if (val.length === 0) return "";
			return val.map((item) => `- ${item}`).join("\n");
		}
		return String(val);
	});
	return result;
}
/**
* Resolves a step gate declaration (boolean, templated string, or explicit description) into an active gate criteria string, or undefined if inactive.
* CONTRACT:
* - Input: gate (string | boolean | undefined), args map, optional outputs map, optional fallback stepName.
* - Output: resolved gate description string if active, or undefined if inactive (false, "false", empty, or undefined).
*/
function resolveGate(gate, args = {}, outputs, stepName) {
	if (gate === void 0) return;
	if (typeof gate === "boolean") return gate ? stepName || "Gate" : void 0;
	const interpolated = interpolateTemplate(gate, args, outputs).trim();
	if (interpolated === "") return;
	const interpolatedBool = parseBoolean(interpolated);
	if (interpolatedBool === false) return;
	if (interpolatedBool === true) return stepName || "Gate";
	return interpolated;
}
// src/parser.ts
/**
* PURPOSE: Pure parsing, argument resolution, templating, and prompt formatting utilities.
* ALLOWED: Pure computation, string manipulation, YAML parsing, schema validation.
* FORBIDDEN: No I/O, no filesystem, no runtime state, no agent orchestration.
*/
/**
* Purpose: Parses raw YAML text into a validated WorkflowFile.
* CONTRACT:
* - Input: raw YAML string content.
* - Output: validated WorkflowFile representing valid file format.
* - Throws: Error when YAML parsing fails or file violates WorkflowFileSchema.
*/
function parseWorkflowFile(content) {
	const raw = parse(content);
	const result = WorkflowFileSchema.safeParse(raw);
	if (!result.success) {
		const reasons = result.error.issues.map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`).join("; ");
		throw new Error(`Invalid workflow schema: ${reasons}`);
	}
	return result.data;
}
/** Reserved model value: the child keeps the parent's provider and model. */
const INHERIT_MODEL = "inherit";
/**
* Purpose: Parses concise model/subagent shorthand string [@preset/][llmProvider/]model[:thinking] or :thinking into SubagentConfig.
* Contract:
* - Inputs: Non-empty shorthand string.
* - Outputs: SubagentConfig with parsed preset, llmProvider, model, and thinking fields.
* - Throws: Error if format contains empty segments, runner prefixes, or invalid syntax.
*/
function parseSubagentShorthand(shorthand) {
	const trimmed = shorthand.trim();
	if (!trimmed) throw new Error("Subagent shorthand cannot be empty");
	if (trimmed.includes("+")) throw new Error("Invalid thinking delimiter '+'; use ':thinking' instead (e.g. ':high' or 'model:high')");
	if (trimmed === "fork" || trimmed === "spawn" || trimmed.startsWith("fork:") || trimmed.startsWith("spawn:")) throw new Error("Runner/provider is not supported in model shorthand; configure runner on step definition");
	if (trimmed.includes("::")) throw new Error("Subagent shorthand cannot contain consecutive colons");
	if (trimmed.includes("//")) throw new Error("Subagent shorthand cannot contain consecutive slashes");
	const validateThinking = (thinking) => {
		if (!thinking) throw new Error("Subagent shorthand thinking after ':' cannot be empty");
		if (thinking.includes(":") || thinking.includes("/") || thinking.includes("@")) throw new Error(`Invalid thinking value '${thinking}': cannot contain ':', '/', or '@'`);
	};
	if (trimmed.startsWith(":")) {
		const thinking = trimmed.slice(1).trim();
		validateThinking(thinking);
		return { thinking };
	}
	let remaining = trimmed;
	let thinking;
	const colonIdx = remaining.lastIndexOf(":");
	if (colonIdx !== -1) {
		thinking = remaining.slice(colonIdx + 1).trim();
		validateThinking(thinking);
		remaining = remaining.slice(0, colonIdx).trim();
		if (remaining.includes(":")) throw new Error("Subagent shorthand cannot contain multiple colons");
	}
	let preset;
	if (remaining.startsWith("@")) {
		const firstSlashIdx = remaining.indexOf("/");
		if (firstSlashIdx === -1) {
			const presetName = remaining.slice(1).trim();
			if (!presetName) throw new Error("Preset name after '@' cannot be empty");
			throw new Error(`Preset '@${presetName}' requires an explicit model (e.g. '@${presetName}/model')`);
		}
		preset = remaining.slice(1, firstSlashIdx).trim();
		if (!preset) throw new Error("Preset name after '@' cannot be empty");
		remaining = remaining.slice(firstSlashIdx + 1).trim();
		if (!remaining) throw new Error(`Model name after preset '@${preset}/' cannot be empty`);
	}
	let llmProvider;
	let model;
	if (remaining.includes("/")) {
		const slashIdx = remaining.indexOf("/");
		llmProvider = remaining.slice(0, slashIdx).trim();
		if (!llmProvider) throw new Error("Subagent shorthand LLM provider before '/' cannot be empty");
		const rest = remaining.slice(slashIdx + 1).trim();
		if (!rest) throw new Error("Model name after provider cannot be empty");
		if (rest.includes("/")) throw new Error("Subagent shorthand model path has too many segments");
		model = rest;
	} else model = remaining;
	if (!model) throw new Error("Model name cannot be empty");
	return {
		...preset ? { preset } : {},
		...llmProvider ? { llmProvider } : {},
		model,
		...thinking ? { thinking } : {}
	};
}
/**
* Purpose: Normalizes a partial subagent configuration or shorthand result into a full SubagentConfig.
* CONTRACT:
* - Input: SubagentConfig | undefined
* - Output: SubagentConfig with guaranteed provider (defaulting to "spawn"); the `inherit` model sentinel resolves to no model
*/
function normalizeSubagentConfig(config) {
	const model = config?.model === INHERIT_MODEL ? void 0 : config?.model;
	return {
		provider: config?.provider ?? "spawn",
		...config?.llmProvider ? { llmProvider: config.llmProvider } : {},
		...config?.preset ? { preset: config.preset } : {},
		...model ? { model } : {},
		...config?.thinking ? { thinking: config.thinking } : {}
	};
}
/**
* Purpose: Interpolates template variables in SubagentConfig fields.
* CONTRACT:
* - Inputs: SubagentConfig, optional args record, optional outputs map.
* - Outputs: New SubagentConfig with string fields interpolated; an interpolated `inherit` model sentinel resolves to no model.
*/
function interpolateSubagentConfig(config, args, outputs) {
	const resolvedArgs = args ?? {};
	const model = config.model ? interpolateTemplate(config.model, resolvedArgs, outputs) : void 0;
	return {
		...config.provider ? { provider: interpolateTemplate(config.provider, resolvedArgs, outputs) } : {},
		...config.llmProvider ? { llmProvider: interpolateTemplate(config.llmProvider, resolvedArgs, outputs) } : {},
		...config.preset ? { preset: interpolateTemplate(config.preset, resolvedArgs, outputs) } : {},
		...model && model !== INHERIT_MODEL ? { model } : {},
		...config.thinking ? { thinking: interpolateTemplate(config.thinking, resolvedArgs, outputs) } : {}
	};
}
function normalizeStepOutputs(outputs) {
	if (!outputs) return void 0;
	return Object.fromEntries(Object.entries(outputs).map(([name, def]) => [name, def.type === "file" ? {
		type: "file",
		path: def.path,
		base: def.base ?? "scratch"
	} : def]));
}
/**
* Purpose: Determines whether a ChoiceMapping is flat (direct choice-to-value) or nested (derived variable-to-choices).
* CONTRACT:
* - Inputs: ChoiceMapping object.
* - Outputs: boolean true if flat, false if nested.
*/
function isFlatChoiceMapping(mapping) {
	const values = Object.values(mapping);
	if (values.length === 0) return false;
	return typeof values[0] === "string";
}
/**
* Purpose: Preprocesses a validated WorkflowFile into an internal runtime WorkflowDocument.
* CONTRACT:
* - Input: validated WorkflowFile.
* - Output: preprocessed WorkflowDocument where every step has a guaranteed name.
* - Invariant: Assigns "Step N" (1-indexed) to any step without an explicit name.
*/
function preprocessWorkflow(file) {
	const normalizedArgs = Object.fromEntries(Object.entries(file.args ?? {}).map(([key, def]) => {
		const normalizedDefault = def.default !== void 0 ? def.type === "bool" ? String(parseBoolean(def.default)) : String(def.default) : void 0;
		if (def.type === "choice") {
			const { mappings, ...rest } = def;
			const normalizedMapping = def.mapping ?? mappings;
			return [key, {
				...rest,
				...normalizedMapping !== void 0 ? { mapping: normalizedMapping } : {},
				default: normalizedDefault,
				required: def.required ?? def.default === void 0
			}];
		}
		return [key, {
			...def,
			default: normalizedDefault,
			required: def.required ?? def.default === void 0
		}];
	}));
	const steps = file.steps.map((raw, index) => {
		const defaultName = `Step ${index + 1}`;
		if (typeof raw === "string") return {
			kind: "prompt",
			name: defaultName,
			prompt: raw
		};
		const record = raw;
		const name = typeof record.name === "string" && record.name.trim().length > 0 ? record.name : defaultName;
		const ifCond = typeof record.if === "string" && record.if.trim().length > 0 ? record.if.trim() : void 0;
		const rawOutputs = record.outputs;
		const rawOutput = typeof record.output === "string" && record.output.trim().length > 0 ? record.output.trim() : void 0;
		const rawForeach = typeof record.foreach === "string" && record.foreach.trim().length > 0 ? record.foreach.trim() : void 0;
		if (rawOutput !== void 0 && rawOutputs !== void 0) throw new Error(`Step ${index + 1} cannot declare both 'output' and 'outputs'`);
		const isSubagent = record.kind === "subagent" || record.subagent !== void 0 && record.subagent !== false;
		if (rawOutput !== void 0 && !isSubagent) throw new Error(`Step ${index + 1} cannot declare 'output' without 'subagent: true'. 'output' is only supported on subagent steps.`);
		const outputs = normalizeStepOutputs(rawOutputs);
		const step = (() => {
			if (record.kind === "print" || typeof record.print === "string") {
				const printText = typeof record.text === "string" ? record.text : record.print;
				return {
					kind: "print",
					name,
					text: printText
				};
			}
			const extractStepGate = (raw) => {
				if (typeof raw !== "string" && typeof raw !== "boolean") return;
				return parseBoolean(raw) === false ? void 0 : raw;
			};
			if (record.kind === "subagent" && typeof record.prompt === "string") {
				const gate = extractStepGate(record.gate);
				return {
					kind: "subagent",
					name,
					prompt: record.prompt,
					config: record.config,
					...rawForeach ? { foreach: rawForeach } : {},
					...gate !== void 0 ? { gate } : {},
					...outputs ? { outputs } : {},
					...rawOutput ? { output: rawOutput } : {}
				};
			}
			if (typeof record.prompt === "string") {
				const prompt = record.prompt;
				const gate = extractStepGate(record.gate);
				if (record.subagent !== void 0 && record.subagent !== false) {
					const rawSubagent = typeof record.subagent === "string" && record.subagent.includes("{{") ? record.subagent : void 0;
					const subagentConfig = normalizeSubagentConfig(typeof record.subagent === "string" ? parseSubagentShorthand(record.subagent) : typeof record.subagent === "object" && record.subagent !== null ? record.subagent : void 0);
					return {
						kind: "subagent",
						name,
						prompt,
						config: subagentConfig,
						...rawSubagent ? { rawSubagent } : {},
						...rawForeach ? { foreach: rawForeach } : {},
						...gate !== void 0 ? { gate } : {},
						...outputs ? { outputs } : {},
						...rawOutput ? { output: rawOutput } : {}
					};
				}
				return {
					kind: "prompt",
					name,
					prompt,
					...gate !== void 0 ? { gate } : {},
					...outputs ? { outputs } : {}
				};
			}
			if (typeof record.gate === "string" || typeof record.gate === "boolean") {
				const gatePrompt = typeof record.gate === "string" ? record.gate : name;
				const gate = extractStepGate(record.gate);
				return {
					kind: "prompt",
					name,
					prompt: gatePrompt,
					isSoloGate: true,
					...gate !== void 0 ? { gate } : {},
					...outputs ? { outputs } : {}
				};
			}
			throw new Error(`Invalid step definition at step ${index + 1}`);
		})();
		return ifCond !== void 0 ? {
			...step,
			if: ifCond
		} : step;
	});
	return {
		...file.name !== void 0 ? { name: file.name } : {},
		...file.title !== void 0 ? { title: file.title } : {},
		...file.description !== void 0 ? { description: file.description } : {},
		args: normalizedArgs,
		steps
	};
}
/**
* Parses raw YAML text into a validated and preprocessed WorkflowDocument.
* CONTRACT:
* - Input: raw YAML string content.
* - Output: fully validated and normalized WorkflowDocument.
* - Throws: Error when YAML parsing fails or document violates WorkflowFileSchema.
*/
function parseWorkflowDocument(content) {
	return preprocessWorkflow(parseWorkflowFile(content));
}
/**
* Purpose: Parses a saved list output and enforces its declared bounds.
* Contract:
* - Inputs: Output name, serialized JSON value, and validated list definition.
* - Outputs: String array on success or a diagnostic for invalid JSON, items, or bounds.
* - Throws: Unexpected parsing errors propagate.
*/
function parseListOutput(name, value, definition) {
	let parsed;
	try {
		parsed = JSON.parse(value);
	} catch (err) {
		if (!(err instanceof SyntaxError)) throw err;
		return {
			kind: "error",
			message: `Output '${name}' is declared as type 'list', but could not parse value as JSON array.`
		};
	}
	if (!Array.isArray(parsed)) return {
		kind: "error",
		message: `Output '${name}' is declared as type 'list', but received non-array value. Expected JSON array string.`
	};
	if (!parsed.every((item) => typeof item === "string")) return {
		kind: "error",
		message: `Output '${name}' is declared as type 'list', but contains non-string elements. Expected JSON array of strings.`
	};
	if (definition.min !== void 0 && parsed.length < definition.min) return {
		kind: "error",
		message: `Output '${name}' requires at least ${definition.min} items, but received ${parsed.length}.`
	};
	if (definition.max !== void 0 && parsed.length > definition.max) return {
		kind: "error",
		message: `Output '${name}' allows at most ${definition.max} items, but received ${parsed.length}.`
	};
	return {
		kind: "success",
		value: parsed
	};
}
/**
* Strips surrounding single or double quotes from a string.
*/
function unquote(text) {
	return text.replace(/^(['"])(.*)\1$/, "$2");
}
/**
* Parses a CLI command invocation string into a target path, key-value args, and implicit instructions.
* CONTRACT:
* - Input: rawInput string (e.g., "build.yaml target=prod optimize=true please run tests").
* - Output: ParsedInvocation with targetPath, explicitArgs map, and implicitInstructions string.
* - Invariant: Leading '@' mentions are stripped; whitespace-only inputs return empty fields.
*/
function parseInvocationInput(rawInput) {
	const trimmed = rawInput.trim().replace(/^@/, "");
	if (!trimmed) return {
		targetPath: "",
		explicitArgs: {},
		implicitInstructions: ""
	};
	const matches = trimmed.match(/([a-zA-Z0-9_-]+)=(?:"([^"]*)"|'([^']*)'|([^\s]+))|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^\s]+/g);
	let targetPath = "";
	const explicitArgs = {};
	const implicitTokens = [];
	let pathConsumed = false;
	for (const token of matches) {
		const kvMatch = token.match(/^([a-zA-Z0-9_-]+)=(.*)$/);
		if (kvMatch) {
			const key = kvMatch[1];
			explicitArgs[key] = unquote(kvMatch[2]);
		} else if (!pathConsumed) {
			targetPath = unquote(token);
			pathConsumed = true;
		} else implicitTokens.push(unquote(token));
	}
	return {
		targetPath,
		explicitArgs,
		implicitInstructions: implicitTokens.join(" ")
	};
}
/**
* Resolves workflow arguments against declarations, verifying required fields, choices, and defaults.
* CONTRACT:
* - Input: declarations map, explicit key-value arguments, and unflagged implicit instructions.
* - Output: complete map of resolved argument values.
* - Throws: Error if undeclared arguments are passed, required arguments are missing, or choices are violated.
*/
function resolveWorkflowArgs({ declarations = {}, explicitArgs, implicitInstructions }) {
	const rawValues = { ...explicitArgs };
	if (implicitInstructions.length > 0) {
		if (!Object.hasOwn(declarations, "instructions")) throw new Error("Unexpected implicit instructions: workflow does not declare an 'instructions' argument in 'args'");
		if (rawValues.instructions !== void 0) throw new Error("Cannot specify both explicit 'instructions' argument and implicit trailing instructions");
		rawValues.instructions = implicitInstructions;
	}
	for (const [argName, def] of Object.entries(declarations)) if (def.type === "choice") {
		const mapping = def.mapping ?? def.mappings;
		if (mapping && !isFlatChoiceMapping(mapping)) {
			for (const derivedKey of Object.keys(mapping)) if (Object.hasOwn(explicitArgs, derivedKey)) throw new Error(`Cannot pass explicit argument '${derivedKey}': '${derivedKey}' is derived from choice argument '${argName}'`);
		}
	}
	for (const key of Object.keys(explicitArgs)) if (!Object.hasOwn(declarations, key)) {
		const declaredKeys = Object.keys(declarations).join(", ");
		throw new Error(`Unknown argument '${key}'. Declared arguments: ${declaredKeys}`);
	}
	const resolved = {};
	for (const [name, def] of Object.entries(declarations)) {
		const rawVal = rawValues[name] ?? (def.default !== void 0 ? String(def.default) : void 0);
		if (rawVal === void 0) {
			if (def.required !== false) throw new Error(`Missing required argument '${name}'`);
			continue;
		}
		if (def.type === "choice") {
			if (!def.choices.includes(rawVal)) throw new Error(`Invalid value '${rawVal}' for argument '${name}'. Allowed choices: ${def.choices.join(", ")}`);
			resolved[name] = rawVal;
		} else if (def.type === "bool") {
			const boolVal = parseBoolean(rawVal);
			if (boolVal === void 0) throw new Error(`Invalid value '${rawVal}' for bool argument '${name}'. Allowed values: true, false`);
			resolved[name] = String(boolVal);
		} else resolved[name] = rawVal;
	}
	for (const [argName, def] of Object.entries(declarations)) if (def.type === "choice") {
		const mapping = def.mapping ?? def.mappings;
		if (mapping) {
			const choiceVal = resolved[argName];
			if (choiceVal !== void 0) {
				if (isFlatChoiceMapping(mapping)) {
					if (!Object.hasOwn(mapping, choiceVal)) throw new Error(`Choice '${choiceVal}' for argument '${argName}' is not defined in mapping.`);
					resolved[argName] = mapping[choiceVal];
				} else for (const [derivedKey, map] of Object.entries(mapping)) {
					if (!Object.hasOwn(map, choiceVal)) throw new Error(`Choice '${choiceVal}' for derived argument '${derivedKey}' in '${argName}' mapping is not defined.`);
					resolved[derivedKey] = map[choiceVal];
				}
			}
		}
	}
	return resolved;
}
/**
* Purpose: Evaluates a step condition string against resolved arguments and outputs.
* CONTRACT:
* - Inputs: condition template string, resolved args dictionary, and optional outputs dictionary.
* - Outputs: boolean indicating whether the step condition is satisfied.
* - Supported patterns:
*   - Equality / inequality comparison: `<left> == <right>` or `<left> != <right>`
*   - Negated boolean: `!<expr>`
*   - Direct boolean: `<expr>` (truthy strictly if "true")
*/
function evaluateStepCondition(condition, args, outputs) {
	const trimmed = condition.trim();
	if (trimmed.length === 0) return false;
	const cmpMatch = trimmed.match(/^(.*?)\s*(==|!=)\s*(.*?)$/);
	if (cmpMatch) {
		const left = unquote(interpolateTemplate(cmpMatch[1].trim(), args, outputs).trim());
		const op = cmpMatch[2];
		const right = unquote(interpolateTemplate(cmpMatch[3].trim(), args, outputs).trim());
		return op === "==" ? left === right : left !== right;
	}
	if (trimmed.startsWith("!")) return parseBoolean(unquote(interpolateTemplate(trimmed.slice(1).trim(), args, outputs).trim())) !== true;
	return parseBoolean(unquote(interpolateTemplate(trimmed, args, outputs).trim())) === true;
}
/**
* Purpose: Formats the complete markdown/XML prompt for an individual workflow step.
* CONTRACT:
* - Input: FormatStepPromptOptions with step index, totals, prompt body, and flags.
* - Output: structured string with <workflow-info>, <step-instructions>, and <rules> blocks.
*/
function formatStepPrompt(options) {
	const header = `[STEP ${options.stepIndex + 1} OF ${options.totalSteps}: ${options.stepName}]`;
	const workflowInfoLines = ["<workflow-info>"];
	if (options.workflowName) workflowInfoLines.push(`Workflow: "${options.workflowName}"`);
	workflowInfoLines.push(`Step: ${options.stepIndex + 1} of ${options.totalSteps}`);
	workflowInfoLines.push("</workflow-info>");
	const sections = [header, workflowInfoLines.join("\n")];
	if (options.isResumedStep) sections.push([
		"<workflow-resume>",
		`Workflow execution was resumed from an interrupted state at step ${options.stepIndex + 1} of ${options.totalSteps}.`,
		"Prior steps have completed, and instructions in this step may already be partially or fully done.",
		"Inspect current workspace and environment state before acting. Do not duplicate already completed operations.",
		"</workflow-resume>"
	].join("\n"));
	if (options.instructions) sections.push(`<user-instructions>\n${options.instructions}\n</user-instructions>`);
	if (options.outputRequirements && options.outputRequirements.length > 0) {
		const reqLines = ["<output-requirements>", "This step requires the following outputs to be produced:"];
		for (const req of options.outputRequirements) if (req.type === "file") reqLines.push(`- File output '${req.name}': write to '${req.resolvedPath}'. Must exist and be non-empty.`);
		else if (req.type === "list") {
			const desc = req.description ? ` (${req.description})` : "";
			const bounds = [];
			if (req.min !== void 0) bounds.push(`min items: ${req.min}`);
			if (req.max !== void 0) bounds.push(`max items: ${req.max}`);
			const boundsStr = bounds.length > 0 ? ` [${bounds.join(", ")}]` : "";
			reqLines.push(`- List output '${req.name}'${desc}${boundsStr}: call tool 'save_output' with name="${req.name}" and value as a JSON array string.`);
		} else {
			const desc = req.description ? ` (${req.description})` : "";
			reqLines.push(`- String output '${req.name}'${desc}: call tool 'save_output' with name="${req.name}" and value=<your_value>.`);
		}
		reqLines.push("</output-requirements>");
		sections.push(reqLines.join("\n"));
	}
	sections.push(`<step-instructions>\n${options.prompt}\n</step-instructions>`);
	const ruleLines = [
		"<rules>",
		"- Perform ONLY the instructions in <step-instructions>.",
		"- Conclude when complete.",
		"- Do NOT anticipate or execute any future steps."
	];
	if (options.instructions) ruleLines.push("- Incorporate and follow the additional instructions in <user-instructions> while performing this step.");
	if (options.outputRequirements && options.outputRequirements.length > 0) ruleLines.push("- Ensure all required outputs in <output-requirements> are produced before concluding.", "- Do not present written outputs to the user as they are technical. Conclude with a brief acknowledgement message.");
	if (options.isResumedStep) ruleLines.push("- Verify existing workspace state before executing to avoid repeating completed work.");
	ruleLines.push("</rules>");
	sections.push(ruleLines.join("\n"));
	return sections.join("\n\n");
}
/**
* Purpose: Formats an automated retry prompt when step output verification fails.
*/
function formatOutputRetryPrompt({ stepIndex, totalSteps, stepName, missingOutputs, attempt }) {
	const lines = [
		`[STEP ${stepIndex + 1} OF ${totalSteps} OUTPUT VERIFICATION FAILED (Attempt ${attempt} of 3)]`,
		"<output-verification-failure>",
		`Step '${stepName}' output verification failed. Missing outputs:`
	];
	for (const missing of missingOutputs) if (missing.type === "file") lines.push(`- File output '${missing.name}': expected non-empty file at '${missing.resolvedPath}'. Please create or write to this file.`);
	else if (missing.type === "list") lines.push(`- List output '${missing.name}': tool 'save_output' was not called with name="${missing.name}" and a valid JSON array. Please call tool 'save_output'.`);
	else lines.push(`- String output '${missing.name}': tool 'save_output' was not called with name="${missing.name}". Please call tool 'save_output'.`);
	lines.push("</output-verification-failure>");
	return lines.join("\n");
}
/**
* Purpose: Parses workflow YAML text and extracts a summary of metadata and parameters if valid.
* Contract:
* - Inputs: target path/identifier string and raw YAML string content.
* - Outputs: WorkflowSummary object if parsing and validation succeed; null otherwise.
* - Throws: None (errors caught and safely returned as null).
*/
function parseWorkflowSummary(target, content) {
	try {
		const raw = parse(content);
		const result = WorkflowFileSchema.safeParse(raw);
		if (!result.success) return null;
		const file = result.data;
		const params = Object.entries(file.args ?? {}).map(([name, arg]) => ({
			name,
			description: arg.description,
			type: arg.type,
			required: arg.required ?? arg.default === void 0,
			default: arg.default !== void 0 ? String(arg.default) : void 0,
			choices: arg.type === "choice" ? arg.choices : void 0
		}));
		return {
			target,
			name: file.name,
			description: file.description,
			params
		};
	} catch {
		return null;
	}
}
/**
* Purpose: Formats a parameter's metadata and description as a Markdown bullet line item.
* Contract:
* - Inputs: parameter name and metadata object with type, choices, default, required, and description.
* - Outputs: Formatted string (e.g. "  - `env` (choice, choices: staging, production, default: \"staging\"): Target tier").
*/
function formatWorkflowParamDescriptor(name, param) {
	const meta = [param.type];
	if (param.choices && param.choices.length > 0) meta.push(`choices: ${param.choices.join(", ")}`);
	if (param.default !== void 0) meta.push(`default: "${param.default}"`);
	if (param.required) meta.push("required");
	return `  - \`${name}\`${` (${meta.join(", ")})`}${param.description ? `: ${param.description}` : ""}`;
}
/**
* Purpose: Formats categorized workflow summaries into user-readable Markdown.
* Contract:
* - Inputs: Array of WorkflowGroup containing group title and WorkflowSummary items.
* - Outputs: Formatted Markdown text.
* - Throws: None.
*/
function formatWorkflowList(groups) {
	const sections = [];
	for (const group of groups) {
		const lines = [`### ${group.title}`];
		if (group.workflows.length === 0) lines.push("*(No workflows found)*");
		else for (const wf of group.workflows) {
			const titlePart = wf.name ? `**${wf.name}** (\`${wf.target}\`)` : `\`${wf.target}\``;
			const descPart = wf.description ? `: ${wf.description}` : "";
			lines.push(`- ${titlePart}${descPart}`);
			if (wf.params.length > 0) for (const param of wf.params) lines.push(formatWorkflowParamDescriptor(param.name, param));
		}
		sections.push(lines.join("\n"));
	}
	return sections.join("\n\n");
}
/**
* Purpose: Formats a diagnostic summary for a validated workflow document and optional resolved arguments.
* Contract:
* - Inputs: targetPath string, doc WorkflowDocument, optional resolvedArgs dictionary.
* - Outputs: Markdown string detailing workflow status, steps, declared arguments, and resolved arguments.
* - Throws: None.
*/
function formatValidationSummary(targetPath, doc, resolvedArgs) {
	const lines = [`### Workflow Validation: \`${targetPath}\``, "- **Status:** Valid"];
	if (doc.name) lines.push(`- **Name:** ${doc.name}`);
	if (doc.title) lines.push(`- **Title:** ${doc.title}`);
	if (doc.description) lines.push(`- **Description:** ${doc.description}`);
	lines.push(`- **Steps:** ${doc.steps.length}`);
	for (let i = 0; i < doc.steps.length; i++) {
		const step = doc.steps[i];
		const gateStr = (step.kind === "prompt" || step.kind === "subagent") && step.gate !== void 0 && (typeof step.gate === "boolean" ? step.gate : step.gate.trim() !== "" && parseBoolean(step.gate) !== false) ? " [gate]" : "";
		lines.push(`  ${i + 1}. [${step.kind}] ${step.name}${gateStr}`);
		if (step.kind === "subagent" && step.output) lines.push(`     - Output: \`${step.output}\``);
		if ((step.kind === "prompt" || step.kind === "subagent") && step.outputs) for (const [outName, outDef] of Object.entries(step.outputs)) {
			const extra = outDef.type === "file" ? `: ${outDef.path}` : outDef.description ? `: ${outDef.description}` : "";
			lines.push(`     - Output: \`${outName}\` (${outDef.type})${extra}`);
		}
	}
	const declaredArgs = Object.entries(doc.args);
	if (declaredArgs.length > 0) {
		lines.push("- **Declared Arguments:**");
		for (const [name, def] of declaredArgs) lines.push(formatWorkflowParamDescriptor(name, def));
	}
	if (resolvedArgs !== void 0) {
		lines.push("- **Resolved Arguments:**");
		for (const [key, val] of Object.entries(resolvedArgs)) lines.push(`  - \`${key}\`: "${val}"`);
	}
	return lines.join("\n");
}
/**
* Purpose: Constructs an ObjectJsonSchema enforcing structured JSON output for a subagent step.
* Contract:
* - Inputs: outputs map and resolvedOutputPaths dictionary mapping file output names to absolute paths.
* - Outputs: ObjectJsonSchema with string properties and required keys matching all declared outputs.
* - Invariant: File outputs become synthetic string parameters requiring the absolute file path.
*/
function buildSubagentOutputSchema(outputs, resolvedOutputPaths) {
	const properties = {};
	const required = [];
	for (const [name, def] of Object.entries(outputs)) {
		required.push(name);
		if (def.type === "string") properties[name] = {
			type: "string",
			description: def.description ?? `Output string value for '${name}'`
		};
		else properties[name] = {
			type: "string",
			description: `Absolute filesystem path of the written file for '${name}'. Must be written to: ${resolvedOutputPaths[name]}`
		};
	}
	return {
		type: "object",
		properties,
		required,
		additionalProperties: false
	};
}
/**
* Purpose: Formats instructions for a subagent step, including structured output requirements when declared.
* Contract:
* - Inputs: interpolated prompt string and optional output requirements array.
* - Outputs: formatted prompt text. Returns raw prompt if no output requirements.
*/
function formatSubagentPrompt({ prompt, outputRequirements }) {
	if (!outputRequirements || outputRequirements.length === 0) return prompt;
	const reqLines = ["<output-requirements>", "This step requires structured outputs adhering to the requested JSON schema:"];
	for (const req of outputRequirements) if (req.type === "file") reqLines.push(`- File output '${req.name}': write the complete file content to '${req.resolvedPath}'. In the returned JSON object, set property '${req.name}' to the exact absolute file path '${req.resolvedPath}'.`);
	else {
		const desc = req.description ? ` (${req.description})` : "";
		reqLines.push(`- String output '${req.name}'${desc}: in the returned JSON object, set property '${req.name}' to the output string value.`);
	}
	reqLines.push("</output-requirements>");
	return `${prompt}\n\n${reqLines.join("\n")}`;
}
// src/requests.ts
/**
* PURPOSE: Pure selection of pending workflow requests from command history.
* ALLOWED: Schema validation and deterministic event folding.
* FORBIDDEN: I/O and framework services.
*/
const commandEnvelope = z.discriminatedUnion("type", [z.object({
	type: z.literal("command/run"),
	data: z.object({
		commandId: z.string(),
		name: z.string(),
		args: z.string().optional()
	})
}), z.object({
	type: z.literal("command/done"),
	data: z.object({
		commandId: z.string(),
		kind: z.enum(["success", "error"])
	})
})]);
const requestPayload = z.discriminatedUnion("action", [z.object({
	action: z.literal("request"),
	runId: z.string(),
	rawInput: z.string()
}), z.object({
	action: z.enum(["init", "request-failed"]),
	runId: z.string()
})]);
/**
* Purpose: Selects the first accepted workflow request in command-arrival order.
* Contract:
* - Inputs: chronological command events, including each request's originating /wf command.
* - Outputs: the next unconsumed request, or undefined while an earlier command validates.
* - Throws / Errors: malformed command payloads are ignored.
*/
function nextWorkflowRequest(events) {
	const commands = /* @__PURE__ */ new Map();
	const requests = /* @__PURE__ */ new Map();
	for (const event of events) {
		if (event.type !== "command/run" && event.type !== "command/done") continue;
		const envelope = commandEnvelope.safeParse(event);
		if (!envelope.success) continue;
		const { type, data: command } = envelope.data;
		if (type === "command/done") {
			if (commands.has(command.commandId)) commands.set(command.commandId, command.kind);
		} else if (command.name === "wf") commands.set(command.commandId, "validating");
		else if (command.name === "wf-event" && command.args !== void 0) {
			let data;
			try {
				data = JSON.parse(command.args);
			} catch {
				continue;
			}
			const payload = requestPayload.safeParse(data);
			if (!payload.success) continue;
			if (payload.data.action === "request") requests.set(payload.data.runId, payload.data);
			else requests.delete(payload.data.runId);
		}
	}
	for (const [runId, status] of commands) {
		if (status === "validating") return void 0;
		if (status === "error") continue;
		const request = requests.get(runId);
		if (request !== void 0) return request;
	}
}
// src/rules.ts
/**
* PURPOSE: Pure workflow validation rules and composite validator.
* ALLOWED: Pure computation, AST traversal, string analysis, schema enforcement.
* FORBIDDEN: No I/O, no filesystem, no runtime state, no agent orchestration.
*/
const OUTPUT_REF_REGEX = /\{\{outputs\.([a-zA-Z0-9_-]+)\}\}/g;
function extractDeclaredOutputs(steps) {
	const map = /* @__PURE__ */ new Map();
	for (let i = 0; i < steps.length; i++) {
		const step = steps[i];
		if (step.kind === "subagent" && step.output && !map.has(step.output)) {
			const outputType = step.foreach !== void 0 ? "list" : "string";
			map.set(step.output, {
				stepIndex: i,
				kind: step.kind,
				type: outputType
			});
		}
		if ((step.kind === "prompt" || step.kind === "subagent") && step.outputs) {
			for (const [name, def] of Object.entries(step.outputs)) if (!map.has(name)) {
				const outputType = step.kind === "subagent" && step.foreach !== void 0 ? "list" : def.type;
				map.set(name, {
					stepIndex: i,
					kind: step.kind,
					type: outputType
				});
			}
		}
	}
	return map;
}
function extractStepStrings(step, options = { includeForeach: true }) {
	const strings = [step.name];
	if (step.if) strings.push(step.if);
	if (step.kind === "prompt" || step.kind === "subagent") {
		strings.push(step.prompt);
		if (typeof step.gate === "string") strings.push(step.gate);
		if (step.kind === "subagent" && step.foreach && options.includeForeach !== false) strings.push(step.foreach);
		if (step.kind === "subagent") {
			if (step.rawSubagent) strings.push(step.rawSubagent);
			if (step.config.provider) strings.push(step.config.provider);
			if (step.config.llmProvider) strings.push(step.config.llmProvider);
			if (step.config.preset) strings.push(step.config.preset);
			if (step.config.model) strings.push(step.config.model);
			if (step.config.thinking) strings.push(step.config.thinking);
		}
		if (step.outputs) {
			for (const def of Object.values(step.outputs)) if (def.type === "file") strings.push(def.path);
		}
	} else strings.push(step.text);
	return strings;
}
/**
* Purpose: Enforces that subagent steps do not declare direct 'list' outputs and foreach subagents only declare 'string' outputs.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of invalid subagent output type errors.
*/
const ruleSubagentOutputTypes = (context) => {
	const errors = [];
	for (let i = 0; i < context.doc.steps.length; i++) {
		const step = context.doc.steps[i];
		if (step.kind !== "subagent" || !step.outputs) continue;
		for (const [name, def] of Object.entries(step.outputs)) if (def.type === "list") errors.push({
			rule: "subagent-output-list-disallowed",
			category: "output",
			message: `Subagent step ${i + 1} ('${step.name}') output '${name}' cannot be of type 'list'. Subagents cannot produce list outputs directly.`,
			stepIndex: i
		});
		else if (step.foreach !== void 0 && def.type === "file") errors.push({
			rule: "foreach-subagent-output-file-disallowed",
			category: "output",
			message: `Subagent step ${i + 1} ('${step.name}') has foreach and cannot declare file output '${name}'. Foreach subagents only support string outputs.`,
			stepIndex: i
		});
	}
	return errors;
};
/**
* Purpose: Enforces that all subagent steps declare at least one output via 'output' or 'outputs'.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of subagent output missing errors.
*/
const ruleSubagentOutputRequired = (context) => {
	const errors = [];
	for (let i = 0; i < context.doc.steps.length; i++) {
		const step = context.doc.steps[i];
		if (step.kind === "subagent") {
			if (!(Boolean(step.output?.trim()) || step.outputs !== void 0 && Object.keys(step.outputs).length > 0)) errors.push({
				rule: "subagent-output-required",
				category: "output",
				message: `Subagent step ${i + 1} ('${step.name}') must declare at least one output via 'output' or 'outputs'.`,
				stepIndex: i
			});
		}
	}
	return errors;
};
/**
* Purpose: Enforces that all output names across all steps in the document are globally unique.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of duplicate output name errors.
*/
const ruleDuplicateOutputNames = (context) => {
	const errors = [];
	const seen = /* @__PURE__ */ new Set();
	for (let i = 0; i < context.doc.steps.length; i++) {
		const step = context.doc.steps[i];
		if (step.kind === "subagent" && step.output) {
			if (seen.has(step.output)) errors.push({
				rule: "duplicate-output-name",
				category: "output",
				message: `Duplicate output name '${step.output}' declared at step ${i + 1}. Output names must be globally unique.`,
				stepIndex: i
			});
			else seen.add(step.output);
		}
		if (step.kind === "prompt" || step.kind === "subagent") {
			if (step.outputs) for (const name of Object.keys(step.outputs)) if (seen.has(name)) errors.push({
				rule: "duplicate-output-name",
				category: "output",
				message: `Duplicate output name '${name}' declared at step ${i + 1}. Output names must be globally unique.`,
				stepIndex: i
			});
			else seen.add(name);
		}
	}
	return errors;
};
/**
* Purpose: Ensures workflow document name and title do not reference outputs before steps execute.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of workflow name and title output reference errors.
*/
const ruleWorkflowNameOutputReferences = (context) => {
	const errors = [];
	const seenRefs = /* @__PURE__ */ new Set();
	const checkOutputRefs = (text, field) => {
		const matches = text.matchAll(OUTPUT_REF_REGEX);
		for (const match of matches) {
			const refName = match[1];
			const key = `${field}:${refName}`;
			if (seenRefs.has(key)) continue;
			seenRefs.add(key);
			errors.push({
				rule: "workflow-name-output",
				category: "output",
				message: `Output '{{outputs.${refName}}}' referenced in workflow ${field} before any step execution.`
			});
		}
	};
	if (context.doc.name) checkOutputRefs(context.doc.name, "name");
	if (context.doc.title) checkOutputRefs(context.doc.title, "title");
	return errors;
};
/**
* Purpose: Validates that step output references point to declared outputs and are not forward references.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of unknown and forward output reference errors.
*/
const ruleStepOutputReferences = (context) => {
	const errors = [];
	const declaredMap = extractDeclaredOutputs(context.doc.steps);
	for (let i = 0; i < context.doc.steps.length; i++) {
		const stringsToCheck = extractStepStrings(context.doc.steps[i], { includeForeach: false });
		const seenRefs = /* @__PURE__ */ new Set();
		for (const str of stringsToCheck) {
			const matches = str.matchAll(OUTPUT_REF_REGEX);
			for (const match of matches) {
				const refName = match[1];
				if (seenRefs.has(refName)) continue;
				seenRefs.add(refName);
				const declared = declaredMap.get(refName);
				if (declared === void 0) errors.push({
					rule: "unknown-output",
					category: "output",
					message: `Unknown output '{{outputs.${refName}}}' referenced at step ${i + 1}.`,
					stepIndex: i
				});
				else if (declared.stepIndex >= i) errors.push({
					rule: "forward-output-reference",
					category: "output",
					message: `Output '{{outputs.${refName}}}' referenced at step ${i + 1} before it is declared at step ${declared.stepIndex + 1}.`,
					stepIndex: i
				});
			}
		}
	}
	return errors;
};
/**
* Purpose: Enforces that subagent steps do not depend on outputs produced by earlier subagent steps.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of subagent dependency errors.
*/
const ruleSubagentDependencies = (context) => {
	const errors = [];
	const declaredMap = extractDeclaredOutputs(context.doc.steps);
	for (let i = 0; i < context.doc.steps.length; i++) {
		const step = context.doc.steps[i];
		if (step.kind !== "subagent") continue;
		const stringsToCheck = extractStepStrings(step);
		const seenRefs = /* @__PURE__ */ new Set();
		for (const str of stringsToCheck) {
			const matches = str.matchAll(OUTPUT_REF_REGEX);
			for (const match of matches) {
				const refName = match[1];
				if (seenRefs.has(refName)) continue;
				seenRefs.add(refName);
				const declared = declaredMap.get(refName);
				if (declared && declared.stepIndex < i && declared.kind === "subagent") errors.push({
					rule: "subagent-dependency",
					category: "output",
					message: `Subagent step ${i + 1} ('${step.name}') cannot depend on output '{{outputs.${refName}}}' produced by subagent step ${declared.stepIndex + 1}. Subagents execute concurrently and cannot depend on each other.`,
					stepIndex: i
				});
			}
		}
	}
	return errors;
};
/**
* Purpose: Ensures that every declared output is referenced at least once in subsequent workflow steps.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of unused output errors.
*/
const ruleUnusedOutputs = (context) => {
	const errors = [];
	const declaredMap = extractDeclaredOutputs(context.doc.steps);
	const usedOutputs = /* @__PURE__ */ new Set();
	for (let i = 0; i < context.doc.steps.length; i++) {
		const stringsToCheck = extractStepStrings(context.doc.steps[i]);
		for (const str of stringsToCheck) {
			const matches = str.matchAll(OUTPUT_REF_REGEX);
			for (const match of matches) usedOutputs.add(match[1]);
		}
	}
	for (const [name, { stepIndex }] of declaredMap) if (!usedOutputs.has(name)) errors.push({
		rule: "unused-output",
		category: "output",
		message: `Output '${name}' declared at step ${stepIndex + 1} is never used in the workflow. All outputs must be used at least once.`,
		stepIndex
	});
	return errors;
};
/**
* Purpose: Validates that all {{args.<name>}} placeholders across doc name and steps can be resolved.
* Contract:
* - Inputs: WorkflowValidationContext with doc and optional resolved args.
* - Outputs: readonly array of template argument interpolation or declaration errors.
*/
const ruleTemplateArgs = (context) => {
	const errors = [];
	const declaredAndDerivedArgs = new Set(Object.keys(context.doc.args));
	for (const def of Object.values(context.doc.args)) if (def.type === "choice") {
		const mapping = def.mapping ?? def.mappings;
		if (mapping && !isFlatChoiceMapping(mapping)) for (const derivedKey of Object.keys(mapping)) declaredAndDerivedArgs.add(derivedKey);
	}
	const seenMissing = /* @__PURE__ */ new Set();
	const check = (str, stepIndex) => {
		if (context.args !== void 0) try {
			interpolateTemplate(str, context.args);
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			errors.push({
				rule: "template-args",
				category: "template",
				message,
				...stepIndex !== void 0 ? { stepIndex } : {}
			});
		}
		else {
			const matches = str.matchAll(/\{\{args\.([a-zA-Z0-9_-]+)\}\}/g);
			for (const match of matches) {
				const argName = match[1];
				const key = `${stepIndex ?? "doc"}:${argName}`;
				if (!declaredAndDerivedArgs.has(argName) && !seenMissing.has(key)) {
					seenMissing.add(key);
					errors.push({
						rule: "template-args",
						category: "template",
						message: `Unresolved workflow argument: {{args.${argName}}} (not declared in workflow 'args')`,
						...stepIndex !== void 0 ? { stepIndex } : {}
					});
				}
			}
		}
	};
	if (context.doc.name) check(context.doc.name);
	if (context.doc.title) check(context.doc.title);
	for (let i = 0; i < context.doc.steps.length; i++) {
		const step = context.doc.steps[i];
		const uniqueStrings = new Set(extractStepStrings(step));
		for (const str of uniqueStrings) check(str, i);
	}
	return errors;
};
/**
* Purpose: Enforces that 'foreach' on a subagent references a valid declared output of type 'list'.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of foreach validation errors.
*/
const ruleForeachOutputReferences = (context) => {
	const errors = [];
	const declaredMap = extractDeclaredOutputs(context.doc.steps);
	for (let i = 0; i < context.doc.steps.length; i++) {
		const step = context.doc.steps[i];
		if (step.kind !== "subagent" || !step.foreach) continue;
		const match = step.foreach.match(/^\{\{outputs\.([a-zA-Z0-9_-]+)\}\}$/);
		if (!match) {
			errors.push({
				rule: "foreach-invalid-expression",
				category: "output",
				message: `Subagent step ${i + 1} ('${step.name}') has invalid foreach expression '${step.foreach}'. Must be '{{outputs.<name>}}'.`,
				stepIndex: i
			});
			continue;
		}
		const refName = match[1];
		const declared = declaredMap.get(refName);
		if (declared === void 0) errors.push({
			rule: "unknown-output",
			category: "output",
			message: `Subagent step ${i + 1} ('${step.name}') foreach references unknown output '{{outputs.${refName}}}'.`,
			stepIndex: i
		});
		else if (declared.stepIndex >= i) errors.push({
			rule: "forward-output-reference",
			category: "output",
			message: `Subagent step ${i + 1} ('${step.name}') foreach references output '{{outputs.${refName}}}' before it is declared at step ${declared.stepIndex + 1}.`,
			stepIndex: i
		});
		else if (declared.type !== "list") errors.push({
			rule: "foreach-non-list-output",
			category: "output",
			message: `Subagent step ${i + 1} ('${step.name}') foreach references output '{{outputs.${refName}}}' which is of type '${declared.type}', expected 'list'.`,
			stepIndex: i
		});
	}
	return errors;
};
/**
* Purpose: Validates exhaustiveness and unknown choice keys for a choice mapping entry.
*/
function validateChoiceMappingEntries(choices, choiceMap, argName, derivedKey) {
	const errors = [];
	const contextLabel = derivedKey ? `Argument '${argName}' mapping for '${derivedKey}'` : `Argument '${argName}' mapping`;
	for (const choice of choices) if (!Object.hasOwn(choiceMap, choice)) errors.push({
		rule: "choice-mapping-non-exhaustive",
		category: "template",
		message: `${contextLabel} is missing choice '${choice}'. All choices must be mapped.`
	});
	for (const mappedKey of Object.keys(choiceMap)) if (!choices.includes(mappedKey)) errors.push({
		rule: "choice-mapping-unknown-choice",
		category: "template",
		message: `${contextLabel} references unknown choice '${mappedKey}'. Allowed choices: ${choices.join(", ")}.`
	});
	return errors;
}
/**
* Purpose: Enforces that choice argument mapping definitions are exhaustive, reference valid choices, and do not collide.
* Contract:
* - Inputs: WorkflowValidationContext with doc.
* - Outputs: readonly array of choice mapping validation errors.
*/
const ruleChoiceMapping = (context) => {
	const errors = [];
	const seenDerived = /* @__PURE__ */ new Set();
	const topLevelArgNames = new Set(Object.keys(context.doc.args));
	for (const [argName, def] of Object.entries(context.doc.args)) {
		if (def.type !== "choice") continue;
		const mapping = def.mapping ?? def.mappings;
		if (!mapping) continue;
		if (Object.keys(mapping).length === 0) {
			errors.push({
				rule: "choice-mapping-empty",
				category: "template",
				message: `Argument '${argName}' mapping cannot be empty.`
			});
			continue;
		}
		if (isFlatChoiceMapping(mapping)) errors.push(...validateChoiceMappingEntries(def.choices, mapping, argName));
		else for (const [derivedKey, choiceMap] of Object.entries(mapping)) {
			if (topLevelArgNames.has(derivedKey)) errors.push({
				rule: "choice-mapping-collision",
				category: "template",
				message: `Derived argument '${derivedKey}' in argument '${argName}' mapping collides with top-level argument '${derivedKey}'.`
			});
			else if (seenDerived.has(derivedKey)) errors.push({
				rule: "choice-mapping-duplicate",
				category: "template",
				message: `Derived argument '${derivedKey}' in argument '${argName}' mapping is already defined in another choice mapping.`
			});
			else seenDerived.add(derivedKey);
			if (Object.keys(choiceMap).length === 0) {
				errors.push({
					rule: "choice-mapping-empty",
					category: "template",
					message: `Argument '${argName}' mapping for '${derivedKey}' cannot be empty.`
				});
				continue;
			}
			errors.push(...validateChoiceMappingEntries(def.choices, choiceMap, argName, derivedKey));
		}
	}
	return errors;
};
const WORKFLOW_RULES = [
	ruleSubagentOutputRequired,
	ruleSubagentOutputTypes,
	ruleDuplicateOutputNames,
	ruleWorkflowNameOutputReferences,
	ruleStepOutputReferences,
	ruleSubagentDependencies,
	ruleForeachOutputReferences,
	ruleUnusedOutputs,
	ruleTemplateArgs,
	ruleChoiceMapping
];
/**
* Purpose: Executes a set of workflow validation rules against a document and arguments context.
* Contract:
* - Inputs: WorkflowValidationContext.
* - Outputs: readonly array of all collected validation errors.
*/
function validateWorkflow(context) {
	return WORKFLOW_RULES.flatMap((rule) => rule(context));
}
/**
* Purpose: Formats an array of validation errors into a human-readable diagnostic message.
* Contract:
* - Inputs: workflow target path and array of validation errors.
* - Outputs: formatted error string.
*/
function formatValidationErrors(targetPath, errors) {
	if (errors.length === 0) return "";
	if (errors.length === 1) return `${errors[0].category === "template" ? "Template" : "Output"} validation error in workflow '${targetPath}': ${errors[0].message}`;
	return `Validation errors in workflow '${targetPath}':\n${errors.map((e) => `- ${e.message}`).join("\n")}`;
}
// src/transitions.ts
/**
* PURPOSE: Pure state machine transition functions for workflow execution.
* ALLOWED: Pure computation, state progression, and declarative side-effect generation.
* FORBIDDEN: No I/O, no filesystem, no timer/date manipulation, no agent side effects.
*/
function assertNever(value, label) {
	throw new TypeError(`Unhandled ${label}: ${JSON.stringify(value)}`);
}
/**
* Computes the next state and declarative side effect for the workflow.
* CONTRACT:
* - Input: TransitionParams containing doc, invocation, state, and optional instructions.
* - Output: TransitionResult containing immutable nextState and declarative effect.
* - Invariant: Pure and deterministic. Does not mutate the input state.
*/
function computeStepTransition({ doc, invocation, state, instructions, outputs, resolvedOutputPaths = {} }) {
	if (state.stepIndex >= doc.steps.length) return {
		nextState: {
			...state,
			status: "completed"
		},
		effect: {
			type: "complete",
			totalSteps: doc.steps.length
		}
	};
	const effectiveOutputs = outputs ?? state.outputs;
	const hasOutputs = effectiveOutputs !== void 0 && Object.keys(effectiveOutputs).length > 0;
	const step = doc.steps[state.stepIndex];
	const resolvedArgs = invocation.resolvedArgs;
	const workflowName = doc.name ? interpolateTemplate(doc.name, resolvedArgs) : void 0;
	const stepName = interpolateTemplate(step.name, resolvedArgs, effectiveOutputs);
	const stepLabel = `Step ${state.stepIndex + 1} of ${doc.steps.length}: ${stepName}`;
	if (step.if && !evaluateStepCondition(step.if, resolvedArgs, effectiveOutputs)) return {
		nextState: {
			...state,
			stepIndex: state.stepIndex + 1,
			...hasOutputs ? { outputs: effectiveOutputs } : {}
		},
		effect: {
			type: "skip",
			stepIndex: state.stepIndex,
			stepLabel
		}
	};
	const isResumedStep = state.status === "aborted" || state.status === "paused" && state.pauseReason === "interrupted";
	switch (step.kind) {
		case "prompt": {
			const interpolatedPrompt = interpolateTemplate(step.prompt, resolvedArgs, effectiveOutputs);
			const interpolatedGate = resolveGate(step.gate, resolvedArgs, effectiveOutputs, stepName);
			if (step.isSoloGate && interpolatedGate === void 0) return {
				nextState: {
					...state,
					stepIndex: state.stepIndex + 1,
					status: "running",
					...hasOutputs ? { outputs: effectiveOutputs } : {}
				},
				effect: {
					type: "skip",
					stepIndex: state.stepIndex,
					stepLabel
				}
			};
			const outputRequirements = step.outputs ? Object.entries(step.outputs).map(([name, def]) => ({
				name,
				type: def.type,
				...def.type === "file" && resolvedOutputPaths?.[name] ? { resolvedPath: resolvedOutputPaths[name] } : {},
				...def.type !== "file" && def.description ? { description: def.description } : {},
				...def.type === "list" && def.min !== void 0 ? { min: def.min } : {},
				...def.type === "list" && def.max !== void 0 ? { max: def.max } : {}
			})) : void 0;
			return {
				nextState: {
					stepIndex: state.stepIndex + 1,
					status: "running",
					...hasOutputs ? { outputs: effectiveOutputs } : {}
				},
				effect: {
					type: "prompt",
					promptText: formatStepPrompt({
						stepIndex: state.stepIndex,
						totalSteps: doc.steps.length,
						stepName,
						workflowName,
						prompt: interpolatedPrompt,
						isResumedStep,
						instructions,
						outputRequirements
					}),
					stepLabel,
					gate: interpolatedGate,
					...step.outputs ? { outputs: step.outputs } : {}
				}
			};
		}
		case "subagent": {
			const interpolatedPrompt = interpolateTemplate(step.prompt, resolvedArgs, effectiveOutputs);
			const interpolatedGate = resolveGate(step.gate, resolvedArgs, effectiveOutputs, stepName);
			const hasStepOutputs = step.outputs !== void 0 && Object.keys(step.outputs).length > 0;
			const outputRequirements = hasStepOutputs ? Object.entries(step.outputs).map(([name, def]) => ({
				name,
				type: def.type,
				...def.type === "file" && resolvedOutputPaths?.[name] ? { resolvedPath: resolvedOutputPaths[name] } : {},
				...def.type === "string" && def.description ? { description: def.description } : {}
			})) : void 0;
			const outputSchema = hasStepOutputs ? buildSubagentOutputSchema(step.outputs, resolvedOutputPaths) : void 0;
			const promptText = formatSubagentPrompt({
				prompt: interpolatedPrompt,
				outputRequirements
			});
			const interpolatedConfig = interpolateSubagentConfig((() => {
				if (step.rawSubagent) return normalizeSubagentConfig(parseSubagentShorthand(interpolateTemplate(step.rawSubagent, resolvedArgs, effectiveOutputs)));
				return step.config;
			})(), resolvedArgs, effectiveOutputs);
			return {
				nextState: {
					stepIndex: state.stepIndex + 1,
					status: "running",
					...hasOutputs ? { outputs: effectiveOutputs } : {}
				},
				effect: {
					type: "subagent",
					promptText,
					stepLabel,
					config: interpolatedConfig,
					...step.foreach ? { foreach: step.foreach } : {},
					gate: interpolatedGate,
					...step.outputs ? { outputs: step.outputs } : {},
					...step.output ? { output: step.output } : {},
					...outputSchema ? { outputSchema } : {},
					...hasStepOutputs && resolvedOutputPaths ? { resolvedOutputPaths } : {}
				}
			};
		}
		case "print": {
			const interpolatedText = interpolateTemplate(step.text, resolvedArgs, effectiveOutputs);
			return {
				nextState: {
					stepIndex: state.stepIndex + 1,
					status: "running",
					...hasOutputs ? { outputs: effectiveOutputs } : {}
				},
				effect: {
					type: "print",
					text: interpolatedText,
					stepLabel
				}
			};
		}
		default: return assertNever(step, "workflow step");
	}
}
/**
* Computes a state transition into the paused state at a gate checkpoint.
* CONTRACT:
* - Input: state, gate criteria description, stepLabel.
* - Output: TransitionResult with status 'paused' and a 'gate_pause' effect.
*/
function applyGatePause(state, gate, stepLabel) {
	return {
		nextState: {
			...state,
			status: "paused",
			pauseReason: "gate"
		},
		effect: {
			type: "gate_pause",
			gate,
			stepLabel
		}
	};
}
/**
* Computes a state transition into the paused state when a step is interrupted.
* CONTRACT:
* - Input: state, stepLabel.
* - Output: TransitionResult with status 'paused', pauseReason 'interrupted', and a 'step_pause' effect.
*/
function applyStepPause(state, stepLabel) {
	return {
		nextState: {
			...state,
			status: "paused",
			pauseReason: "interrupted"
		},
		effect: {
			type: "step_pause",
			stepIndex: state.stepIndex,
			stepLabel
		}
	};
}
/**
* Computes a state transition into the aborted state upon cancellation.
* CONTRACT:
* - Input: state, totalSteps, isAfter flag.
* - Output: TransitionResult with status 'aborted' and an 'abort' effect.
*/
function applyAbort(state, totalSteps, isAfter) {
	return {
		nextState: {
			...state,
			status: "aborted"
		},
		effect: {
			type: "abort",
			stepIndex: state.stepIndex,
			totalSteps,
			isAfter
		}
	};
}
// src/runner.ts
/**
* PURPOSE: Stateless workflow execution loop and orchestrator.
* ALLOWED: Interpreting pure transitions, coordinating steps via WorkflowEffectContext, abort handling.
* FORBIDDEN: Direct command registration, direct filesystem access, Cordis runtime coupling.
*/
const executingSessions = /* @__PURE__ */ new Set();
/**
* Purpose: Validates and durably accepts a workflow command without retaining its YAML.
* Contract:
* - Inputs: command input, effects, and the originating /wf command ID.
* - Outputs: immediate validation diagnostics or a queued acknowledgement.
* - Throws / Errors: unexpected event-write failures propagate.
*/
async function requestWorkflow(rawInput, effects, runId) {
	const validated = await validateWorkflowInvocation(rawInput, effects, runId);
	if (validated.kind === "error") return validated;
	effects.emit({
		action: "request",
		rawInput,
		runId
	});
	return {
		kind: "success",
		text: "Workflow queued"
	};
}
/**
* Purpose: Drains accepted requests after the preceding workflow finishes cleanup.
* Contract:
* - Inputs: effects for a live session whose command lifecycle is recorded.
* - Outputs: requests execute FIFO; running or paused workflows keep requests pending.
* - Throws / Errors: unexpected event-write failures propagate; validation failures are recorded.
*/
async function drainWorkflowRequests(effects) {
	if (executingSessions.has(effects.sessionId)) return;
	executingSessions.add(effects.sessionId);
	try {
		while (true) {
			const events = effects.snapshotEvents();
			const active = foldWorkflowState(events);
			if (active !== null && (active.state.status === "running" || active.state.status === "paused")) return;
			const request = nextWorkflowRequest(events);
			if (request === void 0) return;
			const startupAbortController = new AbortController();
			const cleanupStartupAbort = effects.watchAbort(startupAbortController);
			let validated;
			try {
				await effects.whenIdle();
				validated = await validateWorkflowInvocation(request.rawInput, effects, request.runId);
			} catch (error) {
				validated = {
					kind: "error",
					text: extractErrorMessage(error)
				};
			} finally {
				cleanupStartupAbort();
			}
			if (validated.kind === "error") {
				effects.emit({
					action: "request-failed",
					runId: request.runId
				});
				effects.emit({
					action: "step",
					id: `wf-request-${request.runId}-failed`,
					stepIndex: 0,
					label: `Queued workflow failed: ${validated.text}`,
					kind: "error",
					runId: request.runId
				});
			} else await executeValidatedWorkflowDirect(validated, effects, startupAbortController.signal);
		}
	} finally {
		executingSessions.delete(effects.sessionId);
	}
}
/**
* Purpose: Wakes pending workflows and reports unexpected background failures.
* Contract:
* - Inputs: effects for the session whose admission or execution just settled.
* - Outputs: starts at most one drain; failures are logged.
* - Throws / Errors: asynchronous errors are reported through logInfo.
*/
function startPendingWorkflows(effects) {
	drainWorkflowRequests(effects).catch((error) => {
		effects.logInfo(`Workflow queue failed: ${extractErrorMessage(error)}`);
	});
}
async function withWorkflowExecution(effects, execute) {
	if (executingSessions.has(effects.sessionId)) return {
		kind: "error",
		text: "A workflow is already executing in this session"
	};
	executingSessions.add(effects.sessionId);
	try {
		return await execute();
	} finally {
		executingSessions.delete(effects.sessionId);
		startPendingWorkflows(effects);
	}
}
/**
* Handles workflow abortion by computing aborted transition and emitting state.
*/
function handleAbort(effects, state, stepIndex, totalSteps, runId) {
	effects.emit({
		action: "state",
		...applyAbort(state, totalSteps, false).nextState,
		runId
	});
	return {
		kind: "error",
		text: `Workflow aborted at step ${stepIndex + 1}/${totalSteps}`
	};
}
/**
* Checks whether an abort signal was triggered specifically to pause the workflow.
*/
function isPauseSignal(signal) {
	return signal.reason?.kind === "pause";
}
/**
* Handles workflow pause (e.g. user interrupted via Stop Generating) by computing paused transition and emitting state.
*/
function handlePause(effects, state, stepIndex, stepLabel, totalSteps, runId) {
	const pauseTransition = applyStepPause(state, stepLabel);
	effects.emit({
		action: "state",
		...pauseTransition.nextState,
		runId
	});
	return {
		kind: "success",
		text: `Workflow paused at step ${stepIndex + 1}/${totalSteps}. Resume with /wf-resume`
	};
}
/**
* Handles workflow termination (either pause on user stop or hard abort) by computing transition and emitting state.
*/
function handleTermination(signal, effects, state, stepIndex, stepLabel, totalSteps, runId) {
	if (isPauseSignal(signal)) return handlePause(effects, state, stepIndex, stepLabel, totalSteps, runId);
	return handleAbort(effects, state, stepIndex, totalSteps, runId);
}
/**
* Emits completion state and returns success result.
*/
function completeWorkflow(effects, totalSteps, outputs, runId) {
	const hasOutputs = outputs !== void 0 && Object.keys(outputs).length > 0;
	effects.emit({
		action: "state",
		stepIndex: totalSteps,
		status: "completed",
		...hasOutputs ? { outputs } : {},
		runId
	});
	return {
		kind: "success",
		text: `Completed workflow (${totalSteps} steps)`
	};
}
/**
* Safely extracts error message string from unknown error.
*/
function extractErrorMessage(err) {
	return (err instanceof Error ? err.message : String(err)) || "Unknown error";
}
/**
* Emits aborted state, logs error, and returns CommandErrorResult on unhandled execution failure.
*/
function handleExecutionFailure(effects, state, action, err, totalSteps, runId) {
	const message = extractErrorMessage(err);
	const failedStepIndex = Math.min(state.stepIndex, totalSteps - 1);
	const displayStep = failedStepIndex + 1;
	const { pauseReason: _pauseReason, ...cleanState } = state;
	effects.emit({
		action: "state",
		...cleanState,
		stepIndex: failedStepIndex,
		status: "aborted",
		error: message,
		runId
	});
	effects.logInfo(`Workflow ${action} failed at step ${displayStep}/${totalSteps}: ${message}`);
	return {
		kind: "error",
		text: `Workflow ${action} failed at step ${displayStep}/${totalSteps}: ${message}`
	};
}
/**
* Type predicate ensuring an unknown value is a non-null, non-array object.
*/
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/**
* Detects whether an error indicates Cordis context inactivation during fiber unload.
*/
function isInactiveContextError(err) {
	if (isRecord(err) && err.code === "INACTIVE_EFFECT") return true;
	return extractErrorMessage(err).includes("inactive context");
}
/**
* Detects whether an error represents a tool, subagent, or user-initiated cancellation.
*/
function isAbortError(err) {
	if (!err) return false;
	if (err instanceof Error && err.name === "AbortError") return true;
	if (isRecord(err)) {
		const code = err.code;
		return code === "ABORTED" || code === "TOOL_ABORTED" || code === "TOOL_ABORTED_BEFORE_DISPATCH";
	}
	return false;
}
/**
* Resolves declared file output paths against template arguments and workflow effect context.
*/
function resolveStepOutputFilePaths(outputsDef, args, currentOutputs, effects) {
	const resolved = {};
	if (!outputsDef) return resolved;
	for (const [name, def] of Object.entries(outputsDef)) if (def.type === "file") {
		const interpolatedPath = interpolateTemplate(def.path, args, currentOutputs);
		resolved[name] = effects.resolveOutputPath(interpolatedPath, def.base);
	}
	return resolved;
}
/**
* Unifies error classification, pause handling, abort handling, and failure delegation during workflow execution.
*/
function handleWorkflowExecutionError({ effects, state, doc, signal, err, action, runId }) {
	const currentIdx = Math.min(state.stepIndex, doc.steps.length - 1);
	const stepName = doc.steps[currentIdx].name;
	if (signal.aborted || isAbortError(err)) return handleTermination(signal, effects, state, currentIdx, stepName, doc.steps.length, runId);
	if (isInactiveContextError(err)) return handlePause(effects, state, currentIdx, stepName, doc.steps.length, runId);
	return handleExecutionFailure(effects, state, action, err, doc.steps.length, runId);
}
/**
* Validates session ID and awaits agent idle state before workflow resumption or discarding.
*/
async function ensureIdleSession(effects, action) {
	if (!effects.sessionId) return {
		kind: "error",
		text: `Workflow ${action} failed: agent session ID is required`
	};
	try {
		await effects.whenIdle();
	} catch (err) {
		const message = extractErrorMessage(err);
		effects.logInfo(`Workflow ${action} failed: ${message}`);
		return {
			kind: "error",
			text: `Workflow ${action} failed: ${message}`
		};
	}
}
/**
* Runs a validation step and catches errors into a formatted CommandErrorResult.
*/
function runValidationStep(fn, prefix, targetPath) {
	try {
		return { result: fn() };
	} catch (err) {
		return {
			kind: "error",
			text: `${prefix} '${targetPath}': ${extractErrorMessage(err)}`
		};
	}
}
/**
* Drives sequential workflow step execution, interpreting pure state machine transitions.
* CONTRACT:
* - Input: effects, doc, invocation, initial state, optional signal, and instructions.
* - Output: Promise resolving to CommandResult (success, gate pause, or abort error).
*/
async function runWorkflowSteps({ effects, doc, invocation, stateRef, signal, instructions }) {
	const steps = doc.steps;
	const runId = invocation.runId;
	const initialState = stateRef.current;
	let state = initialState;
	const outputs = { ...initialState.outputs };
	let pendingInstructions = instructions;
	if (steps.some((s) => (s.kind === "prompt" || s.kind === "subagent") && s.outputs !== void 0 && Object.values(s.outputs).some((o) => o.type === "file" && o.base === "scratch"))) await effects.ensureScratchDirectory();
	while (state.stepIndex < steps.length) {
		const currentStepIndex = state.stepIndex;
		if (signal.aborted) return handleTermination(signal, effects, stateRef.current, currentStepIndex, steps[currentStepIndex].name, steps.length, runId);
		const step = steps[currentStepIndex];
		if (step.kind === "subagent") {
			let waveEnd = currentStepIndex;
			while (waveEnd < steps.length) {
				const s = steps[waveEnd];
				if (s.kind !== "subagent") break;
				if (resolveGate(s.gate, invocation.resolvedArgs, outputs, s.name) !== void 0) {
					waveEnd++;
					break;
				}
				waveEnd++;
			}
			const activeWaveSteps = [];
			for (let idx = currentStepIndex; idx < waveEnd; idx++) {
				const waveStep = steps[idx];
				if (waveStep.foreach !== void 0) {
					const stepOutputPaths = resolveStepOutputFilePaths(waveStep.outputs, invocation.resolvedArgs, outputs, effects);
					const transition = computeStepTransition({
						doc,
						invocation,
						state: {
							...state,
							stepIndex: idx
						},
						instructions: pendingInstructions,
						outputs,
						resolvedOutputPaths: stepOutputPaths
					});
					if (transition.effect.type === "skip") continue;
					const listName = waveStep.foreach.slice(10, -2);
					const rawVal = outputs[listName];
					if (!Array.isArray(rawVal)) return handleExecutionFailure(effects, stateRef.current, "execution", /* @__PURE__ */ new Error(`Step ${idx + 1} foreach output '${listName}' is missing or not an array`), steps.length, runId);
					const listItems = rawVal;
					if (listItems.length === 0) {
						if (waveStep.output !== void 0) {
							effects.recordOutput(idx, waveStep.output, "[]", "list", void 0, runId);
							outputs[waveStep.output] = [];
						}
						if (waveStep.outputs !== void 0) for (const name of Object.keys(waveStep.outputs)) {
							effects.recordOutput(idx, name, "[]", "list", void 0, runId);
							outputs[name] = [];
						}
						continue;
					}
					const baseSubagentEffect = transition.effect;
					for (let itemIdx = 0; itemIdx < listItems.length; itemIdx++) {
						const itemVal = listItems[itemIdx];
						const itemPromptText = interpolateTemplate(baseSubagentEffect.promptText, invocation.resolvedArgs, outputs, { item: itemVal });
						const itemLabel = `Step ${idx + 1} (${itemIdx + 1}/${listItems.length}): ${waveStep.name} [${itemVal}]`;
						const subagentEffect = {
							...baseSubagentEffect,
							promptText: itemPromptText,
							stepLabel: itemLabel
						};
						activeWaveSteps.push({
							stepIndex: idx,
							itemIndex: itemIdx,
							totalItems: listItems.length,
							step: waveStep,
							effect: subagentEffect,
							resolvedOutputPaths: stepOutputPaths
						});
					}
				} else {
					const stepOutputPaths = resolveStepOutputFilePaths(waveStep.outputs, invocation.resolvedArgs, outputs, effects);
					const transition = computeStepTransition({
						doc,
						invocation,
						state: {
							...state,
							stepIndex: idx
						},
						instructions: pendingInstructions,
						outputs,
						resolvedOutputPaths: stepOutputPaths
					});
					if (transition.effect.type === "skip") continue;
					const subagentEffect = transition.effect;
					activeWaveSteps.push({
						stepIndex: idx,
						step: waveStep,
						effect: subagentEffect,
						resolvedOutputPaths: stepOutputPaths
					});
				}
			}
			if (activeWaveSteps.length === 0) {
				state = {
					...state,
					stepIndex: waveEnd,
					...Object.keys(outputs).length > 0 ? { outputs: { ...outputs } } : {}
				};
				stateRef.current = state;
				if (state.stepIndex < steps.length) effects.emit({
					action: "state",
					...state,
					runId
				});
				continue;
			}
			for (const item of activeWaveSteps) {
				const stepId = item.itemIndex !== void 0 ? `wf-step-${runId}-${item.stepIndex}-${item.itemIndex}` : `wf-step-${runId}-${item.stepIndex}`;
				effects.emit({
					action: "step",
					id: stepId,
					stepIndex: item.stepIndex,
					label: item.effect.stepLabel,
					kind: "success",
					runId
				});
			}
			const waveAbortController = new AbortController();
			const waveSignal = AbortSignal.any([signal, waveAbortController.signal]);
			let waveResults;
			let failingStepIndex = activeWaveSteps[0].stepIndex;
			try {
				waveResults = await Promise.all(activeWaveSteps.map(async (item) => {
					try {
						const subagentResult = await effects.dispatchSubagent(item.effect, waveSignal);
						return {
							...item,
							subagentResult
						};
					} catch (err) {
						if (!waveAbortController.signal.aborted) failingStepIndex = item.stepIndex;
						waveAbortController.abort({ kind: "error" });
						throw err;
					}
				}));
			} catch (err) {
				return handleWorkflowExecutionError({
					effects,
					state: {
						...stateRef.current,
						stepIndex: failingStepIndex
					},
					doc,
					signal,
					err,
					action: "execution",
					runId
				});
			}
			if (signal.aborted) {
				const firstActive = activeWaveSteps[0];
				return handleTermination(signal, effects, stateRef.current, firstActive.stepIndex, firstActive.step.name, steps.length, runId);
			}
			const processedStepIndices = /* @__PURE__ */ new Set();
			for (const item of activeWaveSteps) {
				if (processedStepIndices.has(item.stepIndex)) continue;
				processedStepIndices.add(item.stepIndex);
				const stepItems = waveResults.filter((r) => r.stepIndex === item.stepIndex);
				if (item.step.foreach !== void 0) {
					if (item.step.output) {
						const collected = stepItems.map((r) => r.subagentResult.outputText);
						effects.recordOutput(item.stepIndex, item.step.output, JSON.stringify(collected), "list", void 0, runId);
						outputs[item.step.output] = collected;
					} else if (item.step.outputs !== void 0) for (const name of Object.keys(item.step.outputs)) {
						const collectedValues = [];
						for (const r of stepItems) {
							if (!isRecord(r.subagentResult.structured)) return handleExecutionFailure(effects, {
								...stateRef.current,
								stepIndex: item.stepIndex
							}, "execution", /* @__PURE__ */ new Error(`Step ${item.stepIndex + 1} subagent failed to produce required structured outputs`), steps.length, runId);
							const val = r.subagentResult.structured[name];
							if (typeof val !== "string" || val.length === 0) return handleExecutionFailure(effects, {
								...stateRef.current,
								stepIndex: item.stepIndex
							}, "execution", /* @__PURE__ */ new Error(`Step ${item.stepIndex + 1} subagent structured output '${name}' is missing or empty`), steps.length, runId);
							collectedValues.push(val);
						}
						effects.recordOutput(item.stepIndex, name, JSON.stringify(collectedValues), "list", void 0, runId);
						outputs[name] = collectedValues;
					}
					stateRef.current = {
						...stateRef.current,
						outputs: { ...outputs }
					};
				} else {
					const subagentResult = stepItems[0].subagentResult;
					const outputText = subagentResult.outputText;
					if (item.step.outputs !== void 0 && Object.keys(item.step.outputs).length > 0) {
						if (!isRecord(subagentResult.structured)) return handleExecutionFailure(effects, {
							...stateRef.current,
							stepIndex: item.stepIndex
						}, "execution", /* @__PURE__ */ new Error(`Step ${item.stepIndex + 1} subagent failed to produce required structured outputs`), steps.length, runId);
						const structured = subagentResult.structured;
						const pendingStringOutputs = [];
						for (const [name, def] of Object.entries(item.step.outputs)) {
							const val = structured[name];
							if (typeof val !== "string" || val.length === 0) return handleExecutionFailure(effects, {
								...stateRef.current,
								stepIndex: item.stepIndex
							}, "execution", /* @__PURE__ */ new Error(`Step ${item.stepIndex + 1} subagent structured output '${name}' is missing or empty`), steps.length, runId);
							if (def.type === "string") pendingStringOutputs.push({
								name,
								val
							});
							else {
								const expectedResolved = item.resolvedOutputPaths[name];
								if (path.resolve(val) !== path.resolve(expectedResolved)) return handleExecutionFailure(effects, {
									...stateRef.current,
									stepIndex: item.stepIndex
								}, "execution", /* @__PURE__ */ new Error(`Step ${item.stepIndex + 1} subagent file output '${name}' returned path '${val}', expected '${expectedResolved}'`), steps.length, runId);
							}
						}
						for (const [name, def] of Object.entries(item.step.outputs)) if (def.type === "file") {
							const resolved = item.resolvedOutputPaths[name];
							if (!await effects.checkFileWritten(resolved)) return handleExecutionFailure(effects, {
								...stateRef.current,
								stepIndex: item.stepIndex
							}, "execution", /* @__PURE__ */ new Error(`Step ${item.stepIndex + 1} subagent output verification failed: declared outputs were missing or unwritten`), steps.length, runId);
						}
						for (const { name, val } of pendingStringOutputs) {
							effects.recordOutput(item.stepIndex, name, val, "string", void 0, runId);
							outputs[name] = val;
						}
						for (const [name, def] of Object.entries(item.step.outputs)) if (def.type === "file") {
							const resolved = item.resolvedOutputPaths[name];
							effects.recordOutput(item.stepIndex, name, resolved, def.type, def.base, runId);
							outputs[name] = resolved;
						}
						stateRef.current = {
							...stateRef.current,
							outputs: { ...outputs }
						};
					} else if (item.effect.output) {
						effects.recordOutput(item.stepIndex, item.effect.output, outputText, "string", void 0, runId);
						outputs[item.effect.output] = outputText;
						stateRef.current = {
							...stateRef.current,
							outputs: { ...outputs }
						};
					}
				}
			}
			const lastActive = activeWaveSteps[activeWaveSteps.length - 1];
			if (lastActive.effect.gate !== void 0) {
				state = {
					...applyGatePause(state, lastActive.effect.gate, lastActive.effect.stepLabel).nextState,
					stepIndex: lastActive.stepIndex,
					outputs: { ...outputs }
				};
				stateRef.current = state;
				effects.emit({
					action: "state",
					...state,
					runId
				});
				effects.emit({
					action: "step",
					id: `wf-step-${runId}-${lastActive.stepIndex}-gate`,
					stepIndex: lastActive.stepIndex,
					label: `Paused at gate: ${lastActive.effect.gate}`,
					kind: "success",
					runId
				});
				return {
					kind: "success",
					text: `Workflow paused at gate: "${lastActive.effect.gate}". Resume with /wf-resume`
				};
			}
			state = {
				...state,
				stepIndex: waveEnd,
				status: "running",
				outputs: { ...outputs }
			};
			stateRef.current = state;
			if (state.stepIndex < steps.length) effects.emit({
				action: "state",
				...state,
				runId
			});
			continue;
		}
		const resolvedOutputPaths = resolveStepOutputFilePaths(step.kind === "prompt" ? step.outputs : void 0, invocation.resolvedArgs, outputs, effects);
		const transition = computeStepTransition({
			doc,
			invocation,
			state,
			instructions: pendingInstructions,
			outputs,
			resolvedOutputPaths
		});
		if (transition.effect.type === "skip") {
			state = transition.nextState;
			stateRef.current = state;
			if (state.stepIndex < steps.length) effects.emit({
				action: "state",
				...state,
				runId
			});
			continue;
		}
		if (transition.effect.type === "prompt") {
			pendingInstructions = void 0;
			const { effect, nextState } = transition;
			effects.emit({
				action: "step",
				id: `wf-step-${runId}-${currentStepIndex}`,
				stepIndex: currentStepIndex,
				label: effect.stepLabel,
				kind: "success",
				runId
			});
			await effects.dispatchPrompt(effect);
			if (signal.aborted) return handleTermination(signal, effects, stateRef.current, currentStepIndex, effect.stepLabel, steps.length, runId);
			if (step.kind === "prompt" && step.outputs !== void 0 && Object.keys(step.outputs).length > 0) {
				const declaredOutputs = step.outputs;
				const verifiedValues = {};
				let allVerified = false;
				for (let attempt = 1; attempt <= 3; attempt++) {
					const missing = [];
					for (const [name, def] of Object.entries(declaredOutputs)) {
						if (verifiedValues[name] !== void 0) continue;
						if (def.type === "file") {
							const resolved = resolvedOutputPaths[name];
							if (await effects.checkFileWritten(resolved)) verifiedValues[name] = resolved;
							else missing.push({
								name,
								type: "file",
								resolvedPath: resolved
							});
						} else if (def.type === "list") {
							const captured = effects.getCapturedOutput(currentStepIndex, name);
							if (captured !== void 0) {
								const parsed = parseListOutput(name, captured, def);
								if (parsed.kind === "success") verifiedValues[name] = parsed.value;
								else missing.push({
									name,
									type: "list"
								});
							} else missing.push({
								name,
								type: "list"
							});
						} else {
							const captured = effects.getCapturedOutput(currentStepIndex, name);
							if (captured !== void 0) verifiedValues[name] = captured;
							else missing.push({
								name,
								type: "string"
							});
						}
					}
					if (missing.length === 0) {
						allVerified = true;
						break;
					}
					if (attempt < 3) {
						const stepName = interpolateTemplate(step.name, invocation.resolvedArgs, outputs);
						const retryPromptText = formatOutputRetryPrompt({
							stepIndex: currentStepIndex,
							totalSteps: steps.length,
							stepName,
							missingOutputs: missing,
							attempt
						});
						await effects.dispatchPrompt({
							type: "prompt",
							promptText: retryPromptText,
							stepLabel: `${effect.stepLabel} (Output Retry ${attempt}/3)`
						});
						if (signal.aborted) return handleTermination(signal, effects, stateRef.current, currentStepIndex, effect.stepLabel, steps.length, runId);
					}
				}
				if (!allVerified) return handleExecutionFailure(effects, stateRef.current, "execution", /* @__PURE__ */ new Error(`Step ${currentStepIndex + 1} output verification failed after 3 attempts`), steps.length, runId);
				for (const [name, def] of Object.entries(declaredOutputs)) {
					const val = verifiedValues[name];
					if (def.type === "file") effects.recordOutput(currentStepIndex, name, val, def.type, def.base, runId);
					outputs[name] = val;
				}
				stateRef.current = {
					...stateRef.current,
					outputs: { ...outputs }
				};
			}
			const hasOutputs = Object.keys(outputs).length > 0;
			if (effect.gate !== void 0) {
				state = {
					...applyGatePause(state, effect.gate, effect.stepLabel).nextState,
					...hasOutputs ? { outputs } : {}
				};
				stateRef.current = state;
				effects.emit({
					action: "state",
					...state,
					runId
				});
				effects.emit({
					action: "step",
					id: `wf-step-${runId}-${currentStepIndex}-gate`,
					stepIndex: currentStepIndex,
					label: `Paused at gate: ${effect.gate}`,
					kind: "success",
					runId
				});
				return {
					kind: "success",
					text: `Workflow paused at gate: "${effect.gate}". Resume with /wf-resume`
				};
			}
			state = {
				...nextState,
				...hasOutputs ? { outputs } : {}
			};
			stateRef.current = state;
		} else {
			const effect = transition.effect;
			effects.emit({
				action: "print",
				id: `wf-print-${runId}-${currentStepIndex}`,
				text: effect.text,
				runId
			});
			if (signal.aborted) return handleTermination(signal, effects, stateRef.current, currentStepIndex, steps[currentStepIndex].name, steps.length, runId);
			const hasOutputs = Object.keys(outputs).length > 0;
			state = {
				...transition.nextState,
				...hasOutputs ? { outputs } : {}
			};
			stateRef.current = state;
		}
		if (state.stepIndex < steps.length) effects.emit({
			action: "state",
			...state,
			runId
		});
	}
	return completeWorkflow(effects, steps.length, outputs, runId);
}
/**
* Loads and parses a workflow document from effects, returning the parsed document or an error CommandResult.
*/
async function loadAndParseWorkflow(targetPath, effects) {
	let content;
	try {
		content = await effects.readWorkflow(targetPath);
	} catch (err) {
		return {
			kind: "error",
			text: `Failed to load workflow '${targetPath}': ${err instanceof Error ? err.message : String(err)}`
		};
	}
	const docStep = runValidationStep(() => parseWorkflowDocument(content), "Failed to parse workflow", targetPath);
	if ("kind" in docStep) return docStep;
	return { doc: docStep.result };
}
/**
* Validates subagent step configurations against the live environment.
* CONTRACT:
* - Inputs: WorkflowDocument, effects context, targetPath, optional arguments, optional AbortSignal.
* - Outputs: Formatted error message string on failure, or undefined if valid.
*/
async function validateWorkflowSubagents(doc, effects, targetPath, args, signal) {
	const effectiveArgs = { ...args ?? {} };
	if (args === void 0) {
		for (const [key, def] of Object.entries(doc.args)) if (def.default !== void 0) effectiveArgs[key] = String(def.default);
	}
	for (let i = 0; i < doc.steps.length; i++) {
		const step = doc.steps[i];
		if (step.kind !== "subagent") continue;
		let configToValidate;
		try {
			if (step.rawSubagent) {
				const interpolated = interpolateTemplate(step.rawSubagent, effectiveArgs);
				if (interpolated.includes("{{")) continue;
				configToValidate = normalizeSubagentConfig(parseSubagentShorthand(interpolated));
			} else {
				const interpolatedConfig = interpolateSubagentConfig(step.config, effectiveArgs);
				if (Object.values(interpolatedConfig).some((v) => typeof v === "string" && v.includes("{{"))) continue;
				configToValidate = interpolatedConfig;
			}
		} catch (err) {
			if (args === void 0 && String(err).includes("Unresolved workflow argument")) continue;
			const message = err instanceof Error ? err.message : String(err);
			return `Validation error in workflow '${targetPath}': Subagent step ${i + 1} ('${step.name}'): ${message}`;
		}
		const routeResult = await effects.validateSubagentRoute(configToValidate, signal);
		if (!routeResult.valid) return `Validation error in workflow '${targetPath}': Subagent step ${i + 1} ('${step.name}'): ${routeResult.message}`;
	}
}
/**
* Loads, parses, resolves arguments, runs pure AST rules, and validates subagent routes.
* CONTRACT:
* - Inputs: rawInput string, effects context, options (requireArgs, usageText, optional signal).
* - Outputs: WorkflowValidationSuccess or CommandErrorResult.
*/
async function loadAndValidateWorkflowCore(rawInput, effects, options) {
	const parsed = parseInvocationInput(rawInput);
	if (!parsed.targetPath) return {
		kind: "error",
		text: options.usageText
	};
	const loaded = await loadAndParseWorkflow(parsed.targetPath, effects);
	if ("kind" in loaded) return loaded;
	const doc = loaded.doc;
	const hasExplicitArgs = Object.keys(parsed.explicitArgs).length > 0 || parsed.implicitInstructions.length > 0;
	let resolvedArgs;
	if (hasExplicitArgs || options.requireArgs) {
		const argsStep = runValidationStep(() => resolveWorkflowArgs({
			declarations: doc.args,
			explicitArgs: parsed.explicitArgs,
			implicitInstructions: parsed.implicitInstructions
		}), "Argument error in workflow", parsed.targetPath);
		if ("kind" in argsStep) return argsStep;
		resolvedArgs = argsStep.result;
	}
	const validationErrors = validateWorkflow({
		doc,
		args: resolvedArgs
	});
	if (validationErrors.length > 0) return {
		kind: "error",
		text: formatValidationErrors(parsed.targetPath, validationErrors)
	};
	const subagentError = await validateWorkflowSubagents(doc, effects, parsed.targetPath, resolvedArgs, options.signal);
	if (subagentError) return {
		kind: "error",
		text: subagentError
	};
	return {
		kind: "valid",
		doc,
		targetPath: parsed.targetPath,
		rawInput,
		resolvedArgs
	};
}
/**
* Validates a workflow invocation input, reading and parsing the file and arguments.
* CONTRACT:
* - Input: targetPath string, effects context, optional runId, optional signal.
* - Output: Promise resolving to ValidatedWorkflow or error CommandResult.
* - Errors: returns error CommandResult if session ID missing, file not found, or syntax invalid.
*/
async function validateWorkflowInvocation(targetPath, effects, runId, signal) {
	if (!effects.sessionId) return {
		kind: "error",
		text: "Workflow execution failed: agent session ID is required"
	};
	const result = await loadAndValidateWorkflowCore(targetPath, effects, {
		requireArgs: true,
		usageText: "Usage: /wf <workflow.yaml>",
		signal
	});
	if (result.kind === "error") return result;
	const invocation = {
		targetPath: result.targetPath,
		rawInput: targetPath,
		resolvedArgs: result.resolvedArgs ?? {},
		runId: runId ?? crypto.randomUUID()
	};
	return {
		kind: "valid",
		doc: result.doc,
		invocation,
		state: {
			stepIndex: 0,
			status: "running"
		}
	};
}
/**
* Validates a workflow file and optional invocation arguments without executing it.
* CONTRACT:
* - Input: rawInput string containing workflow target path and optional arguments, effects context.
* - Output: Promise resolving to CommandResult (success with summary or error with diagnostics).
* - Invariant: Zero state mutations, zero session events, does not require active session ID or idle workflow runner.
*/
async function validateWorkflowTarget(rawInput, effects) {
	const result = await loadAndValidateWorkflowCore(rawInput, effects, {
		requireArgs: false,
		usageText: "Usage: /wf-validate <workflow.yaml> [key=value ...]"
	});
	if (result.kind === "error") return result;
	return {
		kind: "success",
		text: formatValidationSummary(result.targetPath, result.doc, result.resolvedArgs)
	};
}
/**
* Executes a pre-validated workflow, emitting initialization events and driving steps.
* CONTRACT:
* - Input: validated workflow descriptor, effects context, optional signal.
* - Output: Promise resolving to CommandResult.
*/
async function executeValidatedWorkflow(validated, effects, signal) {
	const activeRun = foldWorkflowState(effects.snapshotEvents());
	if (activeRun !== null && activeRun.state.status === "running") return {
		kind: "error",
		text: `Cannot start workflow: '${activeRun.workflow.name ?? activeRun.invocation.targetPath}' is already running`
	};
	return withWorkflowExecution(effects, () => executeValidatedWorkflowDirect(validated, effects, signal));
}
async function executeValidatedWorkflowDirect(validated, effects, signal) {
	const { doc, invocation, state } = validated;
	const runId = invocation.runId;
	const workflowAbortController = new AbortController();
	const combinedSignal = signal ? AbortSignal.any([signal, workflowAbortController.signal]) : workflowAbortController.signal;
	const cleanupAbort = effects.watchAbort(workflowAbortController);
	const stateRef = { current: state };
	try {
		const rawTitle = doc.title ?? doc.name;
		if (rawTitle && !effects.hasTitle()) {
			const sessionTitle = interpolateTemplate(rawTitle, invocation.resolvedArgs);
			if (sessionTitle.trim().length > 0) effects.setTitle(sessionTitle);
		}
		effects.emit({
			action: "init",
			workflow: doc,
			invocation,
			runId
		});
		await effects.whenIdle();
		if (combinedSignal.aborted) return handleTermination(combinedSignal, effects, stateRef.current, stateRef.current.stepIndex, doc.steps[stateRef.current.stepIndex].name, doc.steps.length, runId);
		effects.setStatus("running");
		return await runWorkflowSteps({
			effects,
			doc,
			invocation,
			stateRef,
			signal: combinedSignal
		});
	} catch (err) {
		return handleWorkflowExecutionError({
			effects,
			state: stateRef.current,
			doc,
			signal: combinedSignal,
			err,
			action: "execution",
			runId
		});
	} finally {
		cleanupAbort();
		effects.setStatus("idle");
	}
}
/**
* Loads and initiates a workflow YAML file, executing steps sequentially.
* CONTRACT:
* - Input: effects context, targetPath string, and optional signal.
* - Output: Promise resolving to CommandResult (success, gate pause, or abort error).
* - Errors: returns error CommandResult if session ID missing, file not found, or syntax invalid.
*/
async function executeWorkflow({ effects, targetPath, signal, runId }) {
	const validated = await validateWorkflowInvocation(targetPath, effects, runId, signal);
	if (validated.kind === "error") return validated;
	return executeValidatedWorkflow(validated, effects, signal);
}
/**
* Resumes an interrupted or gate-paused workflow from session event log.
* CONTRACT:
* - Inputs: effects context, optional signal, and additional resumption instructions.
* - Outputs: Promise resolving to CommandResult (success or error).
* - Throws: None (errors returned as CommandResult error objects).
*/
function resumeWorkflow(options) {
	return withWorkflowExecution(options.effects, () => resumeWorkflowDirect(options));
}
/**
* Purpose: Acknowledges a valid resume without retaining the submitting UI request.
* Contract:
* - Inputs: session effects, additional instructions, and the admission request signal.
* - Outputs: validation errors or acknowledgement before resumed execution finishes.
* - Throws / Errors: unexpected background failures are logged.
*/
async function requestWorkflowResume(effects, instructions, signal) {
	if (executingSessions.has(effects.sessionId)) return {
		kind: "error",
		text: "A workflow is already executing in this session"
	};
	const prepared = await prepareWorkflowResume(effects);
	if (prepared.kind === "error") return prepared;
	signal.throwIfAborted();
	if (executingSessions.has(effects.sessionId)) return {
		kind: "error",
		text: "A workflow is already executing in this session"
	};
	withWorkflowExecution(effects, () => executeWorkflowResume({
		effects,
		instructions,
		run: prepared.run
	})).catch((error) => {
		effects.logInfo(`Workflow resume failed: ${extractErrorMessage(error)}`);
	});
	return {
		kind: "success",
		text: "Workflow resume accepted"
	};
}
async function prepareWorkflowResume(effects) {
	const sessionError = await ensureIdleSession(effects, "resume");
	if (sessionError) return sessionError;
	const run = foldWorkflowState(effects.snapshotEvents());
	if (!run) return {
		kind: "error",
		text: "No interrupted workflow found to resume"
	};
	if (run.state.status === "completed") return {
		kind: "error",
		text: "Workflow has already completed"
	};
	return {
		kind: "ready",
		run
	};
}
async function resumeWorkflowDirect(options) {
	const prepared = await prepareWorkflowResume(options.effects);
	if (prepared.kind === "error") return prepared;
	return executeWorkflowResume({
		...options,
		run: prepared.run
	});
}
async function executeWorkflowResume({ effects, signal, instructions, run }) {
	const { workflow: doc, invocation, state } = run;
	const isInterruptedPause = state.status === "paused" && state.pauseReason === "interrupted";
	const nextStepIndex = state.status === "paused" && !isInterruptedPause ? state.stepIndex + 1 : state.stepIndex;
	const workflowAbortController = new AbortController();
	const combinedSignal = signal ? AbortSignal.any([signal, workflowAbortController.signal]) : workflowAbortController.signal;
	const cleanupAbort = effects.watchAbort(workflowAbortController);
	const { error: _error, ...cleanState } = state;
	const stateRef = { current: {
		...cleanState,
		stepIndex: nextStepIndex
	} };
	try {
		if (nextStepIndex >= doc.steps.length) return completeWorkflow(effects, doc.steps.length, state.outputs, invocation.runId);
		if (combinedSignal.aborted) return handleTermination(combinedSignal, effects, stateRef.current, nextStepIndex, doc.steps[nextStepIndex].name, doc.steps.length, invocation.runId);
		const { pauseReason: _pauseReason, ...runningState } = cleanState;
		effects.emit({
			action: "state",
			...runningState,
			stepIndex: nextStepIndex,
			status: "running",
			runId: invocation.runId
		});
		effects.logInfo(`Resuming workflow '${doc.name ?? invocation.targetPath}' at step ${nextStepIndex + 1}/${doc.steps.length}${instructions ? ` with instructions: ${instructions}` : ""}`);
		effects.setStatus("running");
		return await runWorkflowSteps({
			effects,
			doc,
			invocation,
			stateRef,
			signal: combinedSignal,
			instructions: instructions ? instructions.trim() : void 0
		});
	} catch (err) {
		return handleWorkflowExecutionError({
			effects,
			state: stateRef.current,
			doc,
			signal: combinedSignal,
			err,
			action: "resume",
			runId: invocation.runId
		});
	} finally {
		cleanupAbort();
		effects.setStatus("idle");
	}
}
/**
* Purpose: Discards an active, paused, or interrupted workflow, marking it aborted.
* Contract:
* - Inputs: effects context for the target session.
* - Outputs: Promise resolving to CommandResult (success or error).
* - Throws: None.
*/
function discardWorkflow(options) {
	return withWorkflowExecution(options.effects, () => discardWorkflowDirect(options));
}
async function discardWorkflowDirect({ effects }) {
	const sessionError = await ensureIdleSession(effects, "discard");
	if (sessionError) return sessionError;
	const run = foldWorkflowState(effects.snapshotEvents());
	if (!run) return {
		kind: "error",
		text: "No active workflow to discard"
	};
	if (run.state.status === "running") return {
		kind: "error",
		text: "Cannot discard an actively running workflow; stop execution first"
	};
	if (run.state.status === "completed" || run.state.status === "aborted") return {
		kind: "error",
		text: "Workflow is not active or has already ended"
	};
	const { workflow: doc, state, invocation } = run;
	const runId = invocation.runId;
	const stepName = `: ${doc.steps[state.stepIndex].name}`;
	const transition = applyAbort(state, doc.steps.length, false);
	effects.emit({
		action: "state",
		...transition.nextState,
		runId
	});
	effects.emit({
		action: "step",
		id: `wf-step-${runId}-${state.stepIndex}-discarded`,
		stepIndex: state.stepIndex,
		label: `Workflow discarded at step ${state.stepIndex + 1} of ${doc.steps.length}${stepName}`,
		kind: "error",
		runId
	});
	effects.logInfo(`Workflow '${doc.name ?? run.invocation.targetPath}' discarded by user at step ${state.stepIndex + 1}/${doc.steps.length}`);
	return {
		kind: "success",
		text: `Workflow discarded at step ${state.stepIndex + 1}/${doc.steps.length}`
	};
}
/**
* Purpose: Lists and summarizes available workflows in local and common directories.
* Contract:
* - Inputs: WorkflowEffectContext instance.
* - Outputs: Promise resolving to CommandResult ({ kind: "success", text: string }).
* - Throws: None (errors handled gracefully).
*/
async function listWorkflows(effects) {
	const [localFiles, commonFiles] = await Promise.all([effects.listWorkflowFiles("local"), effects.listWorkflowFiles("common")]);
	const parseSummaries = (files) => {
		const summaries = [];
		for (const file of files) {
			const summary = parseWorkflowSummary(file.target, file.content);
			if (summary) summaries.push(summary);
		}
		return summaries;
	};
	const localSummaries = parseSummaries(localFiles);
	const commonSummaries = parseSummaries(commonFiles);
	return {
		kind: "success",
		text: formatWorkflowList([{
			title: "Local Workflows (.agents/wf)",
			workflows: localSummaries
		}, {
			title: "Common Workflows (~/.agents/wf)",
			workflows: commonSummaries
		}])
	};
}
// src/index.ts
const name = "dsh-workflow-runner";
const inject = [
	"commands",
	"sessionProjections",
	"subagents",
	"tools",
	"skills"
];
/**
* Registers /wf and /wf-resume slash commands with Cordis commands service.
* CONTRACT:
* - Input: Cordis Context instance with injected 'commands' service.
* - Output: Promise<void> (registers projection, commands, and tools in context).
*/
async function apply(ctx) {
	const log = ctx.logger("dsh-workflow-runner");
	const sessionEffects = /* @__PURE__ */ new WeakMap();
	ctx.on("session/event", (session, event) => {
		if (event.type !== "command/done") return;
		const effects = sessionEffects.get(session);
		if (effects !== void 0) startPendingWorkflows(effects);
	});
	const projectionHandle = await ctx.sessionProjections.register({
		key: "workflow",
		stateSchema: workflowRunSummarySchema,
		init: () => initialWorkflowRunSummary(),
		apply: (state, event) => foldWorkflowEvent(state, event),
		wire: {
			viewSchema: workflowRunSummarySchema.nullable(),
			view: toWorkflowRunSummaryRecord
		},
		stateVersion: 1
	});
	ctx.effect(() => () => projectionHandle.dispose());
	ctx.effect(() => ctx.skills.register({
		name: WORKFLOW_SKILL_NAME,
		description: WORKFLOW_SKILL_DESCRIPTION,
		source: "runtime",
		content: WORKFLOW_SKILL_CONTENT
	}));
	ctx.tools.register(defineTool({
		name: "save_output",
		description: "Save a named workflow output value for the current workflow step.",
		parameters: {
			name: {
				type: "string",
				required: true,
				description: "The name of the output declared in the workflow step."
			},
			value: {
				type: "string",
				required: true,
				description: "The string value to save as the step output."
			}
		},
		output: {
			schema: {
				type: "object",
				properties: {
					success: {
						type: "boolean",
						required: true
					},
					message: {
						type: "string",
						required: true
					}
				},
				additionalProperties: false
			},
			render(_args, val) {
				return [{
					type: "text",
					text: val.message
				}];
			}
		},
		async execute(args, exec) {
			const agent = exec.agent;
			if (!agent) return {
				success: false,
				message: "No active agent session"
			};
			const run = foldWorkflowState(agent.session.snapshotEvents());
			if (!run) return {
				success: false,
				message: "No active workflow run found"
			};
			if (run.state.status !== "running") return {
				success: false,
				message: "Workflow is not currently running"
			};
			const currentStepIndex = run.state.stepIndex;
			const step = run.workflow.steps[currentStepIndex];
			if (!step || step.kind === "print" || !step.outputs) return {
				success: false,
				message: `Current step ${currentStepIndex + 1} does not declare any outputs`
			};
			const targetOutput = step.outputs[args.name];
			if (!targetOutput || targetOutput.type !== "string" && targetOutput.type !== "list") return {
				success: false,
				message: `Current step does not declare a string or list output named '${args.name}'`
			};
			let serializedValue = args.value;
			if (targetOutput.type === "list") {
				const parsed = parseListOutput(args.name, args.value, targetOutput);
				if (parsed.kind === "error") return {
					success: false,
					message: parsed.message
				};
				serializedValue = JSON.stringify(parsed.value);
			}
			new DshWorkflowEffectContext({
				ctx,
				agent,
				log
			}).recordOutput(currentStepIndex, args.name, serializedValue, targetOutput.type, void 0, run.invocation.runId);
			return {
				success: true,
				message: `Successfully saved output '${args.name}'`
			};
		}
	}), { when: ({ agent }) => projectionHandle.stateOf(agent.session).status === "running" });
	ctx.tools.register(defineTool({
		name: "wf_validate",
		description: "Validate a workflow YAML file and optional arguments without executing it.",
		parameters: {
			target: {
				type: "string",
				required: true,
				description: "Path or identifier of the workflow YAML file (e.g. 'deploy.yaml' or '.agents/wf/build.yaml')."
			},
			args: {
				type: "string",
				description: "Optional key=value arguments or trailing instructions (e.g. 'env=production version=1.0')."
			}
		},
		output: {
			schema: {
				type: "object",
				properties: {
					success: {
						type: "boolean",
						required: true
					},
					message: {
						type: "string",
						required: true
					}
				},
				additionalProperties: false
			},
			render(_args, val) {
				return [{
					type: "text",
					text: val.message
				}];
			}
		},
		async execute(args, exec) {
			const agent = exec.agent;
			if (!agent) return {
				success: false,
				message: "No active agent session"
			};
			const target = args.target.trim();
			if (target.length === 0) return {
				success: false,
				message: "Target workflow path is required"
			};
			const safeTarget = target.includes(" ") && !target.startsWith("\"") && !target.startsWith("'") ? `"${target}"` : target;
			const effects = new DshWorkflowEffectContext({
				ctx,
				agent,
				log
			});
			const result = await validateWorkflowTarget(typeof args.args === "string" && args.args.trim().length > 0 ? `${safeTarget} ${args.args}` : safeTarget, effects);
			if (result.kind === "error") return {
				success: false,
				message: result.text
			};
			return {
				success: true,
				message: result.text ?? ""
			};
		}
	}), { when: ({ agent }) => {
		const summary = projectionHandle.stateOf(agent.session);
		return summary.status !== "idle" || summary.skillInvoked;
	} });
	ctx.commands.register({
		name: "wf",
		description: "Execute prompt workflow from YAML",
		input: { hint: "<workflow.yaml>" },
		handler: async (invocation) => {
			const effects = new DshWorkflowEffectContext({
				ctx,
				agent: invocation.agent,
				log
			});
			sessionEffects.set(invocation.agent.session, effects);
			return requestWorkflow(invocation.rawInput, effects, invocation.commandId);
		}
	});
	ctx.commands.register({
		name: "wf-resume",
		description: "Resume an interrupted workflow",
		input: { hint: "[instructions]" },
		handler: (invocation) => {
			return requestWorkflowResume(new DshWorkflowEffectContext({
				ctx,
				agent: invocation.agent,
				log
			}), invocation.rawInput, invocation.signal);
		}
	});
	ctx.commands.register({
		name: "wf-abort",
		description: "Discard the active workflow",
		handler: (invocation) => {
			return discardWorkflow({ effects: new DshWorkflowEffectContext({
				ctx,
				agent: invocation.agent,
				log
			}) });
		}
	});
	ctx.commands.register({
		name: "wf-list",
		description: "List workflows in common and local directories",
		handler: (invocation) => {
			return listWorkflows(new DshWorkflowEffectContext({
				ctx,
				agent: invocation.agent,
				log
			}));
		}
	});
	ctx.commands.register({
		name: "wf-validate",
		description: "Validate workflow YAML and arguments without execution",
		input: { hint: "<workflow.yaml> [key=value ...]" },
		handler: (invocation) => {
			const effects = new DshWorkflowEffectContext({
				ctx,
				agent: invocation.agent,
				log
			});
			return validateWorkflowTarget(invocation.rawInput, effects);
		}
	});
}
export { FileOutputBaseSchema, StepOutputDefSchema, StepOutputsMapSchema, SubagentConfigSchema, WORKFLOW_EVENT_NAME, WORKFLOW_RULES, WORKFLOW_SKILL_CONTENT, WORKFLOW_SKILL_DESCRIPTION, WORKFLOW_SKILL_NAME, WorkflowArgSchema, WorkflowFileSchema, WorkflowFileStepSchema, WorkflowStateSchema, WorkflowStatusSchema, apply, applyAbort, applyGatePause, applyStepPause, computeStepTransition, discardWorkflow, executeValidatedWorkflow, executeWorkflow, foldWorkflowState, formatOutputRetryPrompt, formatStepPrompt, formatValidationErrors, formatValidationSummary, formatWorkflowList, formatWorkflowParamDescriptor, inject, interpolateTemplate, isFlatChoiceMapping, listWorkflows, name, parseBoolean, parseInvocationInput, parseSubagentShorthand, parseWorkflowDocument, parseWorkflowFile, parseWorkflowSummary, preprocessWorkflow, resolveGate, resolveWorkflowArgs, resumeWorkflow, ruleDuplicateOutputNames, ruleStepOutputReferences, ruleSubagentDependencies, ruleSubagentOutputRequired, ruleTemplateArgs, ruleUnusedOutputs, ruleWorkflowNameOutputReferences, validateWorkflow, validateWorkflowInvocation, validateWorkflowTarget };
