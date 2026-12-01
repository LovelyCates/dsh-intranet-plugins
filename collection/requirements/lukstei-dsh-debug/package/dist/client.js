window.__ModuleLoader__.load({
	id: "@lukstei/dsh-debug",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		require("@deepseek-ai/cordis");
		let zod = require("zod");
		let react_jsx_runtime = require("react/jsx-runtime");
		// ../../node_modules/.pnpm/copy-to-clipboard@4.0.2/node_modules/copy-to-clipboard/dist/index.mjs
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __commonJS = (cb, mod) => function __require() {
			return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
		};
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") {
				for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: () => from[key],
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		var toggle_selection_default = __toESM(__commonJS({ "node_modules/toggle-selection/index.js"(exports, module) {
			"use strict";
			module.exports = function() {
				var selection = document.getSelection();
				if (!selection.rangeCount) return function() {};
				var active = document.activeElement;
				var ranges = [];
				for (var i = 0; i < selection.rangeCount; i++) ranges.push(selection.getRangeAt(i));
				switch (active.tagName.toUpperCase()) {
					case "INPUT":
					case "TEXTAREA":
						active.blur();
						break;
					default: active = null;
				}
				selection.removeAllRanges();
				return function() {
					selection.type === "Caret" && selection.removeAllRanges();
					if (!selection.rangeCount) ranges.forEach(function(range) {
						selection.addRange(range);
					});
					active && active.focus();
				};
			};
		} })(), 1).default;
		var defaultMessage = "Copy to clipboard: #{key}, Enter";
		function formatPromptMessage(message) {
			var copyKey = ((navigator.userAgentData ? /mac/i.test(navigator.userAgentData.platform) : /mac os x/i.test(navigator.userAgent)) ? "⌘" : "Ctrl") + "+C";
			return message.replace(/#{\s*key\s*}/g, copyKey);
		}
		function buildClipboardItem(text, format) {
			var items = {};
			items["text/plain"] = new Blob([text], { type: "text/plain" });
			if (format && format !== "text/plain") items[format] = new Blob([text], { type: format });
			return new ClipboardItem(items);
		}
		async function copyViaClipboardAPI(text, options) {
			if (!options.format && !options.onCopy) {
				await navigator.clipboard.writeText(text);
				return true;
			}
			var item = buildClipboardItem(text, options.format);
			if (options.onCopy) item = options.onCopy(item) || item;
			await navigator.clipboard.write([item]);
			return true;
		}
		function createHiddenSpan(text, options) {
			var mark = document.createElement("span");
			mark.textContent = text;
			mark.ariaHidden = "true";
			mark.style.all = "unset";
			mark.style.position = "fixed";
			mark.style.top = "0";
			mark.style.clip = "rect(0, 0, 0, 0)";
			mark.style.whiteSpace = "pre";
			mark.style.webkitUserSelect = "text";
			mark.style.MozUserSelect = "text";
			mark.style.msUserSelect = "text";
			mark.style.userSelect = "text";
			mark.addEventListener("copy", function(e) {
				e.stopPropagation();
				if (options.format) {
					e.preventDefault();
					if (e.clipboardData) e.clipboardData.setData(options.format, text);
				}
				if (options.onCopy && e.clipboardData) options.onCopy(e.clipboardData);
			});
			return mark;
		}
		function findOpenedModalDialog() {
			let element = document.activeElement;
			while (element) {
				if (element.tagName === "DIALOG" && element.open) return element;
				element = element.parentElement;
			}
			return null;
		}
		function copyViaExecCommand(text, options) {
			var reselectPrevious = toggle_selection_default();
			var range = document.createRange();
			var selection = document.getSelection();
			var mark = createHiddenSpan(text, options);
			var root = findOpenedModalDialog() || document.fullscreenElement || document.body;
			var success = false;
			try {
				root.appendChild(mark);
				range.selectNodeContents(mark);
				selection.removeAllRanges();
				selection.addRange(range);
				if (!document.execCommand("copy")) throw new Error("copy command was unsuccessful");
				success = true;
			} finally {
				if (typeof selection.removeRange == "function") selection.removeRange(range);
				else selection.removeAllRanges();
				root.removeChild(mark);
				reselectPrevious();
			}
			return success;
		}
		async function copy(text, options = {}) {
			var debug = options.debug || false;
			if (window.isSecureContext && navigator.clipboard) try {
				return await copyViaClipboardAPI(text, options);
			} catch (err) {
				debug && console.error("unable to copy using navigator.clipboard: ", err);
				debug && console.warn("falling back to execCommand");
			}
			else debug && !window.isSecureContext && console.warn("copy-to-clipboard: navigator.clipboard requires a secure context (HTTPS/localhost). Falling back to execCommand.");
			try {
				return copyViaExecCommand(text, options);
			} catch (err) {
				debug && console.error("unable to copy using execCommand: ", err);
				debug && console.error("falling back to prompt");
				if (options.fallbackToPrompt) {
					var message = formatPromptMessage("message" in options ? options.message : defaultMessage);
					window.prompt(message, text);
				}
			}
			return false;
		}
		var index_default = copy;
		// ../../node_modules/.pnpm/@deepseek-ai+dsh-typert-protocol@0.2.2-rc.5_@deepseek-ai+cordis@4.1.0/node_modules/@deepseek-ai/dsh-typert-protocol/lib/index.js
		/** Lazy assembly of generated Remote definitions using caller-supplied Zod; no runtime imports. */
		/**
		* Retain one generated definition per endpoint without constructing parsers or projections.
		* The class instance builds its shared descriptor/method index on first access;
		* input schemas and JSON Schema projections are cached only when requested.
		* @param spec - compiler-produced method facts and Zod factories.
		* @param zod - the generated artifact's Zod runtime for named-input parsers.
		* @returns a lazy, mountable info instance with no registration or transport effects.
		*/
		function createTypertRemoteInfo(spec, zod) {
			return new RemoteInfo(spec, zod);
		}
		var RemoteInfo = class {
			spec;
			zod;
			index;
			constructor(spec, zod) {
				this.spec = spec;
				this.zod = zod;
			}
			get package() {
				return this.spec.package;
			}
			get descriptors() {
				return this.resolve().descriptors;
			}
			get methods() {
				return this.resolve().methods;
			}
			resolve() {
				if (this.index !== void 0) return this.index;
				const zod = this.zod;
				const descriptors = [];
				const methods = Object.create(null);
				for (const [endpoint, definition] of Object.entries(this.spec.methods)) {
					const separator = endpoint.indexOf("/");
					const namespace = endpoint.slice(0, separator);
					const method = endpoint.slice(separator + 1);
					const parameters = definition.parameters.map((parameter) => ({
						...parameter,
						wire: parameter.wire ?? parameter.name
					}));
					const descriptor = {
						...definition,
						id: `${this.spec.package}#${endpoint}`,
						namespace,
						method,
						parameters,
						result: definition.result.description === void 0 ? definition.result : new ResultValue(definition.result)
					};
					if (definition.invocation.kind === "direct") {
						const inputs = [];
						methods[endpoint] = Object.assign(descriptor, {
							input(options) {
								const strict = options?.strict === true;
								return inputs[strict ? 1 : 0] ??= new NamedInput(parameters, strict, zod);
							},
							invoke(remote, input, signal) {
								const named = input;
								const values = parameters.map((parameter) => named[parameter.wire]);
								if (definition.cancellation !== void 0) values.push(signal);
								const receiver = Reflect.get(remote, namespace);
								return Reflect.get(receiver, method).apply(receiver, values);
							}
						});
					}
					descriptors.push(descriptor);
				}
				return this.index = {
					descriptors,
					methods
				};
			}
		};
		function optional(parameter) {
			return parameter.source === "json" && parameter.acceptsUndefined === true;
		}
		var NamedInput = class {
			parameters;
			strict;
			zod;
			schema;
			projection;
			constructor(parameters, strict, zod) {
				this.parameters = parameters;
				this.strict = strict;
				this.zod = zod;
			}
			codec(parameter) {
				return this.strict ? parameter.strictCodec : parameter.codec;
			}
			create = () => this.schema ??= this.zod.strictObject(Object.fromEntries(this.parameters.map((parameter) => {
				const value = this.codec(parameter).create();
				return [parameter.wire, optional(parameter) ? value.optional() : value.nonoptional()];
			})));
			get jsonSchema() {
				return this.project().jsonSchema;
			}
			get jsonSchemaError() {
				return this.project().jsonSchemaError;
			}
			project() {
				if (this.projection !== void 0) return this.projection;
				const unavailable = this.parameters.find((parameter) => this.codec(parameter).jsonSchema === void 0);
				if (unavailable !== void 0) return this.projection = { jsonSchemaError: this.codec(unavailable).jsonSchemaError ?? `No JSON Schema for parameter ${unavailable.wire}` };
				return this.projection = { jsonSchema: {
					type: "object",
					properties: Object.fromEntries(this.parameters.map((parameter) => [parameter.wire, {
						...this.codec(parameter).jsonSchema,
						...parameter.description === void 0 ? {} : { description: parameter.description }
					}])),
					required: this.parameters.filter((parameter) => !optional(parameter)).map((parameter) => parameter.wire),
					additionalProperties: false
				} };
			}
		};
		var ResultValue = class {
			spec;
			projection;
			constructor(spec) {
				this.spec = spec;
			}
			get mode() {
				return this.spec.mode;
			}
			get typeSymbol() {
				return this.spec.typeSymbol;
			}
			get create() {
				return this.spec.create;
			}
			get decode() {
				return this.spec.decode;
			}
			get encode() {
				return this.spec.encode;
			}
			get description() {
				return this.spec.description;
			}
			get jsonSchemaError() {
				return this.spec.jsonSchemaError;
			}
			get jsonSchema() {
				if (this.projection === void 0) {
					const schema = this.spec.jsonSchema;
					this.projection = { value: schema === void 0 ? void 0 : {
						...schema,
						description: this.spec.description
					} };
				}
				return this.projection.value;
			}
		};
		// src/transcript-remote.ts
		const sessionIdCodec = {
			mode: "strict",
			typeSymbol: "dsh-debug#sessionId",
			create: () => zod.z.string().min(1)
		};
		const transcriptRemote = createTypertRemoteInfo({
			package: "dsh-debug",
			methods: { "debugTranscript/read": {
				service: "debugTranscript",
				invocation: { kind: "direct" },
				parameters: [{
					name: "id",
					source: "json",
					codec: sessionIdCodec,
					strictCodec: sessionIdCodec
				}],
				cancellation: { parameter: "signal" },
				result: {
					mode: "strict",
					typeSymbol: "dsh-debug#transcript",
					create: () => zod.z.string()
				}
			} }
		}, zod.z);
		// src/client/index.tsx
		const inject = [
			"remote",
			"slots",
			"uiSession"
		];
		function CopyButton({ text, label, accessSignal }) {
			const [status, setStatus] = (0, react.useState)("idle");
			async function copyText() {
				if (accessSignal?.aborted) return;
				setStatus("copying");
				try {
					setStatus(await index_default(text, { format: "text/plain" }) ? "copied" : "failed");
				} catch {
					setStatus("failed");
				}
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: status === "copying",
					onClick: copyText,
					children: label
				}),
				" ",
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					role: "status",
					children: [status === "copied" && "Copied to clipboard", status === "failed" && "Clipboard copy failed. Try again."]
				})
			] });
		}
		function TranscriptCopy({ read, sessionId, prepareImmediately, accessSignal }) {
			const [attempt, setAttempt] = (0, react.useState)(prepareImmediately ? 1 : 0);
			const [preparation, setPreparation] = (0, react.useState)(prepareImmediately ? { kind: "loading" } : { kind: "idle" });
			(0, react.useEffect)(() => {
				if (attempt === 0) return;
				const controller = new AbortController();
				const signal = AbortSignal.any([controller.signal, accessSignal]);
				if (signal.aborted) return;
				read(sessionId, signal).then((result) => {
					if (signal.aborted) return;
					if (!result.ok) setPreparation({ kind: "failed" });
					else if (result.value === "") setPreparation({ kind: "empty" });
					else setPreparation({
						kind: "ready",
						text: result.value
					});
				}).catch(() => {
					if (!signal.aborted) setPreparation({ kind: "failed" });
				});
				return () => controller.abort();
			}, [
				accessSignal,
				attempt,
				read,
				sessionId
			]);
			if (preparation.kind === "ready") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyButton, {
				text: preparation.text,
				label: "Copy transcript",
				accessSignal
			});
			if (preparation.kind === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				children: "Preparing transcript…"
			});
			if (preparation.kind === "empty") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				children: "Session contains no events to copy"
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [preparation.kind === "failed" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				children: "Could not prepare transcript. "
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					setPreparation({ kind: "loading" });
					setAttempt((count) => count + 1);
				},
				children: "Prepare transcript"
			})] });
		}
		function TranscriptCard({ read, sessionId, prepareImmediately, uiSession }) {
			const [grant, setGrant] = (0, react.useState)();
			(0, react.useEffect)(() => {
				let sequence = 0;
				return uiSession.whenAccess(sessionId, "debugTranscript/read", () => {
					const controller = new AbortController();
					setGrant({
						sequence: ++sequence,
						signal: controller.signal
					});
					return () => {
						controller.abort();
						setGrant(void 0);
					};
				});
			}, [sessionId, uiSession]);
			if (grant === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				children: "Transcript access unavailable"
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TranscriptCopy, {
				read,
				sessionId,
				prepareImmediately,
				accessSignal: grant.signal
			}, grant.sequence);
		}
		function CommandCard({ node, sessionId, useChat, read, uiSession }) {
			const latest = useChat((chat) => chat.legacy.nodes.at(-1)?.seq === node.seq);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
				"/",
				node.name,
				" "
			] }), node.outcome === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				children: "Running…"
			}) : node.outcome.kind === "error" || node.outcome.text !== sessionId ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				children: node.outcome.kind === "error" ? node.outcome.text : "Copy is unavailable for this command result"
			}) : node.name === "copy-session-id" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyButton, {
				text: sessionId,
				label: "Copy session ID"
			}, sessionId) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TranscriptCard, {
				read,
				sessionId,
				prepareImmediately: latest,
				uiSession
			}, sessionId)] });
		}
		async function apply(ctx) {
			await ctx.remote.$mount(transcriptRemote);
			ctx.plugin({
				inject: ["remote.debugTranscript"],
				apply(remoteCtx) {
					const read = remoteCtx.remote.debugTranscript.read.bind(remoteCtx.remote.debugTranscript);
					remoteCtx.effect(() => remoteCtx.slots.inject("conversation.chat.commandview", () => {
						const render = (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CommandCard, {
							...props,
							read,
							uiSession: remoteCtx.uiSession
						});
						const disposeTranscript = remoteCtx.slots.register({
							name: "conversation.chat.commandview",
							key: "copy-transcript"
						}, render);
						const disposeId = remoteCtx.slots.register({
							name: "conversation.chat.commandview",
							key: "copy-session-id"
						}, render);
						return () => {
							disposeId();
							disposeTranscript();
						};
					}), "debug: clipboard command cards");
				}
			});
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
