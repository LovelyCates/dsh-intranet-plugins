window.__ModuleLoader__.load({
	id: "@lukstei/dsh-session-handoff",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react = require("react");
		/**
		* The launched Session id carried by one durable event, or `undefined` when the
		* event is not a successful handoff launch.
		*/
		function launchedSessionId(event) {
			if (event.type !== "command/done") return void 0;
			if (event.data.kind !== "success") return void 0;
			const { text } = event.data;
			if (typeof text !== "string" || !text.startsWith("Handoff launched: ")) return;
			return text.slice(18);
		}
		// src/limits.ts
		const BUILTIN_LIMITS = {
			warm: {
				soft: 1e5,
				strong: 15e4
			},
			cold: {
				soft: 7e4,
				strong: 1e5
			},
			cacheTtlMs: 3e5
		};
		/** Precedence: `models["provider/model"]`, then `providers[provider]`, then `defaults`, then the built-ins. */
		function resolveLimits(config, route) {
			const layers = [
				config.defaults,
				route === void 0 || config.providers === void 0 ? void 0 : config.providers[route.provider],
				route === void 0 || config.models === void 0 ? void 0 : config.models[`${route.provider}/${route.model}`]
			];
			const pick = (key, fallback) => {
				let value = fallback;
				for (const layer of layers) if (layer !== void 0 && layer[key] !== void 0) value = layer[key];
				return value;
			};
			return {
				warm: {
					soft: pick("warmSoft", BUILTIN_LIMITS.warm.soft),
					strong: pick("warmStrong", BUILTIN_LIMITS.warm.strong)
				},
				cold: {
					soft: pick("coldSoft", BUILTIN_LIMITS.cold.soft),
					strong: pick("coldStrong", BUILTIN_LIMITS.cold.strong)
				},
				cacheTtlMs: pick("cacheTtlMs", BUILTIN_LIMITS.cacheTtlMs)
			};
		}
		/** Name of the page global the Host fills with the validated config. */
		const CONFIG_GLOBAL = "__DSH_SESSION_HANDOFF_CONFIG__";
		// src/client/acp-usage.ts
		let subscribe;
		const listeners = /* @__PURE__ */ new Set();
		function setAcpUsageSubscriber(next) {
			subscribe = next;
			for (const listener of listeners) listener();
		}
		/** `useSyncExternalStore` seat, so a ring mounted before the adapter or after a reconnect re-subscribes. */
		function subscribeAcpUsageSubscriber(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		function currentAcpUsageSubscriber() {
			return subscribe;
		}
		// src/client/level.ts
		const SOFT_WINDOW_SHARE = .6;
		const STRONG_WINDOW_SHARE = .8;
		function handoffLevel(pressureTokens, contextWindow, cold, limits) {
			if (pressureTokens === void 0) return "none";
			const bar = cold ? limits.cold : limits.warm;
			const soft = contextWindow === void 0 ? bar.soft : Math.min(bar.soft, SOFT_WINDOW_SHARE * contextWindow);
			if (pressureTokens >= (contextWindow === void 0 ? bar.strong : Math.min(bar.strong, STRONG_WINDOW_SHARE * contextWindow))) return "strong";
			return pressureTokens >= soft ? "soft" : "none";
		}
		// src/client/ring.ts
		const COLOR = {
			soft: "#d9a400",
			strong: "#d62839"
		};
		/** Gauge icon beside the send button once the session is big enough that `/handoff` pays off. */
		function HandoffRing({ sessionId, useProjection, useSession, onHandoff, loadRoute, config }) {
			const pressure = useProjection("contextPressure");
			const listMetadata = useProjection("sessionListMetadata");
			const running = useSession((session) => session.running);
			const [acpState, setAcpState] = (0, react.useState)(void 0);
			const [routeState, setRouteState] = (0, react.useState)(void 0);
			const [cold, setCold] = (0, react.useState)(false);
			const [pendingSession, setPendingSession] = (0, react.useState)(void 0);
			const subscribeUsage = (0, react.useSyncExternalStore)(subscribeAcpUsageSubscriber, currentAcpUsageSubscriber);
			(0, react.useEffect)(() => {
				if (subscribeUsage === void 0) return;
				let live = true;
				const off = subscribeUsage(sessionId, (usage) => {
					if (live) setAcpState({
						sessionId,
						usage
					});
				});
				return () => {
					live = false;
					off();
				};
			}, [sessionId, subscribeUsage]);
			(0, react.useEffect)(() => {
				if (running) return;
				let live = true;
				loadRoute(sessionId).then((current) => {
					if (live) setRouteState({
						sessionId,
						route: current
					});
				}).catch(() => {});
				return () => {
					live = false;
				};
			}, [
				sessionId,
				running,
				loadRoute
			]);
			const acp = subscribeUsage !== void 0 && acpState !== void 0 && acpState.sessionId === sessionId ? acpState.usage : void 0;
			const limits = resolveLimits(config, routeState !== void 0 && routeState.sessionId === sessionId ? routeState.route : void 0);
			const tokens = pressure !== void 0 && pressure.pressureTokens !== void 0 ? pressure.pressureTokens : acp === void 0 ? void 0 : acp.used;
			const window = pressure !== void 0 && pressure.contextWindow !== void 0 ? pressure.contextWindow : acp === void 0 ? void 0 : acp.size;
			const lastPromptAt = listMetadata === void 0 ? null : listMetadata.lastPromptAt;
			const activityRef = (0, react.useRef)({
				sessionId,
				tokens: void 0,
				wasRunning: false,
				touchedAt: void 0
			});
			(0, react.useEffect)(() => {
				if (activityRef.current.sessionId !== sessionId) activityRef.current = {
					sessionId,
					tokens: void 0,
					wasRunning: false,
					touchedAt: void 0
				};
				const activity = activityRef.current;
				const now = Date.now();
				if (running) {
					activity.wasRunning = true;
					activity.touchedAt = now;
					activity.tokens = tokens;
					setCold(false);
					return;
				}
				if (activity.wasRunning || activity.tokens !== void 0 && tokens !== void 0 && activity.tokens !== tokens) {
					activity.wasRunning = false;
					activity.touchedAt = now;
				}
				activity.tokens = tokens;
				const warmSince = activity.touchedAt !== void 0 ? activity.touchedAt : lastPromptAt === null ? void 0 : lastPromptAt;
				const delay = warmSince === void 0 ? limits.cacheTtlMs : warmSince + limits.cacheTtlMs - now;
				if (delay <= 0) {
					setCold(true);
					return;
				}
				setCold(false);
				const timer = setTimeout(() => setCold(true), delay);
				return () => clearTimeout(timer);
			}, [
				sessionId,
				tokens,
				running,
				limits.cacheTtlMs,
				lastPromptAt
			]);
			const level = handoffLevel(tokens, window, cold, limits);
			if (level === "none" || tokens === void 0) return null;
			const k = Math.round(tokens / 1e3);
			const pending = pendingSession === sessionId;
			const isDisabled = running || pending;
			const startHandoff = async () => {
				if (isDisabled) return;
				setPendingSession(sessionId);
				try {
					await onHandoff(sessionId);
				} catch (error) {
					console.error("session-handoff: handoff failed", error);
				} finally {
					setPendingSession((current) => current === sessionId ? void 0 : current);
				}
			};
			const label = `Context ${k}k tokens: ${cold ? "cache is cold, a fresh session is cheaper now" : "consider a fresh session"}. ${pending ? "Handing off…" : running ? "Wait for the current turn to finish to hand off (/handoff)" : "Click to hand off (/handoff)"}`;
			return (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
				label,
				side: "top",
				portal: true,
				disabled: isDisabled,
				children: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "ghost",
					size: "sm",
					disabled: isDisabled,
					title: isDisabled ? label : void 0,
					"aria-label": label,
					style: {
						color: COLOR[level],
						padding: 0,
						width: 28
					},
					icon: (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.IconGaugeOutlineMedium, { size: 16 }),
					onClick: () => void startHandoff()
				})
			});
		}
		// src/client/index.ts
		const inject = [
			"sessions",
			"splitView",
			"slots",
			"commandUi",
			"modelDirectories",
			"conversation"
		];
		const ATTACHMENTS_DROPPED_NOTICE = "Attached files or images from the previous session's draft were not carried over.";
		function extractCarryoverDraft(state) {
			if (state.phase !== "plain") return void 0;
			const trimmed = state.draft.trim();
			const isHandoffDraft = /^\/handoff(?:\s|$)/u.test(trimmed) || trimmed !== "" && "/handoff".startsWith(trimmed.toLowerCase());
			const hasText = trimmed !== "" && !isHandoffDraft;
			const droppedAttachments = state.attachmentIds.length > 0;
			if (!hasText && !droppedAttachments) return void 0;
			return {
				...hasText ? { prompt: state.draft } : {},
				droppedAttachments
			};
		}
		/**
		* Open every session the Host reports as launched as a pane of its own. A slash
		* command cannot reach the client, so the Host publishes the new id in the
		* command's own `command/done` record and this plugin reads that durable window
		* back.
		*
		* The pane is added through the split store, not `uiWorkspace.openSession`: the
		* split view patches that method into a read-only overlay, whose embedded
		* transcript has no composer of its own, so the prompts would keep landing in
		* the session of the pane underneath.
		*/
		function apply(ctx) {
			const sessions = ctx.sessions;
			const off = /* @__PURE__ */ new Map();
			const markDone = async (id) => {
				await sessions.using(id, { source: "splitView" }, async (reference) => {
					await reference.binding.session.command(`/kanban ${JSON.stringify({
						action: "done",
						doneAt: Date.now()
					})}`);
				});
			};
			const run = async (id, line) => {
				await sessions.using(id, { source: "splitView" }, async (reference) => {
					const result = await reference.binding.session.command(line);
					if (!result.ok) console.warn(`session-handoff: ${line} failed`, result);
				});
			};
			const injectedConfig = globalThis[CONFIG_GLOBAL];
			const config = injectedConfig === void 0 ? {} : injectedConfig;
			const loadRoute = async (id) => {
				const { current } = await ctx.modelDirectories.directoryFor(id).load();
				return current === null ? void 0 : current;
			};
			const handoff = (id) => run(id, "/handoff");
			ctx.effect(() => ctx.commandUi.decorate({
				name: "handoff",
				available: () => true,
				ui: {
					kind: "popupSelect",
					searchMode: "fuzzy-label",
					options: async (session) => {
						const state = await ctx.modelDirectories.directoryFor(session.sessionId).load();
						return state.groups.flatMap((group) => group.models.map((model) => ({
							id: `${group.id}/${model.id}`,
							label: model.name,
							group: {
								name: group.id,
								label: group.name
							},
							...state.current !== null && state.current.provider === group.id && state.current.model === model.id ? { active: true } : {}
						})));
					},
					onSelect: (option, session) => run(session.sessionId, `/handoff ${option.id}`)
				}
			}), "session-handoff: /handoff picker");
			const watch = (id) => {
				const binding = sessions.binding(id);
				if (binding === void 0) return;
				const unsubscribe = binding.eventSource.subscribe(() => {
					const { change } = binding.eventSource.getSnapshot();
					if (change.kind !== "append") return;
					for (const entry of change.entries) {
						if (entry.type !== "event") continue;
						const launched = launchedSessionId(entry.event);
						if (launched === void 0) continue;
						const sourceScope = sessions.scope(id);
						let carryover;
						if (sourceScope !== void 0) {
							const sourceInput = ctx.conversation.input.for(sourceScope);
							carryover = extractCarryoverDraft(sourceInput.state.getSnapshot());
							if (carryover !== void 0 && carryover.prompt !== void 0) sourceInput.setDraft("");
						}
						ctx.splitView.replaceSession(id, launched);
						if (carryover !== void 0) {
							const targetBinding = sessions.binding(launched);
							if (targetBinding !== void 0) {
								if (carryover.prompt !== void 0) ctx.conversation.input.requestDraftInitialization(targetBinding, {
									prompt: carryover.prompt,
									whenDraftExists: "keep"
								});
								if (carryover.droppedAttachments) ctx.conversation.input.for(targetBinding.ctx).notify("info", ATTACHMENTS_DROPPED_NOTICE);
							}
						}
						markDone(id);
						return;
					}
				});
				off.set(id, unsubscribe);
			};
			const sync = () => {
				for (const id of sessions.list.getSnapshot().ids) {
					if (off.has(id)) continue;
					watch(id);
				}
				for (const [id, unsubscribe] of off) {
					if (sessions.binding(id) !== void 0) continue;
					unsubscribe();
					off.delete(id);
				}
			};
			ctx.effect(() => ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
				name: "conversation.input.right",
				id: "session-handoff.ring",
				order: 1e3,
				inject: () => ({
					onHandoff: handoff,
					loadRoute,
					config
				})
			}, HandoffRing)), "session-handoff: handoff ring");
			ctx.inject(["remote", "remote.dshAcp"], (acpCtx) => {
				const remote = acpCtx.remote.dshAcp;
				const subscribeFor = () => (id, onUsage) => {
					const controller = new AbortController();
					(async () => {
						try {
							for await (const frame of remote.agentSessionFollow(id, controller.signal)) {
								if (controller.signal.aborted) return;
								onUsage(frame.snapshot === null || frame.snapshot.contextUsage === null ? void 0 : frame.snapshot.contextUsage);
							}
						} catch (error) {
							if (!controller.signal.aborted) console.warn("session-handoff: ACP usage unavailable", error);
						}
					})();
					return () => {
						controller.abort();
					};
				};
				setAcpUsageSubscriber(subscribeFor());
				const offReset = acpCtx.on("connection/reset", () => {
					setAcpUsageSubscriber(subscribeFor());
				});
				return () => {
					offReset();
					setAcpUsageSubscriber(void 0);
				};
			});
			const dispose = sessions.list.subscribe(sync);
			sync();
			ctx.effect(() => () => {
				dispose();
				for (const unsubscribe of off.values()) unsubscribe();
				off.clear();
			}, "session-handoff: launch watcher");
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
