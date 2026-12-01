window.__ModuleLoader__.load({
	id: "@lukstei/dsh-client-split-view",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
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
		// ../../node_modules/.pnpm/@deepseek-ai+dsh-util-workspace-path@0.2.2-rc.5_@deepseek-ai+cordis@4.1.0/node_modules/@deepseek-ai/dsh-util-workspace-path/lib/index.js
		/**
		* The `dsh-resource://file/…` address grammar: how a file is named across the
		* Sidebar and the resource model, built and parsed without touching a
		* filesystem.
		* @module
		*/
		/** The scheme and type every file address opens with. */
		const FILE_ADDRESS_PREFIX = "dsh-resource://file/";
		/** Whether a decoded first path segment is a Windows drive (`C:`). */
		function isDriveSegment(segment) {
			return segment !== void 0 && /^[A-Za-z]:$/.test(segment);
		}
		/**
		* Read a file address back into its parts without resolving `.` or `..`.
		* Query and fragment suffixes are ignored; encoded path segments are decoded.
		* @param address - a candidate address.
		* @returns the parts, or `undefined` when the string is not a `dsh-resource://file/` URI in a known scope with a path, or a segment is not validly encoded.
		*/
		function parseFileAddress(address) {
			try {
				if (!address.startsWith(FILE_ADDRESS_PREFIX)) return void 0;
				const end = address.search(/[?#]/);
				const [scope, ...rest] = address.slice(20, end === -1 ? void 0 : end).split("/");
				if (scope === "session") {
					const [id, ...segments] = rest;
					if (id === void 0 || id === "" || segments.length === 0) return void 0;
					return {
						scope,
						sessionId: decodeURIComponent(id),
						path: segments.map(decodeURIComponent).join("/")
					};
				}
				if (scope === "absolute") {
					const unc = rest[0] === "" && rest.length > 1;
					const segments = (unc ? rest.slice(1) : rest).map(decodeURIComponent);
					if (segments.length === 0 || segments[0] === "") return void 0;
					if (unc) return {
						scope,
						path: `//${segments.join("/")}`
					};
					return {
						scope,
						path: isDriveSegment(segments[0]) ? segments.join("/") : `/${segments.join("/")}`
					};
				}
				return;
			} catch {
				return;
			}
		}
		/**
		* Read the final non-empty segment of a Workspace path for display.
		* Workspace-label surfaces use this helper instead of deriving another basename.
		* @param path - Workspace directory path using POSIX or Windows separators.
		* @returns the final segment, or an empty string for a separator-only path.
		*/
		function workspaceTitleOf(path) {
			const trimmed = path.replace(/[/\\]+$/, "");
			const separator = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\"));
			return trimmed.slice(separator + 1);
		}
		/**
		* The text one Workspace is labeled with. A Workspace still carrying the
		* automatic first-use title reads as the caller's localized default name; every
		* other title reads verbatim in every language. A title the user typed as
		* exactly {@link DEFAULT_WORKSPACE_DIRECTORY} is labeled as the default too;
		* nothing else depends on the distinction.
		* @param title - stored Workspace title.
		* @param localizedDefault - the default Workspace name in the active language.
		* @returns the title to display.
		*/
		function workspaceDisplayTitle(title, localizedDefault) {
			return title === "default-workspace" ? localizedDefault : title;
		}
		// src/client/file-preview.ts
		/**
		* Purpose: Classify a workspace file path for the split pane's inline preview.
		* Contract:
		* - Inputs: one workspace file path in POSIX or Windows spelling.
		* - Outputs: preview kind and displayable image MIME type.
		* - Errors: never throws; unknown extensions classify as plain text.
		*/
		const MARKDOWN_EXTENSIONS = /* @__PURE__ */ new Set([
			"md",
			"markdown",
			"mdx"
		]);
		const IMAGE_MIME_TYPES = {
			png: "image/png",
			jpg: "image/jpeg",
			jpeg: "image/jpeg",
			gif: "image/gif",
			webp: "image/webp",
			avif: "image/avif",
			bmp: "image/bmp",
			svg: "image/svg+xml"
		};
		/**
		* Purpose: Read the lowercased extension from a path's final segment.
		* Contract:
		* - Inputs: one POSIX or Windows path.
		* - Outputs: extension without the dot; empty for dotfiles, bare names, and trailing separators.
		* - Errors: never throws.
		* @internal
		*/
		function extensionOf(path) {
			const separator = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
			const name = path.slice(separator + 1);
			const dot = name.lastIndexOf(".");
			return dot <= 0 ? "" : name.slice(dot + 1).toLowerCase();
		}
		/**
		* Purpose: Map one path to a displayable image MIME type.
		* Contract:
		* - Inputs: one POSIX or Windows path.
		* - Outputs: the MIME type for known image extensions, otherwise `undefined`.
		* - Errors: never throws.
		*/
		function imageMimeTypeOf(path) {
			return IMAGE_MIME_TYPES[extensionOf(path)];
		}
		/**
		* Purpose: Classify one path into the pane preview strategy.
		* Contract:
		* - Inputs: one POSIX or Windows path.
		* - Outputs: `markdown` for Markdown documents, `image` for displayable images, otherwise `text`.
		* - Errors: never throws.
		*/
		function previewKindOf(path) {
			const extension = extensionOf(path);
			if (MARKDOWN_EXTENSIONS.has(extension)) return "markdown";
			if (IMAGE_MIME_TYPES[extension] !== void 0) return "image";
			return "text";
		}
		// src/client/SplitLayout.tsx
		var SplitLayout = class extends react.Component {
			shell = (0, react.createRef)();
			getSnapshotBeforeUpdate(previous) {
				if (previous.sessionIds.length !== this.props.sessionIds.length || previous.sessionIds.every((id, index) => id === this.props.sessionIds[index]) || !this.shell.current) return null;
				return Array.from(this.shell.current.querySelectorAll("[data-conversation-scroll], .dsh-split-file"), (element) => ({
					element,
					top: element.scrollTop
				}));
			}
			componentDidUpdate(_previous, _state, snapshot) {
				if (snapshot === null) return;
				for (const { element, top } of snapshot) element.scrollTop = top;
			}
			render() {
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: this.shell,
					className: "dsh-split-shell",
					children: this.props.children
				});
			}
		};
		// src/client/SplitPaneHeader.tsx
		/** Presentational pane chrome shared by the live session controller and Ladle. */
		function SplitPaneHeader({ focused, status, workspaceTitle, ancestry, displayTitle, children, actions, ...events }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
				...events,
				className: `dsh-split-pane-header ${focused ? "is-focused" : ""}`,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-split-pane-status",
						children: status
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-split-header-left",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("nav", {
							className: "dsh-split-crumbs",
							"aria-label": "Session hierarchy",
							children: [
								workspaceTitle !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-split-crumb-seg is-workspace",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-split-crumb is-workspace",
										title: workspaceTitle,
										children: workspaceTitle
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-split-crumb-sep",
										"aria-hidden": "true",
										children: "/"
									})]
								}),
								ancestry.map((summary, index) => {
									const isLast = index === ancestry.length - 1;
									const crumbTitle = summary.subagent ? `Subagent: ${summary.displayTitle}` : summary.displayTitle;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dsh-split-crumb-seg",
										children: [index > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-split-crumb-sep",
											children: "/"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: `dsh-split-crumb ${isLast ? "is-current" : "is-parent"} ${summary.subagent ? "is-subagent" : ""}`,
											title: crumbTitle,
											children: crumbTitle
										})]
									}, summary.id);
								}),
								ancestry.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-split-crumb is-current",
									title: displayTitle,
									children: displayTitle
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-split-header-actions",
							children: actions
						})]
					}),
					children
				]
			});
		}
		// ../util-review-ui/src/client/quote.ts
		/**
		* Formats a code quote payload ensuring file name, line numbers, and quoted text
		* are consistently present.
		*/
		function formatQuoteContent(quote) {
			const header = quote.lines ? `**${quote.path}:${quote.lines}**` : `**${quote.path}**`;
			const normalized = quote.text.replace(/\r?\n$/, "");
			return {
				chipText: `${header}\n${quote.text}`,
				markdownText: `> ${header}\n${normalized.split("\n").map((l) => `> ${l}`).join("\n")}\n\n`
			};
		}
		/**
		* Inserts a formatted quote into the conversation composer or falls back to
		* clipboard copy.
		*/
		function quoteToComposer(quote, inputActions) {
			const { chipText, markdownText } = formatQuoteContent(quote);
			let inserted = false;
			if (inputActions) {
				try {
					inserted = Boolean(inputActions.insertQuote(chipText));
					if (inserted) inputActions.persistDraft();
				} catch {
					inserted = false;
				}
				if (!inserted) try {
					const span = inputActions.captureInsertion();
					if (Boolean(inputActions.insertText(markdownText, {
						...span,
						start: span.end
					}))) {
						inputActions.persistDraft();
						inserted = true;
					}
				} catch {
					inserted = false;
				}
			}
			if (!inserted) (0, _deepseek_ai_dsh_client_ui_primitives.writeClipboard)(markdownText);
		}
		// ../util-review-ui/src/client/useSelectionQuote.ts
		/**
		* Computes 1-based start and end line indices from .line elements intersecting the range.
		* @internal
		*/
		function getSelectedLineSpan(container, range) {
			const lineElements = container.querySelectorAll(".line");
			if (lineElements.length === 0) return null;
			let min = -1;
			let max = -1;
			const part = container.ownerDocument.createRange();
			for (let i = 0; i < lineElements.length; i++) {
				const line = lineElements[i];
				if (!range.intersectsNode(line)) {
					if (min !== -1) break;
					continue;
				}
				const isStart = line.contains(range.startContainer);
				const isEnd = line.contains(range.endContainer);
				if (!isStart && !isEnd) {
					if (min === -1) min = i;
					max = i;
					continue;
				}
				part.selectNodeContents(line);
				if (isStart) part.setStart(range.startContainer, range.startOffset);
				if (isEnd) part.setEnd(range.endContainer, range.endOffset);
				if (!part.collapsed && part.toString() !== "") {
					if (min === -1) min = i;
					max = i;
				}
			}
			return min === -1 ? null : {
				min: min + 1,
				max: max + 1
			};
		}
		function useSelectionQuote({ containerRef, enabled }) {
			const [floatingQuote, setFloatingQuote] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				if (!enabled) {
					setFloatingQuote(null);
					return;
				}
				const update = () => {
					const container = containerRef.current;
					if (!container) {
						setFloatingQuote(null);
						return;
					}
					const sel = window.getSelection();
					if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
						setFloatingQuote(null);
						return;
					}
					const range = sel.getRangeAt(0);
					if (!container.contains(range.commonAncestorContainer)) {
						setFloatingQuote(null);
						return;
					}
					const text = sel.toString().trim();
					if (!text) {
						setFloatingQuote(null);
						return;
					}
					const rect = range.getBoundingClientRect();
					const containerRect = container.getBoundingClientRect();
					let lines;
					const span = getSelectedLineSpan(container, range);
					if (span !== null) lines = span.min === span.max ? String(span.min) : `${span.min}–${span.max}`;
					const top = container.scrollTop + Math.max(0, rect.top - containerRect.top - 32);
					const left = container.scrollLeft + Math.max(8, Math.min(containerRect.width - 70, rect.left - containerRect.left + rect.width / 2 - 30));
					setFloatingQuote({
						text,
						lines,
						top,
						left
					});
				};
				document.addEventListener("selectionchange", update);
				return () => {
					document.removeEventListener("selectionchange", update);
					setFloatingQuote(null);
				};
			}, [enabled, containerRef]);
			const clearFloatingQuote = () => {
				setFloatingQuote(null);
				window.getSelection()?.removeAllRanges();
			};
			return {
				floatingQuote,
				clearFloatingQuote
			};
		}
		// src/client/split-store.ts
		const SPLIT_VIEW_STORAGE_KEY = "dsh-client-split-view:state:v1";
		const isMobileViewport = () => {
			if (typeof window === "undefined") return false;
			return window.innerWidth < 768;
		};
		function isJsonObject(value) {
			const ancestors = /* @__PURE__ */ new Set();
			const isJson = (entry) => {
				if (entry === null || typeof entry === "string" || typeof entry === "boolean") return true;
				if (typeof entry === "number") return Number.isFinite(entry);
				if (typeof entry !== "object" || ancestors.has(entry)) return false;
				if (!Array.isArray(entry) && Object.getPrototypeOf(entry) !== Object.prototype) return false;
				ancestors.add(entry);
				const valid = Object.values(entry).every(isJson);
				ancestors.delete(entry);
				return valid;
			};
			return typeof value === "object" && value !== null && !Array.isArray(value) && isJson(value);
		}
		var SplitStore = class {
			sessionIds = [];
			focusedSessionId;
			maximizedSessionId;
			hoveredSessionId;
			suspended = false;
			fallbackPanelId = null;
			overlays = /* @__PURE__ */ new Map();
			pointerOrigin;
			references = /* @__PURE__ */ new Map();
			listeners = /* @__PURE__ */ new Set();
			sessionsProvider;
			activeSessionProvider;
			navCallbacks;
			snapshot = {
				sessionIds: [],
				focusedSessionId: void 0,
				maximizedSessionId: void 0,
				hoveredSessionId: void 0,
				suspended: false,
				overlays: /* @__PURE__ */ new Map()
			};
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			getSnapshot = () => {
				return this.snapshot;
			};
			getReference = (id) => {
				return this.references.get(id);
			};
			getOverlay = (id) => {
				return this.overlays.get(id);
			};
			isSuspended = () => {
				return this.suspended;
			};
			isSplitActive = () => {
				return this.sessionIds.length > 0 && !this.suspended;
			};
			persist = () => {
				if (typeof localStorage === "undefined") return;
				try {
					if (this.sessionIds.length >= 1) {
						const overlays = [];
						for (const [hostId, overlay] of this.overlays) if (overlay.kind === "slot") overlays.push({
							hostId,
							...overlay
						});
						else if (overlay.kind === "file") overlays.push({
							hostId,
							kind: "file",
							file: {
								address: overlay.address,
								ownerSessionId: overlay.ownerSessionId,
								path: overlay.path,
								title: overlay.title
							}
						});
						else if (overlay.kind === "session") overlays.push({
							hostId,
							kind: "session",
							session: {
								target: overlay.target,
								title: overlay.title
							}
						});
						const state = {
							version: 1,
							sessionIds: [...this.sessionIds],
							focusedSessionId: this.focusedSessionId,
							maximizedSessionId: this.maximizedSessionId,
							suspended: this.suspended,
							overlays
						};
						localStorage.setItem(SPLIT_VIEW_STORAGE_KEY, JSON.stringify(state));
					} else if (!this.suspended) localStorage.removeItem(SPLIT_VIEW_STORAGE_KEY);
				} catch {}
			};
			hydrate = (sessions) => {
				if (typeof localStorage === "undefined") return;
				try {
					const raw = localStorage.getItem(SPLIT_VIEW_STORAGE_KEY);
					if (raw === null) return;
					const data = JSON.parse(raw);
					if (data.version !== 1 || !Array.isArray(data.sessionIds)) return;
					const snapshot = sessions.list.getSnapshot();
					if (snapshot.phase !== "ready") return;
					const existingIds = new Set(snapshot.ids);
					const validIds = data.sessionIds.filter((id) => typeof id === "string" && existingIds.has(id));
					if (validIds.length < 1) {
						localStorage.removeItem(SPLIT_VIEW_STORAGE_KEY);
						return;
					}
					for (const ref of this.references.values()) ref.release();
					this.references.clear();
					for (const hostId of [...this.overlays.keys()]) this.releaseOverlay(hostId);
					const focusedId = typeof data.focusedSessionId === "string" && validIds.includes(data.focusedSessionId) ? data.focusedSessionId : validIds[0];
					const isMobile = isMobileViewport();
					const targetIds = isMobile ? [focusedId] : validIds;
					for (const id of targetIds) this.retain(id, sessions);
					this.sessionIds = targetIds;
					this.focusedSessionId = focusedId;
					this.maximizedSessionId = !isMobile && targetIds.length > 1 && typeof data.maximizedSessionId === "string" && targetIds.includes(data.maximizedSessionId) ? data.maximizedSessionId : void 0;
					this.suspended = Boolean(data.suspended);
					if (Array.isArray(data.overlays)) for (const overlay of data.overlays) {
						if (!overlay || typeof overlay.hostId !== "string" || !targetIds.includes(overlay.hostId)) continue;
						const hostId = overlay.hostId;
						if (overlay.kind === "slot") {
							if (typeof overlay.slotName !== "string" || typeof overlay.title !== "string" || !isJsonObject(overlay.props)) continue;
							const { hostId: _hostId, ...state } = overlay;
							this.overlays.set(hostId, state);
						} else if (overlay.kind === "file") this.overlays.set(hostId, {
							kind: "file",
							address: overlay.file.address,
							ownerSessionId: overlay.file.ownerSessionId,
							path: overlay.file.path,
							title: overlay.file.title
						});
						else if (overlay.kind === "session") {
							const target = overlay.session.target;
							const targetId = typeof target === "string" ? target : target.childSessionId;
							if (existingIds.has(targetId)) {
								const reference = sessions.retain(target, { source: "splitView" });
								this.overlays.set(hostId, {
									kind: "session",
									target,
									title: overlay.session.title,
									reference
								});
							}
						}
					}
					this.emit();
					if (!this.suspended && this.navCallbacks !== void 0) this.navCallbacks.selectPanel("split-view");
				} catch (error) {
					console.warn("[split-view] hydrate failed", error);
				}
			};
			publish = () => {
				this.snapshot = {
					sessionIds: [...this.sessionIds],
					focusedSessionId: this.focusedSessionId,
					maximizedSessionId: this.maximizedSessionId,
					hoveredSessionId: this.hoveredSessionId,
					suspended: this.suspended,
					overlays: new Map(this.overlays)
				};
				for (const listener of this.listeners) listener();
			};
			emit = () => {
				this.publish();
				this.persist();
			};
			setCallbacks = (selectPanel, openSession, sessionsProvider, activeSessionProvider) => {
				this.navCallbacks = {
					selectPanel,
					openSession
				};
				this.sessionsProvider = sessionsProvider;
				this.activeSessionProvider = activeSessionProvider;
			};
			/** Remember which pane a pointer interaction originated from. */
			setPointerOrigin = (id) => {
				this.pointerOrigin = id;
			};
			/** Forget the pane origin after a pointer interaction outside every pane. */
			clearPointerOrigin = () => {
				this.pointerOrigin = void 0;
			};
			getPointerOrigin = () => {
				return this.pointerOrigin;
			};
			/**
			* Toggle session into or out of split view.
			*/
			toggleSession = (targetId) => {
				if (this.sessionsProvider === void 0) throw new Error("SplitStore: ISessions provider not configured");
				const effectiveSessions = this.sessionsProvider();
				const effectiveActiveId = this.activeSessionProvider !== void 0 ? this.activeSessionProvider() : void 0;
				if (isMobileViewport()) {
					this.openSession(targetId);
					return;
				}
				if (this.sessionIds.includes(targetId)) {
					this.removeSession(targetId);
					return;
				}
				if (this.sessionIds.length === 0) {
					if (effectiveActiveId !== void 0 && effectiveActiveId !== targetId) {
						this.retain(effectiveActiveId, effectiveSessions);
						this.sessionIds.push(effectiveActiveId);
					}
				}
				this.retain(targetId, effectiveSessions);
				this.sessionIds.push(targetId);
				this.focusedSessionId = targetId;
				this.suspended = false;
				this.maximizedSessionId = void 0;
				this.emit();
				if (this.navCallbacks !== void 0) this.navCallbacks.selectPanel("split-view");
			};
			/**
			* Open a single session in the non-native view, or focus it if already in split.
			*/
			openSession = (targetId) => {
				if (this.sessionsProvider === void 0) throw new Error("SplitStore: ISessions provider not configured");
				const effectiveSessions = this.sessionsProvider();
				if (isMobileViewport() ? this.sessionIds.length !== 1 || this.sessionIds[0] !== targetId : !this.sessionIds.includes(targetId)) {
					for (const ref of this.references.values()) ref.release();
					this.references.clear();
					for (const hostId of [...this.overlays.keys()]) this.releaseOverlay(hostId);
					this.retain(targetId, effectiveSessions);
					this.sessionIds = [targetId];
				}
				this.focusedSessionId = targetId;
				this.maximizedSessionId = void 0;
				this.suspended = false;
				this.emit();
				if (this.navCallbacks !== void 0) this.navCallbacks.selectPanel("split-view");
			};
			/**
			* Remove a single session from split view (e.g. from pane header close button).
			*/
			removeSession = (targetId) => {
				if (!this.sessionIds.includes(targetId)) return;
				this.release(targetId);
				this.closeOverlay(targetId);
				this.sessionIds = this.sessionIds.filter((id) => id !== targetId);
				if (this.hoveredSessionId === targetId) this.hoveredSessionId = void 0;
				if (this.maximizedSessionId === targetId || this.sessionIds.length <= 1) this.maximizedSessionId = void 0;
				if (this.sessionIds.length === 0) {
					this.reset();
					if (this.navCallbacks !== void 0) this.navCallbacks.selectPanel(this.fallbackPanelId);
					return;
				}
				if (this.focusedSessionId === targetId) this.focusedSessionId = this.sessionIds[this.sessionIds.length - 1];
				this.emit();
			};
			/**
			* Replace a single session in split view with another session in-place.
			*/
			replaceSession = (oldId, newId) => {
				if (this.sessionsProvider === void 0) throw new Error("SplitStore: ISessions provider not configured");
				if (isMobileViewport()) {
					this.openSession(newId);
					return;
				}
				if (oldId === newId) {
					if (this.sessionIds.includes(newId)) this.setFocus(newId);
					return;
				}
				const index = this.sessionIds.indexOf(oldId);
				if (index === -1) {
					if (this.sessionIds.includes(newId)) this.setFocus(newId);
					else this.toggleSession(newId);
					return;
				}
				const effectiveSessions = this.sessionsProvider();
				this.retain(newId, effectiveSessions);
				this.release(oldId);
				this.releaseOverlay(oldId);
				const next = [...this.sessionIds];
				const existingNewIndex = next.indexOf(newId);
				if (existingNewIndex !== -1) {
					next.splice(existingNewIndex, 1);
					const targetIndex = next.indexOf(oldId);
					next[targetIndex] = newId;
				} else next[index] = newId;
				this.sessionIds = next;
				if (this.hoveredSessionId === oldId) this.hoveredSessionId = void 0;
				if (this.maximizedSessionId === oldId) this.maximizedSessionId = newId;
				if (this.sessionIds.length <= 1) this.maximizedSessionId = void 0;
				this.focusedSessionId = newId;
				this.suspended = false;
				this.emit();
				if (this.navCallbacks !== void 0) this.navCallbacks.selectPanel("split-view");
			};
			/**
			* Show one pane's session in the native Conversation view while keeping the split.
			*/
			suspend = (targetId) => {
				if (this.sessionIds.length < 1) return;
				this.suspended = true;
				this.emit();
				if (this.navCallbacks !== void 0) {
					this.navCallbacks.openSession(targetId);
					this.navCallbacks.selectPanel(null);
				}
			};
			/** Return from the native Conversation view to the retained split. */
			resume = () => {
				if (!this.suspended) return;
				this.suspended = false;
				this.emit();
				if (this.navCallbacks !== void 0) this.navCallbacks.selectPanel("split-view");
			};
			/** Layer another Session over one pane, releasing any previous overlay. */
			openSessionOverlay = (hostId, target, title, sessions) => {
				let effectiveSessions = sessions;
				if (effectiveSessions === void 0) {
					if (this.sessionsProvider === void 0) throw new Error("SplitStore: ISessions provider not configured");
					effectiveSessions = this.sessionsProvider();
				}
				this.releaseOverlay(hostId);
				this.overlays.set(hostId, {
					kind: "session",
					target,
					title,
					reference: effectiveSessions.retain(target, { source: "splitView" })
				});
				this.emit();
			};
			setFallbackPanelId = (id) => {
				this.fallbackPanelId = id;
			};
			/** Layer a registered factory over one pane. */
			openSlotOverlay = (hostId, slotName, title, props) => {
				if (!isJsonObject(props)) throw new TypeError("Split overlay props must be a JSON object");
				this.releaseOverlay(hostId);
				const overlay = {
					kind: "slot",
					slotName,
					title,
					props
				};
				this.overlays.set(hostId, overlay);
				this.emit();
			};
			/** Layer one addressed file over one pane. */
			openFileOverlay = (hostId, file) => {
				this.releaseOverlay(hostId);
				this.overlays.set(hostId, {
					kind: "file",
					...file
				});
				this.emit();
			};
			/** Update resolved full path for a file overlay. */
			updateFileOverlayFullPath = (hostId, address, fullPath) => {
				const current = this.overlays.get(hostId);
				if (current === void 0 || current.kind !== "file" || current.address !== address) return;
				if (current.fullPath !== fullPath) {
					this.overlays.set(hostId, {
						...current,
						fullPath
					});
					this.emit();
				}
			};
			/** Publish the fully loaded text of a file overlay for the pane's copy action. */
			updateFileOverlayContents = (hostId, address, contents) => {
				const current = this.overlays.get(hostId);
				if (current === void 0 || current.kind !== "file" || current.address !== address || current.contents === contents) return;
				this.overlays.set(hostId, {
					...current,
					contents
				});
				this.emit();
			};
			closeOverlay = (hostId) => {
				if (!this.overlays.has(hostId)) return;
				this.releaseOverlay(hostId);
				this.emit();
			};
			/**
			* Normal single click: reset split mode and switch back to single view.
			*/
			resetToSingle = () => {
				if (this.sessionIds.length > 0 || this.suspended) {
					this.reset();
					if (this.navCallbacks !== void 0) this.navCallbacks.selectPanel(null);
				}
			};
			/**
			* Toggle maximizing one pane to take all space in the split screen.
			*/
			toggleMaximize = (targetId) => {
				if (isMobileViewport() || !this.sessionIds.includes(targetId) || this.sessionIds.length <= 1) return;
				this.maximizedSessionId = this.maximizedSessionId === targetId ? void 0 : targetId;
				this.setFocus(targetId);
				this.emit();
			};
			/**
			* Reorder a session tab to the position of targetId.
			*/
			reorderSession = (sourceId, targetId) => {
				if (sourceId === targetId) return;
				const sourceIndex = this.sessionIds.indexOf(sourceId);
				const targetIndex = this.sessionIds.indexOf(targetId);
				if (sourceIndex === -1 || targetIndex === -1) return;
				const next = [...this.sessionIds];
				next.splice(sourceIndex, 1);
				next.splice(targetIndex, 0, sourceId);
				this.sessionIds = next;
				this.emit();
			};
			setFocus = (id) => {
				if (this.focusedSessionId !== id && this.sessionIds.includes(id)) {
					this.focusedSessionId = id;
					this.emit();
				}
			};
			/**
			* Highlight one pane because its sidebar row is hovered; never persisted.
			*/
			setHoveredSession = (targetId) => {
				const next = targetId !== void 0 && this.sessionIds.includes(targetId) ? targetId : void 0;
				if (this.hoveredSessionId === next) return;
				this.hoveredSessionId = next;
				this.publish();
			};
			retain = (id, sessions) => {
				if (!this.references.has(id)) {
					const ref = sessions.retain(id, { source: "splitView" });
					this.references.set(id, ref);
				}
			};
			release = (id) => {
				const ref = this.references.get(id);
				if (ref !== void 0) {
					ref.release();
					this.references.delete(id);
				}
			};
			releaseOverlay = (hostId) => {
				const overlay = this.overlays.get(hostId);
				this.overlays.delete(hostId);
				if (overlay !== void 0 && overlay.kind === "session") overlay.reference.release();
			};
			/** In-memory teardown releasing references without deleting persisted state. */
			dispose = () => {
				for (const ref of this.references.values()) ref.release();
				this.references.clear();
				for (const hostId of [...this.overlays.keys()]) this.releaseOverlay(hostId);
				this.sessionIds = [];
				this.focusedSessionId = void 0;
				this.maximizedSessionId = void 0;
				this.suspended = false;
				this.pointerOrigin = void 0;
				this.snapshot = {
					sessionIds: [],
					focusedSessionId: void 0,
					maximizedSessionId: void 0,
					hoveredSessionId: void 0,
					suspended: false,
					overlays: /* @__PURE__ */ new Map()
				};
				for (const listener of this.listeners) listener();
			};
			reset = () => {
				this.dispose();
				try {
					if (typeof localStorage !== "undefined") localStorage.removeItem(SPLIT_VIEW_STORAGE_KEY);
				} catch {}
			};
		};
		const splitStore = new SplitStore();
		// src/client/SplitPane.tsx
		/** English chrome for Markdown rendered inside a split pane. */
		const MARKDOWN_LABELS = {
			code: {
				copyLabel: "Copy",
				copiedLabel: "Copied",
				toolbarLabels: {
					codeLabel: "Code",
					wrapLabel: "Wrap",
					unwrapLabel: "Unwrap"
				}
			},
			footnotes: "Footnotes"
		};
		function deriveAncestry(list, id) {
			const chain = [];
			const seen = /* @__PURE__ */ new Set();
			let cursor = id;
			while (cursor !== void 0) {
				if (seen.has(cursor)) break;
				seen.add(cursor);
				const summary = list.byId[cursor];
				if (summary === void 0) break;
				chain.unshift({
					id: summary.id,
					displayTitle: summary.displayTitle || "Untitled Task",
					subagent: summary.origin === "subagent"
				});
				if (summary.origin !== "subagent") break;
				cursor = summary.parentId;
			}
			return chain;
		}
		const isAncestryEqual = (a, b) => a.length === b.length && a.every((item, i) => item.id === b[i].id && item.displayTitle === b[i].displayTitle && item.subagent === b[i].subagent);
		const isSubagentsEqual = (a, b) => a.length === b.length && a.every((item, i) => item.id === b[i].id && item.running === b[i].running && item.displayTitle === b[i].displayTitle);
		function useSplitPhase(sessionId, { useSession, useConversation, useSessions }) {
			const session = useSession((value) => value);
			const shellPhase = useConversation((value) => value).activeTargets.size > 0 || !session.blank && !session.awaitingFirstTurn || session.running ? "active" : session.promptAttempted ? "engaging" : "blank";
			const summaryBlank = useSessions((state) => state.byId[sessionId]?.blank);
			const settling = shellPhase === "blank" && session.openState === "loading" && summaryBlank !== true;
			const hero = shellPhase === "blank" && (session.openState === "open" || summaryBlank === true);
			return {
				phase: settling ? "settling" : hero ? "hero" : "active",
				hero
			};
		}
		/** Copies a file overlay's text; disabled until every page has loaded. */
		function CopyContentsButton({ contents }) {
			const { copied, onCopy } = (0, _deepseek_ai_dsh_client_ui_primitives.useClipboardCopy)(contents ?? "");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
				label: contents === void 0 ? "Loading full file…" : copied ? "Copied!" : "Copy contents",
				portal: true,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-split-overlay-close",
					"aria-label": "Copy contents",
					disabled: contents === void 0,
					onClick: (event) => {
						event.stopPropagation();
						onCopy();
					},
					children: copied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, { size: 14 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 14 })
				})
			});
		}
		/** Inline Markdown/text/image preview for one addressed file; other formats fall back to the Sidebar. */
		function SplitFileOverlay({ hostSessionId, overlay, readFile, readBytes, openNativeResource, inputActions }) {
			const { path, ownerSessionId } = overlay;
			const kind = previewKindOf(path);
			const [state, setState] = (0, react.useState)({ status: "loading" });
			const [loadingMore, setLoadingMore] = (0, react.useState)(false);
			const controllerRef = (0, react.useRef)(null);
			const objectUrlRef = (0, react.useRef)(void 0);
			const containerRef = (0, react.useRef)(null);
			const { floatingQuote, clearFloatingQuote } = useSelectionQuote({
				containerRef,
				enabled: inputActions !== void 0
			});
			const fullText = (state.status === "markdown" || state.status === "text") && state.nextOffset === void 0 ? state.text : void 0;
			(0, react.useEffect)(() => {
				if (fullText !== void 0) splitStore.updateFileOverlayContents(hostSessionId, overlay.address, fullText);
			}, [
				fullText,
				hostSessionId,
				overlay
			]);
			const handleQuote = (e) => {
				e.preventDefault();
				if (!floatingQuote || !inputActions) return;
				quoteToComposer({
					text: floatingQuote.text,
					path: overlay.path,
					lines: kind === "markdown" ? void 0 : floatingQuote.lines
				}, inputActions);
				clearFloatingQuote();
			};
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				controllerRef.current = controller;
				setState({ status: "loading" });
				setLoadingMore(false);
				const load = async () => {
					if (kind === "image") {
						const mime = imageMimeTypeOf(path);
						if (mime === void 0) {
							setState({
								status: "failed",
								message: "Unsupported preview"
							});
							return;
						}
						const bytes = await readBytes(ownerSessionId, path, controller.signal);
						if (controller.signal.aborted) return;
						if (!bytes.ok) {
							setState({
								status: "failed",
								message: bytes.error.message
							});
							return;
						}
						if (bytes.value.absolutePath) splitStore.updateFileOverlayFullPath(hostSessionId, overlay.address, bytes.value.absolutePath);
						const objectUrl = URL.createObjectURL(new Blob([bytes.value.data], { type: mime }));
						objectUrlRef.current = objectUrl;
						setState({
							status: "image",
							url: objectUrl
						});
						return;
					}
					const page = await readFile(ownerSessionId, path, 1, controller.signal);
					if (controller.signal.aborted) return;
					if (!page.ok) {
						setState({
							status: "failed",
							message: page.error.message
						});
						return;
					}
					if (page.value.absolutePath) splitStore.updateFileOverlayFullPath(hostSessionId, overlay.address, page.value.absolutePath);
					setState({
						status: kind,
						text: page.value.text,
						nextOffset: page.value.eof || page.value.lines === 0 ? void 0 : page.value.offset + page.value.lines
					});
				};
				load();
				return () => {
					controller.abort();
					if (controllerRef.current === controller) controllerRef.current = null;
					if (objectUrlRef.current !== void 0) {
						URL.revokeObjectURL(objectUrlRef.current);
						objectUrlRef.current = void 0;
					}
				};
			}, [
				kind,
				path,
				ownerSessionId,
				hostSessionId,
				readFile,
				readBytes,
				overlay.address
			]);
			const loadMore = async () => {
				if (loadingMore) return;
				if (state.status !== "text" && state.status !== "markdown") return;
				const nextOffset = state.nextOffset;
				const controller = controllerRef.current;
				if (nextOffset === void 0 || controller === null || controller.signal.aborted) return;
				setLoadingMore(true);
				const page = await readFile(ownerSessionId, path, nextOffset, controller.signal);
				if (controller.signal.aborted) return;
				setLoadingMore(false);
				if (!page.ok) {
					setState((previous) => previous.status === "text" || previous.status === "markdown" ? {
						...previous,
						nextOffset: void 0
					} : previous);
					return;
				}
				setState((previous) => previous.status === "text" || previous.status === "markdown" ? {
					...previous,
					text: `${previous.text}\n${page.value.text}`,
					nextOffset: page.value.eof || page.value.lines === 0 ? void 0 : page.value.offset + page.value.lines
				} : previous);
			};
			if (state.status === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dsh-split-file-note",
				children: "Loading…"
			});
			if (state.status === "failed") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-split-file-note",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: state.message }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-split-btn",
					onClick: () => openNativeResource(overlay.address),
					children: "Open in sidebar"
				})]
			});
			if (state.status === "image") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-split-file dsh-split-file-media",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
					className: "dsh-split-file-image",
					src: state.url,
					alt: overlay.title
				})
			});
			const truncated = state.nextOffset !== void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: containerRef,
				className: "dsh-split-file",
				children: [
					floatingQuote !== null && inputActions !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-split-floating-quote",
						style: {
							top: `${floatingQuote.top}px`,
							left: `${floatingQuote.left}px`
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-split-floating-quote-btn",
							onPointerDown: (e) => {
								e.preventDefault();
							},
							onClick: handleQuote,
							children: "Quote"
						})
					}),
					state.status === "markdown" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-split-file-markdown",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MarkdownText, {
							text: state.text,
							labels: MARKDOWN_LABELS
						})
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-split-file-code",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.CodeBlock, {
							code: state.text,
							lang: (0, _deepseek_ai_dsh_client_ui_primitives.languageForPath)(path),
							lineNumbers: true,
							streaming: truncated,
							copyLabel: MARKDOWN_LABELS.code.copyLabel,
							copiedLabel: MARKDOWN_LABELS.code.copiedLabel,
							toolbarLabels: MARKDOWN_LABELS.code.toolbarLabels
						})
					}),
					truncated && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: "dsh-split-file-note",
						children: [
							loadingMore ? "Loading…" : "Showing the first page only.",
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-split-btn",
								disabled: loadingMore,
								onClick: () => {
									loadMore();
								},
								children: "Load more"
							}),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-split-btn",
								onClick: () => openNativeResource(overlay.address),
								children: "Open in sidebar"
							})
						]
					})
				]
			});
		}
		function SplitSessionOverlay({ sessionId, useSession, useConversation, useSessions, renderFactorySlot }) {
			const { phase, hero } = useSplitPhase(sessionId, {
				useSession,
				useConversation,
				useSessions
			});
			return renderFactorySlot("conversation.content", {
				variant: "embedded",
				phase,
				hero
			});
		}
		/** Occupant of `split.overlay`: renders whichever overlay covers the host pane. */
		function SplitOverlayContent({ hostSessionId, sessionId, useSession, useConversation, useSessions, renderFactorySlot, readFile, readBytes, openNativeResource, inputActions }) {
			const overlay = (0, react.useSyncExternalStore)(splitStore.subscribe, splitStore.getSnapshot).overlays.get(hostSessionId);
			if (overlay === void 0) return null;
			if (overlay.kind === "session") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SplitSessionOverlay, {
				sessionId,
				useSession,
				useConversation,
				useSessions,
				renderFactorySlot
			});
			if (overlay.kind === "slot") return renderFactorySlot(overlay.slotName, overlay.props);
			if (overlay.kind === "file") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SplitFileOverlay, {
				hostSessionId,
				overlay,
				readFile,
				readBytes,
				openNativeResource,
				inputActions
			});
			return null;
		}
		/** @internal */
		const SplitOverlayHostContext = (0, react.createContext)(null);
		/** @internal */
		function SplitOverlayConversationView() {
			const host = (0, react.useContext)(SplitOverlayHostContext);
			if (host === null) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-split-overlay-view",
				children: host.renderSlot("split.overlay", { hostSessionId: host.sessionId })
			});
		}
		const SPLIT_OVERLAY_CONVERSATION_OPTIONS = { slots: { views: SplitOverlayConversationView } };
		/**
		* Purpose: Session-scoped occupant for an individual split pane including session header.
		* Contract:
		* - Inputs: Standard session props, renderSlot/renderFactorySlot, and SessionProvider.
		* - Outputs: Embedded conversation content or the pane overlay with its tab row.
		*/
		function SplitPaneContent({ sessionId, useSession, useInput, useConversation, useSessions, useSessionStatus, useWorkspaces, renderSlot, renderFactorySlot, SessionProvider }) {
			const overlayHostValue = (0, react.useMemo)(() => ({
				sessionId,
				renderSlot
			}), [sessionId, renderSlot]);
			const state = (0, react.useSyncExternalStore)(splitStore.subscribe, splitStore.getSnapshot);
			const overlay = state.overlays.get(sessionId);
			const isFocused = state.focusedSessionId === sessionId;
			const isMaximized = state.maximizedSessionId === sessionId;
			const isHovered = state.hoveredSessionId === sessionId;
			const [isDragOver, setIsDragOver] = (0, react.useState)(false);
			const canDrag = state.sessionIds.length > 1 && state.maximizedSessionId === void 0;
			const inputPhase = useInput((s) => s.phase);
			const prevPhaseRef = (0, react.useRef)(inputPhase);
			const pendingCount = useSession((s) => s.pendingSubmissions.length);
			const isRunning = useSession((s) => s.running);
			const prevPendingRef = (0, react.useRef)(pendingCount);
			const prevRunningRef = (0, react.useRef)(isRunning);
			(0, react.useEffect)(() => {
				const isSubmitting = (prevPhaseRef.current === "plain" || prevPhaseRef.current === "claimed") && (inputPhase === "sending" || inputPhase === "submitting" || inputPhase === "adjudicating");
				const pendingIncreased = pendingCount > prevPendingRef.current;
				const becameRunning = !prevRunningRef.current && isRunning;
				const isReviewOverlay = overlay !== void 0 && (overlay.kind === "slot" || overlay.kind === "file");
				if ((isSubmitting || pendingIncreased || becameRunning) && isReviewOverlay) splitStore.closeOverlay(sessionId);
				prevPhaseRef.current = inputPhase;
				prevPendingRef.current = pendingCount;
				prevRunningRef.current = isRunning;
			}, [
				inputPhase,
				pendingCount,
				isRunning,
				overlay,
				sessionId
			]);
			const { phase, hero } = useSplitPhase(sessionId, {
				useSession,
				useConversation,
				useSessions
			});
			const statuses = useSessionStatus((s) => s);
			const isSubagentRunning = (item) => {
				const status = statuses.get(item.id);
				return status !== void 0 && status.running !== void 0 ? status.running : item.running;
			};
			const ancestry = useSessions((s) => deriveAncestry(s, sessionId), isAncestryEqual);
			const currentSummary = useSessions((s) => s.byId[sessionId]);
			const displayTitle = currentSummary?.displayTitle || "Untitled Task";
			const subagents = useSessions((s) => Object.values(s.byId).filter((item) => Boolean(item && item.origin === "subagent" && item.parentId === sessionId)), isSubagentsEqual);
			const runningSubagents = subagents.filter(isSubagentRunning);
			const hasRunningSubagents = runningSubagents.length > 0;
			const workspace = useWorkspaces((s) => s.items.find((item) => item.sessionIds.includes(ancestry.length === 0 ? sessionId : ancestry[0].id)));
			const workspaceTitle = workspace === void 0 ? void 0 : workspaceDisplayTitle(workspace.title, "Default workspace");
			const [subagentMenuOpen, setSubagentMenuOpen] = (0, react.useState)(false);
			const subagentPillLabel = subagents.length === 1 ? "1 subagent" : hasRunningSubagents ? `${runningSubagents.length}/${subagents.length} subagents` : `${subagents.length} subagents`;
			const subagentPillTooltip = subagents.length === 1 ? hasRunningSubagents ? `Subagent active: ${subagents[0].displayTitle || "Untitled"}. Click to select.` : `Subagent finished: ${subagents[0].displayTitle || "Untitled"}. Click to select.` : hasRunningSubagents ? `${runningSubagents.length} active of ${subagents.length} subagents. Click to select.` : `${subagents.length} subagents finished. Click to select.`;
			(0, react.useEffect)(() => {
				if (overlay === void 0) return;
				const onKeyDown = (event) => {
					if (event.key !== "Escape" || event.defaultPrevented) return;
					if (splitStore.getSnapshot().focusedSessionId !== sessionId) return;
					splitStore.closeOverlay(sessionId);
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [overlay, sessionId]);
			(0, react.useEffect)(() => {
				if (!isMaximized || overlay !== void 0) return;
				const onKeyDown = (event) => {
					if (event.key !== "Escape" || event.defaultPrevented) return;
					splitStore.toggleMaximize(sessionId);
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [
				isMaximized,
				overlay,
				sessionId
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `dsh-split-pane-wrapper ${isDragOver ? "is-drag-over" : ""} ${isHovered ? "is-hovered" : ""} ${currentSummary?.origin === "subagent" || overlay?.kind === "session" ? "is-subagent" : ""}`,
				onDragOver: (event) => {
					if (!Array.from(event.dataTransfer.types).includes("application/x-dsh-split-session")) return;
					event.preventDefault();
					event.dataTransfer.dropEffect = "move";
					if (!isDragOver) setIsDragOver(true);
				},
				onDragLeave: (event) => {
					if (event.currentTarget.contains(event.relatedTarget)) return;
					setIsDragOver(false);
				},
				onDrop: (event) => {
					setIsDragOver(false);
					event.currentTarget.closest(".dsh-split-shell")?.classList.remove("is-dragging");
					const sourceId = event.dataTransfer.getData("application/x-dsh-split-session");
					if (sourceId) {
						event.preventDefault();
						splitStore.reorderSession(sourceId, sessionId);
					}
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SplitPaneHeader, {
						focused: isFocused,
						status: renderSlot("split.pane.status", {}),
						workspaceTitle,
						ancestry,
						displayTitle,
						draggable: canDrag,
						onDragStart: (event) => {
							if (event.defaultPrevented || event.target.closest("button, [role='menu']")) {
								event.preventDefault();
								return;
							}
							event.currentTarget.closest(".dsh-split-shell")?.classList.add("is-dragging");
							event.dataTransfer.setData("application/x-dsh-split-session", sessionId);
							event.dataTransfer.effectAllowed = "move";
						},
						onDragEnd: (event) => {
							setIsDragOver(false);
							event.currentTarget.closest(".dsh-split-shell")?.classList.remove("is-dragging");
						},
						onDoubleClick: (event) => {
							if (event.defaultPrevented || event.target.closest("button")) return;
							splitStore.toggleMaximize(sessionId);
						},
						actions: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							renderSlot("split.pane.header.actions", {}),
							state.sessionIds.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
								label: isMaximized ? "Restore split layout" : "Maximize pane in split screen",
								portal: true,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									className: `dsh-split-icon-btn dsh-split-maximize-btn ${isMaximized ? "is-pressed" : ""}`,
									"aria-label": isMaximized ? "Restore split layout" : "Maximize pane in split screen",
									"aria-pressed": isMaximized,
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconFullscreenOutlineRegular, { size: 14 }),
									onClick: (event) => {
										event.stopPropagation();
										splitStore.toggleMaximize(sessionId);
									}
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
								label: "Open this session in the native view",
								portal: true,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									className: "dsh-split-icon-btn",
									"aria-label": "Open this session in the native view",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconRightUpOutlineRegular, { size: 14 }),
									onClick: (event) => {
										event.stopPropagation();
										const targetSessionId = overlay?.kind === "session" ? typeof overlay.target === "string" ? overlay.target : overlay.target.childSessionId : sessionId;
										splitStore.suspend(targetSessionId);
									}
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
								label: "Close pane",
								portal: true,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									className: "dsh-split-icon-btn dsh-split-pane-close",
									"aria-label": "Close pane",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCloseOutlineRegular, { size: 14 }),
									onClick: (event) => {
										event.stopPropagation();
										splitStore.removeSession(sessionId);
									}
								})
							})
						] }),
						children: subagents.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
							open: subagentMenuOpen,
							portal: true,
							compact: true,
							align: "start",
							onClose: () => setSubagentMenuOpen(false),
							onSelect: (id) => {
								setSubagentMenuOpen(false);
								const targetTitle = subagents.find((item) => item.id === id)?.displayTitle || "Untitled Task";
								splitStore.openSessionOverlay(sessionId, id, `Subagent: ${targetTitle}`);
							},
							items: subagents.map((item) => {
								const running = isSubagentRunning(item);
								return {
									id: item.id,
									icon: renderSlot("split.subagent.status", { state: running ? "active" : "review" }),
									label: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dsh-split-subagent-menu-item",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-split-subagent-menu-title",
											title: item.displayTitle,
											children: item.displayTitle || "Untitled Subagent"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-split-subagent-menu-status",
											children: running ? "Running" : "Finished"
										})]
									})
								};
							}),
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								className: `dsh-split-subagent-pill ${subagentMenuOpen ? "is-active" : ""}`,
								title: subagentPillTooltip,
								"aria-haspopup": "menu",
								"aria-expanded": subagentMenuOpen,
								onClick: (event) => {
									event.stopPropagation();
									setSubagentMenuOpen((open) => !open);
								},
								children: [
									renderSlot("split.subagent.status", { state: hasRunningSubagents ? "active" : "review" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-split-subagent-text",
										children: subagentPillLabel
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { size: 12 })
								]
							})
						})
					}),
					overlay !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-split-overlay-tab",
						children: [
							overlay.kind === "file" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.PathLabel, {
								path: overlay.fullPath ?? overlay.path,
								className: "dsh-split-overlay-tab-path"
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-split-overlay-tab-title",
								title: overlay.title,
								children: overlay.title
							}),
							overlay.kind === "file" && previewKindOf(overlay.path) !== "image" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyContentsButton, { contents: overlay.contents }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-split-overlay-close",
								title: "Close",
								"aria-label": "Close overlay",
								onClick: (event) => {
									event.stopPropagation();
									splitStore.closeOverlay(sessionId);
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCloseOutlineRegular, { size: 14 })
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-split-pane-body",
						"data-phase": phase,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SplitOverlayHostContext.Provider, {
							value: overlayHostValue,
							children: overlay === void 0 ? renderFactorySlot("conversation.content", {
								variant: "embedded",
								phase,
								hero
							}) : overlay.kind === "session" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionProvider, {
								session: overlay.reference,
								children: renderSlot("split.overlay", { hostSessionId: sessionId })
							}) : renderFactorySlot("conversation.content", {
								variant: "embedded",
								phase,
								hero
							}, SPLIT_OVERLAY_CONVERSATION_OPTIONS)
						})
					})
				]
			});
		}
		/**
		* Purpose: Root-scoped main panel rendering N equal-width vertical splits.
		* Contract:
		* - Inputs: SessionProvider and renderSlot from PropsRenderSlots.
		* - Outputs: Equal-width flexbox container with focused pane border.
		*/
		function SplitView({ SessionProvider, renderSlot }) {
			const { sessionIds, focusedSessionId, maximizedSessionId } = (0, react.useSyncExternalStore)(splitStore.subscribe, splitStore.getSnapshot);
			(0, react.useEffect)(() => () => {
				const { maximizedSessionId } = splitStore.getSnapshot();
				if (maximizedSessionId !== void 0) splitStore.toggleMaximize(maximizedSessionId);
			}, []);
			const activeFocusedId = focusedSessionId !== void 0 && sessionIds.includes(focusedSessionId) ? focusedSessionId : sessionIds[0];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SplitLayout, {
				sessionIds,
				children: sessionIds.map((id) => {
					const ref = splitStore.getReference(id);
					if (ref === void 0) return null;
					const isFocused = id === activeFocusedId;
					const isHidden = maximizedSessionId !== void 0 && maximizedSessionId !== id && sessionIds.includes(maximizedSessionId);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-split-pane": id,
						className: `dsh-split-col ${isFocused ? "is-focused" : ""}`,
						style: isHidden ? { display: "none" } : void 0,
						onPointerDownCapture: () => {
							splitStore.setFocus(id);
							splitStore.setPointerOrigin(id);
						},
						onFocusCapture: () => {
							splitStore.setFocus(id);
							splitStore.setPointerOrigin(id);
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionProvider, {
							session: ref,
							children: renderSlot("split.pane", {})
						})
					}, id);
				})
			});
		}
		/** Header utility that returns from a suspended native view to the retained split. */
		function SplitRestoreHeaderAction(_props) {
			const { suspended } = (0, react.useSyncExternalStore)(splitStore.subscribe, splitStore.getSnapshot);
			if (!suspended) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
				variant: "primary",
				size: "sm",
				className: "dsh-split-restore-btn",
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCompareSplitOutlineRegular, { size: 16 }),
				title: "Back to split view",
				"aria-label": "Back to split view",
				onClick: () => splitStore.resume(),
				children: "Back to split"
			});
		}
		// src/client/styles.ts
		const SPLIT_VIEW_CSS = `
.dsh-split-shell,
.dsh-split-shell {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
}

.dsh-split-col,
.dsh-split-col {
  flex: 1 1 0;
  min-width: 0;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dsh-split-col:not(:last-child)::after,
.dsh-split-col:not(:last-child)::after {
  content: '';
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  width: 0.5px;
  background: linear-gradient(to bottom, transparent, var(--dsw-alias-border-l3) 24px);
  pointer-events: none;
}

.dsh-split-pane-wrapper,
.dsh-split-pane-wrapper {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
}

/* Subagent panes recolour the composer's send button (info-fill tokens) so it is obvious
 * you are messaging a subagent, not the main session. */
.dsh-split-pane-wrapper.is-subagent {
  --dsw-alias-button-info-fill: var(--dsw-alias-state-warn-primary);
  --dsw-alias-button-info-hover: var(--dsw-alias-state-warn-secondary);
}

.dsh-split-pane-header,
.dsh-split-pane-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 40px;
  height: 40px;
  padding: 0 12px;
  padding-inline-start: max(12px, var(--dsh-frame-leading-clearance, 0px));
  background: transparent;
  flex-shrink: 0;
  box-sizing: border-box;
  user-select: none;
}

[data-sidebar-drawer] .dsh-split-pane-header,
[data-sidebar-drawer] .dsh-split-pane-header {
  height: 50px !important;
  min-height: 50px !important;
  padding-inline-start: max(48px, var(--dsh-frame-leading-clearance, 48px)) !important;
}

.dsh-split-pane-header[draggable="true"],
.dsh-split-pane-header[draggable="true"] {
  cursor: grab;
}

.dsh-split-pane-header[draggable="true"]:active,
.dsh-split-pane-header[draggable="true"]:active {
  cursor: grabbing;
}

.dsh-split-pane-wrapper.is-drag-over,
.dsh-split-pane-wrapper.is-drag-over {
  box-shadow: inset 0 0 0 2px var(--dsw-alias-state-business-primary);
}

.dsh-split-shell.is-dragging .dsh-split-pane-body,
.dsh-split-shell.is-dragging .dsh-split-pane-body {
  pointer-events: none;
}

@media (hover: hover) {
  .dsh-split-header-actions,
  .dsh-split-header-actions {
    position: absolute;
    inset-inline-end: 0;
    background: var(--dsw-alias-bg-base);
    box-shadow: -8px 0 8px var(--dsw-alias-bg-base);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease);
  }

  .dsh-split-pane-header:is(:hover, :focus-within) .dsh-split-header-actions,
  .dsh-split-pane-header:is(:hover, :focus-within) .dsh-split-header-actions,
  .dsh-split-header-actions:has(.is-pressed),
  .dsh-split-header-actions:has(.is-pressed) {
    opacity: 1;
    pointer-events: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-split-header-actions,
  .dsh-split-header-actions {
    transition: none;
  }
}

.dsh-split-header-left,
.dsh-split-header-left {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 28px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 20px;
}

.dsh-split-pane-status,
.dsh-split-pane-status {
  display: inline-block;
  width: 6px;
  flex: none;
}

/* The current crumb's chip overhangs its box by the chip padding; the reserved strip
 * keeps that bleed inside the clip rect without moving the breadcrumb. */
.dsh-split-crumbs,
.dsh-split-crumbs {
  display: flex;
  flex: 1;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  padding-inline: 6px;
  margin-inline: -6px;
  white-space: nowrap;
}

.dsh-split-crumb-seg,
.dsh-split-crumb-seg {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  flex: 0 1 auto;
  max-width: max-content;
  overflow: hidden;
}

.dsh-split-crumb-seg:last-child,
.dsh-split-crumb-seg:last-child {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: visible;
}

.dsh-split-crumb-sep,
.dsh-split-crumb-sep {
  flex: none;
  color: var(--dsw-alias-label-caption);
}

.dsh-split-crumb,
.dsh-split-crumb {
  display: inline-block;
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  padding: 0;
  border-radius: var(--dsw-radius-md);
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-tertiary);
  transition: color var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease),
    background-color var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease);
}

.dsh-split-crumb.is-current,
.dsh-split-crumb.is-current {
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
  /* Compensated so the chip is padded on both sides while the title keeps its place;
   * the nav reserves the strip the overhang bleeds into. */
  padding-inline: 6px;
  margin-inline: -6px;
  min-width: 0;
  max-width: 100%;
}

.dsh-split-crumbs > .dsh-split-crumb.is-current,
.dsh-split-crumbs > .dsh-split-crumb.is-current {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
}

.dsh-split-pane-header.is-focused .dsh-split-crumb.is-current,
.dsh-split-pane-header.is-focused .dsh-split-crumb.is-current {
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

/* Block-only compensation: the chip grows vertically on hover, leaving the reserved
 * horizontal metrics untouched. */
.dsh-split-pane-wrapper.is-hovered .dsh-split-crumb.is-current {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
  padding-block: 2px;
  margin-block: -2px;
}

.dsh-split-subagent-pill,
.dsh-split-subagent-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 140px;
  padding: 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  white-space: nowrap;
  flex-shrink: 0;
}

.dsh-split-subagent-pill:hover,
.dsh-split-subagent-pill:hover,
.dsh-split-subagent-pill.is-active,
.dsh-split-subagent-pill.is-active {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.dsh-split-subagent-text,
.dsh-split-subagent-text {
  min-width: 0;
  max-width: 85px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-split-subagent-menu-item,
.dsh-split-subagent-menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-width: 0;
}

.dsh-split-subagent-menu-title,
.dsh-split-subagent-menu-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.dsh-split-subagent-menu-status,
.dsh-split-subagent-menu-status {
  font-size: 11px;
  color: var(--dsw-alias-label-caption);
  flex-shrink: 0;
}

.dsh-split-crumb.is-subagent,
.dsh-split-crumb.is-subagent {
  font-size: 12px;
  line-height: 18px;
}

.dsh-split-pane-body,
.dsh-split-pane-body {
  flex: 1 1 0;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.dsh-split-pane-body[data-phase="active"]:has([data-chat-flow])::before,
.dsh-split-pane-body[data-phase="active"]:has([data-chat-flow])::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 12px;
  z-index: 10;
  background: linear-gradient(to bottom, var(--dsw-alias-bg-base), transparent);
  pointer-events: none;
}

.dsh-split-header-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  height: 28px;
}

.dsh-split-icon-btn,
.dsh-split-header-actions button {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px !important;
  max-width: 28px !important;
  min-height: 28px !important;
  max-height: 28px !important;
  color: var(--dsw-alias-label-secondary);
  padding: 0 !important;
  border: 0 !important;
  border-radius: var(--dsw-radius-xs) !important;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  transition: color var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease),
    background var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease);
}

.dsh-split-pane-close {
  margin-inline-start: 4px;
}

.dsh-split-icon-btn svg,
.dsh-split-header-actions button svg {
  width: 14px !important;
  height: 14px !important;
  flex: none;
}

@media (hover: hover) {
  .dsh-split-icon-btn:hover:not(:disabled),
  .dsh-split-header-actions button:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover) !important;
    color: var(--dsw-alias-label-primary) !important;
  }
}

.dsh-split-icon-btn:focus-visible,
.dsh-split-header-actions button:focus-visible {
  outline: var(--dsw-focus-ring-width) solid
    var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
  z-index: 1;
}

.dsh-split-icon-btn.is-pressed {
  background: var(--dsw-alias-interactive-bg-active) !important;
  color: var(--dsw-alias-state-business-primary) !important;
}

.dsh-split-popout-btn,
.dsh-split-popout-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--dsw-radius-sm);
  color: var(--dsw-alias-label-secondary);
  opacity: 0.7;
  transition: opacity var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease),
    color var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease),
    background var(--ds-transition-duration-fast, 0.1s) var(--ds-ease-in-out, ease);
  flex-shrink: 0;
}

.dsh-split-popout-btn:hover,
.dsh-split-popout-btn:hover {
  opacity: 1;
  color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}

.dsh-split-pane-header:not(.is-focused) .dsh-split-popout-btn,
.dsh-split-pane-header:not(.is-focused) .dsh-split-popout-btn {
  opacity: 0.6;
}

.dsh-split-pane-header:not(.is-focused):hover .dsh-split-popout-btn,
.dsh-split-pane-header:not(.is-focused):hover .dsh-split-popout-btn {
  opacity: 0.95;
}

.dsh-split-btn,
.dsh-split-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
}

.dsh-split-btn:hover,
.dsh-split-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.dsh-split-btn:disabled,
.dsh-split-btn:disabled {
  cursor: default;
  opacity: 0.6;
}

.dsh-split-overlay-tab,
.dsh-split-overlay-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  height: 36px;
  padding: 0 8px 0 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-base);
  flex-shrink: 0;
  box-sizing: border-box;
  user-select: none;
}

.dsh-split-overlay-tab-title,
.dsh-split-overlay-tab-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-split-overlay-tab-path,
.dsh-split-overlay-tab-path {
  user-select: text;
  cursor: text;
  font-size: 13px;
}

.dsh-split-overlay-close,
.dsh-split-overlay-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-xs);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  flex-shrink: 0;
}

.dsh-split-overlay-close:hover,
.dsh-split-overlay-close:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.dsh-split-overlay-close:disabled,
.dsh-split-overlay-close:disabled {
  cursor: default;
  opacity: 0.4;
  background: transparent;
}

.dsh-split-overlay-close:focus-visible,
.dsh-split-overlay-close:focus-visible {
  outline: var(--dsw-focus-ring-width) solid
    var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}

.dsh-split-file,
.dsh-split-file {
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
}

.dsh-split-floating-quote,
.dsh-split-floating-quote {
  position: absolute;
  z-index: 25;
  pointer-events: auto;
}

.dsh-split-floating-quote-btn,
.dsh-split-floating-quote-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 10px;
  font-size: 11px;
  font-weight: 500;
  font-family: var(--dsw-font-family);
  color: #ffffff;
  background: var(--dsw-alias-interactive-bg-primary, #3b82f6);
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.dsh-split-floating-quote-btn:hover,
.dsh-split-floating-quote-btn:hover {
  filter: brightness(1.1);
}

.dsh-split-file-text,
.dsh-split-file-text {
  margin: 0;
  padding: 12px 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--dsw-alias-label-primary, #1e293b);
}

.dsh-split-file-code,
.dsh-split-file-code {
  width: 100%;
  min-width: 0;
}

.dsh-split-file-code .md-code-block,
.dsh-split-file-code .md-code-block {
  margin: 0 !important;
  --dsl-code-block-border-radius: 0px;
  --dsl-code-block-background: transparent;
}

.dsh-split-file-markdown,
.dsh-split-file-markdown {
  max-width: 860px;
  margin: 0 auto;
  box-sizing: border-box;
  padding: 12px 16px;
  font-size: 13px;
  color: var(--dsw-alias-label-primary, #1e293b);
}

.dsh-split-file-markdown img,
.dsh-split-file-markdown img {
  max-width: 100%;
  height: auto;
}

.dsh-split-file-media,
.dsh-split-file-media {
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.dsh-split-file-note,
.dsh-split-file-note {
  margin: 0;
  padding: 12px 14px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--dsw-alias-label-tertiary, #64748b);
}

.dsh-split-file-image,
.dsh-split-file-image {
  display: block;
  max-width: calc(100% - 28px);
  max-height: calc(100% - 28px);
  object-fit: contain;
  margin: 14px auto;
}

.dsh-split-restore-btn,
.dsh-split-restore-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--dsw-alias-state-business-primary, #3964fe) !important;
  color: #ffffff !important;
  border: 1px solid transparent !important;
  font-weight: 500;
}

.dsh-split-restore-btn:hover,
.dsh-split-restore-btn:hover {
  background: var(--dsw-alias-brand-hover, #2b54e8) !important;
  color: #ffffff !important;
}

@media (max-width: 767px) {
  [data-sidebar-drawer] [data-global-panel]:has(.dsh-split-shell),
  [data-sidebar-drawer] [data-global-panel]:has(.dsh-split-shell) {
    padding-top: 0 !important;
  }

  .dsh-split-pane-header,
  .dsh-split-pane-header {
    height: 50px !important;
    min-height: 50px !important;
    padding-inline-start: max(48px, var(--dsh-frame-leading-clearance, 48px)) !important;
  }

  .dsh-split-crumb-seg:last-child,
  .dsh-split-crumb-seg:last-child {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    max-width: 100% !important;
  }

  .dsh-split-crumb.is-current,
  .dsh-split-crumb.is-current {
    min-width: 0 !important;
    max-width: 100% !important;
  }

  .dsh-split-col:not(.is-focused),
  .dsh-split-col:not(.is-focused) {
    display: none !important;
  }

  .dsh-split-col.is-focused,
  .dsh-split-col.is-focused {
    display: flex !important;
    flex: 1 1 100% !important;
    width: 100% !important;
  }

  .dsh-split-col:not(:last-child)::after,
  .dsh-split-col:not(:last-child)::after {
    display: none !important;
  }

  .dsh-split-maximize-btn,
  .dsh-split-maximize-btn {
    display: none !important;
  }
}

.dsh-split-overlay-view,
.dsh-split-overlay-view {
  flex: 1 1 0;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dsh-split-pane-body:has(.dsh-split-overlay-view) > [data-conversation-content] > [data-conversation-scroll],
.dsh-split-pane-body:has(.dsh-split-overlay-view) > [data-conversation-content] > [data-conversation-scroll] {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dsh-split-pane-body:has(.dsh-split-file) .dsh-split-file,
.dsh-split-pane-body:has(.dsh-split-file) .dsh-split-file {
  box-sizing: border-box;
  padding-bottom: 36px;
}

.dsh-split-pane-body:has(.dsh-split-file) [data-composer-seat],
.dsh-split-pane-body:has(.dsh-split-file) [data-composer-seat] {
  position: relative;
  flex: none;
  margin-top: -36px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-bg-base) 0%, transparent) 0px,
    var(--dsw-alias-bg-base) 28px,
    var(--dsw-alias-bg-base) 100%
  );
  border-top: none;
  padding: 16px 12px 12px;
  pointer-events: none;
}

.dsh-split-pane-body:has(.dsh-split-file) [data-composer-seat] > *,
.dsh-split-pane-body:has(.dsh-split-file) [data-composer-seat] > * {
  pointer-events: auto;
}

.dsh-split-pane-body > [data-conversation-content],
.dsh-split-pane-body > [data-conversation-content] {
  flex: 1 1 0;
  height: 100%;
  width: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  --dsh-chat-content-width: min(100%, 860px);
}

.dsh-split-pane-body > [data-conversation-content] > [data-conversation-scroll],
.dsh-split-pane-body > [data-conversation-content] > [data-conversation-scroll] {
  flex: 1 1 0;
  height: 100%;
  width: 100%;
  min-height: 0;
  overflow-x: hidden;
}

.dsh-split-pane-body [data-conversation-scroll] :is([class*="_scroll"], :has(> [data-chat-flow])),
.dsh-split-pane-body [data-conversation-scroll] :is([class*="_scroll"], :has(> [data-chat-flow])) {
  padding: 16px 12px;
}

.dsh-split-pane-body [data-conversation-content] :is([class*="md-table-wide"], .md-table-wide),
.dsh-split-pane-body [data-conversation-content] :is([class*="md-table-wide"], .md-table-wide) {
  width: 100% !important;
  max-width: 100% !important;
  margin-left: 0 !important;
  padding-left: 0 !important;
  overflow-x: auto !important;
  padding-bottom: 0 !important;
}
`;
		function registerSplitStyles(_ctx, pluginId) {
			if (typeof document === "undefined") return () => {};
			const styleEl = document.createElement("style");
			styleEl.setAttribute("data-plugin", pluginId);
			styleEl.textContent = SPLIT_VIEW_CSS;
			document.head.appendChild(styleEl);
			return () => {
				styleEl.remove();
			};
		}
		// src/client/index.tsx
		const name = "dsh-client-split-view";
		const inject = [
			"slots",
			"sessions",
			"uiWorkspace",
			"uiSession",
			"layout",
			"remote",
			"sidebarRight",
			"remote.workspaceFiles"
		];
		function apply(ctx) {
			const sessions = ctx.sessions;
			const getActiveSessionId = () => {
				if (ctx.layout.panelInfo.getSnapshot().activePanelId !== null) return;
				const list = sessions.list.getSnapshot();
				return list.ids.find((id) => (list.byId[id]?.retainedBy.mainView ?? 0) > 0);
			};
			splitStore.setCallbacks((id) => ctx.layout.selectPanel(id), (id) => ctx.uiWorkspace.openSession(id), () => ctx.sessions, getActiveSessionId);
			ctx.provide("splitView", splitStore);
			const cachedOverlayServices = {
				readFile: (sessionId, path, offset, signal) => ctx.remote.workspaceFiles.read(sessionId, path, { offset }, signal),
				readBytes: (sessionId, path, signal) => ctx.remote.workspaceFiles.readBytes(sessionId, path, {}, signal),
				openNativeResource: (address) => {
					ctx.sidebarRight.openResource(address);
				}
			};
			const overlayServices = () => cachedOverlayServices;
			ctx.effect(() => {
				return ctx.slots.inject("main", () => {
					const unregisterMain = ctx.slots.register({
						name: "main",
						key: "split-view",
						children: { "split.pane": {
							kind: "single",
							scope: "session"
						} }
					}, SplitView);
					const unregisterPane = ctx.slots.register({
						name: "split.pane",
						children: {
							"split.overlay": {
								kind: "single",
								scope: "session"
							},
							"split.pane.status": {
								kind: "single",
								scope: "session"
							},
							"split.pane.header.actions": {
								kind: "list",
								scope: "session"
							},
							"split.subagent.status": {
								kind: "single",
								scope: "session"
							}
						}
					}, SplitPaneContent);
					const unregisterOverlay = ctx.slots.register({
						name: "split.overlay",
						inject: overlayServices
					}, SplitOverlayContent);
					return () => {
						unregisterOverlay();
						unregisterPane();
						unregisterMain();
					};
				});
			}, "split-view: main view");
			ctx.effect(() => {
				let hydrated = false;
				const attemptHydration = () => {
					if (hydrated) return;
					if (sessions.list.getSnapshot().phase !== "ready") return;
					hydrated = true;
					splitStore.hydrate(ctx.sessions);
				};
				attemptHydration();
				return sessions.list.subscribe(attemptHydration);
			}, "split-view: hydrate on session readiness");
			ctx.effect(() => () => {
				splitStore.dispose();
			}, "split-view: store lifecycle");
			ctx.effect(() => registerSplitStyles(ctx, "dsh-client-split-view"), "split-view: styles");
			ctx.effect(() => {
				const uiWorkspace = ctx.uiWorkspace;
				const sidebarRight = ctx.sidebarRight;
				const originalOpenSession = uiWorkspace.openSession;
				const originalStartSession = uiWorkspace.startSession;
				const originalOpenResource = sidebarRight.openResource;
				const splitHost = () => {
					if (splitStore.isSuspended()) return void 0;
					if (ctx.layout.panelInfo.getSnapshot().activePanelId !== "split-view") return;
					const origin = splitStore.getPointerOrigin();
					if (origin === void 0) return void 0;
					return splitStore.getSnapshot().sessionIds.includes(origin) ? origin : void 0;
				};
				uiWorkspace.openSession = (target) => {
					const hostId = splitHost();
					if (hostId !== void 0) {
						const targetId = typeof target === "string" ? target : target.childSessionId;
						const title = sessions.list.getSnapshot().byId[targetId]?.displayTitle || "Untitled Task";
						splitStore.openSessionOverlay(hostId, target, title, sessions);
						return;
					}
					originalOpenSession.call(uiWorkspace, target);
				};
				uiWorkspace.startSession = (workspaceId, options) => {
					if (ctx.layout.panelInfo.getSnapshot().activePanelId !== "split-view" || splitStore.isSuspended()) {
						originalStartSession.call(uiWorkspace, workspaceId, options);
						return;
					}
					sessions.create({
						...workspaceId ? { workspaceId } : void 0,
						...options
					}).then((newId) => {
						splitStore.toggleSession(newId);
					});
				};
				sidebarRight.openResource = (address, options) => {
					const hostId = splitHost();
					if (hostId !== void 0) {
						const parsed = parseFileAddress(address);
						if (parsed !== void 0) {
							const isAbsolute = parsed.scope === "absolute" || parsed.path.startsWith("/") || /^[A-Za-z]:[\\/]/.test(parsed.path);
							splitStore.openFileOverlay(hostId, {
								address,
								ownerSessionId: parsed.scope === "session" ? SessionId(parsed.sessionId) : hostId,
								path: parsed.path,
								title: workspaceTitleOf(parsed.path) || "File",
								fullPath: isAbsolute ? parsed.path : void 0
							});
							return;
						}
					}
					originalOpenResource.call(sidebarRight, address, options);
				};
				const forgetOrigin = (event) => {
					const target = event.target;
					if (target instanceof Element && (target.closest("[data-split-pane]") !== null || target.closest("[role='menu'], [role='dialog'], [data-radix-popper-content-wrapper]") !== null)) return;
					splitStore.clearPointerOrigin();
				};
				if (typeof document !== "undefined") {
					document.addEventListener("pointerdown", forgetOrigin, true);
					document.addEventListener("focusin", forgetOrigin, true);
				}
				return () => {
					uiWorkspace.openSession = originalOpenSession;
					uiWorkspace.startSession = originalStartSession;
					sidebarRight.openResource = originalOpenResource;
					if (typeof document !== "undefined") {
						document.removeEventListener("pointerdown", forgetOrigin, true);
						document.removeEventListener("focusin", forgetOrigin, true);
					}
				};
			}, "split-view: navigation");
			ctx.effect(() => ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
				name: "conversation.session.header.utilities",
				id: "split-view-restore",
				order: 100
			}, SplitRestoreHeaderAction)), "split-view: restore control");
		}
		exports.SplitStore = SplitStore;
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		exports.splitStore = splitStore;
		return module.exports;
	}
});
