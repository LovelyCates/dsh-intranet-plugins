window.__ModuleLoader__.load({
	id: "dsh-quick-replies",
	factory: (require) => {
		var module = { exports: {} };
		module.exports;
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/send/sender.ts
		const DEFAULT_ADMISSION_TIMEOUT_MS = 15e3;
		/**
		* Remote failure codes that are a DEFINITE business refusal (the prompt was
		* not admitted, the answer is authoritative). Everything else — carrier,
		* dispatch, or unclassified failures — is outcome-UNKNOWN: the plugin must
		* not pretend the message did or did not land.
		*/
		const BUSINESS_REFUSAL_CODES = /* @__PURE__ */ new Set([
			"gateway/bad-request",
			"session/not-found",
			"session/agent-busy",
			"session/model-unavailable",
			"session/conflict",
			"session/steer-unavailable",
			"session/invalid-time-zone",
			"session/attachment-invalid"
		]);
		function refused(code) {
			return {
				kind: "refused",
				refusal: { code }
			};
		}
		var QuickReplySender = class {
			sessions = /* @__PURE__ */ new Map();
			listeners = /* @__PURE__ */ new Map();
			/** @internal test seam: number of prompt calls issued (specs assert this). */
			promptCalls = 0;
			ensure(sessionId) {
				let state = this.sessions.get(sessionId);
				if (state === void 0) {
					state = {
						busy: false,
						seq: 0,
						last: null,
						lastSubmittedAt: 0,
						lastSubmittedItemId: null,
						view: {
							busy: false,
							last: null
						}
					};
					this.sessions.set(sessionId, state);
				}
				return state;
			}
			notify(sessionId) {
				const set = this.listeners.get(sessionId);
				if (set === void 0) return;
				for (const listener of [...set]) try {
					listener();
				} catch {}
			}
			/** Rebuild the published view from state and fan out (one publish site). */
			publish(sessionId, state) {
				state.view = {
					busy: state.busy,
					last: state.last
				};
				this.notify(sessionId);
			}
			get(sessionId) {
				return this.ensure(sessionId).view;
			}
			subscribe(sessionId, listener) {
				let set = this.listeners.get(sessionId);
				if (set === void 0) {
					set = /* @__PURE__ */ new Set();
					this.listeners.set(sessionId, set);
				}
				set.add(listener);
				return () => {
					set.delete(listener);
					if (set.size === 0) this.listeners.delete(sessionId);
				};
			}
			/** Forget per-session state (bar teardown; settled feedback is already recorded). */
			dispose(sessionId) {
				this.sessions.delete(sessionId);
				this.listeners.delete(sessionId);
			}
			/**
			* Synchronously attempt one send. Every guard runs before any await; when the
			* answer is `accepted`, the per-session lock is already held and `settled`
			* resolves when the admission round-trip settles (or expires).
			*/
			begin(env, sessionId, item) {
				const state = this.ensure(sessionId);
				if (state.busy) return { kind: "busy" };
				let runtime;
				try {
					runtime = env.resolveSession(sessionId);
				} catch {
					return refused("no-session-face");
				}
				if (runtime === void 0) return refused("no-session");
				let snapshot;
				try {
					snapshot = runtime.face.getSnapshot();
				} catch {
					return refused("no-session-face");
				}
				const guard = this.guard(env, sessionId, item, snapshot);
				if (guard !== null) return refused(guard);
				const mode = snapshot.running === true ? "steer" : "queue";
				const now = env.now();
				if (state.lastSubmittedItemId === item.id && state.lastSubmittedAt !== 0 && now - state.lastSubmittedAt < env.debounceMs()) return { kind: "duplicate-window" };
				const seq = state.seq + 1;
				state.seq = seq;
				state.busy = true;
				state.last = null;
				this.publish(sessionId, state);
				const text = item.content;
				const face = runtime.face;
				return {
					kind: "accepted",
					mode,
					settled: this.runAdmission(env, sessionId, face, item.id, text, mode, seq, now)
				};
			}
			/** Pre-flight checks; a non-null return refuses the send. */
			guard(env, sessionId, item, snapshot) {
				if (!item.enabled) return "item-disabled";
				if (snapshot.removed === true) return "session-removed";
				if (snapshot.subagent !== null && snapshot.subagent !== void 0) return "subagent-session";
				if (snapshot.openState !== void 0 && snapshot.openState !== "open" && snapshot.openState !== "cold" && snapshot.openState !== "loading") return "session-not-open";
				if (snapshot.openError !== void 0 && snapshot.openError !== null) return "session-not-open";
				if (snapshot.blank === true) return "session-blank";
				try {
					if (env.connectionState() === "disconnected") return "disconnected";
				} catch {}
				try {
					if (env.composerBlockOf(sessionId) !== void 0) return "composer-blocked";
				} catch {}
				try {
					if (env.inputPhase() !== void 0 && env.inputPhase() !== "plain") return "input-busy";
				} catch {}
				return null;
			}
			async runAdmission(env, sessionId, face, itemId, text, mode, seq, startedAt) {
				this.promptCalls += 1;
				let settled;
				try {
					const admission = face.prompt([{
						type: "text",
						text
					}], mode);
					settled = await this.raceAdmission(env, admission, mode);
				} catch {
					settled = {
						kind: "failure",
						tone: "cancelled"
					};
				}
				const state = this.sessions.get(sessionId);
				if (state !== void 0 && state.seq === seq) {
					state.busy = false;
					if (settled.kind === "submitted") {
						state.lastSubmittedAt = startedAt;
						state.lastSubmittedItemId = itemId;
					}
					state.last = settled;
					this.publish(sessionId, state);
				}
				return settled;
			}
			/**
			* Bound the admission round-trip. On expiry the outcome is UNKNOWN and this
			* attempt's lock is released; the underlying promise is deliberately NOT
			* aborted and NOT re-sent. If it settles later it can only update this same
			* attempt (never a newer one — `seq` guards every write).
			*/
			async raceAdmission(env, admission, mode) {
				let timer;
				const expiry = new Promise((resolve) => {
					timer = setTimeout(() => resolve("expired"), env.admissionTimeoutMs());
				});
				try {
					const outcome = await Promise.race([admission, expiry]);
					if (outcome === "expired") return {
						kind: "failure",
						tone: "unknown"
					};
					return this.classify(outcome, mode);
				} finally {
					if (timer !== void 0) clearTimeout(timer);
				}
			}
			classify(result, mode) {
				if (result.ok && result.value.accepted === true) return {
					kind: "submitted",
					mode
				};
				const error = result.error;
				const code = error?.code;
				const detail = error?.message;
				if (code !== void 0 && BUSINESS_REFUSAL_CODES.has(code)) return {
					kind: "failure",
					tone: "business",
					code,
					detail
				};
				if (code === "gateway/cancelled") return {
					kind: "failure",
					tone: "cancelled",
					code,
					detail
				};
				return {
					kind: "failure",
					tone: "unknown",
					code,
					detail
				};
			}
		};
		//#endregion
		//#region src/shared/limits.ts
		/**
		* Settings namespace owning the reply library.
		*
		* DSH 0.1.7 identifies a settings form by the Loader entry id
		* (`docs/subsystems/settings.md`), so this is the plugin's own bundle-patch id
		* — `cordis.patch.yml` must keep inserting `id: dsh-quick-replies`. It was
		* `quick-replies` while 0.1.6 registered an independent namespace at runtime.
		*/
		const QR_NAMESPACE = "dsh-quick-replies";
		const MAX_CONTENT_CODE_POINTS = 8e3;
		const ID_PATTERN = /^[A-Za-z0-9._:-]+$/;
		//#endregion
		//#region src/shared/text.ts
		/**
		* dsh-quick-replies — Unicode text helpers.
		*
		* Length constraints are measured in Unicode CODE POINTS (not UTF-16 code
		* units, so astral emoji count as one) and emptiness is decided by Unicode
		* whitespace only — the plugin never trims stored bodies.
		*/
		/** Count Unicode code points of a string. */
		function codePointLength(text) {
			let count = 0;
			for (const _ of text) count += 1;
			return count;
		}
		/** Whether the text is empty or only Unicode whitespace (no trimming performed). */
		function isBlank(text) {
			return text.trim().length === 0;
		}
		/** UTF-8 byte length (matches the import size gate). */
		function utf8Bytes(text) {
			return new TextEncoder().encode(text).length;
		}
		//#endregion
		//#region src/shared/validate.ts
		/**
		* dsh-quick-replies — strict library validation shared by every gate.
		*
		* One implementation is used by the client store when mirroring the settings
		* channel and by the import preview, so a malformed section can never slip past
		* one gate while another rejects it. Values are treated as untrusted JSON (the
		* profile patch and imported files can be edited by hand or by another
		* browser), so every field is re-proved, unknown structure is refused, and
		* nothing is ever coerced.
		*/
		const ALLOWED_TOP_KEYS = /* @__PURE__ */ new Set(["schemaVersion", "items"]);
		const ALLOWED_ITEM_KEYS = /* @__PURE__ */ new Set([
			"id",
			"label",
			"content",
			"enabled"
		]);
		function isRecord$1(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		function hasOnlyKeys(record, allowed) {
			for (const key of Object.keys(record)) if (!allowed.has(key)) return false;
			return true;
		}
		function validId(id) {
			if (typeof id !== "string") return false;
			if (id.length === 0 || id.length > 64) return false;
			return ID_PATTERN.test(id);
		}
		/**
		* Strictly judge one resolved settings section (untrusted). The section is a
		* record with exactly `schemaVersion` + `items`; items are strict records of
		* id/label/content/enabled meeting the V1 product limits.
		*/
		function judgeSection(value) {
			if (!isRecord$1(value)) return {
				kind: "invalid",
				issue: "not-object"
			};
			if (!hasOnlyKeys(value, ALLOWED_TOP_KEYS)) return {
				kind: "invalid",
				issue: "extra-top-level-key"
			};
			if (value.schemaVersion !== 1) return {
				kind: "unsupported-version",
				version: value.schemaVersion
			};
			const items = value.items;
			if (!Array.isArray(items)) return {
				kind: "invalid",
				issue: "items-not-array"
			};
			if (items.length > 50) return {
				kind: "invalid",
				issue: "too-many-items"
			};
			const seen = /* @__PURE__ */ new Set();
			for (const entry of items) {
				if (!isRecord$1(entry)) return {
					kind: "invalid",
					issue: "item-not-object"
				};
				if (!hasOnlyKeys(entry, ALLOWED_ITEM_KEYS)) return {
					kind: "invalid",
					issue: "item-extra-key"
				};
				const { id, label, content, enabled } = entry;
				if (!validId(id)) return {
					kind: "invalid",
					issue: "item-id-invalid"
				};
				if (seen.has(id)) return {
					kind: "invalid",
					issue: "item-id-not-unique"
				};
				seen.add(id);
				if (typeof label !== "string" || label.length === 0) return {
					kind: "invalid",
					issue: "item-label-invalid"
				};
				if (codePointLength(label) > 40) return {
					kind: "invalid",
					issue: "item-label-too-long"
				};
				if (typeof content !== "string" || content.length === 0) return {
					kind: "invalid",
					issue: "item-content-invalid"
				};
				if (codePointLength(content) < 1) return {
					kind: "invalid",
					issue: "item-content-invalid"
				};
				if (isBlank(content)) return {
					kind: "invalid",
					issue: "item-content-blank"
				};
				if (codePointLength(content) > 8e3) return {
					kind: "invalid",
					issue: "item-content-too-long"
				};
				if (typeof enabled !== "boolean") return {
					kind: "invalid",
					issue: "item-enabled-invalid"
				};
			}
			return {
				kind: "ok",
				data: value
			};
		}
		/**
		* Single-item edits (create/update from the management form) are validated the
		* same way the import path is — never only by HTML maxlength.
		* @returns the issue code, or null when the item is acceptable.
		*/
		function judgeItem(input) {
			const judged = judgeSection({
				schemaVersion: 1,
				items: [input]
			});
			if (judged.kind === "ok") return null;
			return judged.kind === "invalid" ? judged.issue : "item-content-invalid";
		}
		//#endregion
		//#region src/client/settings/libraryStore.ts
		/**
		* dsh-quick-replies — library store (browser half).
		*
		* Owns the reactive mirror over the `dsh-quick-replies` settings entry and
		* every CRUD operation the management UI issues. Rules (docs/REQUIREMENTS.md
		* FR-08/FR-09):
		*
		* - While the scope is loading, NO sendable (possibly stale or fabricated)
		*   data is exposed. An unavailable/read-only scope disables editing
		*   with a truthful reason. A scope that turns bad (hand-edited document,
		*   unknown future schema version) keeps the last confirmed good snapshot for
		*   sending but shows the storage problem — it never silently falls back.
		* - Every write goes through one namespace mutation with an expectedRevision
		*   fence captured at the moment the caller derived the new items. A conflict
		*   rejects and is surfaced (the caller keeps its unsaved form and asks the
		*   user to re-confirm) — the store never retries the overwrite by itself.
		* - Imports replace the library as ONE atomic operation (preview elsewhere,
		*   single mutate here); an error cannot leave a partial save.
		*/
		function stateOf(scope) {
			const snap = scope.getSnapshot();
			if (snap.status === "loading") return {
				status: "loading",
				items: [],
				lastGoodItems: [],
				note: "ok",
				editable: false,
				revision: snap.revision
			};
			if (snap.status === "unavailable") return {
				status: "unavailable",
				items: [],
				lastGoodItems: [],
				note: "unavailable",
				editable: false,
				revision: snap.revision
			};
			const writable = snap.writable === true;
			const note = writable ? "ok" : "readonly";
			const judged = judgeSection(snap.value);
			if (judged.kind === "ok") return {
				status: "ready",
				items: judged.data.items.map((item) => ({ ...item })),
				lastGoodItems: judged.data.items.map((item) => ({ ...item })),
				note,
				editable: writable,
				revision: snap.revision
			};
			return {
				status: "ready",
				items: [],
				lastGoodItems: [],
				note: judged.kind === "unsupported-version" ? "unsupported-version" : "invalid-section",
				editable: false,
				revision: snap.revision
			};
		}
		function createLibraryStore() {
			let state = {
				status: "loading",
				items: [],
				lastGoodItems: [],
				note: "ok",
				editable: false,
				revision: void 0
			};
			let scope;
			let attachedRevision = 0;
			const listeners = /* @__PURE__ */ new Set();
			const publish = (next) => {
				if (next.status === state.status && next.editable === state.editable && next.note === state.note && next.revision === state.revision && JSON.stringify(next.items) === JSON.stringify(state.items)) return;
				state = next;
				for (const listener of [...listeners]) try {
					listener();
				} catch {}
			};
			const sync = () => {
				if (scope === void 0) return;
				let next;
				try {
					next = stateOf(scope);
				} catch {
					next = {
						status: "unavailable",
						items: [],
						lastGoodItems: state.lastGoodItems,
						note: "unavailable",
						editable: false,
						revision: void 0
					};
				}
				if (next.status === "ready" && (next.note === "unsupported-version" || next.note === "invalid-section")) {
					const retained = state.lastGoodItems;
					next = {
						...next,
						items: retained.map((item) => ({ ...item })),
						lastGoodItems: retained
					};
				}
				publish(next);
			};
			return {
				get: () => state,
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				attach(bound) {
					scope = bound;
					attachedRevision += 1;
					sync();
					const dispose = bound.subscribe(() => {
						sync();
					});
					return () => {
						dispose();
						attachedRevision -= 1;
						if (attachedRevision === 0) scope = void 0;
					};
				},
				async save(change) {
					if (scope === void 0) throw new Error("library unavailable");
					const ops = [{
						op: "set",
						path: ["items"],
						value: change.items
					}];
					await scope.mutate(ops, change.expectedRevision);
					sync();
				}
			};
		}
		//#endregion
		//#region src/client/settings/hostDirectScope.ts
		/** A refused namespace write; `code` keeps the Host's own diagnosis. */
		var SettingsWriteFailure = class extends Error {
			code;
			constructor(code, message) {
				super(message === void 0 || message === "" ? code : message);
				this.name = "SettingsWriteFailure";
				this.code = code;
			}
		};
		function isRecord(value) {
			return typeof value === "object" && value !== null;
		}
		/**
		* Guard: does this value look like the `remote.settings` namespace face?
		* Applied to a bare service object (`ctx.get('remote.settings')` or a payload
		* member), and it never calls anything.
		*/
		function settingsRemoteFace(value) {
			if (!isRecord(value)) return void 0;
			if (typeof value.describe !== "function" || typeof value.mutate !== "function") return void 0;
			return value;
		}
		/**
		* Guard: read the `remote.settings` face off an injection payload.
		*
		* The payload a `ctx.inject(['remote.settings'], …)` callback receives exposes
		* the LITERAL service key. Reading the dotted PARENT off that injected context
		* (`payload.remote`) throws `cannot get property "remote" without inject` — a
		* throw that used to abort the whole wiring callback on a LAN page. So the
		* literal key is read FIRST and every read is contained; the nested
		* (`payload.remote.settings`) shape is only a fallback for a plain object
		* payload. Both absence and refusal answer `undefined`.
		*/
		function settingsRemoteOf(raw) {
			if (!isRecord(raw)) return void 0;
			try {
				const direct = settingsRemoteFace(raw["remote.settings"]);
				if (direct !== void 0) return direct;
			} catch {}
			try {
				const remote = raw.remote;
				if (isRecord(remote)) return settingsRemoteFace(remote.settings);
			} catch {}
		}
		/**
		* Guard: subscribe to the Host's settings-document invalidation on the Remote
		* service object (`remote.$on`). Returns undefined when the service exposes no
		* event seam — the library then refreshes on reconnect only.
		*/
		function settingsInvalidationsOf(service) {
			if (!isRecord(service)) return void 0;
			const on = service.$on;
			if (typeof on !== "function") return void 0;
			return (listener) => {
				const dispose = on.call(service, "settings/document-updated", listener);
				return typeof dispose === "function" ? dispose : () => {};
			};
		}
		function cloneOps(ops) {
			try {
				return structuredClone(ops);
			} catch {
				return ops.map((op) => op.op === "set" ? {
					op: "set",
					path: [...op.path],
					value: op.value
				} : {
					op: "unset",
					path: [...op.path]
				});
			}
		}
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function sameSnapshot$1(a, b) {
			return a.status === b.status && a.revision === b.revision && a.writable === b.writable && a.value === b.value && a.base === b.base && a.user === b.user;
		}
		function readySnapshot(row, writable) {
			return {
				status: "ready",
				value: row.value,
				base: row.base,
				user: row.user,
				revision: row.revision,
				writable
			};
		}
		function unavailableSnapshot(writable) {
			return {
				status: "unavailable",
				value: void 0,
				base: void 0,
				user: void 0,
				revision: void 0,
				writable
			};
		}
		/**
		* Build the direct Host settings scope for one namespace.
		*
		* Snapshot semantics mirror the official per-namespace derivation: a namespace
		* row answers `ready` with the resolved section, its `base`/`user` layers and its
		* revision fence, and the document's `writable` decides editability. A row the
		* Host does not serve answers `unavailable`; a refused read keeps the last
		* confirmed document for sending (never a fabricated one) and the channel
		* reports `unavailable` only while it has never held a document.
		*
		* Writes are serialized in issue order, fenced by the caller's expected revision
		* (falling back to the latest known one) and REJECT with {@link SettingsWriteFailure}
		* on a Host refusal — that rejection is what makes the management UI surface a
		* conflict instead of pretending the edit landed.
		*
		* @param remote - the `remote.settings` face of the page's Remote service.
		* @param namespace - the settings namespace this scope derives from.
		* @returns the scope plus its load/dispose seams.
		*/
		function createHostDirectScope(remote, namespace) {
			let snapshot = {
				status: "loading",
				value: void 0,
				base: void 0,
				user: void 0,
				revision: void 0,
				writable: false
			};
			let held;
			let error;
			let disposed = false;
			let tail = Promise.resolve();
			const listeners = /* @__PURE__ */ new Set();
			const publish = (next) => {
				if (disposed || sameSnapshot$1(next, snapshot)) return;
				snapshot = next;
				for (const listener of [...listeners]) try {
					listener();
				} catch {}
			};
			const adopt = (next) => {
				if (next.status === "ready") held = next;
				publish(next);
			};
			async function load() {
				if (disposed) return;
				let outcome;
				try {
					outcome = await remote.describe();
				} catch (caught) {
					outcome = {
						ok: false,
						error: { message: messageOf(caught) }
					};
				}
				if (disposed) return;
				if (!outcome.ok) {
					error = outcome.error?.message ?? outcome.error?.code ?? "settings/describe-failed";
					publish(held ?? unavailableSnapshot(snapshot.writable));
					return;
				}
				error = void 0;
				const view = outcome.value;
				const writable = view.writable === true;
				const row = Array.isArray(view.namespaces) ? view.namespaces.find((candidate) => candidate.ns === namespace) : void 0;
				if (row === void 0 || typeof row.revision !== "number") {
					publish(unavailableSnapshot(writable));
					return;
				}
				adopt(readySnapshot(row, writable));
			}
			/** Fold one write answer's namespace row in without a second wire read. */
			function fold(row, writable) {
				if (typeof row.revision !== "number") return;
				adopt(readySnapshot(row, writable));
			}
			return {
				getSnapshot: () => snapshot,
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				mutate(ops, expectedRevision) {
					const owned = cloneOps(ops);
					const run = tail.then(async () => {
						if (disposed) throw new SettingsWriteFailure("settings/unavailable");
						const revision = expectedRevision ?? snapshot.revision;
						let outcome;
						try {
							outcome = revision === void 0 ? await remote.mutate(namespace, owned) : await remote.mutate(namespace, owned, revision);
						} catch (caught) {
							await load();
							throw new SettingsWriteFailure("settings/unreachable", messageOf(caught));
						}
						if (outcome.ok) {
							fold(outcome.value, true);
							return;
						}
						await load();
						throw new SettingsWriteFailure(outcome.error?.code ?? "settings/unknown", outcome.error?.message);
					});
					tail = run.then(() => void 0, () => void 0);
					return run;
				},
				load,
				dispose() {
					disposed = true;
					listeners.clear();
				},
				lastError: () => error
			};
		}
		//#endregion
		//#region src/client/settings/settingsChannel.ts
		/** Snapshot used while no channel has answered yet. */
		const LOADING_SNAPSHOT = Object.freeze({
			status: "loading",
			value: void 0,
			base: void 0,
			user: void 0,
			revision: void 0,
			writable: false
		});
		function sameSnapshot(a, b) {
			return a.status === b.status && a.revision === b.revision && a.writable === b.writable && a.value === b.value && a.base === b.base && a.user === b.user;
		}
		/** Ask a channel for its first/next read; a refusal surfaces as a snapshot, never a throw. */
		function loadSource(source) {
			const loadable = source;
			if (loadable === void 0 || typeof loadable.load !== "function") return Promise.resolve();
			return Promise.resolve(loadable.load()).then(() => void 0, () => void 0);
		}
		function createSettingsChannel(options) {
			let official;
			let direct;
			let active;
			let snapshot = LOADING_SNAPSHOT;
			let disposed = false;
			const disposers = [];
			const listeners = /* @__PURE__ */ new Set();
			const notify = () => {
				for (const listener of [...listeners]) try {
					listener();
				} catch {}
			};
			const publish = (next) => {
				if (disposed || sameSnapshot(next, snapshot)) return;
				snapshot = next;
				notify();
			};
			const select = () => {
				if (official !== void 0 && official.getSnapshot().status !== "unavailable") return official;
				if (direct === void 0) {
					try {
						direct = options.openDirect();
					} catch {
						direct = void 0;
					}
					if (direct !== void 0) {
						try {
							disposers.push(direct.subscribe(() => {
								if (active === direct) publish(direct.getSnapshot());
							}));
						} catch {}
						loadSource(direct);
					}
				}
				return direct ?? official;
			};
			const reselect = () => {
				if (disposed) return;
				const next = select();
				if (next !== active) {
					active = next;
					publish(next?.getSnapshot() ?? LOADING_SNAPSHOT);
					return;
				}
				publish(next?.getSnapshot() ?? LOADING_SNAPSHOT);
			};
			return {
				getSnapshot: () => snapshot,
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				mutate(ops, expectedRevision) {
					const source = active;
					if (source === void 0) return Promise.reject(/* @__PURE__ */ new Error("dsh-quick-replies: settings channel is unavailable"));
					return source.mutate(ops, expectedRevision);
				},
				setOfficial(scope) {
					if (disposed) return;
					official = scope;
					if (scope !== void 0) try {
						disposers.push(scope.subscribe(() => {
							reselect();
						}));
					} catch {}
					reselect();
				},
				refresh: reselect,
				reload() {
					if (active === void 0 || active === official) return;
					loadSource(active);
				},
				dispose() {
					disposed = true;
					listeners.clear();
					for (const dispose of disposers.splice(0)) try {
						dispose();
					} catch {}
					const disposable = active;
					if (disposable !== void 0 && typeof disposable.dispose === "function") try {
						disposable.dispose();
					} catch {}
				}
			};
		}
		//#endregion
		//#region src/client/settings/configFormScope.ts
		/**
		* Guard: read the `configForms` face off an injection payload.
		*
		* The literal service key is read inside a `try`, because an injected payload
		* proxy can refuse a member read (the failure this plugin already hit on the
		* dotted `remote.settings` parent). Absence and refusal both answer
		* `undefined`, which leaves the channel on its direct Host path.
		*
		* @param raw - the payload a `ctx.inject(['configForms'], …)` callback received.
		* @returns the binder face, or undefined when this page has no settings forms.
		*/
		function configFormsOf(raw) {
			if (raw === null || typeof raw !== "object") return void 0;
			let face;
			try {
				face = raw["configForms"];
			} catch {
				return;
			}
			if (face === null || typeof face !== "object") return void 0;
			if (typeof face.get !== "function") return void 0;
			return face;
		}
		/**
		* Project one official config form onto the plugin's settings-scope contract.
		*
		* @param form - the shared form for the plugin's own Loader entry id.
		* @returns a scope the library store and the channel selection can use as-is.
		*/
		function configFormScope(form) {
			return {
				getSnapshot() {
					const snapshot = form.getSnapshot();
					return {
						status: snapshot.status,
						value: snapshot.value,
						base: snapshot.base,
						user: snapshot.user,
						revision: snapshot.revision,
						writable: snapshot.writable
					};
				},
				subscribe(listener) {
					return form.subscribe(listener);
				},
				async mutate(ops, expectedRevision) {
					let accepted;
					try {
						accepted = await form.mutate(ops, expectedRevision);
					} catch (error) {
						throw new SettingsWriteFailure("settings/unreachable", error instanceof Error ? error.message : String(error));
					}
					if (!accepted) throw new SettingsWriteFailure("settings/conflict");
				}
			};
		}
		//#endregion
		//#region src/shared/importExport.ts
		/**
		* dsh-quick-replies — library export/import (V1: full-library JSON).
		*
		* Export produces the plain document {schemaVersion, items}. Import is
		* STRICTLY validated before anything is written (byte size, version, shape,
		* counts, lengths, id uniqueness) and is applied only as one atomic
		* "preview then confirm replace" step — an invalid file is refused whole,
		* never partially saved. The JSON text itself is the only accepted payload:
		* no expressions, no unknown structure, no side channels.
		*/
		/** Strictly read one import document. Nothing is written by this function. */
		function judgeImport(text) {
			const byteLength = utf8Bytes(text);
			if (byteLength > 1048576) return {
				kind: "invalid",
				issue: "too-large"
			};
			let parsed;
			try {
				parsed = JSON.parse(text);
			} catch {
				return {
					kind: "invalid",
					issue: "json-parse"
				};
			}
			const judged = judgeSection(parsed);
			if (judged.kind !== "ok") return judged;
			return {
				kind: "ok",
				data: judged.data,
				byteLength
			};
		}
		//#endregion
		//#region src/shared/id.ts
		/**
		* dsh-quick-replies — stable id generation.
		*
		* Ids are plugin-generated and stable for the lifetime of a reply (moves and
		* renames keep the id so export/import round-trips and cross-browser edits
		* address the same row). `crypto.randomUUID` is used when available; a
		* fallback keeps the plugin working in non-secure contexts (e.g. a LAN
		* address) without crashing.
		*/
		function fallbackRandom() {
			let out = "";
			for (let i = 0; i < 16; i += 1) out += Math.floor(Math.random() * 256).toString(16).padStart(2, "0");
			return out;
		}
		/** Mint a new, stable, unique reply id. */
		function newReplyId(prefix = "qr") {
			const id = `${prefix}_${typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID().replace(/-/g, "") : fallbackRandom()}`;
			if (id.length > 64 || !ID_PATTERN.test(id)) throw new Error(`[dsh-quick-replies] generated id violates the id grammar: ${id}`);
			return id;
		}
		//#endregion
		//#region src/client/manage/ops.ts
		/**
		* dsh-quick-replies — item CRUD operations (pure).
		*
		* Every list edit is expressed as a NEW whole-library array (array order IS
		* display order — no separate order field) and validated with the same strict
		* judge as imports. Save = add/update only; it never sends.
		*/
		/** Validate a draft the same way a stored item would be judged. */
		function judgeDraft(draft, id) {
			return judgeItem({
				id,
				label: draft.label,
				content: draft.content,
				enabled: draft.enabled
			});
		}
		/** Append a freshly-minted reply; returns the issue code when the draft is invalid. */
		function withNewId(items, draft, id) {
			const issue = judgeDraft(draft, id);
			if (issue !== null) return issue;
			return [...items, {
				id,
				...draft
			}];
		}
		function updateItem(items, id, draft) {
			const issue = judgeDraft(draft, id);
			if (issue !== null) return issue;
			const index = items.findIndex((item) => item.id === id);
			if (index === -1) return items;
			const next = items.slice();
			next[index] = {
				...next[index],
				...draft
			};
			return next;
		}
		function removeItem(items, id) {
			return items.filter((item) => item.id !== id);
		}
		function toggleItem(items, id) {
			return items.map((item) => item.id === id ? {
				...item,
				enabled: !item.enabled
			} : item);
		}
		function moveItem(items, id, delta) {
			const index = items.findIndex((item) => item.id === id);
			if (index === -1) return items;
			const target = index + delta;
			if (target < 0 || target >= items.length) return items;
			const next = items.slice();
			const [row] = next.splice(index, 1);
			next.splice(target, 0, row);
			return next;
		}
		//#endregion
		//#region src/client/manage/controller.ts
		/**
		* dsh-quick-replies — management controller (browser half, React-free).
		*
		* One observable state machine behind the management dialog: list, editor,
		* delete-confirm, import preview/confirm, and every library write. It owns
		* the unsaved form across dock remounts (switching sessions while editing
		* keeps the draft), the revision conflict flow, and the strict save-only
		* guarantee (management never sends anything).
		*/
		const emptyDraft = {
			label: "",
			content: "",
			enabled: true
		};
		function createManageController(store) {
			let state = {
				mode: "list",
				open: false,
				library: store.get(),
				editing: null,
				editingIssue: null,
				editingRevision: void 0,
				saving: false,
				deletePendingId: null,
				importStage: null,
				notice: null,
				dismissOnSave: false
			};
			let editingBaseline = null;
			const listeners = /* @__PURE__ */ new Set();
			const publish = (patch) => {
				state = {
					...state,
					...patch
				};
				for (const listener of [...listeners]) try {
					listener();
				} catch {}
			};
			const currentItems = () => state.library.items;
			const dismissableNotice = (kind) => ({ kind });
			/** One whole-library write; a conflict is surfaced, never auto-overwritten. */
			const persistItems = async (build, expectedRevision) => {
				const built = build(currentItems());
				if (typeof built === "string" || built === null) {
					publish({ notice: dismissableNotice("error") });
					return false;
				}
				try {
					await store.save({
						items: built,
						expectedRevision
					});
					return true;
				} catch {
					publish({ notice: dismissableNotice("conflict") });
					return false;
				}
			};
			const finishSave = async (revision) => {
				const editing = state.editing;
				if (editing === null) return;
				const issue = judgeDraft(editing.draft, editing.id ?? "qr_pending");
				if (issue !== null) {
					publish({ editingIssue: issue });
					return;
				}
				publish({ saving: true });
				const next = editing.id === null ? currentItems().length >= 50 ? null : withNewId(currentItems(), editing.draft, newReplyId()) : updateItem(currentItems(), editing.id, editing.draft);
				if (next === null || typeof next === "string") {
					publish({
						saving: false,
						editingIssue: next ?? "too-many-items"
					});
					return;
				}
				let ok;
				try {
					await store.save({
						items: next,
						expectedRevision: revision
					});
					ok = true;
				} catch {
					ok = false;
					publish({ notice: dismissableNotice("conflict") });
				}
				publish({ saving: false });
				if (ok) {
					editingBaseline = JSON.stringify(editing.draft);
					const dismiss = editing.id === null && state.dismissOnSave;
					publish({
						open: dismiss ? false : state.open,
						mode: "list",
						editing: null,
						editingIssue: null,
						dismissOnSave: false,
						notice: dismiss ? null : dismissableNotice("ok")
					});
				}
			};
			store.subscribe(() => {
				publish({ library: store.get() });
			});
			return {
				get: () => state,
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				open() {
					if (state.open) return;
					publish({
						open: true,
						mode: "list",
						notice: null,
						editing: null,
						deletePendingId: null,
						importStage: null,
						dismissOnSave: false
					});
				},
				requestClose() {
					const editing = state.editing;
					if (editing !== null && editingBaseline !== null && editingBaseline !== JSON.stringify(editing.draft)) return false;
					this.forceClose();
					return true;
				},
				forceClose() {
					publish({
						open: false,
						editing: null,
						editingIssue: null,
						deletePendingId: null,
						importStage: null,
						notice: null,
						dismissOnSave: false
					});
				},
				startAdd(options) {
					editingBaseline = JSON.stringify(emptyDraft);
					publish({
						open: true,
						mode: "editor",
						editing: {
							id: null,
							draft: { ...emptyDraft }
						},
						editingIssue: null,
						editingRevision: state.library.revision,
						deletePendingId: null,
						importStage: null,
						notice: null,
						dismissOnSave: options?.dismissOnSave === true
					});
				},
				startEdit(item) {
					const draft = {
						label: item.label,
						content: item.content,
						enabled: item.enabled
					};
					editingBaseline = JSON.stringify(draft);
					publish({
						mode: "editor",
						editing: {
							id: item.id,
							draft
						},
						editingIssue: null,
						editingRevision: state.library.revision,
						deletePendingId: null,
						notice: null
					});
				},
				setDraftField(field, value) {
					const editing = state.editing;
					if (editing === null) return;
					const draft = {
						...editing.draft,
						[field]: value
					};
					const issue = judgeDraft(draft, editing.id ?? "qr_pending");
					publish({
						editing: {
							...editing,
							draft
						},
						editingIssue: issue
					});
				},
				async saveEditing() {
					await finishSave(state.editingRevision);
				},
				async retrySaveEditing() {
					await finishSave(store.get().revision);
				},
				requestDelete(itemId) {
					publish({ deletePendingId: itemId });
				},
				cancelDelete() {
					publish({ deletePendingId: null });
				},
				async confirmDelete() {
					const id = state.deletePendingId;
					if (id === null) return;
					publish({ saving: true });
					const ok = await persistItems((items) => removeItem(items, id), state.library.revision);
					publish({
						saving: false,
						deletePendingId: ok ? null : id
					});
				},
				async toggle(itemId) {
					await persistItems((items) => toggleItem(items, itemId), state.library.revision);
				},
				async move(itemId, delta) {
					await persistItems((items) => moveItem(items, itemId, delta), state.library.revision);
				},
				openImport() {
					publish({
						mode: "import",
						importStage: { kind: "paste" },
						notice: null
					});
				},
				closeImport() {
					publish({
						mode: "list",
						importStage: null
					});
				},
				backToPaste() {
					if (state.mode !== "import") return;
					publish({ importStage: { kind: "paste" } });
				},
				previewImport(text) {
					publish({ importStage: {
						kind: "preview",
						judgement: judgeImport(text)
					} });
				},
				async confirmImport() {
					const stage = state.importStage;
					if (stage === null || stage.kind !== "preview" || stage.judgement.kind !== "ok") return;
					publish({ saving: true });
					const items = stage.judgement.data.items;
					const ok = await persistItems(() => items.map((item) => ({ ...item })), state.library.revision);
					publish({ saving: false });
					if (ok) publish({
						mode: "list",
						importStage: null,
						notice: dismissableNotice("ok")
					});
				},
				exportPayload() {
					const items = currentItems();
					if (items.length === 0) return null;
					const payload = {
						schemaVersion: 1,
						items: items.map((item) => ({ ...item }))
					};
					return {
						text: `${JSON.stringify(payload, null, 2)}\n`,
						count: items.length
					};
				},
				dismissNotice() {
					publish({ notice: null });
				}
			};
		}
		function bandOf(widthPx) {
			return widthPx < 640 ? "narrow" : "wide";
		}
		/** The band's automatic (no manual choice) collapsed state. */
		function autoCollapsed(widthPx) {
			return widthPx < 640;
		}
		/** Effective collapsed state: the saved manual choice wins, otherwise auto. */
		function effectiveCollapsed(widthPx, prefs) {
			return prefs[bandOf(widthPx)] ?? autoCollapsed(widthPx);
		}
		/** Record one explicit manual toggle for the band the current width belongs to. */
		function applyManualToggle(prefs, widthPx, collapsed) {
			const band = bandOf(widthPx);
			return {
				...prefs,
				[band]: collapsed
			};
		}
		/**
		* Height caps (docs/REQUIREMENTS.md FR-06). `visualHeightPx` must be the
		* real visual-viewport height (the UI feeds window.visualViewport.height when
		* available) — layout-viewport `vh` alone is not enough for soft keyboards and
		* landscape phones.
		*/
		function expandedLimits(containerWidthPx, visualHeightPx) {
			const band = bandOf(containerWidthPx);
			const height = Number.isFinite(visualHeightPx) && visualHeightPx > 0 ? visualHeightPx : Infinity;
			let expandedMaxPx;
			if (height < 400) expandedMaxPx = Math.max(44, Math.floor(height * .4));
			else if (band === "narrow") expandedMaxPx = Math.min(220, Math.floor(height * .4));
			else expandedMaxPx = 240;
			return {
				expandedMaxPx,
				listMaxPx: Math.max(0, expandedMaxPx - 44)
			};
		}
		//#endregion
		//#region src/client/prefsStore.ts
		/**
		* dsh-quick-replies — fold preference persistence.
		*
		* Per-browser manual choices live in localStorage; when storage is disabled or
		* throws (private mode, blocked), the wrapper degrades to an in-memory map
		* without ever throwing to the caller. The reply library itself is NOT stored
		* here — only the two layout toggles.
		*/
		const STORAGE_KEY = "dsh-quick-replies.foldPrefs.v1";
		function sanitize(raw) {
			const out = {};
			if (raw !== null && typeof raw === "object") {
				const record = raw;
				if (typeof record.narrow === "boolean") out.narrow = record.narrow;
				if (typeof record.wide === "boolean") out.wide = record.wide;
			}
			return out;
		}
		/** localStorage-backed store; falls back to memory when storage is unavailable. */
		function createFoldPrefsStore(storage) {
			let memory = {};
			let liveStorage;
			try {
				liveStorage = storage ?? globalThis.localStorage;
				const probe = liveStorage.getItem(STORAGE_KEY);
				memory = sanitize(probe === null ? void 0 : JSON.parse(probe));
			} catch {
				liveStorage = void 0;
				memory = {};
			}
			return {
				collapsed(widthPx) {
					return effectiveCollapsed(widthPx, memory);
				},
				setManual(widthPx, collapsed) {
					memory = applyManualToggle(memory, widthPx, collapsed);
					if (liveStorage !== void 0) try {
						liveStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
					} catch {}
				}
			};
		}
		//#endregion
		//#region src/client/ui/styles.ts
		/**
		* dsh-quick-replies — plugin-owned stylesheet (single `<style data-plugin-css>`).
		*
		* Every selector is prefixed `dsh-qr-` (flat class namespace — no global
		* button/div resets, no generic `_root`). Colors ride host design tokens
		* (`--dsw-*`, `--dsh-*`) with conservative fallbacks, so dark/light themes and
		* font scaling keep working without a second stylesheet.
		*/
		const QR_CSS = `
/* Design tokens live on BOTH the dock and the dialog portal root: the dialog
   is rendered via createPortal to document.body, so tokens defined only on
   .dsh-qr-dock would never reach it and every var(--qr-*) would fail. */
.dsh-qr-dock, .dsh-qr-overlay {
  --qr-fg: var(--dsw-alias-label-primary, #24292f);
  --qr-fg-dim: var(--dsw-alias-label-tertiary, #656d76);
  --qr-bg: var(--dsw-specific-tip, var(--dsw-alias-bg-module, rgba(127,127,127,0.06)));
  --qr-bg-hover: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12));
  --qr-border: var(--dsw-alias-border-l1, rgba(140,140,150,0.22));
  --qr-accent: var(--dsw-alias-state-business-primary, #2f6fed);
  --qr-danger: var(--dsw-alias-state-danger, #d1242f);
  --qr-ok: var(--dsw-alias-state-success, #1a7f37);
  --qr-shadow: var(--dsw-alias-shadow-l2, 0 12px 32px rgba(0,0,0,0.18));
}
.dsh-qr-dock {
  box-sizing: border-box;
  /* Same geometry as host conversation.input.dock siblings (queue / todo /
     goal): clearance on the outside, dock-inset as inner padding. Do not
     special-case a 720px breakpoint — Chrome iPhone emulation is 390px wide
     but does not enable dsh-mobile, so a phone-only override would make this
     bar wider than the composer card. */
  width: calc(100% - 2 * var(--dsh-composer-side-clearance, 16px) - 2 * var(--dsh-composer-dock-inset, 8px));
  max-width: calc(var(--dsh-composer-card-max-width, 840px) - 2 * var(--dsh-composer-dock-inset, 8px));
  margin: 0 auto;
  padding: 0 var(--dsh-composer-dock-inset, 8px);
  color: var(--qr-fg);
  font-family: var(--dsw-font-family, inherit);
}
.dsh-qr-dock *, .dsh-qr-dock *::before, .dsh-qr-dock *::after { box-sizing: border-box; }

/* --- collapsed one-row bar: match host queue/todo docks (36px header + 2px pad) --- */
.dsh-qr-collapsed {
  min-height: 40px;
  height: 40px;
  max-height: 40px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 6px 2px 12px;
  border: 1px solid var(--qr-border);
  border-radius: 12px;
  background: var(--qr-bg);
}
.dsh-qr-header {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 6px 0 0;
  margin: 0;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--qr-fg);
  text-align: left;
  cursor: pointer;
  font: inherit;
}
.dsh-qr-header:focus-visible, .dsh-qr-icon-button:focus-visible, .dsh-qr-send:focus-visible,
.dsh-qr-row-button:focus-visible, .dsh-qr-primary:focus-visible, .dsh-qr-danger:focus-visible,
.dsh-qr-text-button:focus-visible, .dsh-qr-toggle:focus-visible, .dsh-qr-chip:focus-visible, .dsh-qr-close:focus-visible {
  outline: 2px solid var(--qr-accent);
  outline-offset: -2px;
}
.dsh-qr-chevron {
  flex: none;
  width: 14px;
  height: 14px;
  display: grid;
  place-items: center;
  color: var(--qr-fg-dim);
}
.dsh-qr-chevron svg { display: block; }

/* --- expanded zone --- */
.dsh-qr-expanded {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--qr-border);
  border-radius: 12px;
  background: var(--qr-bg);
}
.dsh-qr-controls {
  flex: none;
  min-height: 36px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 6px 2px 12px;
}
.dsh-qr-title {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 24px;
  color: var(--qr-fg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
}
.dsh-qr-icon-button {
  flex: none;
  width: 28px;
  height: 28px;
  display: inline-grid;
  place-items: center;
  color: var(--qr-fg-dim);
  background: none;
  border: none;
  border-radius: 999px;
  padding: 0;
  cursor: pointer;
  font: inherit;
  font-size: 16px;
  line-height: 1;
}
.dsh-qr-icon-button:hover:not(:disabled),
.dsh-qr-icon-button:active:not(:disabled) { background: var(--qr-bg-hover); }
.dsh-qr-icon-button:disabled, .dsh-qr-send:disabled, .dsh-qr-primary:disabled, .dsh-qr-danger:disabled,
.dsh-qr-row-button:disabled, .dsh-qr-text-button:disabled { cursor: default; opacity: 0.45; }

/* --- chip list --- */
.dsh-qr-list {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0;
  padding: 0 6px 6px;
  list-style: none;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-content: flex-start;
}
.dsh-qr-list-item { flex: 0 0 auto; max-width: 100%; min-width: 0; }
.dsh-qr-send {
  max-width: 100%;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--qr-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--qr-bg) 88%, white 0%);
  background: var(--qr-bg);
  color: var(--qr-fg);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  transition: background 120ms ease;
}
.dsh-qr-send:hover:not(:disabled) { background: var(--qr-bg-hover); }
.dsh-qr-send-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* --- status / notes --- */
.dsh-qr-status {
  flex: none;
  font-size: 12px;
  line-height: 18px;
  color: var(--qr-fg-dim);
  padding: 0 12px 6px;
  overflow-wrap: anywhere;
}
.dsh-qr-status[aria-live] { min-height: 18px; }
.dsh-qr-status-error { color: var(--qr-danger); }
.dsh-qr-status-ok { color: var(--qr-ok); }
.dsh-qr-empty-note { padding: 0 12px 10px; font-size: 12px; color: var(--qr-fg-dim); }

/* --- dialog --- */
/* The dialog is createPortal'd to document.body, outside .dsh-qr-dock, so the
   dock-scoped box-sizing reset never reached it. Reset on the portal root. */
.dsh-qr-overlay, .dsh-qr-overlay *, .dsh-qr-overlay *::before, .dsh-qr-overlay *::after {
  box-sizing: border-box;
}
.dsh-qr-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--dsw-scrim, var(--dsh-scrim, rgba(8, 9, 12, 0.45)));
}
.dsh-qr-sheet {
  /* NOTE: keep the closing parens balanced — a missing ")" here makes the
     CSS parser drop every rule after .dsh-qr-sheet (head/body/foot/manage…). */
  width: min(680px, calc(100vw - 2 * max(12px, env(safe-area-inset-left)) - 2 * max(12px, env(safe-area-inset-right))));
  max-height: min(720px, calc(100dvh - 2 * max(12px, env(safe-area-inset-top)) - 2 * max(12px, env(safe-area-inset-bottom))));
  display: flex;
  flex-direction: column;
  /* Follow the HOST theme token, never the OS media query: the host theme and
     the system setting are independent switches, and forcing a dark sheet via
     prefers-color-scheme can yield dark-bg + dark-text when the host is light. */
  background: var(--dsw-alias-bg-base, Canvas);
  color: var(--qr-fg);
  border-radius: 16px;
  box-shadow: var(--qr-shadow);
  overflow: hidden;
}
.dsh-qr-sheet-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 64px;
  padding: 10px 12px 10px 16px;
  border-bottom: 1px solid var(--qr-border);
}
.dsh-qr-sheet-title {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-qr-close {
  flex: none;
  width: 44px;
  height: 44px;
  display: inline-grid;
  place-items: center;
  background: none;
  border: none;
  border-radius: 8px;
  color: var(--qr-fg-dim);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}
.dsh-qr-close:hover:not(:disabled) { background: var(--qr-bg-hover); color: var(--qr-fg); }
.dsh-qr-sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 16px;
  -webkit-overflow-scrolling: touch;
}
.dsh-qr-sheet-foot {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--qr-border);
}
.dsh-qr-notice {
  flex: 1 1 100%;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 18px;
}
.dsh-qr-notice-conflict { background: color-mix(in srgb, var(--qr-danger) 12%, transparent); color: var(--qr-danger); }
.dsh-qr-notice-error { background: color-mix(in srgb, var(--qr-danger) 12%, transparent); color: var(--qr-danger); }
.dsh-qr-notice-ok { background: color-mix(in srgb, var(--qr-ok) 12%, transparent); color: var(--qr-ok); }

.dsh-qr-manage-row {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 4px 0;
  border-bottom: 1px solid var(--qr-border);
  min-width: 0;
}
.dsh-qr-manage-row:last-child { border-bottom: none; }
.dsh-qr-manage-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
}
.dsh-qr-row-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 2px;
}
.dsh-qr-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 28px;
  height: 28px;
  padding: 0 8px;
  font-size: 12px;
  color: var(--qr-fg-dim);
  border: 1px solid var(--qr-border);
  border-radius: 999px;
  background: none;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
  transition: background 120ms ease, color 120ms ease;
}
.dsh-qr-chip:hover:not(:disabled) { background: var(--qr-bg-hover); }
.dsh-qr-chip-on { color: var(--qr-ok); border-color: color-mix(in srgb, var(--qr-ok) 50%, transparent); }
.dsh-qr-chip-off { color: var(--qr-fg-dim); }
.dsh-qr-row-button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--qr-fg-dim);
  cursor: pointer;
  font-size: 12px;
  font-family: inherit;
}
.dsh-qr-row-button:hover:not(:disabled) { background: var(--qr-bg-hover); color: var(--qr-fg); }
.dsh-qr-row-button-danger:hover { color: var(--qr-danger); }
.dsh-qr-empty {
  color: var(--qr-fg-dim);
  font-size: 13px;
  padding: 16px 4px;
}

.dsh-qr-form-field { margin: 0 0 16px; min-width: 0; }
.dsh-qr-form-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  line-height: 18px;
  color: var(--qr-fg);
}
.dsh-qr-input, .dsh-qr-textarea {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  font: inherit;
  font-size: 14px;
  color: var(--qr-fg);
  background: rgba(127, 127, 127, 0.06);
  background: color-mix(in srgb, var(--qr-fg) 3.5%, transparent);
  border: 1px solid var(--qr-border);
  border-radius: 8px;
  padding: 9px 10px;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.dsh-qr-input:hover, .dsh-qr-textarea:hover { border-color: var(--qr-fg-dim); }
.dsh-qr-input:focus, .dsh-qr-textarea:focus {
  border-color: var(--qr-accent);
  outline: none;
  box-shadow: 0 0 0 3px rgba(47, 111, 237, 0.18);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--qr-accent) 22%, transparent);
}
.dsh-qr-textarea { resize: vertical; min-height: 110px; line-height: 1.45; }
.dsh-qr-char-count { font-size: 12px; color: var(--qr-fg-dim); text-align: right; margin-top: 6px; }
.dsh-qr-field-error { font-size: 12px; color: var(--qr-danger); margin-top: 4px; }
.dsh-qr-hint { font-size: 12px; color: var(--qr-fg-dim); margin-top: 4px; }
.dsh-qr-toggle-row { display: flex; align-items: center; gap: 8px; font-size: 13px; min-height: 44px; }
.dsh-qr-toggle-row label { cursor: pointer; line-height: 20px; }
/* Custom-drawn checkbox: 44px hit area stays, the visible box is a centered
   20px square so the checkmark aligns with the text baseline regardless of
   how each browser paints a scaled native control. */
.dsh-qr-toggle {
  appearance: none;
  -webkit-appearance: none;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  flex: none;
  display: grid;
  place-items: center;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 8px;
}
.dsh-qr-toggle::before {
  content: "";
  grid-area: 1 / 1;
  width: 20px;
  height: 20px;
  border: 1.5px solid var(--qr-border);
  border-radius: 6px;
  box-sizing: border-box;
  transition: border-color 120ms ease, background-color 120ms ease;
}
.dsh-qr-toggle:hover::before { border-color: var(--qr-fg-dim); }
.dsh-qr-toggle:checked::before { border-color: var(--qr-accent); background-color: var(--qr-accent); }
.dsh-qr-toggle:checked::after {
  content: "";
  grid-area: 1 / 1;
  width: 11px;
  height: 6px;
  margin-top: -2px;
  border-left: 2px solid #fff;
  border-bottom: 2px solid #fff;
  transform: rotate(-45deg);
}

.dsh-qr-primary, .dsh-qr-danger, .dsh-qr-text-button {
  min-height: 36px;
  border-radius: 8px;
  padding: 6px 14px;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  border: none;
  transition: background 120ms ease, border-color 120ms ease, filter 120ms ease;
}
.dsh-qr-primary { background: var(--qr-accent); color: #fff; }
.dsh-qr-primary:hover:not(:disabled) { filter: brightness(1.06); }
.dsh-qr-primary:active:not(:disabled) { filter: brightness(0.94); }
.dsh-qr-danger { background: transparent; border: 1px solid var(--qr-danger); color: var(--qr-danger); }
.dsh-qr-danger:hover:not(:disabled) {
  background: rgba(209, 36, 47, 0.10);
  background: color-mix(in srgb, var(--qr-danger) 10%, transparent);
}
.dsh-qr-text-button { background: none; color: var(--qr-fg); border: 1px solid var(--qr-border); }
.dsh-qr-text-button:hover:not(:disabled) { border-color: var(--qr-fg-dim); background: var(--qr-bg-hover); }
/* Footer cluster: secondary actions grouped on the left, primary CTA stays right. */
.dsh-qr-foot-cluster {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-right: auto;
  min-width: 0;
}
.dsh-qr-storage-note { font-size: 12px; color: var(--qr-danger); margin: 8px 0 0; }
.dsh-qr-confirm-bar { display: flex; flex-direction: column; gap: 10px; align-items: stretch; }
.dsh-qr-confirm-actions { display: flex; gap: 8px; justify-content: flex-end; }

@media (max-width: 640px) {
  .dsh-qr-sheet {
    width: calc(100vw - 2 * max(12px, env(safe-area-inset-left)) - 2 * max(12px, env(safe-area-inset-right)));
    max-height: calc(100dvh - 2 * max(12px, env(safe-area-inset-top)) - 2 * max(12px, env(safe-area-inset-bottom)));
    border-radius: 12px;
  }
  .dsh-qr-textarea { min-height: 72px; }
}
`;
		//#endregion
		//#region src/client/i18n.ts
		function detectLang() {
			try {
				return (typeof navigator !== "undefined" ? navigator.language : "en").toLowerCase().startsWith("zh") ? "zh" : "en";
			} catch {
				return "en";
			}
		}
		const LANG = detectLang();
		const dict = {
			"bar.title": {
				zh: "快捷回复",
				en: "Quick replies"
			},
			"bar.count": {
				zh: "快捷回复（{n}）",
				en: "Quick replies ({n})"
			},
			"bar.collapsed.summary": {
				zh: "快捷回复（{n}），已折叠",
				en: "Quick replies ({n}), collapsed"
			},
			"bar.expand": {
				zh: "展开快捷回复",
				en: "Expand quick replies"
			},
			"bar.collapse": {
				zh: "收起快捷回复",
				en: "Collapse quick replies"
			},
			"bar.add": {
				zh: "添加",
				en: "Add"
			},
			"bar.manage": {
				zh: "管理",
				en: "Manage"
			},
			"bar.send.aria": {
				zh: "发送：{label}",
				en: "Send: {label}"
			},
			"bar.status.submitting": {
				zh: "正在提交…",
				en: "Submitting…"
			},
			"bar.status.sent.queue": {
				zh: "已提交（队列）",
				en: "Submitted (queue)"
			},
			"bar.status.sent.steer": {
				zh: "已提交（将在下一步处理；实际时机由 DSH 决定）",
				en: "Submitted (handled at the next safe boundary; timing is decided by DSH)"
			},
			"bar.status.failure.business": {
				zh: "发送被会话拒绝：{detail}",
				en: "The session refused the request: {detail}"
			},
			"bar.status.failure.unknown": {
				zh: "发送结果未确认，请先检查会话。插件不会自动重发。",
				en: "Send outcome unconfirmed — please check the session. Nothing was auto-retried."
			},
			"bar.status.failure.cancelled": {
				zh: "发送被取消；如不确定请先检查会话再重试。",
				en: "Send was cancelled; check the session before retrying."
			},
			"bar.blocked.composer": {
				zh: "当前输入被禁用，无法发送快捷回复",
				en: "Message input is disabled — quick replies cannot be sent"
			},
			"bar.blocked.disconnected": {
				zh: "未连接到 DSH，无法发送",
				en: "Not connected to DSH — cannot send"
			},
			"bar.note.subagent": {
				zh: "子代理会话不支持快捷回复",
				en: "Quick replies are not supported in subagent sessions"
			},
			"bar.note.unavailable": {
				zh: "回复库不可用，无法发送",
				en: "Reply library unavailable"
			},
			"bar.note.blank": {
				zh: "当前会话还没有历史消息：请先发送一条消息或切换到已有会话，再使用快捷回复",
				en: "This conversation has no history yet — send a first message or switch to an existing conversation before using quick replies"
			},
			"bar.note.loading": {
				zh: "加载中…",
				en: "Loading…"
			},
			"bar.note.storage.problem": {
				zh: "存储数据无效，使用最近确认的内容（只读）",
				en: "Stored data is unusable — showing the last confirmed content (read-only)"
			},
			"manage.title": {
				zh: "管理快捷回复",
				en: "Manage quick replies"
			},
			"manage.count": {
				zh: "{n} 条（共 {limit}）",
				en: "{n} of {limit}"
			},
			"manage.empty": {
				zh: "没有条目。点击“添加”创建一条。",
				en: "No replies yet. Use Add to create one."
			},
			"manage.edit": {
				zh: "编辑",
				en: "Edit"
			},
			"manage.delete": {
				zh: "删除",
				en: "Delete"
			},
			"manage.delete.confirm": {
				zh: "删除“{label}”？",
				en: "Delete “{label}”? "
			},
			"manage.delete.confirmHint": {
				zh: "此操作不可撤销。",
				en: "This cannot be undone."
			},
			"manage.moveUp": {
				zh: "上移",
				en: "Move up"
			},
			"manage.moveDown": {
				zh: "下移",
				en: "Move down"
			},
			"manage.enable": {
				zh: "启用",
				en: "Enable"
			},
			"manage.disable": {
				zh: "停用",
				en: "Disable"
			},
			"manage.enabled.label": {
				zh: "已启用",
				en: "Enabled"
			},
			"manage.disabled.label": {
				zh: "已停用",
				en: "Disabled"
			},
			"manage.close": {
				zh: "关闭",
				en: "Close"
			},
			"form.addTitle": {
				zh: "添加快捷回复",
				en: "Add quick reply"
			},
			"form.editTitle": {
				zh: "编辑快捷回复",
				en: "Edit quick reply"
			},
			"form.label": {
				zh: "标题",
				en: "Label"
			},
			"form.label.hint": {
				zh: "1–{max} 个字符，显示在快捷栏",
				en: "1–{max} characters, shown in the bar"
			},
			"form.content": {
				zh: "正文（点击后原样发送）",
				en: "Body (sent verbatim on click)"
			},
			"form.content.hint": {
				zh: "1–{max} 个字符",
				en: "1–{max} characters"
			},
			"form.enabled": {
				zh: "启用此条目",
				en: "Enable this reply"
			},
			"form.save": {
				zh: "保存",
				en: "Save"
			},
			"form.discard": {
				zh: "放弃未保存改动",
				en: "Discard unsaved changes"
			},
			"form.keepEditing": {
				zh: "继续编辑",
				en: "Keep editing"
			},
			"form.saveOnlyHint": {
				zh: "保存只添加/更新，不会发送。",
				en: "Saving only adds/updates — it never sends."
			},
			"form.cancel": {
				zh: "取消",
				en: "Cancel"
			},
			"form.issue.label.too-long": {
				zh: "标题最多 {max} 个字符",
				en: "Label must be at most {max} characters"
			},
			"form.issue.content.too-long": {
				zh: "正文最多 {max} 个字符",
				en: "Body must be at most {max} characters"
			},
			"form.issue.content.blank": {
				zh: "正文不能为空或全空白",
				en: "Body must not be blank"
			},
			"form.issue.label.blank": {
				zh: "标题不能为空",
				en: "Label must not be empty"
			},
			"form.issue.duplicate-label": {
				zh: "标题已存在",
				en: "A reply with this label already exists"
			},
			"form.saveFailed": {
				zh: "保存失败：{detail}",
				en: "Save failed: {detail}"
			},
			"form.conflict.notice": {
				zh: "回复库已在其他设备上被修改。你的改动未保存。请查看最新列表后重新确认。",
				en: "The library changed on another device. Your edit was not saved — review the latest list, then confirm again."
			},
			"form.conflict.retry": {
				zh: "重新确认保存",
				en: "Confirm and save again"
			},
			"form.saved.ok": {
				zh: "已保存",
				en: "Saved"
			},
			"import.title": {
				zh: "导入快捷回复（JSON）",
				en: "Import quick replies (JSON)"
			},
			"import.paste.hint": {
				zh: "粘贴导出文件的内容（UTF-8，≤1 MiB）",
				en: "Paste the contents of an exported file (UTF-8, ≤ 1 MiB)"
			},
			"import.preview": {
				zh: "预览",
				en: "Preview"
			},
			"import.review": {
				zh: "将导入 {in} 条，覆盖当前 {current} 条回复。",
				en: "Import {in} replies, replacing the current {current}."
			},
			"import.confirm.replace": {
				zh: "确认替换本回复库",
				en: "Replace the library"
			},
			"import.issue.json-parse": {
				zh: "不是有效的 JSON",
				en: "Not valid JSON"
			},
			"import.issue.too-large": {
				zh: "文件超过 1 MiB 上限",
				en: "File exceeds the 1 MiB limit"
			},
			"import.issue.unsupported-version": {
				zh: "不支持的版本（{version}），只读",
				en: "Unsupported schema version ({version}) — read-only"
			},
			"import.replaced.ok": {
				zh: "已替换为 {n} 条",
				en: "Replaced with {n} replies"
			},
			"import.back": {
				zh: "返回",
				en: "Back"
			},
			"export.label": {
				zh: "导出 JSON",
				en: "Export JSON"
			},
			"export.done": {
				zh: "已导出 {n} 条",
				en: "Exported {n} replies"
			},
			"storage.note.readonly": {
				zh: "只读（设置不可写）",
				en: "Read-only (settings are not writable)"
			},
			"storage.note.unavailable": {
				zh: "设置服务不可用",
				en: "Settings service unavailable"
			},
			"storage.note.unsupported-version": {
				zh: "库版本过新，仅可查看（只读）",
				en: "Library schema version is newer — read-only"
			},
			"storage.note.invalid-section": {
				zh: "存储数据无效，仅可查看（只读）",
				en: "Stored library is invalid — read-only"
			},
			"issue.too-many-items": {
				zh: "条目超过 {max} 条上限",
				en: "More than {max} replies"
			},
			"issue.item-id-invalid": {
				zh: "条目 id 格式无效",
				en: "An item id is invalid"
			},
			"issue.item-id-not-unique": {
				zh: "条目 id 重复",
				en: "Duplicate item id"
			},
			"issue.item-label-invalid": {
				zh: "条目标题无效",
				en: "Invalid item label"
			},
			"issue.item-content-invalid": {
				zh: "条目正文无效",
				en: "Invalid item body"
			},
			"issue.item-enabled-invalid": {
				zh: "条目启用状态无效",
				en: "Invalid item enabled flag"
			},
			"issue.generic": {
				zh: "数据不符合要求：{code}",
				en: "Data does not meet the requirements: {code}"
			}
		};
		function t(key, params) {
			const entry = dict[key];
			if (entry === void 0) return key;
			let text = entry[LANG] ?? entry.en;
			if (params !== void 0) for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value));
			return text;
		}
		//#endregion
		//#region src/client/ui/reactKit.ts
		/**
		* dsh-quick-replies — small React hooks kit.
		*
		* Only framework-standard parts are used: useSyncExternalStore over the
		* plugin's observable stores, a ResizeObserver confined to the plugin's own
		* container (never DOM scanning), and the real visual-viewport height.
		*/
		/** Subscribe to a plugin store via useSyncExternalStore. */
		function useObservable(store) {
			return (0, react.useSyncExternalStore)((onChange) => store.subscribe(onChange), () => store.get(), () => store.get());
		}
		/** Observe one element's content width; undefined until the first measure. */
		function useContainerWidth() {
			const ref = (0, react.useRef)(null);
			const [width, setWidth] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				const element = ref.current;
				if (element === null) return;
				if (typeof ResizeObserver !== "function") {
					const read = () => setWidth(element.clientWidth > 0 ? element.clientWidth : void 0);
					read();
					window.addEventListener("resize", read);
					return () => window.removeEventListener("resize", read);
				}
				const observer = new ResizeObserver((entries) => {
					for (const entry of entries) {
						const next = Math.round(entry.contentRect.width);
						if (next > 0) setWidth(next);
					}
				});
				observer.observe(element);
				return () => observer.disconnect();
			}, []);
			return [ref, width];
		}
		/** Real visual-viewport height (soft keyboards/landscape); falls back to innerHeight. */
		function useVisualViewportHeight() {
			const read = () => {
				try {
					const vv = window.visualViewport;
					if (vv !== null && vv !== void 0 && typeof vv.height === "number" && vv.height > 0) return Math.round(vv.height);
				} catch {}
				return window.innerHeight > 0 ? window.innerHeight : 800;
			};
			const [height, setHeight] = (0, react.useState)(read);
			(0, react.useEffect)(() => {
				const update = () => setHeight(read());
				const vv = typeof window !== "undefined" ? window.visualViewport : void 0;
				if (vv !== void 0 && vv !== null) {
					vv.addEventListener("resize", update);
					vv.addEventListener("scroll", update);
				}
				window.addEventListener("resize", update);
				return () => {
					if (vv !== void 0 && vv !== null) {
						vv.removeEventListener("resize", update);
						vv.removeEventListener("scroll", update);
					}
					window.removeEventListener("resize", update);
				};
			}, []);
			return height;
		}
		//#endregion
		//#region src/client/ui/texts.ts
		/**
		* dsh-quick-replies — status/message rendering helpers.
		*
		* Everything user-facing goes through the bilingual dictionary; semantic
		* results (adapter outcomes, refusal codes, storage notes, import issues) are
		* mapped here once so components stay thin.
		*/
		function submittedText(mode) {
			return mode === "steer" ? t("bar.status.sent.steer") : t("bar.status.sent.queue");
		}
		function failureText(tone, detail) {
			switch (tone) {
				case "business": return t("bar.status.failure.business", { detail: detail ?? t("issue.generic", { code: "refused" }) });
				case "unknown": return t("bar.status.failure.unknown");
				case "cancelled": return t("bar.status.failure.cancelled");
			}
		}
		function sendResultText(result) {
			if (result.kind === "submitted") return submittedText(result.mode);
			return failureText(result.tone, result.detail);
		}
		function refusalText(refusal) {
			switch (refusal.code) {
				case "no-session":
				case "no-session-face":
				case "session-removed":
				case "session-not-open": return t("bar.note.unavailable");
				case "session-blank": return t("bar.note.blank");
				case "subagent-session": return t("bar.note.subagent");
				case "disconnected": return t("bar.blocked.disconnected");
				case "composer-blocked": return t("bar.blocked.composer");
				case "input-busy": return t("bar.status.submitting");
				case "item-disabled": return t("bar.status.failure.cancelled");
			}
		}
		function storageNoteText(note) {
			switch (note) {
				case "ok": return "";
				case "readonly": return t("storage.note.readonly");
				case "unavailable": return t("storage.note.unavailable");
				case "unsupported-version": return t("storage.note.unsupported-version");
				case "invalid-section": return t("storage.note.invalid-section");
			}
		}
		function fieldIssueText(issue) {
			switch (issue) {
				case null: return null;
				case "item-label-invalid": return t("form.issue.label.blank");
				case "item-label-too-long": return t("form.issue.label.too-long", { max: 40 });
				case "item-content-invalid":
				case "item-content-blank": return t("form.issue.content.blank");
				case "item-content-too-long": return t("form.issue.content.too-long", { max: 8e3 });
				case "item-enabled-invalid": return t("form.issue.content.blank");
				case "too-many-items": return t("issue.too-many-items", { max: 50 });
				default: return t("issue.generic", { code: issue });
			}
		}
		function importIssueText(issue) {
			switch (issue) {
				case "json-parse": return t("import.issue.json-parse");
				case "too-large": return t("import.issue.too-large");
				default: return t("issue.generic", { code: issue });
			}
		}
		//#endregion
		//#region src/client/ui/ManageDialog.tsx
		/**
		* dsh-quick-replies — management dialog (add/edit/delete/order/import/export).
		*
		* A controlled modal over the management controller: Esc closes (asking before
		* discarding an unsaved form), focus is trapped, the trigger keeps its focus
		* restored on close, and body content scrolls internally so phones keep the
		* action bar reachable. Save is add/update ONLY — nothing here ever sends.
		*/
		const FOCUSABLE = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
		function limitCodePoints(text, max) {
			if (codePointLength(text) <= max) return text;
			let count = 0;
			let out = "";
			for (const ch of text) {
				if (count + 1 > max) break;
				out += ch;
				count += 1;
			}
			return out;
		}
		function ManageDialog(props) {
			const { controller, view, store } = props;
			const sheetRef = (0, react.useRef)(null);
			const restoreRef = (0, react.useRef)(null);
			const [pasteText, setPasteText] = (0, react.useState)("");
			const [discardAsk, setDiscardAsk] = (0, react.useState)(false);
			const [exported, setExported] = (0, react.useState)(false);
			const editing = view.editing;
			const library = view.library;
			const importStage = view.importStage;
			(0, react.useEffect)(() => {
				restoreRef.current = document.activeElement;
				const sheet = sheetRef.current;
				(sheet?.querySelector("[data-qr-autofocus]") ?? sheet?.querySelector(FOCUSABLE))?.focus();
				const onKeyDown = (event) => {
					if (event.key === "Escape") {
						event.preventDefault();
						setDiscardAsk(false);
						if (!controller.requestClose()) setDiscardAsk(true);
						return;
					}
					if (event.key !== "Tab" || sheetRef.current === null) return;
					const focusables = [...sheetRef.current.querySelectorAll(FOCUSABLE)];
					if (focusables.length === 0) return;
					const first = focusables[0];
					const last = focusables[focusables.length - 1];
					if (event.shiftKey && document.activeElement === first) {
						event.preventDefault();
						last.focus();
					} else if (!event.shiftKey && document.activeElement === last) {
						event.preventDefault();
						first.focus();
					}
				};
				document.addEventListener("keydown", onKeyDown);
				return () => {
					document.removeEventListener("keydown", onKeyDown);
					const restore = restoreRef.current;
					if (restore instanceof HTMLElement && document.contains(restore)) restore.focus();
				};
			}, []);
			const close = () => {
				setDiscardAsk(false);
				controller.forceClose();
			};
			const onEditorField = (field, value) => {
				controller.setDraftField(field, value);
			};
			const editorIssue = editing !== null ? fieldIssueText(view.editingIssue) : null;
			const labelCount = editing !== null ? codePointLength(editing.draft.label) : 0;
			const contentCount = editing !== null ? codePointLength(editing.draft.content) : 0;
			const noticeText = view.notice === null ? null : view.notice.kind === "ok" ? t("form.saved.ok") : view.notice.kind === "conflict" ? t("form.conflict.notice") : t("form.saveFailed", { detail: "—" });
			const isImportPreview = importStage?.kind === "preview";
			const importJudgement = isImportPreview && importStage !== null ? importStage.judgement : null;
			const runExport = () => {
				const payload = controller.exportPayload();
				if (payload === null) return;
				try {
					const blob = new Blob([payload.text], { type: "application/json;charset=utf-8" });
					const url = URL.createObjectURL(blob);
					const anchor = document.createElement("a");
					anchor.href = url;
					anchor.download = "dsh-quick-replies.json";
					document.body.appendChild(anchor);
					anchor.click();
					anchor.remove();
					URL.revokeObjectURL(url);
					setExported(true);
				} catch {
					setExported(false);
				}
			};
			const body = (() => {
				if (view.mode === "editor" && editing !== null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-qr-form",
					role: "form",
					"aria-label": editing.id === null ? t("form.addTitle") : t("form.editTitle"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-form-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: "dsh-qr-form-label",
									htmlFor: "dsh-qr-field-label",
									children: t("form.label")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "dsh-qr-field-label",
									className: "dsh-qr-input",
									"data-qr-autofocus": "",
									value: editing.draft.label,
									onChange: (event) => onEditorField("label", limitCodePoints(event.target.value, 40))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-qr-char-count",
									children: [
										labelCount,
										" / ",
										40
									]
								}),
								editorIssue !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-qr-field-error",
									children: editorIssue
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-form-field",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: "dsh-qr-form-label",
									htmlFor: "dsh-qr-field-content",
									children: t("form.content")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
									id: "dsh-qr-field-content",
									className: "dsh-qr-textarea",
									value: editing.draft.content,
									onChange: (event) => onEditorField("content", limitCodePoints(event.target.value, MAX_CONTENT_CODE_POINTS))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-qr-char-count",
									children: [
										contentCount,
										" / ",
										MAX_CONTENT_CODE_POINTS
									]
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-form-field dsh-qr-toggle-row",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "dsh-qr-field-enabled",
								type: "checkbox",
								className: "dsh-qr-toggle",
								checked: editing.draft.enabled,
								onChange: (event) => onEditorField("enabled", event.target.checked)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								htmlFor: "dsh-qr-field-enabled",
								children: t("form.enabled")
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-qr-hint",
							children: t("form.saveOnlyHint")
						}),
						view.notice?.kind === "conflict" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-qr-notice dsh-qr-notice-conflict",
							children: noticeText
						}),
						discardAsk && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-confirm-bar",
							style: { marginTop: 12 },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t("form.discard"), "?"] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-qr-confirm-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-text-button",
									onClick: () => setDiscardAsk(false),
									children: t("form.keepEditing")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-danger",
									onClick: () => close(),
									children: t("form.discard")
								})]
							})]
						})
					]
				});
				if (view.mode === "import") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: !isImportPreview ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-qr-form-field",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: "dsh-qr-form-label",
						htmlFor: "dsh-qr-import-paste",
						children: t("import.title")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						id: "dsh-qr-import-paste",
						className: "dsh-qr-textarea",
						"data-qr-autofocus": "",
						placeholder: t("import.paste.hint"),
						value: pasteText,
						onChange: (event) => setPasteText(event.target.value)
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-qr-sheet-foot",
					style: {
						padding: 0,
						border: "none"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-qr-text-button",
						onClick: () => controller.closeImport(),
						children: t("import.back")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-qr-primary",
						disabled: pasteText.trim() === "",
						onClick: () => controller.previewImport(pasteText),
						children: t("import.preview")
					})]
				})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					importJudgement !== null && importJudgement.kind === "ok" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("import.review", {
						in: importJudgement.data.items.length,
						current: library.items.length
					}) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dsh-qr-list",
						style: { maxHeight: "min(260px, 40dvh)" },
						children: importJudgement.data.items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
							className: "dsh-qr-list-item",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-qr-chip",
								title: item.content,
								children: item.label
							})
						}, item.id))
					})] }),
					importJudgement !== null && importJudgement.kind === "invalid" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-qr-field-error",
						children: importIssueText(importJudgement.issue)
					}),
					importJudgement !== null && importJudgement.kind === "unsupported-version" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-qr-field-error",
						children: t("import.issue.unsupported-version", { version: String(importJudgement.version) })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-qr-sheet-foot",
						style: {
							padding: 0,
							border: "none"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-qr-text-button",
							onClick: () => controller.backToPaste(),
							children: t("import.back")
						}), importJudgement?.kind === "ok" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-qr-primary",
							disabled: view.saving,
							onClick: () => {
								controller.confirmImport();
							},
							children: t("import.confirm.replace")
						})]
					})
				] }) });
				const storageNote = storageNoteText(library.note);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-qr-form-field",
						style: {
							display: "flex",
							gap: 8,
							alignItems: "center",
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-qr-hint",
							style: { margin: 0 },
							children: t("manage.count", {
								n: library.items.length,
								limit: 50
							})
						}), storageNote !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-qr-storage-note",
							style: { margin: 0 },
							children: storageNote
						})]
					}),
					view.notice?.kind === "conflict" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-qr-notice dsh-qr-notice-conflict",
						children: noticeText
					}),
					library.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-qr-empty",
						children: t("manage.empty")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dsh-qr-manage-list",
						style: {
							listStyle: "none",
							margin: 0,
							padding: 0
						},
						children: library.items.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dsh-qr-manage-row",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-qr-manage-label",
									title: item.content,
									children: item.label
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `dsh-qr-chip ${item.enabled ? "dsh-qr-chip-on" : "dsh-qr-chip-off"}`,
									disabled: !library.editable || view.saving,
									onClick: () => {
										controller.toggle(item.id);
									},
									children: item.enabled ? t("manage.enabled.label") : t("manage.disabled.label")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-qr-row-actions",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dsh-qr-row-button",
											"aria-label": t("manage.moveUp"),
											disabled: index === 0 || view.saving,
											onClick: () => {
												controller.move(item.id, -1);
											},
											children: "↑"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dsh-qr-row-button",
											"aria-label": t("manage.moveDown"),
											disabled: index === library.items.length - 1 || view.saving,
											onClick: () => {
												controller.move(item.id, 1);
											},
											children: "↓"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dsh-qr-row-button",
											"aria-label": t("manage.edit"),
											disabled: !library.editable,
											onClick: () => controller.startEdit(item),
											children: t("manage.edit")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dsh-qr-row-button dsh-qr-row-button-danger",
											"aria-label": t("manage.delete"),
											disabled: !library.editable || view.saving,
											onClick: () => controller.requestDelete(item.id),
											children: t("manage.delete")
										})
									]
								})
							]
						}, item.id))
					}),
					view.deletePendingId !== null && (() => {
						const pending = library.items.find((item) => item.id === view.deletePendingId);
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-confirm-bar",
							style: { marginTop: 12 },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("manage.delete.confirm", { label: pending?.label ?? "" }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-qr-confirm-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-text-button",
									onClick: () => controller.cancelDelete(),
									children: t("form.cancel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-danger",
									onClick: () => {
										controller.confirmDelete();
									},
									children: t("manage.delete")
								})]
							})]
						});
					})()
				] });
			})();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-qr-overlay",
				role: "presentation",
				"data-dsh-quick-replies-dialog": "",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: sheetRef,
					className: "dsh-qr-sheet",
					role: "dialog",
					"aria-modal": "true",
					"aria-label": view.mode === "editor" ? editing?.id === null ? t("form.addTitle") : t("form.editTitle") : t("manage.title"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-sheet-head",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: "dsh-qr-sheet-title",
								children: view.mode === "editor" ? editing?.id === null ? t("form.addTitle") : t("form.editTitle") : view.mode === "import" ? t("import.title") : t("manage.title")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-qr-close",
								"aria-label": t("manage.close"),
								onClick: () => close(),
								children: "×"
							})]
						}),
						noticeText !== null && view.mode !== "editor" && view.notice?.kind !== "conflict" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: `dsh-qr-notice ${view.notice?.kind === "ok" ? "dsh-qr-notice-ok" : "dsh-qr-notice-error"}`,
							style: { margin: "8px 16px 0" },
							children: noticeText
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-qr-sheet-body",
							children: body
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-sheet-foot",
							children: [
								view.mode === "editor" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									view.notice?.kind === "conflict" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-qr-text-button",
										disabled: view.saving,
										onClick: () => {
											controller.retrySaveEditing();
										},
										children: t("form.conflict.retry")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-qr-text-button",
										onClick: () => controller.requestClose() || setDiscardAsk(true),
										children: t("form.cancel")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-qr-primary",
										disabled: view.saving || editing === null,
										onClick: () => {
											controller.saveEditing();
										},
										children: t("form.save")
									})
								] }),
								view.mode === "list" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-qr-foot-cluster",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-qr-text-button",
										disabled: !library.editable,
										onClick: () => controller.openImport(),
										children: t("import.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-qr-text-button",
										disabled: library.items.length === 0,
										onClick: () => runExport(),
										children: exported ? t("export.done", { n: library.items.length }) : t("export.label")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-primary",
									disabled: !library.editable,
									onClick: () => controller.startAdd(),
									children: t("bar.add")
								})] }),
								view.mode === "import" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-qr-hint",
									style: { marginRight: "auto" },
									children: t("form.saveOnlyHint")
								})
							]
						})
					]
				})
			});
		}
		//#endregion
		//#region src/client/ui/QuickRepliesDock.tsx
		/**
		* dsh-quick-replies — the input.dock quick-reply bar.
		*
		* One full-width entry above the composer card, registered on the
		* `conversation.input.dock` list slot (id `quick-replies`, order 30). Density
		* follows the CONTAINER width (ResizeObserver on the plugin's own element
		* only); height caps follow the real visual-viewport height.
		*/
		const NO_SESSION_STATUS = {
			busy: false,
			last: null
		};
		/** Live per-session send status (stable snapshots come from the sender). */
		function useSessionStatus(sender, sessionId) {
			return (0, react.useSyncExternalStore)((listener) => sessionId === void 0 ? () => {} : sender.subscribe(sessionId, listener), () => sessionId === void 0 ? NO_SESSION_STATUS : sender.get(sessionId), () => sessionId === void 0 ? NO_SESSION_STATUS : sender.get(sessionId));
		}
		function QuickRepliesDock(props) {
			const { sessionId, handles, widthOverride } = props;
			const library = useObservable(handles.library);
			const status = useSessionStatus(handles.sender, sessionId);
			const manage = useObservable(handles.manage);
			const [containerRef, measuredWidth] = useContainerWidth();
			const visualHeight = useVisualViewportHeight();
			const width = widthOverride ?? measuredWidth ?? 360;
			const band = bandOf(width);
			const [bandState, setBandState] = (0, react.useState)(band);
			const [collapsedState, setCollapsedState] = (0, react.useState)(() => handles.prefs.collapsed(width));
			(0, react.useEffect)(() => {
				if (bandState !== band) {
					setBandState(band);
					setCollapsedState(handles.prefs.collapsed(width));
				}
			}, [
				band,
				bandState,
				width,
				handles.prefs
			]);
			const setCollapsed = (0, react.useCallback)((next) => {
				handles.prefs.setManual(width, next);
				setCollapsedState(next);
			}, [handles.prefs, width]);
			const limits = expandedLimits(width, visualHeight);
			const busy = sessionId !== void 0 && status.busy;
			const lastOutcome = sessionId !== void 0 ? status.last : null;
			const [localNote, setLocalNote] = (0, react.useState)(null);
			const statusText = busy ? t("bar.status.submitting") : lastOutcome !== null ? sendResultText(lastOutcome) : localNote;
			const sendItem = (0, react.useCallback)(async (itemId, content) => {
				if (sessionId === void 0) return;
				const answer = handles.sender.begin(handles.makeEnv(sessionId), sessionId, {
					id: itemId,
					content,
					enabled: true
				});
				if (answer.kind === "busy" || answer.kind === "duplicate-window") return;
				if (answer.kind === "refused") {
					setLocalNote(refusalText(answer.refusal));
					return;
				}
				setLocalNote(null);
				await answer.settled;
			}, [sessionId, handles]);
			if (library.status === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: containerRef,
				className: "dsh-qr-dock",
				"data-dsh-quick-replies": "",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-qr-collapsed",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-qr-title",
						children: t("bar.note.loading")
					})
				})
			});
			if (library.status !== "ready") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: containerRef,
				className: "dsh-qr-dock",
				"data-dsh-quick-replies": "",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-qr-collapsed",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-qr-title",
						children: t("bar.note.unavailable")
					})
				})
			});
			const storageNote = storageNoteText(library.note);
			const enabledItems = library.items.filter((item) => item.enabled);
			const dialog = manage.open ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ManageDialog, {
				controller: handles.manage,
				view: manage,
				store: handles.library
			}), document.body) : null;
			const foldHeader = (expanded) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "dsh-qr-header",
				"aria-expanded": expanded,
				"aria-label": expanded ? t("bar.collapse") : t("bar.expand"),
				onClick: () => setCollapsed(expanded),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-qr-title",
					children: expanded ? t("bar.title") : t("bar.collapsed.summary", { n: enabledItems.length })
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-qr-chevron",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						width: "14",
						height: "14",
						viewBox: "0 0 14 14",
						fill: "none",
						children: expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "M3.2 5.2 L7 9 L10.8 5.2",
							stroke: "currentColor",
							strokeWidth: "1.5",
							strokeLinecap: "round",
							strokeLinejoin: "round"
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "M3.2 8.8 L7 5 L10.8 8.8",
							stroke: "currentColor",
							strokeWidth: "1.5",
							strokeLinecap: "round",
							strokeLinejoin: "round"
						})
					})
				})]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: containerRef,
				className: "dsh-qr-dock",
				"data-dsh-quick-replies": "",
				children: [collapsedState ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-qr-collapsed",
					children: [foldHeader(false), storageNote !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-qr-status dsh-qr-status-error",
						title: storageNote,
						children: t("bar.note.storage.problem")
					})]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-qr-expanded",
					style: { maxHeight: limits.expandedMaxPx },
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-qr-controls",
							children: [
								foldHeader(true),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-icon-button",
									"aria-label": t("bar.add"),
									disabled: !library.editable,
									onClick: () => handles.manage.startAdd({ dismissOnSave: true }),
									children: "＋"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-icon-button",
									"aria-label": t("bar.manage"),
									onClick: () => handles.manage.open(),
									children: "⚙"
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dsh-qr-list",
							role: "list",
							children: enabledItems.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
								className: "dsh-qr-list-item",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-qr-send",
									"aria-label": t("bar.send.aria", { label: item.label }),
									title: item.label,
									disabled: busy,
									onClick: () => {
										sendItem(item.id, item.content);
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-qr-send-label",
										children: item.label
									})
								})
							}, item.id))
						}),
						enabledItems.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-qr-empty-note",
							children: t("manage.empty")
						}),
						storageNote !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-qr-status dsh-qr-status-error",
							children: storageNote
						}),
						statusText !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-qr-status",
							"aria-live": "polite",
							role: "status",
							children: statusText
						})
					]
				}), dialog]
			});
		}
		//#endregion
		//#region src/client/index.ts
		/**
		* dsh-quick-replies — Client half (installed package bundle entry).
		*
		* Registers ONE entry on `conversation.input.dock` (id `quick-replies`,
		* order 30): the quick-reply bar above the composer. The dock owner share is an
		* `InputZone` (`session` + `input`); session identity also arrives through
		* session-standard props (`sessionId`). All other DSH service access is
		* concentrated here in small guarded readers (the bar itself only talks to
		* plugin-owned stores); the send path goes exclusively through the session
		* face's public `prompt` RPC (see send/sender.ts). Styles ride one
		* plugin-owned `<style data-plugin-css>` tag injected at materialization and
		* removed on teardown.
		*
		* Library storage is the Host-side `dsh-quick-replies` settings entry. Two
		* client channels can serve it: the official `ctx.configForms` form (the DSH
		* 0.1.7 successor of the removed `settingsScope` service) and — on the
		* non-loopback pages where that form is deliberately inert — a direct Host
		* channel over `remote.settings`. See settingsChannel.ts.
		*
		* This module is the body of the package's `./client` bundle: tsdown bundles
		* it (external `react`/platform modules, supplied by the browser module table
		* via the injected `require`) into the web boot handoff
		* (`window.__ModuleLoader__.load({ id, factory })`).
		*/
		const PLUGIN_ID = "dsh-quick-replies";
		const CSS_TAG_ID = `${PLUGIN_ID}/styles`;
		/** Inject the plugin stylesheet exactly once; returns its disposer. */
		function installStyles() {
			if (document.querySelector(`style[data-plugin-css="${CSS_TAG_ID}"]`) !== null) return () => {};
			const tag = document.createElement("style");
			tag.dataset.plugin = PLUGIN_ID;
			tag.dataset.pluginCss = CSS_TAG_ID;
			tag.textContent = QR_CSS;
			document.head.appendChild(tag);
			return () => {
				const live = document.querySelector(`style[data-plugin-css="${CSS_TAG_ID}"]`);
				if (live !== null && live.parentNode !== null) live.parentNode.removeChild(live);
			};
		}
		/**
		* Resolve the dock's session identity from the session-standard props
		* (`sessionId`, still delivered by 0.1.7) or the InputZone owner share
		* (`session.sessionId`). Older shells that only passed a bare sessionId still
		* work through the first arm.
		*/
		function sessionIdOf(props) {
			if (typeof props.sessionId === "string" && props.sessionId !== "") return props.sessionId;
			const session = props.session;
			if (session !== null && typeof session === "object") {
				const id = session.sessionId;
				if (typeof id === "string" && id !== "") return id;
			}
		}
		function makeContextReaders(ctx) {
			/** The outward session face behind one session id (undefined when not bound). */
			function resolveRuntime(sessionId) {
				try {
					const binding = ctx.sessions.binding(sessionId);
					if (binding === void 0) return void 0;
					const face = binding.session;
					if (typeof face.prompt !== "function" || typeof face.getSnapshot !== "function") return void 0;
					return { face };
				} catch {
					return;
				}
			}
			function connectionState() {
				try {
					const value = ctx.get("connection")?.state?.getSnapshot?.();
					return value === "connected" || value === "disconnected" || value === "connecting" ? value : void 0;
				} catch {
					return;
				}
			}
			function composerBlockOf(sessionId) {
				try {
					return ctx.conversation.blocks.storeFor(sessionId)?.getSnapshot();
				} catch {
					return;
				}
			}
			function inputPhaseOf(sessionId) {
				try {
					const actx = ctx.sessions.scope(sessionId);
					if (actx === void 0) return void 0;
					const phase = (actx.get("conversation")?.input?.for?.(actx))?.state?.getSnapshot?.().phase;
					return phase === "plain" || phase === "adjudicating" || phase === "claimed" || phase === "submitting" || phase === "sending" ? phase : void 0;
				} catch {
					return;
				}
			}
			return {
				resolveRuntime,
				connectionState,
				composerBlockOf,
				inputPhaseOf
			};
		}
		function apply(ctx) {
			const disposers = [installStyles()];
			const library = createLibraryStore();
			const manage = createManageController(library);
			const prefs = createFoldPrefsStore();
			const sender = new QuickReplySender();
			const readers = makeContextReaders(ctx);
			let remoteSettings;
			/** Resolve the direct channel's Remote face; `ctx.get` covers a payload we could not read. */
			const directRemote = () => {
				if (remoteSettings !== void 0) return remoteSettings;
				try {
					remoteSettings = settingsRemoteFace(ctx.get("remote.settings"));
				} catch {}
				return remoteSettings;
			};
			const channel = createSettingsChannel({ openDirect: () => {
				const remote = directRemote();
				return remote === void 0 ? void 0 : createHostDirectScope(remote, QR_NAMESPACE);
			} });
			disposers.push(library.attach(channel), () => channel.dispose());
			try {
				ctx.inject(["configForms"], (raw) => {
					try {
						const forms = configFormsOf(raw);
						if (forms === void 0) return;
						channel.setOfficial(configFormScope(forms.get(QR_NAMESPACE)));
					} catch {}
				});
			} catch {}
			try {
				ctx.inject(["remote.settings"], (raw) => {
					try {
						remoteSettings = settingsRemoteOf(raw) ?? remoteSettings;
						channel.refresh();
						const invalidations = settingsInvalidationsOf(ctx.get("remote"));
						if (invalidations !== void 0) disposers.push(invalidations(() => channel.reload()));
					} catch {}
				});
			} catch {}
			if (typeof ctx.on === "function") try {
				const off = ctx.on("connection/reset", () => channel.reload());
				if (typeof off === "function") disposers.push(off);
			} catch {}
			const handles = {
				library,
				sender,
				manage,
				prefs,
				makeEnv(sessionId) {
					return {
						resolveSession: readers.resolveRuntime,
						connectionState: readers.connectionState,
						composerBlockOf: readers.composerBlockOf,
						inputPhase: () => readers.inputPhaseOf(sessionId),
						now: () => Date.now(),
						admissionTimeoutMs: () => DEFAULT_ADMISSION_TIMEOUT_MS,
						debounceMs: () => 600
					};
				}
			};
			ctx.slots.inject("conversation.input.dock", () => {
				return ctx.slots.register({
					name: "conversation.input.dock",
					id: "quick-replies",
					order: 30
				}, (props) => {
					const sessionId = sessionIdOf(props);
					return (0, react.createElement)(QuickRepliesDock, {
						sessionId,
						handles
					});
				});
			});
			const dispose = () => {
				for (const disposer of disposers.splice(0)) try {
					disposer();
				} catch {}
			};
			try {
				ctx.effect(() => dispose, "dsh-quick-replies: cleanup");
			} catch {}
		}
		module.exports = {
			name: PLUGIN_ID,
			inject: [
				"slots",
				"conversation",
				"sessions"
			],
			apply
		};
		//#endregion
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map