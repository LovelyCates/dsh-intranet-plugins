window.__ModuleLoader__.load({
	id: "@lukstei/dsh-yaml-workflow",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		`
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
		// src/client/context.ts
		const WorkflowClientContext = (0, react.createContext)(null);
		/**
		* Accesses the Cordis ClientContext from the nearest WorkflowClientContext provider.
		* CONTRACT:
		* - Output: WorkflowClientContext.
		* - Throws: Error if accessed outside WorkflowClientContext.Provider.
		*/
		function useWorkflowClientContext() {
			const ctx = (0, react.useContext)(WorkflowClientContext);
			if (!ctx) throw new Error("WorkflowClientContext must be provided");
			return ctx;
		}
		// ../../node_modules/.pnpm/@deepseek-ai+dsh-brand@0.2.2-rc.5_@deepseek-ai+cordis@4.1.0/node_modules/@deepseek-ai/dsh-brand/lib/index.js
		/**
		* Duplicate-install-safe nominal primitive helpers.
		*
		* A brand makes structurally identical strings or numbers non-interchangeable
		* at the type level: a `SessionId` cannot be passed where a `ToolCallId` is
		* expected, and an event sequence cannot be passed as a log offset. Comparison,
		* logging, and serialization retain the underlying primitive behavior.
		*
		* This package owns no concrete domain value and keeps no runtime identity or mutable
		* state, so independently installed copies produce interchangeable values.
		*
		* @module @deepseek-ai/dsh-brand
		*/
		/**
		* Apply a compile-time string brand without changing the value.
		* @param value - string admitted by the domain that owns the target brand.
		* @returns the same string with the requested compile-time brand.
		*/
		function brandString(value) {
			return value;
		}
		// ../../node_modules/.pnpm/@deepseek-ai+dsh-session@0.2.2-rc.5_@deepseek-ai+cordis@4.1.0_@deepseek-ai+dsh-error@0._93b5b71f35bf79ee6eda07b634b3ef9f/node_modules/@deepseek-ai/dsh-session/lib/types/types.js
		/**
		* Brand a string as a {@link SessionId}.
		* @param id - the raw session id string.
		* @returns the same string with the session-id brand.
		*/
		function SessionId(id) {
			return brandString(id);
		}
		// src/client/store.ts
		const workflowRuns = /* @__PURE__ */ new Map();
		const activeSessionRuns = /* @__PURE__ */ new Map();
		const activeSessionSeq = /* @__PURE__ */ new Map();
		const listeners = /* @__PURE__ */ new Set();
		/**
		* Purpose: Retrieves the cached workflow run for a given run ID.
		* Contract:
		* - Inputs: runId string.
		* - Outputs: WorkflowRun if present in store, or undefined.
		* - Throws: None.
		*/
		function getWorkflowRunState(runId) {
			return workflowRuns.get(runId);
		}
		/**
		* Purpose: Retrieves the cached active workflow run for a given session.
		* Contract:
		* - Inputs: non-null sessionId of type SessionId.
		* - Outputs: WorkflowRun if present in store, or undefined.
		* - Throws: None.
		*/
		function getWorkflowState(sessionId) {
			const activeRunId = activeSessionRuns.get(sessionId);
			if (activeRunId) return workflowRuns.get(activeRunId);
		}
		/**
		* Purpose: Updates or sets workflow run for a session and runId, notifying subscribers.
		* Contract:
		* - Inputs: non-null sessionId of type SessionId, WorkflowRun object, runId string, optional seq.
		* - Outputs: void.
		* - Throws: None.
		*/
		function setWorkflowState(sessionId, run, runId, seq) {
			workflowRuns.set(runId, run);
			const lastSeq = activeSessionSeq.get(sessionId);
			if (seq === void 0 || lastSeq === void 0 || seq >= lastSeq) {
				activeSessionRuns.set(sessionId, runId);
				if (seq !== void 0) activeSessionSeq.set(sessionId, seq);
			}
			for (const listener of listeners) listener();
		}
		/**
		* Purpose: Updates or sets cached workflow run without modifying active session run, notifying subscribers.
		* Contract:
		* - Inputs: runId string, WorkflowRun object.
		* - Outputs: void.
		* - Throws: None.
		*/
		function setWorkflowRunState(runId, run) {
			workflowRuns.set(runId, run);
			for (const listener of listeners) listener();
		}
		/**
		* Purpose: Subscribes a listener callback to workflow store modifications.
		* Contract:
		* - Inputs: listener callback function.
		* - Outputs: Cleanup unregister function.
		* - Throws: None.
		*/
		function subscribeWorkflowState(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		/**
		* Purpose: React hook subscribing to reactive workflow run for a specific run ID.
		* Contract:
		* - Inputs: runId string.
		* - Outputs: WorkflowRun or undefined.
		* - Throws: None.
		*/
		function useWorkflowRunState(runId) {
			return (0, react.useSyncExternalStore)(subscribeWorkflowState, () => getWorkflowRunState(runId), () => getWorkflowRunState(runId));
		}
		/**
		* Purpose: React hook subscribing to reactive workflow run for a given session.
		* Contract:
		* - Inputs: non-null sessionId of type SessionId.
		* - Outputs: WorkflowRun or undefined.
		* - Throws: None.
		*/
		function useWorkflowState(sessionId) {
			return (0, react.useSyncExternalStore)(subscribeWorkflowState, () => getWorkflowState(sessionId), () => getWorkflowState(sessionId));
		}
		const workflowStateDefinition = {
			kind: "wf-state",
			target: "chat",
			match(event) {
				if (event.type === "command/run") {
					const data = event.data;
					if (data?.name === "wf-event" && typeof data.args === "string") try {
						const payload = JSON.parse(data.args);
						if (payload.action === "init" && typeof payload.runId === "string") return {
							id: payload.runId,
							role: "start"
						};
						if ((payload.action === "state" || payload.action === "output") && typeof payload.runId === "string") return {
							id: payload.runId,
							role: "update"
						};
					} catch {
						return null;
					}
				}
				return null;
			},
			start(context, match) {
				const run = foldWorkflowState([match.event], context.id);
				if (!run) throw new Error(`Failed to fold workflow state for event ${match.event.seq}`);
				const data = match.event.data;
				setWorkflowState(JSON.parse(data.args).sessionId, run, context.id, match.event.seq);
				return run;
			},
			update(context, match) {
				const run = foldWorkflowState(context.matches.map((m) => m.event), context.id);
				if (run) {
					const data = match.event.data;
					setWorkflowState(JSON.parse(data.args).sessionId, run, context.id, match.event.seq);
					return run;
				}
				return context.state;
			},
			buildViewNode(context) {
				if (!context.state) return null;
				const startMatch = context.start;
				return {
					key: context.key,
					kind: "wf-state",
					id: context.id,
					target: "chat",
					anchorSeq: startMatch ? startMatch.event.seq : 0,
					location: startMatch ? startMatch.location : { kind: "unresolved" },
					visibility: "visible",
					groupTree: "process",
					data: context.state
				};
			}
		};
		const workflowStepDefinition = {
			kind: "wf-step",
			target: "chat",
			match(event) {
				if (event.type === "command/run") {
					const data = event.data;
					if (data?.name === "wf-event" && typeof data.args === "string") try {
						const payload = JSON.parse(data.args);
						if (payload.action === "step" && typeof payload.runId === "string") return {
							id: payload.id,
							role: "start"
						};
					} catch {
						return null;
					}
				}
				return null;
			},
			start(_context, match) {
				const data = match.event.data;
				const payload = JSON.parse(data.args);
				return {
					stepIndex: payload.stepIndex,
					label: payload.label,
					kind: payload.kind,
					sessionId: payload.sessionId,
					runId: payload.runId
				};
			},
			update(context, match) {
				const data = match.event.data;
				if (data?.args && typeof data.args === "string") try {
					const payload = JSON.parse(data.args);
					return {
						stepIndex: payload.stepIndex,
						label: payload.label,
						kind: payload.kind,
						sessionId: payload.sessionId,
						runId: payload.runId
					};
				} catch {}
				return context.state;
			},
			buildViewNode(context) {
				if (context.state === void 0) return null;
				const startMatch = context.start;
				return {
					key: context.key,
					kind: "wf-step",
					id: context.id,
					target: "chat",
					anchorSeq: startMatch ? startMatch.event.seq : 0,
					location: startMatch ? startMatch.location : { kind: "unresolved" },
					visibility: "visible",
					groupTree: "process",
					data: context.state
				};
			}
		};
		const workflowPrintDefinition = {
			kind: "wf-print",
			target: "chat",
			match(event) {
				if (event.type === "command/run") {
					const data = event.data;
					if (data?.name === "wf-event" && typeof data.args === "string") try {
						const payload = JSON.parse(data.args);
						if (payload.action === "print" && typeof payload.runId === "string") return {
							id: payload.id,
							role: "start"
						};
					} catch {
						return null;
					}
				}
				return null;
			},
			start(_context, match) {
				const data = match.event.data;
				const payload = JSON.parse(data.args);
				return {
					id: payload.id,
					text: payload.text,
					runId: payload.runId,
					sessionId: payload.sessionId
				};
			},
			update(context) {
				return context.state;
			},
			buildViewNode(context) {
				if (context.state === void 0) return null;
				const startMatch = context.start;
				return {
					key: context.key,
					kind: "wf-print",
					id: context.id,
					target: "chat",
					anchorSeq: startMatch ? startMatch.event.seq : 0,
					location: startMatch ? startMatch.location : { kind: "unresolved" },
					visibility: "visible",
					groupTree: "process",
					data: context.state
				};
			}
		};
		const trackedWfCommandIds = /* @__PURE__ */ new Set();
		const workflowErrorDefinition = {
			kind: "wf-error",
			target: "chat",
			match(event) {
				if (event.type === "command/run") {
					const data = event.data;
					if ((data?.name === "wf" || data?.name === "wf-resume" || data?.name === "wf-abort") && data.commandId) {
						const id = String(data.commandId);
						trackedWfCommandIds.add(id);
						return {
							id,
							role: "start"
						};
					}
				}
				if (event.type === "command/done") {
					const data = event.data;
					if (data?.commandId && trackedWfCommandIds.has(String(data.commandId))) {
						const id = String(data.commandId);
						trackedWfCommandIds.delete(id);
						return {
							id,
							role: "update"
						};
					}
				}
				return null;
			},
			start(_context, match) {
				const data = match.event.data;
				return {
					commandId: String(data.commandId),
					name: data.name,
					args: data.args,
					outcome: null
				};
			},
			update(context, match) {
				const data = match.event.data;
				return {
					...context.state,
					outcome: {
						kind: data.kind,
						text: data.text
					}
				};
			},
			buildViewNode(context) {
				if (context.state?.outcome?.kind !== "error") return null;
				const startMatch = context.start;
				return {
					key: context.key,
					kind: "wf-error",
					id: context.id,
					target: "chat",
					anchorSeq: startMatch ? startMatch.event.seq : 0,
					location: startMatch ? startMatch.location : { kind: "unresolved" },
					visibility: "visible",
					groupTree: "process",
					data: {
						name: context.state.name,
						args: context.state.args,
						text: context.state.outcome.text ?? "Command failed"
					}
				};
			}
		};
		function workflowRequestEvent(event) {
			if (event.type === "command/done" && event.data.kind === "error") return {
				kind: "settled",
				runId: event.data.commandId
			};
			if (event.type !== "command/run" || event.data.name !== "wf-event" || event.data.args === void 0) return void 0;
			let payload;
			try {
				payload = JSON.parse(event.data.args);
			} catch {
				return;
			}
			if (typeof payload !== "object" || payload === null || !("action" in payload) || !("runId" in payload) || typeof payload.runId !== "string") return void 0;
			if (payload.action === "init" || payload.action === "request-failed") return {
				kind: "settled",
				runId: payload.runId
			};
			if (payload.action !== "request" || !("rawInput" in payload) || typeof payload.rawInput !== "string" || !("sessionId" in payload) || typeof payload.sessionId !== "string") return void 0;
			return {
				kind: "request",
				runId: payload.runId,
				rawInput: payload.rawInput,
				sessionId: SessionId(payload.sessionId)
			};
		}
		const workflowRequestDefinition = {
			kind: "wf-request",
			target: "chat",
			match(event) {
				const request = workflowRequestEvent(event);
				if (request === void 0) return null;
				return {
					id: request.runId,
					role: request.kind === "request" ? "start" : "update"
				};
			},
			start(_context, { event }) {
				const request = workflowRequestEvent(event);
				if (request === void 0 || request.kind !== "request") throw new Error("wf-request requires a request event to start");
				return {
					status: "queued",
					output: {
						text: `Workflow queued:\n\n    /wf ${request.rawInput.trim().replaceAll("\n", "\n    ")}`,
						runId: request.runId,
						sessionId: request.sessionId
					}
				};
			},
			update(context, match) {
				return match.role === "start" ? context.state : {
					...context.state,
					status: "settled"
				};
			},
			buildViewNode(context) {
				if (context.state === void 0) return null;
				const first = context.matches[0];
				return {
					key: context.key,
					kind: "wf-print",
					id: context.id,
					target: "chat",
					anchorSeq: first.event.seq,
					location: first.location,
					visibility: context.state.status === "queued" ? "visible" : "hidden",
					groupTree: "process",
					data: context.state.output
				};
			}
		};
		const workflowListDefinition = {
			kind: "wf-list",
			target: "chat",
			match(event) {
				if (event.type === "command/run" && event.data.name === "wf-list") return {
					id: event.data.commandId,
					role: "start"
				};
				if (event.type === "command/done") return {
					id: event.data.commandId,
					role: "update"
				};
				return null;
			},
			start(_context, { event }) {
				if (event.type !== "command/run") throw new Error("wf-list requires command/run to start");
				return {
					name: event.data.name,
					args: event.data.args === void 0 ? null : event.data.args,
					outcome: null
				};
			},
			update(context, { event }) {
				if (event.type !== "command/done") return context.state;
				return {
					...context.state,
					outcome: {
						kind: event.data.kind,
						text: event.data.text
					}
				};
			},
			buildViewNode(context) {
				if (context.state === void 0) return null;
				const first = context.matches[0];
				return {
					key: context.key,
					kind: "wf-list",
					id: context.id,
					target: "chat",
					anchorSeq: first.event.seq,
					location: first.location,
					visibility: "visible",
					groupTree: "process",
					data: context.state
				};
			}
		};
		/**
		* Purpose: Registers workflow request, state, step, print, error, and list conversation nodes on Cordis uiConversation service.
		* Contract:
		* - Inputs: ClientContext with uiConversation service.
		* - Outputs: Cleanup unregister function.
		* - Throws: None.
		*/
		function registerWorkflowChatNodes(ctx) {
			const unregisterRequest = ctx.uiConversation.events.register(workflowRequestDefinition);
			const unregisterState = ctx.uiConversation.events.register(workflowStateDefinition);
			const unregisterStep = ctx.uiConversation.events.register(workflowStepDefinition);
			const unregisterPrint = ctx.uiConversation.events.register(workflowPrintDefinition);
			const unregisterError = ctx.uiConversation.events.register(workflowErrorDefinition);
			const unregisterList = ctx.uiConversation.events.register(workflowListDefinition);
			return () => {
				unregisterRequest();
				unregisterState();
				unregisterStep();
				unregisterPrint();
				unregisterError();
				unregisterList();
			};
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
		// src/client/icons.tsx
		function CopyIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "12",
				height: "12",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					width: "14",
					height: "14",
					x: "8",
					y: "8",
					rx: "2",
					ry: "2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })]
			});
		}
		function CheckIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: "12",
				height: "12",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("polyline", { points: "20 6 9 17 4 12" })
			});
		}
		/**
		* Purpose: Renders a 12x12 play polygon icon for the workflow resume button.
		* Contract:
		* - Inputs: None.
		* - Outputs: React JSX SVG element.
		* - Throws: None.
		*/
		function ResumePlayIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: "12",
				height: "12",
				viewBox: "0 0 24 24",
				fill: "currentColor",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("polygon", { points: "6 4 20 12 6 20 6 4" })
			});
		}
		/**
		* Purpose: Renders a 12x12 cross icon for the workflow discard button.
		* Contract:
		* - Inputs: None.
		* - Outputs: React JSX SVG element.
		* - Throws: None.
		*/
		function DiscardIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "12",
				height: "12",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
					x1: "18",
					y1: "6",
					x2: "6",
					y2: "18"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
					x1: "6",
					y1: "6",
					x2: "18",
					y2: "18"
				})]
			});
		}
		// src/client/styles.ts
		const WORKFLOW_CARD_CSS = `
.dsh-wf-card,
.dsh-wf-card * {
  box-sizing: border-box;
}

.dsh-wf-card {
  display: flex;
  flex-direction: column;
  border: 0.5px solid var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.12));
  border-radius: var(--dsw-radius-md, 6px);
  background: var(--dsw-alias-surface-raised, rgba(255, 255, 255, 0.03));
  color: var(--dsw-alias-label-primary, inherit);
  margin: 4px 0;
  overflow: hidden;
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.5;
}

.dsh-wf-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  gap: 8px;
  background: transparent;
  width: 100%;
  min-width: 0;
  font: inherit;
  color: inherit;
}

.dsh-wf-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.dsh-wf-command-badge {
  display: inline-flex;
  align-items: center;
  font-family: var(--dsw-font-mono, monospace);
  font-size: 12px;
  line-height: 1.4;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, inherit);
  flex-shrink: 0;
  user-select: text;
}

.dsh-wf-args {
  color: var(--dsw-alias-label-secondary, #a1a1aa);
  font-family: var(--dsw-font-mono, monospace);
  font-size: 12px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  user-select: text;
  min-width: 0;
  flex-shrink: 1;
}

.dsh-wf-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  background: transparent;
  border: 0.5px solid var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.12));
  border-radius: var(--dsw-radius-sm, 4px);
  color: var(--dsw-alias-label-secondary, #a1a1aa);
  cursor: pointer;
  user-select: none;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.dsh-wf-copy-btn:hover {
  background: var(--dsw-alias-surface-hover, rgba(255, 255, 255, 0.08));
  color: var(--dsw-alias-label-primary, inherit);
  border-color: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.2));
}

.dsh-wf-copy-btn[data-copied="true"] {
  color: var(--dsw-alias-state-success-primary, #10b981);
  border-color: var(--dsw-alias-state-success-primary, #10b981);
}

.dsh-wf-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 1.4;
  flex-shrink: 0;
  user-select: none;
}

.dsh-wf-badge-running {
  color: var(--dsw-alias-label-secondary, #a1a1aa);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dsh-wf-pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary, #3b82f6);
  animation: dsh-wf-pulse 1.4s ease-in-out infinite;
}

@keyframes dsh-wf-pulse {
  0%, 100% { opacity: 0.4; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.1); }
}

.dsh-wf-badge-success {
  color: var(--dsw-alias-state-success-primary, #10b981);
  font-weight: 500;
}

.dsh-wf-badge-paused {
  color: var(--dsw-alias-state-warning-primary, #f59e0b);
  font-weight: 500;
}

.dsh-wf-badge-aborted {
  color: var(--dsw-alias-state-error-primary, #ef4444);
  font-weight: 500;
}

.dsh-wf-body {
  border-top: 0.5px solid var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.08));
  background: var(--dsw-alias-markdown-code-block, rgba(0, 0, 0, 0.15));
  padding: 8px 12px;
  font-family: var(--dsw-font-mono, monospace);
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 240px;
  overflow-y: auto;
  color: var(--dsw-alias-label-secondary, inherit);
}

.dsh-wf-body[data-paused="true"] {
  color: var(--dsw-alias-state-warning-primary, #f59e0b);
}

.dsh-wf-gate-line {
  margin-bottom: 4px;
  line-height: 1.4;
}

.dsh-wf-next-line {
  margin-bottom: 4px;
  line-height: 1.4;
  color: var(--dsw-alias-label-primary, inherit);
  font-weight: 500;
}

.dsh-wf-hint-line {
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #a1a1aa);
  font-style: italic;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 0.5px dashed var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.08));
}

.dsh-wf-body[data-error="true"] {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wf-step-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  margin: 6px 0 2px 0;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #a1a1aa);
  font-family: var(--dsw-font-mono, monospace);
  user-select: none;
}

.dsh-wf-step-row[data-status="running"] {
  color: var(--dsw-alias-label-primary, inherit);
}

.dsh-wf-step-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  color: var(--dsw-alias-state-business-primary, #3b82f6);
}

.dsh-wf-step-icon[data-status="done"] {
  color: var(--dsw-alias-state-success-primary, #10b981);
}

.dsh-wf-step-icon[data-status="paused"] {
  color: var(--dsw-alias-state-warning-primary, #f59e0b);
}

.dsh-wf-step-icon[data-status="aborted"],
.dsh-wf-step-icon[data-status="error"] {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wf-step-label {
  font-weight: 500;
  letter-spacing: 0.02em;
}

.dsh-wf-step-error {
  margin: 2px 0 6px 26px;
  padding: 6px 10px;
  background: var(--dsw-alias-markdown-code-block, rgba(0, 0, 0, 0.15));
  border-left: 2px solid var(--dsw-alias-state-error-primary, #ef4444);
  border-radius: 0 var(--dsw-radius-sm, 4px) var(--dsw-radius-sm, 4px) 0;
  font-family: var(--dsw-font-mono, monospace);
  font-size: 12px;
  line-height: 1.5;
  color: var(--dsw-alias-state-error-primary, #ef4444);
  white-space: pre-wrap;
  word-break: break-word;
}

.dsh-wf-print-step {
  margin: 2px 0 6px 16px;
  padding: 6px 10px;
  background: var(--dsw-alias-markdown-code-block, rgba(0, 0, 0, 0.15));
  border-left: 2px solid var(--dsw-alias-state-business-primary, #3b82f6);
  border-radius: 0 var(--dsw-radius-sm, 4px) var(--dsw-radius-sm, 4px) 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--dsw-alias-label-primary, inherit);
  min-width: 0;
  overflow-x: auto;
}

.dsh-wf-resume-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  background: var(--dsw-alias-surface-raised, rgba(255, 255, 255, 0.08));
  border: 0.5px solid var(--dsw-alias-state-warning-primary, #f59e0b);
  border-radius: var(--dsw-radius-sm, 6px);
  color: var(--dsw-alias-state-warning-primary, #f59e0b);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.dsh-wf-resume-btn:hover {
  background: var(--dsw-alias-state-warning-primary, #f59e0b);
  color: #000000;
  border-color: var(--dsw-alias-state-warning-primary, #f59e0b);
}

.dsh-wf-resume-btn:active {
  transform: scale(0.97);
}

.dsh-wf-resume-btn-label {
  line-height: 1;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-wf-toolbar-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.dsh-wf-discard-btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.16));
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #a1a1aa);
  font-family: inherit;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  flex-shrink: 0;
  transition: background-color 100ms ease, border-color 100ms ease, color 100ms ease;
}

.dsh-wf-discard-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.08));
  color: var(--dsw-alias-state-error-primary, #ef4444);
  border-color: var(--dsw-alias-state-error-primary, #ef4444);
}

.dsh-wf-discard-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.dsh-wf-discard-btn-label {
  line-height: 1;
}

.dsh-wf-markdown-body {
  border-top: 0.5px solid var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.08));
  padding: 10px 14px;
  min-width: 0;
  overflow-x: auto;
}
`;
		// src/client/WorkflowStyles.tsx
		function WorkflowStyles() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", {
				href: "dsh-workflow-runner",
				precedence: "default",
				children: WORKFLOW_CARD_CSS
			});
		}
		// src/client/WorkflowCommandCard.tsx
		/**
		* Derives paused gate criteria and next step preview from a workflow run.
		* CONTRACT:
		* - Inputs: WorkflowRun object.
		* - Outputs: PausedGateDetails with gate and nextStepLabel, or undefined if not paused.
		*/
		function getPausedGateDetails(run) {
			if (run.state.status !== "paused") return;
			const isInterrupted = run.state.pauseReason === "interrupted";
			const currentStep = run.workflow.steps[run.state.stepIndex];
			const gate = resolveGate(!isInterrupted && (currentStep?.kind === "prompt" || currentStep?.kind === "subagent") ? currentStep.gate : void 0, run.invocation.resolvedArgs, run.state.outputs, currentStep?.name);
			const targetIndex = isInterrupted ? run.state.stepIndex : run.state.stepIndex + 1;
			const targetStep = targetIndex < run.workflow.steps.length ? run.workflow.steps[targetIndex] : void 0;
			const targetName = targetStep?.name;
			return {
				gate,
				nextStepLabel: targetStep ? `Step ${targetIndex + 1} of ${run.workflow.steps.length}: ${targetName}` : "Workflow complete on resume",
				isInterrupted,
				targetName
			};
		}
		/**
		* Purpose: Recover the copyable command from recorded invocation input.
		* Contract:
		* - Inputs: A workflow invocation, including historical records without rawInput.
		* - Outputs: Original /wf command, or undefined when its input was not recorded.
		* - Throws: None.
		* @internal Exported for direct regression testing.
		*/
		function resolveWorkflowCommand(invocation) {
			if (invocation.rawInput === void 0) return void 0;
			return `/wf ${invocation.rawInput.trim()}`;
		}
		/**
		* Purpose: Workflow status card component mounted in conversation.chat.node slot.
		* Contract:
		* - Inputs: WorkflowCommandCardProps containing 'wf-state' chat node.
		* - Outputs: React JSX element rendering status badges, command string, and gate details.
		* - Throws: None.
		*/
		function WorkflowCommandCard({ node }) {
			const run = node.data;
			const { invocation, state } = run;
			const status = state.status;
			const targetPath = invocation.targetPath;
			const isPaused = status === "paused";
			const isAborted = status === "aborted";
			const isRunning = status === "running";
			const isSuccess = status === "completed";
			const [copied, setCopied] = (0, react.useState)(false);
			const pausedDetails = isPaused ? getPausedGateDetails(run) : void 0;
			const formattedArgs = Object.entries(invocation.resolvedArgs).map(([k, v]) => v.includes(" ") ? `${k}="${v}"` : `${k}=${v}`).join(" ");
			const rawCommand = resolveWorkflowCommand(invocation);
			const handleCopy = () => {
				if (rawCommand === void 0) return;
				navigator.clipboard.writeText(rawCommand).then(() => {
					setCopied(true);
					setTimeout(() => setCopied(false), 2e3);
				}).catch(() => {});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowStyles, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wf-card",
				"data-state": isRunning ? "running" : isPaused ? "paused" : isAborted ? "aborted" : isSuccess ? "completed" : "idle",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-wf-header",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-wf-title-group",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-wf-command-badge",
									children: "/wf"
								}),
								targetPath && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-wf-args",
									title: targetPath,
									children: targetPath
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-wf-copy-btn",
									"data-copied": copied,
									onClick: handleCopy,
									disabled: rawCommand === void 0,
									title: rawCommand === void 0 ? "Original command was not recorded" : copied ? "Copied" : "Copy command",
									"aria-label": copied ? "Copied" : "Copy command",
									children: copied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyIcon, {})
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-wf-status",
							children: [
								isRunning && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-wf-badge-running",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-wf-pulse-dot" }), "Running..."]
								}),
								isPaused && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-wf-badge-paused",
									children: "❚❚ Paused"
								}),
								isAborted && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-wf-badge-aborted",
									children: state.error ? "✕ Failed" : "✕ Aborted"
								}),
								isSuccess && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-wf-badge-success",
									children: "✓ Done"
								})
							]
						})]
					}),
					formattedArgs && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-wf-body",
						"data-input": "true",
						children: formattedArgs
					}),
					pausedDetails && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-wf-body",
						"data-paused": "true",
						children: [
							pausedDetails.gate && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-wf-gate-line",
								children: ["Paused at gate: ", pausedDetails.gate]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-wf-next-line",
								children: [pausedDetails.isInterrupted ? "Resume: " : "Next: ", pausedDetails.nextStepLabel]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-wf-hint-line",
								children: "Press Resume to proceed, or enter feedback in the prompt input to pass instructions."
							})
						]
					}),
					isAborted && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-wf-body",
						"data-error": "true",
						children: state.error ? `Workflow failed at step ${state.stepIndex + 1} of ${run.workflow.steps.length}: ${state.error}` : `Workflow discarded at step ${state.stepIndex + 1} of ${run.workflow.steps.length}`
					})
				]
			})] });
		}
		// src/client/WorkflowErrorCard.tsx
		/**
		* Reconstructs the original slash command invocation string from error chat data.
		*/
		function resolveErrorCommand(data) {
			const rawArgs = typeof data.args === "string" ? data.args.trim() : "";
			const commandBadge = data.name ? `/${data.name}` : "/wf";
			return rawArgs.length > 0 ? `${commandBadge} ${rawArgs}` : commandBadge;
		}
		/**
		* Purpose: Renders a failed workflow command card in the conversation.chat.node slot.
		* Contract:
		* - Inputs: WorkflowErrorCardProps containing 'wf-error' chat node.
		* - Outputs: React JSX element rendering error details.
		* - Throws: None.
		*/
		function WorkflowErrorCard({ node }) {
			const data = node.data;
			const rawArgs = typeof data.args === "string" ? data.args.trim() : "";
			const errorText = data.text;
			const commandBadge = data.name ? `/${data.name}` : "/wf";
			const rawCommand = resolveErrorCommand(data);
			const [copied, setCopied] = (0, react.useState)(false);
			const handleCopy = () => {
				navigator.clipboard.writeText(rawCommand).then(() => {
					setCopied(true);
					setTimeout(() => setCopied(false), 2e3);
				}).catch(() => {});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowStyles, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wf-card",
				"data-state": "aborted",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-wf-header",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-wf-title-group",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-wf-command-badge",
								children: commandBadge
							}),
							rawArgs.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-wf-args",
								title: rawArgs,
								children: rawArgs
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-wf-copy-btn",
								"data-copied": copied ? "true" : "false",
								onClick: handleCopy,
								title: copied ? "Copied" : "Copy command",
								"aria-label": copied ? "Copied" : "Copy command",
								children: copied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyIcon, {})
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-wf-status",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-wf-badge-aborted",
							children: "✕ Failed"
						})
					})]
				}), errorText && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-wf-body",
					"data-error": "true",
					children: errorText
				})]
			})] });
		}
		// src/client/WorkflowMarkdown.tsx
		/**
		* Purpose: Render markdown through DSH's shared Markdown factory.
		* Contract:
		* - Inputs: text string, optional className, and renderFactorySlot.
		* - Outputs: Markdown-rendered block.
		*/
		function WorkflowMarkdown({ text, className, renderFactorySlot }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className,
				children: renderFactorySlot("conversation.chat.reasoning.content", {
					text,
					running: false
				})
			});
		}
		// src/client/WorkflowMarkdownResult.tsx
		/**
		* Purpose: Render workflow command outcomes through DSH's shared Markdown factory.
		* Contract:
		* - Inputs: Command lifecycle fields and the framework's factory renderer.
		* - Outputs: An always-visible result body with a command header and copy action.
		* - Throws: Clipboard failures propagate to the browser.
		*/
		function WorkflowMarkdownResult({ node, renderFactorySlot }) {
			const { outcome } = node;
			const state = outcome === null ? "running" : outcome.kind === "error" ? "aborted" : "completed";
			const command = node.name === null ? "" : `/${node.name}`;
			const rawArgs = typeof node.args === "string" && node.args.trim().length > 0 ? node.args.startsWith(" ") ? node.args : ` ${node.args}` : "";
			const rawCommand = command ? `${command}${rawArgs}` : "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowStyles, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wf-card",
				"data-state": state,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-wf-header",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-wf-title-group",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-wf-command-badge",
								children: command
							}), node.args && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-wf-args",
								title: node.args,
								children: node.args
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: `dsh-wf-badge-${state === "completed" ? "success" : state}`,
							children: outcome === null ? "Running…" : outcome.kind === "error" ? "Failed" : "Done"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-wf-copy-btn",
							title: "Copy command",
							"aria-label": "Copy command",
							onClick: () => navigator.clipboard.writeText(rawCommand),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyIcon, {})
						})
					]
				}), outcome !== null && outcome.text !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowMarkdown, {
					className: "dsh-wf-markdown-body",
					text: outcome.kind === "error" ? outcome.text.split("\n").map((line) => `    ${line}`).join("\n") : outcome.text,
					renderFactorySlot
				})]
			})] });
		}
		// src/client/WorkflowPrintStep.tsx
		/**
		* Markdown-rendered print output row mounted in conversation.chat.node slot.
		* CONTRACT:
		* - Input: ChatNodeViewProps with node containing WorkflowPrintChatData and factory renderer.
		* - Output: Markdown-rendered text block.
		*/
		function WorkflowPrintStep({ node, renderFactorySlot }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowStyles, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowMarkdown, {
				className: "dsh-wf-print-step",
				text: node.data.text,
				renderFactorySlot
			})] });
		}
		// src/client/actions.ts
		/**
		* Resolves a draft string into an executable /wf-resume command invocation.
		* CONTRACT:
		* - Input: optional draft string.
		* - Output: formatted command string (defaults to '/wf-resume', or '/wf-resume <draft>').
		*/
		function resolveResumeCommand(draft) {
			const trimmedDraft = (draft || "").trim();
			if (trimmedDraft.length === 0) return "/wf-resume";
			if (/^\/wf-resume(\s+.*)?$/.test(trimmedDraft)) return trimmedDraft;
			return `/wf-resume ${trimmedDraft}`;
		}
		/**
		* Internal helper to dispatch a workflow slash command with optimistic store update and rollback.
		*/
		async function dispatchWorkflowCommand(ctx, sessionId, command, optimisticStatus) {
			const current = getWorkflowState(sessionId);
			if (current) setWorkflowState(sessionId, {
				...current,
				state: {
					...current.state,
					status: optimisticStatus
				}
			}, current.invocation.runId);
			try {
				const binding = ctx.sessions.binding(sessionId);
				if (!binding) throw new Error(`Session "${sessionId}" is not active`);
				const result = await binding.session.command(command);
				if (!result.ok) throw new Error(`Command "${command}" failed: ${result.error.code}: ${result.error.message}`);
				if (!result.value.matched) throw new Error(`The host offers no ${command} command`);
			} catch (err) {
				if (current) {
					const active = getWorkflowState(sessionId);
					if (active && active.invocation.runId === current.invocation.runId) setWorkflowState(sessionId, current, current.invocation.runId);
					else setWorkflowRunState(current.invocation.runId, current);
				}
				throw err;
			}
		}
		/**
		* Purpose: Dispatches a resume slash command to the host and sets optimistic running state.
		* Contract:
		* - Inputs: Cordis WorkflowClientContext, sessionId, and optional command string.
		* - Outputs: Promise resolving when command is admitted and executed by host.
		* - Throws: Error when session is not active or command execution fails.
		*/
		async function sendResumeCommand(ctx, sessionId, command = "/wf-resume") {
			await dispatchWorkflowCommand(ctx, sessionId, command, "running");
		}
		/**
		* Purpose: Dispatches an abort slash command to the host and sets optimistic aborted state.
		* Contract:
		* - Inputs: Cordis WorkflowClientContext, sessionId, and optional command string.
		* - Outputs: Promise resolving when command is admitted and executed by host.
		* - Throws: Error when session is not active or command execution fails.
		*/
		async function sendDiscardCommand(ctx, sessionId, command = "/wf-abort") {
			await dispatchWorkflowCommand(ctx, sessionId, command, "aborted");
		}
		// src/client/WorkflowResumeButton.tsx
		/**
		* Derives contextual button label and tooltip for the resume button.
		* CONTRACT:
		* - Inputs: WorkflowRun (or undefined), and optional draft string.
		* - Outputs: ResumeButtonDetails with label and tooltip, or undefined if not resumable.
		*/
		function getResumeButtonDetails(run, draft = "") {
			if (!run) return;
			const details = getPausedGateDetails(run);
			if (!details) return;
			const { gate, isInterrupted, targetName } = details;
			const hasDraft = draft.trim().length > 0;
			return {
				label: targetName ? hasDraft ? `Resume with feedback: ${targetName}` : `Resume: ${targetName}` : hasDraft ? "Resume with feedback (Complete)" : "Resume (Complete)",
				tooltip: isInterrupted ? `Resume workflow at current step: ${targetName ?? "Step"}${hasDraft ? ". Feedback will be sent as user instructions." : ""}` : `Resume workflow${gate ? ` (Gate: ${gate})` : ""} → Next: ${targetName ?? "Complete"}${hasDraft ? ". Feedback will be sent as user instructions." : ""}`
			};
		}
		/**
		* Purpose: Resume and discard controls in the session composer toolbar.
		* Contract:
		* - Inputs: Canonical session input props.
		* - Outputs: Toolbar controls while the workflow is paused, otherwise null.
		* - Errors: Reports dispatch failures without consuming unadmitted drafts.
		*/
		function WorkflowResumeButton({ sessionId, useInput, inputActions }) {
			const ctx = useWorkflowClientContext();
			const draft = useInput((state) => state.draft);
			const details = getResumeButtonDetails(useWorkflowState(sessionId), draft);
			if (!details) return null;
			const handleResume = async () => {
				try {
					const commandToSend = resolveResumeCommand(draft);
					const binding = ctx.sessions.binding(sessionId);
					if (!binding) throw new Error(`Session "${sessionId}" is not active`);
					const draftRev = inputActions.captureInsertion().draftRev;
					const clearDraft = () => {
						if (inputActions.captureInsertion().draftRev === draftRev) inputActions.setDraft("");
					};
					const unsubscribe = binding.eventSource.subscribe(() => {
						const { change } = binding.eventSource.getSnapshot();
						if (change.kind !== "append") return;
						if (!change.entries.some(({ event }) => event.type === "command/run" && event.data.name === "wf-resume" && event.data.args === commandToSend.slice(10))) return;
						unsubscribe();
						clearDraft();
					});
					try {
						await sendResumeCommand(ctx, sessionId, commandToSend);
						clearDraft();
					} finally {
						unsubscribe();
					}
				} catch (err) {
					console.error("Failed to resume workflow:", err);
				}
			};
			const handleDiscard = async () => {
				try {
					await sendDiscardCommand(ctx, sessionId);
				} catch (err) {
					console.error("Failed to discard workflow:", err);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowStyles, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-wf-toolbar-group",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dsh-wf-resume-btn",
					onClick: handleResume,
					title: details.tooltip,
					"aria-label": details.tooltip,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ResumePlayIcon, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-wf-resume-btn-label",
						children: details.label
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dsh-wf-discard-btn",
					onClick: handleDiscard,
					title: "Discard workflow",
					"aria-label": "Discard workflow",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DiscardIcon, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-wf-discard-btn-label",
						children: "Discard"
					})]
				})]
			})] });
		}
		// src/client/WorkflowStepRow.tsx
		/**
		* Purpose: Derives step execution status from workflow run state and node data.
		* Contract:
		* - Inputs: stepData object containing stepIndex and kind, optional WorkflowRun.
		* - Outputs: StepStatus enum representing current execution lifecycle.
		* - Throws: None.
		*/
		function deriveStepStatus(stepData, run) {
			if (run) {
				const { status, stepIndex: activeStepIndex, error } = run.state;
				if (status === "completed" || stepData.stepIndex < activeStepIndex) return "done";
				if (status === "aborted") return error ? "error" : "aborted";
				if (status === "paused") return "paused";
				if (stepData.kind === "error") return error ? "error" : "aborted";
				return "running";
			}
			if (stepData.kind === "error") return "error";
			return "done";
		}
		/**
		* Step progress row mounted in conversation.chat.node slot.
		* CONTRACT:
		* - Input: ChatNodeViewProps with node containing WorkflowStepChatData.
		* - Output: formatted row with step status icon, label, and lifecycle badge.
		*/
		function WorkflowStepRow({ node }) {
			const run = useWorkflowRunState(node.data.runId);
			const status = deriveStepStatus(node.data, run);
			const errorMessage = status === "error" && run?.state.error ? run.state.error : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowStyles, {}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-wf-step-row",
					"data-kind": "step",
					"data-status": status,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dsh-wf-step-icon",
							"data-status": status,
							"aria-hidden": "true",
							children: [
								status === "running" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-wf-pulse-dot" }),
								status === "done" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, {}),
								status === "paused" && "❚❚",
								status === "aborted" && "✕",
								status === "error" && "✕"
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-wf-step-label",
							children: node.data.label
						}),
						status === "running" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-wf-badge-running",
							children: "Running..."
						}),
						status === "paused" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-wf-badge-paused",
							children: "Paused"
						}),
						status === "aborted" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-wf-badge-aborted",
							children: "Discarded"
						}),
						status === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-wf-badge-aborted",
							children: "✕ Failed"
						})
					]
				}),
				errorMessage && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-wf-step-error",
					children: errorMessage
				})
			] });
		}
		// src/client/index.tsx
		const inject = [
			"slots",
			"conversation",
			"uiConversation",
			"sessions"
		];
		/**
		* Applies workflow runner client plugin to the Cordis client container.
		* CONTRACT:
		* - Input: Cordis ClientContext instance with injected slots, conversation, uiConversation, and sessions services.
		* - Output: void (registers slots and effects).
		*/
		function apply(ctx) {
			ctx.effect(() => registerWorkflowChatNodes(ctx), "workflow-runner: chat-nodes");
			ctx.effect(() => ctx.slots.inject("conversation.chat.node", () => {
				const unregisterState = ctx.slots.register({
					name: "conversation.chat.node",
					key: "wf-state"
				}, WorkflowCommandCard);
				const unregisterStep = ctx.slots.register({
					name: "conversation.chat.node",
					key: "wf-step"
				}, WorkflowStepRow);
				const unregisterPrint = ctx.slots.register({
					name: "conversation.chat.node",
					key: "wf-print"
				}, WorkflowPrintStep);
				const unregisterError = ctx.slots.register({
					name: "conversation.chat.node",
					key: "wf-error"
				}, WorkflowErrorCard);
				const unregisterList = ctx.slots.register({
					name: "conversation.chat.node",
					key: "wf-list"
				}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowMarkdownResult, {
					node: props.node.data,
					renderFactorySlot: props.renderFactorySlot
				}));
				return () => {
					unregisterState();
					unregisterStep();
					unregisterPrint();
					unregisterError();
					unregisterList();
				};
			}), "workflow-runner: chat.node");
			ctx.effect(() => ctx.slots.inject("conversation.chat.commandview", () => {
				const unregisterWf = ctx.slots.register({
					name: "conversation.chat.commandview",
					key: "wf"
				}, () => null);
				const unregisterResume = ctx.slots.register({
					name: "conversation.chat.commandview",
					key: "wf-resume"
				}, () => null);
				const unregisterAbort = ctx.slots.register({
					name: "conversation.chat.commandview",
					key: "wf-abort"
				}, () => null);
				const unregisterEvent = ctx.slots.register({
					name: "conversation.chat.commandview",
					key: WORKFLOW_EVENT_NAME
				}, () => null);
				const unregisterList = ctx.slots.register({
					name: "conversation.chat.commandview",
					key: "wf-list"
				}, () => null);
				const unregisterValidate = ctx.slots.register({
					name: "conversation.chat.commandview",
					key: "wf-validate"
				}, WorkflowMarkdownResult);
				return () => {
					unregisterWf();
					unregisterResume();
					unregisterAbort();
					unregisterEvent();
					unregisterList();
					unregisterValidate();
				};
			}), "workflow-runner: commandview-custom");
			ctx.effect(() => ctx.slots.inject("conversation.input.right", () => {
				const unregisterResume = ctx.slots.register({
					name: "conversation.input.right",
					id: "wf-resume",
					order: 50
				}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowClientContext.Provider, {
					value: ctx,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkflowResumeButton, { ...props })
				}));
				return () => {
					unregisterResume();
				};
			}), "workflow-runner: input.right");
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
