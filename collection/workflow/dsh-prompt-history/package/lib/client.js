window.__ModuleLoader__.load({
	id: "dsh-prompt-history",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/prefs.ts
		const STORAGE_KEY$1 = "dsh-prompt-history.intranet.prefs";
		/** Stored shape version; bump when the migration rules change. */
		const STORE_VERSION$1 = 4;
		const DEFAULTS = {
			copyMode: "toolbar",
			rightClickPaste: true,
			globalHistory: false,
			promptCompletion: true,
			aiCompletion: false,
			promptEnhance: true,
			quoteComment: false,
			quoteYield: true,
			contextSuggest: false,
			promptTemplates: true,
			sideChat: true,
			writeGuard: true
		};
		/** Current prefs; replaced on every setPref (stable snapshot identity). */
		let prefs = load$1();
		const listeners$1 = /* @__PURE__ */ new Set();
		/** Normalize one stored boolean. */
		function bool(value, fallback) {
			return typeof value === "boolean" ? value : fallback;
		}
		/**
		* Migrate any stored shape into the current prefs.
		*
		* v4 flipped the quote-comment default off: payloads written before it always
		* stored `true` there (the old default), so they adopt the new default instead
		* of keeping a value most users never chose deliberately; v4 payloads keep the
		* stored value. v3 made the side chat default-on: v2 payloads (written while it
		* shipped as off-by-default) adopt the new default instead of keeping the value
		* nobody chose deliberately — the feature had no UI surface at the time, so a
		* stored `false` there is a default, not a decision.
		* Older builds stored the flat object, and the oldest one used a `copyOnSelect`
		* boolean instead of `copyMode`. Every rule lives here so a new field never adds
		* another branch to the loader.
		* @param parsed - the parsed localStorage payload.
		* @returns the normalized prefs.
		*/
		function migrate(parsed) {
			if (parsed === null || typeof parsed !== "object") return { ...DEFAULTS };
			const record = parsed;
			const wrapped = typeof record.version === "number" && record.data !== null && typeof record.data === "object";
			const source = wrapped ? record.data : record;
			const storedVersion = wrapped ? record.version : 1;
			const sideChatDefault = storedVersion >= 3 ? DEFAULTS.sideChat : true;
			const quoteComment = storedVersion >= 4 ? bool(source.quoteComment, DEFAULTS.quoteComment) : DEFAULTS.quoteComment;
			const rawMode = source.copyMode;
			return {
				copyMode: rawMode === "auto" ? "auto" : rawMode === "toolbar" ? "toolbar" : typeof source.copyOnSelect === "boolean" ? source.copyOnSelect ? "auto" : "toolbar" : DEFAULTS.copyMode,
				rightClickPaste: bool(source.rightClickPaste, DEFAULTS.rightClickPaste),
				globalHistory: bool(source.globalHistory, DEFAULTS.globalHistory),
				promptCompletion: bool(source.promptCompletion, DEFAULTS.promptCompletion),
				aiCompletion: bool(source.aiCompletion, DEFAULTS.aiCompletion),
				promptEnhance: bool(source.promptEnhance, DEFAULTS.promptEnhance),
				quoteComment,
				quoteYield: bool(source.quoteYield, DEFAULTS.quoteYield),
				contextSuggest: bool(source.contextSuggest, DEFAULTS.contextSuggest),
				promptTemplates: bool(source.promptTemplates, DEFAULTS.promptTemplates),
				sideChat: storedVersion >= 3 ? bool(source.sideChat, sideChatDefault) : true,
				writeGuard: bool(source.writeGuard, DEFAULTS.writeGuard)
			};
		}
		/** Read the persisted prefs (any stored shape), upgrading the payload in place. */
		function load$1() {
			try {
				const raw = localStorage.getItem(STORAGE_KEY$1);
				if (raw === null) return { ...DEFAULTS };
				const parsed = JSON.parse(raw);
				const next = migrate(parsed);
				if ((parsed !== null && typeof parsed === "object" && typeof parsed.version === "number" ? parsed.version : 1) !== STORE_VERSION$1) localStorage.setItem(STORAGE_KEY$1, JSON.stringify({
					version: STORE_VERSION$1,
					data: next
				}));
				return next;
			} catch {
				return { ...DEFAULTS };
			}
		}
		/** Current prefs snapshot (stable until the next setPref). */
		function getPrefs() {
			return prefs;
		}
		/** Apply one setting and persist it. */
		function setPref(key, value) {
			prefs = {
				...prefs,
				[key]: value
			};
			try {
				localStorage.setItem(STORAGE_KEY$1, JSON.stringify({
					version: STORE_VERSION$1,
					data: prefs
				}));
			} catch {}
			for (const fn of [...listeners$1]) try {
				fn();
			} catch {}
		}
		/** Subscribe to pref changes; returns the unsubscribe disposer. */
		function subscribePrefs(fn) {
			listeners$1.add(fn);
			return () => {
				listeners$1.delete(fn);
			};
		}
		//#endregion
		//#region src/client/editor.ts
		/**
		* Composer editor abstraction for dsh-prompt-history.
		*
		* DSH ≤ 0.1.1: the composer input is a <textarea> inside
		* `[data-composer-card]` — selections/carets read off selectionStart/End.
		* DSH ≥ 0.1.2: the composer input is a Lexical contenteditable host
		* (`[data-composer-input]`); draft writes still flow through
		* `inputActions.setDraft`, and caret/selection read off the DOM Selection.
		* Everything editor-shaped goes through this module so both hosts behave the
		* same from the plugin's point of view.
		*/
		const COMPOSER_CARD = "[data-composer-card]";
		/** The rc.1 Lexical contenteditable host attribute. */
		const EDITOR_HOST = "[data-composer-input]";
		/** The composer editor host (textarea on old DSH, contenteditable on new), if any. */
		function editorHost() {
			const card = document.querySelector(COMPOSER_CARD);
			if (card === null) return null;
			const textarea = card.querySelector("textarea");
			if (textarea !== null) return textarea;
			return card.querySelector(EDITOR_HOST);
		}
		/** Is the event target the composer editor (the host or a node inside it)? */
		function isEditorTarget(target) {
			if (!(target instanceof Element)) return false;
			if (target.closest("[data-composer-card]") === null) return false;
			if (target instanceof HTMLTextAreaElement) return true;
			return target.closest(EDITOR_HOST) !== null;
		}
		/** The editor host's current plain text (its own content, not the draft mirror). */
		function editorText(host) {
			if (host instanceof HTMLTextAreaElement) return host.value;
			return host.textContent ?? "";
		}
		/**
		* Text offset of a DOM Selection endpoint within a contenteditable host's
		* textContent (document-order text-node walk). Lexical decorations (chips)
		* are stripped by using the node's text; plain drafts map 1:1 to draft text.
		*/
		function hostOffsetOf(host, node, offset) {
			if (node === host) return offset;
			const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
			let acc = 0;
			let current = walker.nextNode();
			while (current !== null) {
				if (current === node) return acc + Math.min(offset, (current.textContent ?? "").length);
				acc += (current.textContent ?? "").length;
				current = walker.nextNode();
			}
			return acc;
		}
		/** Focus the editor host without scrolling (textarea or contenteditable). */
		function focusEditor(host) {
			host.focus({ preventScroll: true });
		}
		/**
		* The editor's selection as draft-text offsets [start, end), or null when the
		* editor is not the active selection owner. Exact on a textarea; best-effort
		* on the contenteditable (maps the DOM Selection through its text content).
		*/
		function editorSelectionOffsets(host) {
			if (host instanceof HTMLTextAreaElement) {
				if (document.activeElement !== host) return null;
				const start = host.selectionStart ?? 0;
				return {
					start,
					end: host.selectionEnd ?? start
				};
			}
			if (document.activeElement !== host) {
				if ((host.contains(document.activeElement) ? document.activeElement : null) === null) return null;
			}
			const sel = document.getSelection();
			if (sel === null || sel.rangeCount === 0) return null;
			const { anchorNode, anchorOffset, focusNode, focusOffset } = sel;
			if (anchorNode === null || focusNode === null) return null;
			const inHost = (n) => n === host || host.contains(n);
			if (!inHost(anchorNode) || !inHost(focusNode)) return null;
			const start = hostOffsetOf(host, anchorNode, anchorOffset);
			const end = hostOffsetOf(host, focusNode, focusOffset);
			return {
				start: Math.min(start, end),
				end: Math.max(start, end)
			};
		}
		/** The editor's selected text ('' when there is no selection inside it). */
		function editorSelectedText(host) {
			if (host instanceof HTMLTextAreaElement) {
				if (document.activeElement !== host) return "";
				const start = host.selectionStart ?? 0;
				const end = host.selectionEnd ?? start;
				return end > start ? host.value.slice(start, end) : "";
			}
			const sel = document.getSelection();
			if (sel === null || sel.isCollapsed || sel.rangeCount === 0) return "";
			const anchorNode = sel.anchorNode;
			if (anchorNode === null || !host.contains(anchorNode)) return "";
			return sel.toString();
		}
		/**
		* Whether the caret sits on the editor's first visual line.
		*
		* Terminal-style ↑ history must only take over when there is nothing above the
		* caret; a multi-line or soft-wrapped draft keeps native caret movement. The
		* check is geometric on purpose: the Lexical contenteditable renders one block
		* per line (and <br> for soft breaks), so a draft-text offset cannot tell us
		* which line the caret is on.
		* @param host - the composer editor host (textarea or contenteditable).
		* @returns true/false, or null when the geometry is unmeasurable.
		*/
		function caretOnFirstLine(host) {
			if (host instanceof HTMLTextAreaElement) {
				if (document.activeElement !== host) return null;
				const start = host.selectionStart ?? 0;
				return !host.value.slice(0, start).includes("\n");
			}
			if (document.activeElement !== host && !host.contains(document.activeElement)) return null;
			const sel = document.getSelection();
			if (sel === null || sel.rangeCount === 0) return null;
			if (!sel.isCollapsed) return false;
			const range = sel.getRangeAt(0);
			if (range.startContainer !== host && !host.contains(range.startContainer)) return null;
			const caret = rectOf(range);
			const first = firstContentTop(host);
			if (caret === null || first === null) return null;
			return caret.top <= first + Math.max(2, caret.height / 2);
		}
		/** One collapsed range's caret box, or null when it has no measurable size. */
		function rectOf(range) {
			const rects = range.getClientRects();
			const rect = rects.length > 0 ? rects[0] : range.getBoundingClientRect();
			if (rect === void 0) return null;
			if (rect.width === 0 && rect.height === 0) return null;
			return {
				top: rect.top,
				height: rect.height
			};
		}
		/** Viewport top of the host's first non-whitespace character, or null. */
		function firstContentTop(host) {
			const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
			let node = walker.nextNode();
			while (node !== null && (node.textContent ?? "").trim() === "") node = walker.nextNode();
			if (node === null || (node.textContent ?? "").length === 0) return null;
			const probe = document.createRange();
			probe.setStart(node, 0);
			probe.setEnd(node, 1);
			const rect = probe.getBoundingClientRect();
			return rect.width === 0 && rect.height === 0 ? null : rect.top;
		}
		/**
		* Move the editor caret to a draft-text offset (used to park the caret after
		* an insertion). Exact on a textarea; best-effort collapse on the
		* contenteditable (falls back to leaving the caret wherever the editor put it).
		*/
		function setEditorCaret(host, offset) {
			if (host instanceof HTMLTextAreaElement) {
				const clamp = Math.max(0, Math.min(offset, host.value.length));
				host.setSelectionRange(clamp, clamp);
				return;
			}
			const target = Math.max(0, Math.min(offset, (host.textContent ?? "").length));
			const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
			let acc = 0;
			let node = walker.nextNode();
			while (node !== null) {
				const len = (node.textContent ?? "").length;
				if (acc + len >= target) {
					try {
						const range = document.createRange();
						range.setStart(node, Math.min(target - acc, len));
						range.collapse(true);
						const sel = document.getSelection();
						sel?.removeAllRanges();
						sel?.addRange(range);
					} catch {}
					return;
				}
				acc += len;
				node = walker.nextNode();
			}
		}
		//#endregion
		//#region src/client/i18n.ts
		const PLUGIN_VERSION = "1.13.4";
		let translator;
		/** Install the locale-bound translate (called once from apply). */
		function setTranslator(fn) {
			translator = fn;
		}
		/** Translate one plugin key using the active locale. */
		function T(key) {
			if (translator !== void 0) {
				const text = translator(key);
				if (text !== key) return text;
			}
			return key;
		}
		//#endregion
		//#region src/client/feedback.ts
		/**
		* Transient DOM feedback for dsh-prompt-history: the copied pill and the
		* floating copy toolbar shown above a selection in 'toolbar' copy mode.
		* Vanilla DOM (no React) so both can be driven from event handlers.
		*/
		/** Copy the current document selection via execCommand, clipboard API fallback. */
		function copyDocumentSelection() {
			let ok = false;
			try {
				ok = document.execCommand("copy");
			} catch {
				ok = false;
			}
			if (ok) return true;
			const sel = document.getSelection();
			const text = sel !== null && !sel.isCollapsed ? sel.toString() : "";
			if (text === "") return false;
			navigator.clipboard.writeText(text).catch((error) => {
				console.warn("[dsh-prompt-history] clipboard copy failed:", error);
			});
			return true;
		}
		/** A brief feedback pill (已复制 / 已引用 …) above the given rect. */
		function flashCopied(rect, text) {
			const label = text ?? T("pill.copied");
			let x = 8;
			let y = 8;
			if (rect !== void 0 && rect !== null && (rect.width > 0 || rect.height > 0)) {
				x = Math.max(4, Math.min(rect.left, window.innerWidth - 90));
				y = Math.max(4, rect.top - 26);
			}
			const pill = document.createElement("div");
			pill.textContent = label;
			pill.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:2147483000;padding:3px 8px;border-radius:6px;pointer-events:none;background:var(--dsw-specific-tip);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2);`;
			document.body.appendChild(pill);
			window.setTimeout(() => {
				pill.remove();
			}, 800);
		}
		const BAR_CLASS = "dsh-ph-toolbar";
		let bar = null;
		function ensureToolbarStyle() {
			if (document.querySelector("style[data-plugin-css=\"dsh-ph-toolbar\"]") !== null) return;
			const tag = document.createElement("style");
			tag.dataset.pluginCss = "dsh-ph-toolbar";
			tag.textContent = [
				`.${BAR_CLASS}{position:fixed;z-index:2147483000;display:flex;align-items:center;padding:4px;`,
				"border-radius:8px;background:var(--dsw-alias-bg-layer-1);",
				"border:1px solid var(--dsw-alias-border-l1);box-shadow:0 4px 16px rgba(0,0,0,.25);}",
				`.${BAR_CLASS} button{border:0;border-radius:6px;padding:4px 12px;font-size:12px;line-height:1.4;cursor:pointer;`,
				"background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}",
				`.${BAR_CLASS} button:hover{background:var(--dsw-alias-bg-layer-3);}`
			].join("");
			document.head.appendChild(tag);
		}
		/** Hide the copy toolbar (idempotent). */
		function hideSelectionToolbar() {
			if (bar !== null) {
				bar.remove();
				bar = null;
			}
		}
		/**
		* Show the floating selection toolbar above the selection rect: 复制 copies
		* the current document selection; 引用 hands the selection to the caller for
		* insertion into the composer as a quote; 侧聊 sends it to the side chat.
		* Mousedown is suppressed so the selection survives the click.
		* @param rect - the selection's bounding rect (toolbar sits above it).
		* @param onQuote - quote handler; renders the 引用 button only when provided.
		* @param onSideChat - side-chat handler; renders the 侧聊 button only when provided.
		*/
		function showSelectionToolbar(rect, onQuote, onSideChat) {
			ensureToolbarStyle();
			hideSelectionToolbar();
			const copyButton = document.createElement("button");
			copyButton.type = "button";
			copyButton.textContent = T("toolbar.copy");
			copyButton.addEventListener("mousedown", (e) => {
				e.preventDefault();
			});
			copyButton.addEventListener("click", () => {
				const copied = copyDocumentSelection();
				hideSelectionToolbar();
				if (copied) flashCopied(rect);
			});
			const el = document.createElement("div");
			el.className = BAR_CLASS;
			el.appendChild(copyButton);
			if (onQuote !== void 0) {
				const quoteButton = document.createElement("button");
				quoteButton.type = "button";
				quoteButton.textContent = T("toolbar.quote");
				quoteButton.addEventListener("mousedown", (e) => {
					e.preventDefault();
				});
				quoteButton.addEventListener("click", () => {
					hideSelectionToolbar();
					onQuote();
				});
				el.appendChild(quoteButton);
			}
			if (onSideChat !== void 0) {
				const sideButton = document.createElement("button");
				sideButton.type = "button";
				sideButton.textContent = T("toolbar.sideChat");
				sideButton.addEventListener("mousedown", (e) => {
					e.preventDefault();
				});
				sideButton.addEventListener("click", () => {
					hideSelectionToolbar();
					onSideChat();
				});
				el.appendChild(sideButton);
			}
			const W = 56 + (onQuote !== void 0 ? 52 : 0) + (onSideChat !== void 0 ? 52 : 0);
			const H = 30;
			const x = Math.max(4, Math.min(rect.left + rect.width / 2 - W / 2, window.innerWidth - W - 4));
			const y = Math.max(4, rect.top - H - 4);
			el.style.left = `${x}px`;
			el.style.top = `${y}px`;
			document.body.appendChild(el);
			bar = el;
		}
		const SEARCH_CLASS = "dsh-ph-search";
		let searchBar = null;
		/** Hide the reverse-search prompt bar (idempotent). */
		function hideSearchOverlay() {
			if (searchBar !== null) {
				searchBar.remove();
				searchBar = null;
			}
		}
		/**
		* Show the bash-style reverse-search prompt above the composer card:
		* `(reverse-i-search)`query': match-preview`. Display-only (pointer-events
		* none), so it never interferes with the input underneath.
		*/
		function showSearchOverlay(query, match) {
			hideSearchOverlay();
			const card = document.querySelector("[data-composer-card]");
			const cardRect = card instanceof HTMLElement ? card.getBoundingClientRect() : null;
			const el = document.createElement("div");
			el.className = SEARCH_CLASS;
			const q = document.createElement("span");
			q.className = "dsh-ph-search-q";
			q.textContent = query;
			const m = document.createElement("span");
			m.className = "dsh-ph-search-m";
			m.textContent = match.length > 64 ? `${match.slice(0, 64)}…` : match;
			el.append("(reverse-i-search)`");
			el.append(q);
			el.append("': ");
			el.append(m);
			el.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;left:50%;transform:translateX(-50%);top:${cardRect !== null ? Math.max(4, cardRect.top - 34) : 8}px;max-width:min(640px, calc(100vw - 24px));padding:5px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);font:12px ui-monospace,SFMono-Regular,Consolas,monospace;box-shadow:0 4px 16px rgba(0,0,0,.25);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;
			q.style.cssText = "color:var(--dsw-static-blue-900);";
			document.body.appendChild(el);
			searchBar = el;
		}
		/** Class of the quote comment panel. */
		const COMPOSER_CLASS = "dsh-ph-qc";
		let composer = null;
		/** Styles for the comment panel and the source-row flash. */
		function ensureComposerStyle() {
			if (document.querySelector("style[data-plugin-css=\"dsh-ph-qc\"]") !== null) return;
			const tag = document.createElement("style");
			tag.dataset.pluginCss = "dsh-ph-qc";
			tag.textContent = [
				`.${COMPOSER_CLASS}{position:fixed;z-index:2147483000;box-sizing:border-box;width:360px;display:flex;`,
				"flex-direction:column;gap:8px;padding:10px;border-radius:10px;",
				"background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);",
				"box-shadow:0 8px 28px rgba(0,0,0,.28);font:12px system-ui,sans-serif;}",
				`.${COMPOSER_CLASS}-preview{max-height:72px;overflow:auto;padding:6px 8px;border-radius:6px;`,
				"white-space:pre-wrap;word-break:break-word;background:var(--dsw-alias-bg-layer-1);",
				"color:var(--dsw-alias-label-secondary);border-left:2px solid var(--dsw-alias-border-l1);}",
				`.${COMPOSER_CLASS} textarea{box-sizing:border-box;width:100%;min-height:56px;max-height:160px;resize:vertical;`,
				"padding:6px 8px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);",
				"background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:12px/1.5 system-ui,sans-serif;}",
				`.${COMPOSER_CLASS}-row{display:flex;align-items:center;gap:8px;}`,
				`.${COMPOSER_CLASS}-row label{display:flex;align-items:center;gap:6px;flex:1;color:var(--dsw-alias-label-secondary);cursor:pointer;}`,
				`.${COMPOSER_CLASS}-row button{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:4px 10px;`,
				"font-size:12px;cursor:pointer;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}",
				`.${COMPOSER_CLASS}-row button[data-primary]{background:var(--dsw-alias-label-primary);`,
				"color:var(--dsw-alias-bg-layer-1);border-color:transparent;}",
				".dsh-ph-qflash{animation:dsh-ph-qflash 1.2s ease-out;}",
				"@keyframes dsh-ph-qflash{0%{outline:2px solid var(--dsw-alias-label-primary);outline-offset:2px;}",
				"100%{outline:2px solid transparent;outline-offset:2px;}}"
			].join("");
			document.head.appendChild(tag);
		}
		/**
		* Ask for a comment on the selected quote.
		*
		* Resolves with the comment (possibly empty) and the per-quote reply flag, or
		* null when the user cancelled — the caller must not insert anything then.
		* @param rect - the selection rectangle, for placement.
		* @param preview - the selected text, shown read-only above the input.
		* @param defaultPerItem - initial state of the reply-per-quote checkbox.
		* @returns the comment result, or null.
		*/
		function showQuoteComposer(rect, preview, defaultPerItem) {
			ensureComposerStyle();
			composer?.remove();
			return new Promise((resolve) => {
				const panel = document.createElement("div");
				panel.className = COMPOSER_CLASS;
				const head = document.createElement("div");
				head.className = `${COMPOSER_CLASS}-preview`;
				head.textContent = preview;
				const input = document.createElement("textarea");
				input.placeholder = T("quote.commentPlaceholder");
				const row = document.createElement("div");
				row.className = `${COMPOSER_CLASS}-row`;
				const label = document.createElement("label");
				const check = document.createElement("input");
				check.type = "checkbox";
				check.checked = defaultPerItem;
				label.append(check, document.createTextNode(T("quote.perItem")));
				const cancel = document.createElement("button");
				cancel.type = "button";
				cancel.textContent = T("quote.cancel");
				const submit = document.createElement("button");
				submit.type = "button";
				submit.dataset.primary = "1";
				submit.textContent = T("quote.submit");
				row.append(label, cancel, submit);
				panel.append(head, input, row);
				document.body.appendChild(panel);
				composer = panel;
				const width = 360;
				const height = panel.offsetHeight;
				const left = Math.max(4, Math.min(rect.left, window.innerWidth - width - 4));
				const above = rect.top - height - 8;
				panel.style.left = `${left}px`;
				panel.style.top = `${above >= 4 ? above : Math.min(rect.bottom + 8, window.innerHeight - height - 4)}px`;
				input.focus();
				const close = (value) => {
					document.removeEventListener("mousedown", onOutside, true);
					panel.remove();
					if (composer === panel) composer = null;
					resolve(value);
				};
				const commit = () => {
					close({
						comment: input.value,
						perItem: check.checked
					});
				};
				const onOutside = (event) => {
					if (!panel.contains(event.target)) close(null);
				};
				cancel.addEventListener("click", () => {
					close(null);
				});
				submit.addEventListener("click", commit);
				input.addEventListener("keydown", (event) => {
					if (event.key === "Escape") {
						event.stopPropagation();
						close(null);
						return;
					}
					if (event.key === "Enter" && !event.shiftKey) {
						event.preventDefault();
						commit();
					}
				});
				setTimeout(() => {
					document.addEventListener("mousedown", onOutside, true);
				}, 0);
			});
		}
		/**
		* Bring the quoted row into view and flash it, so the user sees where the quote
		* came from.
		* @param row - the conversation row the selection started in.
		*/
		function flashQuoteRow(row) {
			if (row === null) return;
			try {
				row.scrollIntoView({
					block: "center",
					behavior: "smooth"
				});
				row.classList.remove("dsh-ph-qflash");
				row.offsetWidth;
				row.classList.add("dsh-ph-qflash");
				window.setTimeout(() => {
					row.classList.remove("dsh-ph-qflash");
				}, 1300);
			} catch {}
		}
		//#endregion
		//#region src/client/quoteContext.ts
		/** A reply-per-quote instruction appended to the block for the model only. */
		const PER_ITEM = "▲ 请按出现顺序把以上引用记为「引用1」「引用2」…，并在回复中逐条对应。";
		/** Line leading characters that would otherwise read as our own markers. */
		const MARKER = /^([❝❞※\\])/;
		/**
		* The fence for a code selection, when the range sits inside one rendered block.
		* @param range - the selection range.
		* @returns the opening fence line, or null for prose.
		*/
		function fenceOf(range) {
			const start = range.startContainer;
			const pre = (start.nodeType === Node.ELEMENT_NODE ? start : start.parentElement)?.closest("pre");
			if (pre === null || pre === void 0) return null;
			if (!pre.contains(range.endContainer)) return null;
			const className = pre.querySelector("code")?.className ?? pre.className ?? "";
			const language = /language-([a-zA-Z0-9+#-]+)/.exec(className)?.[1] ?? pre.getAttribute("data-language") ?? "";
			const marker = range.toString().includes("```") ? "~~~" : "```";
			return language === "" ? marker : `${marker}${language}`;
		}
		/**
		* Capture the current document selection as a quote.
		* @returns the context, or null when nothing usable is selected.
		*/
		function captureQuoteContext() {
			const selection = document.getSelection();
			if (selection === null || selection.isCollapsed) return null;
			const raw = selection.toString();
			if (raw.trim() === "") return null;
			const range = selection.getRangeAt(0);
			const start = range.startContainer;
			const row = (start.nodeType === Node.ELEMENT_NODE ? start : start.parentElement)?.closest("[data-chat-anchor-key]") ?? null;
			const fence = fenceOf(range);
			const text = fence === null && row !== null ? cleanRowText(raw) : raw;
			if (text.trim() === "") return null;
			return {
				text,
				row,
				fence
			};
		}
		/** A trailing clock stamp the transcript row carries but the quote should not. */
		const CLOCK = /^\s*(?:\d{1,2}:\d{2}(?::\d{2})?|\d{1,2}月\d{1,2}日(?:\s+\d{1,2}:\d{2})?|刚刚|\d+\s*(?:秒|分钟|小时|天)前)\s*$/;
		/**
		* Clean a transcript row's selection.
		*
		* Selecting a whole message also selects its trailing clock stamp and the blank
		* lines the row adds around it; keeping them turns the quote into stray `> 12:01`
		* lines that mean nothing to the model.
		* @param text - raw selected text.
		* @returns the cleaned text.
		*/
		function cleanRowText(text) {
			const lines = text.split("\n");
			while (lines.length > 0 && CLOCK.test(lines[lines.length - 1] ?? "")) lines.pop();
			return lines.map((line) => line.trimEnd()).filter((line) => line.trim() !== "").join("\n");
		}
		/** Escape a line that would otherwise start with one of our markers. */
		function guard(line) {
			return line.replace(MARKER, "\\$1");
		}
		/**
		* Format one quote (plus its comment) for the composer draft.
		*
		* Shape, mirroring the convention other DSH quote plugins use so the model reads
		* the same thing everywhere:
		*
		* ```
		* > ❝ quoted line
		* > ❞ the user's comment
		* ```
		* @param context - the captured selection.
		* @param comment - the user's comment, or ''.
		* @param perItem - whether to append the reply-per-quote instruction.
		* @returns the text to insert into the draft.
		*/
		function formatQuote(context, comment, perItem) {
			const lines = [];
			if (context.fence !== null) {
				lines.push(`> ❝ ${context.fence}`);
				for (const line of context.text.split("\n")) lines.push(`> ${guard(line)}`);
				lines.push("> ```".replace("```", context.fence.startsWith("~~~") ? "~~~" : "```"));
			} else {
				const quoted = context.text.split("\n").map((line) => `> ${guard(line)}`);
				quoted[0] = `> ❝ ${guard(context.text.split("\n")[0] ?? "")}`;
				lines.push(...quoted);
			}
			if (comment.trim() !== "") {
				const commentLines = comment.trim().split("\n");
				commentLines[0] = `❞ ${commentLines[0] ?? ""}`;
				lines.push(...commentLines.map((line) => `> ${line}`));
			}
			if (perItem) lines.push(`> ${PER_ITEM}`);
			return lines.join("\n");
		}
		//#endregion
		//#region src/client/frame.ts
		const pending$1 = /* @__PURE__ */ new Set();
		const endListeners = /* @__PURE__ */ new Set();
		let handle = null;
		/** Run the queued tasks in the next frame, then forget them. */
		function flush() {
			handle = null;
			if (pending$1.size === 0) return;
			const tasks = [...pending$1];
			pending$1.clear();
			for (const task of tasks) try {
				task();
			} catch {}
			for (const listener of [...endListeners]) try {
				listener();
			} catch {}
		}
		/**
		* Run a callback at the end of every frame that ran queued work.
		* @param listener - the callback; it may not schedule more work.
		* @returns disposer removing it.
		*/
		function onFrameEnd(listener) {
			endListeners.add(listener);
			return () => {
				endListeners.delete(listener);
			};
		}
		/**
		* Queue overlay work for the next animation frame.
		*
		* Registering the same task twice in one frame runs it once; tasks run in
		* first-registration order.
		* @param task - measuring/writing work to run at most once this frame.
		*/
		function scheduleFrame(task) {
			pending$1.add(task);
			if (handle !== null) return;
			handle = typeof requestAnimationFrame === "function" ? requestAnimationFrame(flush) : setTimeout(flush, 16);
		}
		//#endregion
		//#region src/client/quoteMarks.tsx
		/**
		* Codex-style quote marks for dsh-prompt-history.
		*
		* 引用 used to be pasted straight into the composer as a markdown blockquote,
		* so the input box filled up with quoted text the user then had to scroll past.
		* This module keeps quotes OUT of the draft instead, the way Codex does it:
		*
		* - Every 引用 becomes one numbered entry in a per-session store.
		* - A card above the composer lists the entries (number, text, edit, delete),
		*   collapsed to a "N 条注" pill until it is hovered, clicked or focused, and a
		*   matching badge is painted over the transcript text the quote came from.
		* - The draft stays empty. On the send gesture itself (Enter inside the
		*   composer, or a click on the send button) a capture listener cancels that
		*   gesture, writes the quotes through the composer's public input actions and
		*   then calls the composer's public submit action one task later, so the
		*   write and the submit never race inside one event. No host method is
		*   replaced and no private member is read.
		* - In the transcript, the leading "> ..." blocks of a sent user message are
		*   rendered as a "N 条注释" pill (a user-text rule plus a node renderer)
		*   instead of raw blockquote text.
		*
		* The write uses captureInsertion()/insertText(), with setDraft as a fallback;
		* insertText() reports success as soon as the span maps, so the composer is read
		* back to confirm the text really landed. The notes are cleared only once the
		* draft stops carrying the payload — proof the message left the composer — so a
		* send that never happens leaves them queued for a retry instead of eating
		* them.
		*
		* @module dsh-prompt-history/client/quoteMarks
		*/
		/** Per-session stores, keyed by session id. */
		const stores = /* @__PURE__ */ new Map();
		/** Session-less callers share one store. */
		const FALLBACK_SESSION = "";
		/** Key of a session id in the store map. */
		function storeKey(sessionId) {
			return sessionId ?? FALLBACK_SESSION;
		}
		/** The store of one session, created on first use. */
		function storeFor(sessionId) {
			const key = storeKey(sessionId);
			let store = stores.get(key);
			if (store === void 0) {
				store = {
					entries: [],
					listeners: /* @__PURE__ */ new Set(),
					seq: 0
				};
				stores.set(key, store);
			}
			return store;
		}
		/** Publish a change to every mounted overlay of the session. */
		function emit(store) {
			for (const listener of [...store.listeners]) try {
				listener();
			} catch {}
		}
		/** Renumber entries 1..n in place (display numbers follow the list order). */
		function renumber(entries) {
			return entries.map((entry, index) => entry.n === index + 1 ? entry : {
				...entry,
				n: index + 1
			});
		}
		/** Subscribe to one session's quote list; returns the unsubscribe function. */
		function subscribeQuotes(sessionId, listener) {
			const store = storeFor(sessionId);
			store.listeners.add(listener);
			return () => {
				store.listeners.delete(listener);
			};
		}
		/** The session's quote list (identity-stable between changes). */
		function quoteEntries(sessionId) {
			return storeFor(sessionId).entries;
		}
		/** Replace the whole list (renumbered, published). */
		function setEntries(sessionId, entries) {
			const store = storeFor(sessionId);
			store.entries = renumber(entries);
			emit(store);
		}
		/** Append one quote and return it. */
		function addQuoteEntry(sessionId, text, anchor, extras) {
			const store = storeFor(sessionId);
			store.seq += 1;
			const entry = {
				id: store.seq,
				n: store.entries.length + 1,
				text,
				anchor,
				fence: extras?.fence ?? null,
				comment: extras?.comment ?? "",
				perItem: extras?.perItem === true
			};
			store.entries = [...store.entries, entry];
			emit(store);
			return entry;
		}
		/** Drop one quote (the card's delete button). */
		function removeQuoteEntry(sessionId, entry) {
			setEntries(sessionId, quoteEntries(sessionId).filter((item) => item.id !== entry.id));
		}
		/** Drop every quote (the card's x pill). */
		function clearQuotes(sessionId) {
			setEntries(sessionId, []);
		}
		/** Rewrite one quote's text and comment (the card's edit button). */
		function editQuoteEntry(sessionId, entry, text, comment) {
			setEntries(sessionId, quoteEntries(sessionId).map((item) => item.id === entry.id ? {
				...item,
				text,
				...comment === void 0 ? {} : { comment }
			} : item));
		}
		/**
		* One quote as the markdown block the message carries.
		*
		* The formatter lives in quoteContext.ts: a quote can carry a comment, its
		* source turn and a code fence, and the sent message must keep exactly the
		* shape the composer used before quotes moved into this card.
		*
		* @param entry - the queued quote.
		* @returns the formatted block.
		*/
		function blockOf(entry) {
			return formatQuote({
				text: entry.text,
				row: null,
				fence: entry.fence
			}, entry.comment, entry.perItem);
		}
		/** The draft prefix a message gets: every quote, blocks separated by a blank line. */
		function quotePayload(entries) {
			let payload = "";
			for (const entry of entries) payload += blockOf(entry) + "\n\n";
			return payload;
		}
		/** The leading blockquote text a send should carry, or null when none is queued. */
		function pendingPayload(sessionId) {
			const entries = quoteEntries(sessionId);
			if (entries.length === 0) return null;
			const payload = quotePayload(entries);
			return payload === "" ? null : payload;
		}
		/** The buttons a composer sends with (send, or stop while a turn is running). */
		function sendControls(card) {
			const controls = [];
			for (const button of card.querySelectorAll("button")) for (const token of button.classList) if (token.endsWith("_primary")) {
				controls.push(button);
				break;
			}
			return controls;
		}
		/**
		* Whether this keydown is the Enter that submits (mirrors the composer keymap).
		*
		* Accelerated (Ctrl/Cmd+Enter) is left alone: when a turn is queued the host
		* turns it into a steer instead of a send, and steering must not touch the
		* draft. Shift+Enter, Alt+Enter and IME composition never submit either.
		*/
		function isSubmitEnter(event) {
			if (event.key !== "Enter" || event.repeat) return false;
			if (event.shiftKey || event.altKey) return false;
			if (event.ctrlKey || event.metaKey) return false;
			if (event.isComposing || event.keyCode === 229) return false;
			const target = event.target instanceof Element ? event.target : null;
			return target !== null && target.closest("[data-composer-input]") !== null;
		}
		/** Whether this click starts a send: the primary control with a non-empty draft. */
		function isSubmitClick(event, draft) {
			const target = event.target instanceof Element ? event.target : null;
			if (target === null || draft.trim() === "") return false;
			const card = target.closest(COMPOSER_CARD);
			const button = target.closest("button");
			if (card === null || button === null || button.disabled) return false;
			return sendControls(card).includes(button);
		}
		/** The text the composer currently renders (what a submit would carry). */
		function composerText() {
			const host = document.querySelector("[data-composer-input]");
			if (host === null) return "";
			const inner = host.innerText;
			return typeof inner === "string" ? inner : host.textContent ?? "";
		}
		/** Whether the injected blockquote really landed in the composer. */
		function draftCarries(payload) {
			const head = payload.split("\n\n")[0] ?? "";
			if (head === "") return false;
			return composerText().indexOf(head) !== -1;
		}
		/** How long a sent message is watched for before the notes are kept. */
		const DELIVERY_TIMEOUT = 2e3;
		/** How often that watch re-reads the composer. */
		const DELIVERY_POLL = 80;
		/**
		* Write the queued quotes into the draft and confirm they are really there.
		*
		* insertText() reports success as soon as the span maps to a position, not
		* when the text is in the document (an empty replacement returns true too), so
		* every write is read back from the composer. setDraft is the fallback; it
		* replaces the draft, so it is only used after a refused insert and only with
		* the text captured when the gesture started.
		*
		* @param payload - the blockquotes the send should carry.
		* @param live - composer facts captured when the gesture started.
		* @returns true when the composer renders the quotes.
		*/
		function writePayload(payload, live) {
			if (draftCarries(payload)) return true;
			const { actions } = live;
			for (let attempt = 0; attempt < 2; attempt += 1) {
				const span = actions.captureInsertion();
				if (!actions.insertText(payload, {
					start: 0,
					end: 0,
					draftRev: span.draftRev
				})) continue;
				if (draftCarries(payload)) return true;
			}
			if (typeof actions.setDraft === "function") {
				try {
					actions.setDraft(payload + live.draft);
				} catch {
					return false;
				}
				return draftCarries(payload);
			}
			return false;
		}
		/**
		* Drop the notes once the message has actually left the composer.
		*
		* A message being sent clears the composer; the payload disappearing from the
		* draft is therefore the proof that the send happened. Until then the notes are
		* kept, so a send that never happens can be retried without losing them.
		*
		* @param sessionId - session whose notes are watched.
		* @param payload - the text the sent message must have carried.
		*/
		function watchDelivery(sessionId, payload) {
			const started = Date.now();
			const tick = () => {
				if (!draftCarries(payload)) {
					setEntries(sessionId, []);
					return;
				}
				if (Date.now() - started > DELIVERY_TIMEOUT) return;
				window.setTimeout(tick, DELIVERY_POLL);
			};
			window.setTimeout(tick, DELIVERY_POLL);
		}
		/**
		* Complete a send the plugin has taken over: write the quotes, then submit
		* through the composer's own public submit action.
		*
		* The write and the submit are separated by one task because the host submits
		* the published composer state; calling submit in the same event that changed
		* the draft would send the state from before the write. Nothing here replaces a
		* host method: inputActions.submit is the action face the composer itself hands
		* to plugins.
		*
		* @param sessionId - session whose notes are being sent.
		* @param live - composer facts captured when the gesture started.
		*/
		function sendQueuedQuotes(sessionId, live) {
			const payload = pendingPayload(sessionId);
			if (payload === null) return;
			window.setTimeout(() => {
				try {
					if (!writePayload(payload, live)) return;
					const submit = live.actions.submit;
					if (typeof submit === "function") submit();
					watchDelivery(sessionId, payload);
				} catch {}
			}, 0);
		}
		function textOffsetIn(element, node, offset) {
			let total = 0;
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
			let current = walker.nextNode();
			while (current !== null && current !== node) {
				total += current.textContent?.length ?? 0;
				current = walker.nextNode();
			}
			if (node.nodeType === Node.TEXT_NODE) total += offset;
			else if (current === null && node === element) total = 0;
			return total;
		}
		/** Where the current selection sits, as an element + text offsets. */
		function selectionAnchor() {
			const selection = document.getSelection();
			if (selection === null || selection.rangeCount === 0 || selection.isCollapsed) return null;
			const range = selection.getRangeAt(0);
			const node = range.commonAncestorContainer;
			const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
			if (element === null || element.closest("[data-composer-card]") !== null) return null;
			return {
				element,
				start: textOffsetIn(element, range.startContainer, range.startOffset),
				end: textOffsetIn(element, range.endContainer, range.endOffset)
			};
		}
		/** Rebuild a DOM range for an anchor, null when the element is gone. */
		function rangeForAnchor(anchor) {
			if (anchor === null) return null;
			const element = anchor.element;
			if (!element.isConnected) return null;
			const range = document.createRange();
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
			let consumed = 0;
			let startNode = null;
			let endNode = null;
			let startOffset = 0;
			let endOffset = 0;
			let current = walker.nextNode();
			while (current !== null) {
				const length = current.textContent?.length ?? 0;
				if (startNode === null && consumed + length >= anchor.start) {
					startNode = current;
					startOffset = anchor.start - consumed;
				}
				if (endNode === null && consumed + length >= anchor.end) {
					endNode = current;
					endOffset = anchor.end - consumed;
					break;
				}
				consumed += length;
				current = walker.nextNode();
			}
			if (startNode === null || endNode === null) return null;
			range.setStart(startNode, Math.max(0, Math.min(startOffset, startNode.textContent?.length ?? 0)));
			range.setEnd(endNode, Math.max(0, Math.min(endOffset, endNode.textContent?.length ?? 0)));
			return range;
		}
		/** Stylesheet key of the quote card + badges. */
		const QUOTE_STYLE_ID = "dsh-ph-quote-marks";
		/** The section's own CSS: card, pill, badges, and the transcript pill. */
		const QUOTE_CSS = [
			".dsh-ph-quote-host{position:fixed;left:0;bottom:0;width:0;z-index:2147482000;display:none;pointer-events:none;font:12px/1.5 system-ui,sans-serif;}",
			".dsh-ph-quote-host[data-open=\"1\"]{display:block;}",
			".dsh-ph-quote-card{display:none;pointer-events:auto;width:100%;min-width:280px;background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid var(--dsw-alias-border-l1,rgba(0,0,0,.1));border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.16);padding:10px 12px;max-height:46vh;overflow:auto;color:var(--dsw-alias-label-primary,#1f2328);}",
			".dsh-ph-quote-host[data-show=\"1\"] .dsh-ph-quote-card{display:block;}",
			".dsh-ph-quote-row{display:flex;align-items:flex-start;gap:8px;padding:2px 0;}",
			".dsh-ph-quote-row+.dsh-ph-quote-row{border-top:1px solid var(--dsw-alias-border-l1,rgba(0,0,0,.08));margin-top:6px;padding-top:8px;}",
			".dsh-ph-quote-no{flex:0 0 auto;color:var(--dsw-alias-label-tertiary,#8b949e);font-variant-numeric:tabular-nums;padding-top:1px;}",
			".dsh-ph-quote-body{flex:1 1 auto;min-width:0;}",
			".dsh-ph-quote-label{color:var(--dsw-alias-label-tertiary,#8b949e);font-size:11px;}",
			".dsh-ph-quote-text{white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary,#1f2328);max-height:120px;overflow:auto;}",
			".dsh-ph-quote-edit{width:100%;box-sizing:border-box;resize:vertical;border:1px solid var(--dsw-alias-border-l1,rgba(0,0,0,.15));border-radius:8px;padding:4px 6px;font:12px/1.5 system-ui,sans-serif;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa);}",
			".dsh-ph-quote-comment{margin-top:6px;padding:5px 8px;border-radius:8px;border-left:2px solid color-mix(in srgb,var(--dsw-static-blue-900,#0e3074) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 5%,var(--dsw-alias-bg-layer-1,#fff));}",
			".dsh-ph-quote-comment-head{font-size:11px;color:var(--dsw-alias-label-tertiary,#8b949e);margin-bottom:2px;}",
			".dsh-ph-quote-comment-body{white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary,#1f2328);}",
			".dsh-ph-quote-edit-actions{display:flex;gap:6px;justify-content:flex-end;margin-top:6px;}",
			".dsh-ph-quote-act{border:1px solid var(--dsw-alias-border-l1,rgba(0,0,0,.15));border-radius:7px;padding:3px 10px;font:12px system-ui,sans-serif;cursor:pointer;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-label-primary,#1f2328);}",
			".dsh-ph-quote-act:hover{background:var(--dsw-alias-bg-layer-3,#eef1f4);}",
			".dsh-ph-quote-icon{flex:0 0 auto;border:0;background:transparent;color:var(--dsw-alias-label-tertiary,#8b949e);cursor:pointer;font-size:13px;padding:2px 4px;border-radius:6px;line-height:1.2;}",
			".dsh-ph-quote-icon:hover{background:var(--dsw-alias-bg-layer-3,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#1f2328);}",
			".dsh-ph-quote-count{pointer-events:auto;margin-top:6px;display:inline-flex;align-items:center;gap:8px;padding:5px 10px 5px 6px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 18%,transparent);background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 7%,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-label-primary,#1f2328);font:600 13px/20px system-ui,sans-serif;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.08),0 2px 10px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 10%,transparent);transition:background .15s,border-color .15s,box-shadow .15s;}",
			".dsh-ph-quote-count:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 12%,var(--dsw-alias-bg-layer-1,#fff));border-color:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 32%,transparent);}",
			".dsh-ph-quote-count-disc{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--dsw-static-blue-900,#0e3074) 16%,transparent);color:var(--dsw-static-blue-900,#0e3074);}",
			".dsh-ph-quote-count-x{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;border-radius:50%;color:var(--dsw-alias-label-tertiary,#8b949e);}",
			".dsh-ph-quote-count-x:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 12%,transparent);color:var(--dsw-alias-label-primary,#1f2328);}",
			".dsh-ph-quote-notes-wrap{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0 0 8px;max-width:100%;}",
			".dsh-ph-quote-notes{display:inline-flex;align-items:center;gap:8px;max-width:100%;box-sizing:border-box;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 18%,transparent);background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 7%,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-label-primary,#1f2328);font:600 13px/20px system-ui,sans-serif;white-space:normal;cursor:pointer;text-align:left;box-shadow:0 1px 2px rgba(0,0,0,.08),0 2px 10px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 10%,transparent);transition:background .15s,border-color .15s,box-shadow .15s;}",
			".dsh-ph-quote-notes:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 12%,var(--dsw-alias-bg-layer-1,#fff));border-color:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 32%,transparent);box-shadow:0 2px 4px rgba(0,0,0,.10),0 4px 16px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 14%,transparent);}",
			".dsh-ph-quote-notes:focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 55%,transparent);outline-offset:2px;}",
			".dsh-ph-quote-notes[aria-expanded=\"true\"]{background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 13%,var(--dsw-alias-bg-layer-1,#fff));border-color:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 34%,transparent);}",
			".dsh-ph-quote-notes-disc{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--dsw-static-blue-900,#0e3074) 16%,transparent);color:var(--dsw-static-blue-900,#0e3074);}",
			".dsh-ph-quote-notes-icon{display:block;width:14px;height:14px;}",
			".dsh-ph-quote-notes-text{min-width:0;white-space:nowrap;}",
			".dsh-ph-quote-notes-chevron{flex:0 0 auto;font-size:11px;line-height:1;color:var(--dsw-alias-label-secondary,#61666b);transition:transform .15s;}",
			".dsh-ph-quote-notes[aria-expanded=\"true\"] .dsh-ph-quote-notes-chevron{transform:rotate(180deg);}",
			".dsh-ph-quote-notes-list{display:flex;flex-direction:column;gap:6px;max-width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1,rgba(0,0,0,.1));background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font:12px/1.6 system-ui,sans-serif;white-space:normal;word-break:break-word;}",
			".dsh-ph-quote-notes-item{display:flex;gap:6px;align-items:flex-start;}",
			".dsh-ph-quote-notes-no{flex:0 0 auto;color:var(--dsw-alias-label-tertiary,#8b949e);font-variant-numeric:tabular-nums;}",
			".dsh-ph-quote-notes-body{flex:1 1 auto;min-width:0;white-space:pre-wrap;}",
			".dsh-ph-quote-x{opacity:.6;font-size:13px;margin-left:2px;}",
			".dsh-ph-quote-badge{position:fixed;left:0;top:0;width:18px;height:18px;border-radius:50%;background:#22a35a;color:#fff;font:600 11px/18px system-ui,sans-serif;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.28);opacity:0;transition:opacity .12s;pointer-events:none;z-index:2147482001;}"
		].join("");
		/** Install the quote card + pill + badge stylesheet once. */
		function ensureQuoteStyle() {
			if (document.querySelector("style[data-plugin-css=\"dsh-ph-quote-marks\"]") !== null) return;
			const tag = document.createElement("style");
			tag.dataset.pluginCss = QUOTE_STYLE_ID;
			tag.textContent = QUOTE_CSS;
			document.head.appendChild(tag);
		}
		/** Delay before the card collapses after the pointer leaves it. */
		const CARD_HIDE_DELAY = 160;
		/**
		* The quote card above the composer plus the numbered badges over the quoted
		* transcript text. Renders nothing visible until the first quote exists: the
		* card stays collapsed to a "N 条注" pill until it is hovered, focused or
		* clicked, and the badges follow their text through the frame scheduler. The
		* queued notes are merged into the draft when the user starts a send.
		*
		* @param props - session, live composer facts and the composer's actions.
		*/
		function QuoteOverlay({ sessionId, draft, phase, inputActions }) {
			const [mount, setMount] = (0, react.useState)(null);
			const [editingId, setEditingId] = (0, react.useState)(0);
			const [editingText, setEditingText] = (0, react.useState)("");
			const [editingComment, setEditingComment] = (0, react.useState)("");
			const [hovered, setHovered] = (0, react.useState)(false);
			const [focused, setFocused] = (0, react.useState)(false);
			const [pinned, setPinned] = (0, react.useState)(false);
			const closeTimer = (0, react.useRef)(null);
			const hostRef = (0, react.useRef)(null);
			const slotRef = (0, react.useRef)(null);
			const showCard = (0, react.useCallback)(() => {
				if (closeTimer.current !== null) {
					clearTimeout(closeTimer.current);
					closeTimer.current = null;
				}
				setHovered(true);
			}, []);
			const hideCardSoon = (0, react.useCallback)(() => {
				if (closeTimer.current !== null) clearTimeout(closeTimer.current);
				closeTimer.current = setTimeout(() => {
					closeTimer.current = null;
					setHovered(false);
				}, CARD_HIDE_DELAY);
			}, []);
			(0, react.useEffect)(() => () => {
				if (closeTimer.current !== null) clearTimeout(closeTimer.current);
			}, []);
			const store = (0, react.useCallback)((listener) => subscribeQuotes(sessionId, listener), [sessionId]);
			const read = (0, react.useCallback)(() => quoteEntries(sessionId), [sessionId]);
			const entries = (0, react.useSyncExternalStore)(store, read);
			const entriesRef = (0, react.useRef)(entries);
			entriesRef.current = entries;
			(0, react.useEffect)(() => {
				const element = document.createElement("div");
				element.className = "dsh-ph-quote-mount";
				document.body.appendChild(element);
				setMount(element);
				return () => {
					element.remove();
				};
			}, []);
			const sendRef = (0, react.useRef)({
				draft,
				phase,
				actions: inputActions
			});
			sendRef.current = {
				draft,
				phase,
				actions: inputActions
			};
			(0, react.useEffect)(() => {
				if (entries.length === 0) return;
				const owns = (event) => {
					const slot = slotRef.current;
					const target = event.target instanceof Element ? event.target : null;
					const card = target === null ? null : target.closest(COMPOSER_CARD);
					return slot !== null && card !== null && slot.closest("[data-composer-card]") === card;
				};
				const onKeyDown = (event) => {
					if (!isSubmitEnter(event) || !owns(event)) return;
					const live = sendRef.current;
					if (live.phase !== "plain" || live.draft.trim() === "") return;
					if (pendingPayload(sessionId) === null) return;
					if (typeof live.actions.submit !== "function") return;
					event.preventDefault();
					event.stopPropagation();
					sendQueuedQuotes(sessionId, live);
				};
				const onClick = (event) => {
					const live = sendRef.current;
					if (!isSubmitClick(event, live.draft) || !owns(event)) return;
					if (live.phase !== "plain" || pendingPayload(sessionId) === null) return;
					if (typeof live.actions.submit !== "function") return;
					event.preventDefault();
					event.stopPropagation();
					sendQueuedQuotes(sessionId, live);
				};
				document.addEventListener("keydown", onKeyDown, true);
				document.addEventListener("click", onClick, true);
				return () => {
					document.removeEventListener("keydown", onKeyDown, true);
					document.removeEventListener("click", onClick, true);
				};
			}, [entries.length, sessionId]);
			(0, react.useEffect)(() => {
				if (entries.length === 0) setPinned(false);
			}, [entries.length]);
			(0, react.useEffect)(() => {
				if (entries.length === 0) return;
				ensureQuoteStyle();
				let disposed = false;
				const position = () => {
					if (disposed) return;
					const host = hostRef.current;
					const card = (slotRef.current === null ? null : slotRef.current.closest("[data-composer-card]")) ?? document.querySelector("[data-composer-card]");
					if (host === null || card === null) return;
					host.dataset.open = "1";
					const rect = card.getBoundingClientRect();
					host.style.left = rect.left + "px";
					host.style.width = rect.width + "px";
					host.style.bottom = window.innerHeight - rect.top + 8 + "px";
					const badges = host.querySelectorAll(".dsh-ph-quote-badge");
					for (const badge of badges) try {
						const id = Number(badge.dataset.quoteId ?? "0");
						const entry = entriesRef.current.find((item) => item.id === id);
						const range = entry === void 0 ? null : rangeForAnchor(entry.anchor);
						const box = range === null || typeof range.getBoundingClientRect !== "function" ? null : range.getBoundingClientRect();
						if (box === null || box.width === 0 && box.height === 0 || box.bottom < 0 || box.top > window.innerHeight) {
							badge.style.opacity = "0";
							continue;
						}
						badge.style.opacity = "1";
						badge.style.left = Math.max(2, box.left) + "px";
						badge.style.top = Math.max(2, box.top - 22) + "px";
					} catch {
						badge.style.opacity = "0";
					}
				};
				const schedule = () => {
					if (!disposed) scheduleFrame(position);
				};
				schedule();
				scheduleFrame(() => {
					scheduleFrame(position);
				});
				const scrollOptions = {
					capture: true,
					passive: true
				};
				document.addEventListener("scroll", schedule, scrollOptions);
				window.addEventListener("resize", schedule);
				let observer = null;
				if (typeof ResizeObserver === "function") {
					observer = new ResizeObserver(schedule);
					const card = document.querySelector(COMPOSER_CARD);
					if (card !== null) observer.observe(card);
					const scroll = document.querySelector("[data-conversation-scroll]");
					const content = scroll === null ? null : scroll.firstElementChild;
					if (content !== null) observer.observe(content);
				}
				return () => {
					disposed = true;
					document.removeEventListener("scroll", schedule, scrollOptions);
					window.removeEventListener("resize", schedule);
					if (observer !== null) observer.disconnect();
					const host = hostRef.current;
					if (host !== null) host.dataset.open = "";
				};
			}, [entries.length]);
			const marker = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				ref: slotRef,
				"data-dsh-ph-quote-slot": "1",
				style: { display: "none" }
			});
			if (mount === null) return marker;
			const commitEdit = (entry) => {
				const text = editingText;
				setEditingId(0);
				if (text.trim() === "" || text === entry.text) return;
				editQuoteEntry(sessionId, entry, text, editingComment);
			};
			const rows = entries.map((entry) => {
				const editing = editingId === entry.id;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-quote-row",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-ph-quote-no",
							children: entry.n + "."
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ph-quote-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-ph-quote-label",
								children: T("quote.selected") + ":"
							}), editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
									className: "dsh-ph-quote-edit",
									value: editingText,
									rows: Math.min(6, Math.max(2, editingText.split("\n").length)),
									autoFocus: true,
									onChange: (event) => setEditingText(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Escape") {
											event.preventDefault();
											setEditingId(0);
											return;
										}
										if (event.key === "Enter" && !event.shiftKey && !editingText.includes("\n")) {
											event.preventDefault();
											commitEdit(entry);
										}
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-ph-quote-label",
									style: { marginTop: "6px" },
									children: T("quote.commentLabel")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
									className: "dsh-ph-quote-edit",
									value: editingComment,
									placeholder: T("quote.commentPlaceholder"),
									rows: Math.min(4, Math.max(1, editingComment.split("\n").length)),
									onChange: (event) => setEditingComment(event.target.value)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-ph-quote-edit-actions",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-ph-quote-act",
										onClick: () => {
											commitEdit(entry);
										},
										children: T("quote.save")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-ph-quote-act",
										onClick: () => {
											setEditingId(0);
										},
										children: T("quote.cancel")
									})]
								})
							] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-ph-quote-text",
								children: entry.text
							}), entry.comment.trim() !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ph-quote-comment",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-ph-quote-comment-head",
									children: T("quote.commentLabel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-ph-quote-comment-body",
									children: entry.comment
								})]
							}) : null] })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-quote-icon",
							title: T("quote.edit"),
							onClick: () => {
								setEditingId(entry.id);
								setEditingText(entry.text);
								setEditingComment(entry.comment);
							},
							children: "✎"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-quote-icon",
							title: T("quote.delete"),
							onClick: () => removeQuoteEntry(sessionId, entry),
							children: "🗑"
						})
					]
				}, "q" + entry.id);
			});
			const layer = (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-quote-host",
				ref: hostRef,
				"data-show": entries.length > 0 && (hovered || focused || pinned || editingId !== 0) ? "1" : void 0,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ph-quote-card",
						onMouseEnter: showCard,
						onMouseLeave: hideCardSoon,
						onFocusCapture: () => setFocused(true),
						onBlurCapture: (event) => {
							const next = event.relatedTarget;
							if (next !== null && event.currentTarget.contains(next)) return;
							setFocused(false);
							setEditingId(0);
						},
						children: rows
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dsh-ph-quote-count",
						title: T("quote.view"),
						onMouseEnter: showCard,
						onMouseLeave: hideCardSoon,
						onClick: () => setPinned((value) => !value),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ph-quote-count-disc",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
									className: "dsh-ph-quote-notes-icon",
									viewBox: "0 0 16 16",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
										d: "M2.7 3.5h10.6v7.1H7.5L4.3 13.3v-2.7H2.7z",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.3",
										strokeLinejoin: "round"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
										d: "M5.1 6.1h5.8M5.1 8.2h3.9",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.1",
										strokeLinecap: "round"
									})]
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entries.length + " " + T("quote.count") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ph-quote-count-x",
								role: "button",
								title: T("quote.clear"),
								onClick: (event) => {
									event.stopPropagation();
									setPinned(false);
									clearQuotes(sessionId);
								},
								children: "×"
							})
						]
					}),
					entries.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ph-quote-badge",
						"data-quote-id": String(entry.id),
						children: entry.n
					}, "b" + entry.id))
				]
			}), mount);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [marker, layer] });
		}
		/** Drop the ❝ / ❞ markers the quote formatter adds, for display only. */
		function stripMarkers(line) {
			return line.startsWith("❝ ") || line.startsWith("❞ ") ? line.slice(2) : line;
		}
		/** Read the run of Markdown blockquote lines a sent message starts with. */
		function matchQuotedRun(text) {
			if (!text.startsWith("> ")) return void 0;
			const blocks = [];
			let pos = 0;
			while (pos < text.length) {
				if (!text.startsWith("> ", pos)) break;
				const lines = [];
				let cursor = pos;
				let blockEnd = pos;
				while (cursor < text.length) {
					const lineEnd = text.indexOf("\n", cursor);
					const stop = lineEnd === -1 ? text.length : lineEnd;
					const line = text.slice(cursor, stop);
					if (line.startsWith("> ")) lines.push(stripMarkers(line.slice(2)));
					else if (line === ">") lines.push("");
					else break;
					blockEnd = stop;
					if (lineEnd === -1) break;
					cursor = lineEnd + 1;
				}
				if (lines.length === 0) break;
				const body = lines.join("\n");
				if (body.trim() === "") break;
				blocks.push(body);
				pos = blockEnd;
				let next = pos;
				while (next < text.length && text.charAt(next) === "\n") next += 1;
				if (next < text.length && text.startsWith("> ", next)) {
					pos = next;
					continue;
				}
				pos = next;
				break;
			}
			if (blocks.length === 0) return void 0;
			return {
				id: "quote-notes",
				start: 0,
				end: pos,
				data: {
					count: blocks.length,
					texts: blocks
				}
			};
		}
		/**
		* One comment pill for a sent message: the leading run of Markdown blockquote
		* lines the quote notes put before the prompt. Matching only at offset 0 keeps
		* a blockquote the user typed by hand mid-message untouched.
		*/
		const QUOTE_NOTES_RULE = {
			id: "quote-notes",
			order: 20,
			match: (text, from) => from === 0 ? matchQuotedRun(text) : void 0
		};
		/** Narrow a renderer's node data to the quote shape. */
		function quoteNotesData(value) {
			if (value === null || typeof value !== "object") return {
				count: 1,
				texts: []
			};
			const record = value;
			return {
				count: typeof record.count === "number" && record.count > 0 ? record.count : 1,
				texts: Array.isArray(record.texts) ? record.texts.filter((item) => typeof item === "string") : []
			};
		}
		/**
		* The sent-message stand-in for quoted text: a Codex-style "N 条注释" pill that
		* expands to the quoted lines. It renders inside the message bubble, so it
		* re-enables normal white-space (the bubble is pre-wrap) and sits full width of
		* its own line.
		*/
		function QuoteNotesChip({ node }) {
			const { count, texts } = quoteNotesData(node?.data);
			const [open, setOpen] = (0, react.useState)(false);
			ensureQuoteStyle();
			const label = count + " " + T("quote.notes");
			const title = texts.length > 0 ? texts.join("\n\n") : label;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-quote-notes-wrap",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dsh-ph-quote-notes",
					title,
					"aria-expanded": open,
					onClick: (event) => {
						event.preventDefault();
						event.stopPropagation();
						setOpen((value) => !value);
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-quote-notes-disc",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
								className: "dsh-ph-quote-notes-icon",
								viewBox: "0 0 16 16",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: "M2.7 3.5h10.6v7.1H7.5L4.3 13.3v-2.7H2.7z",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "1.3",
									strokeLinejoin: "round"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: "M5.1 6.1h5.8M5.1 8.2h3.9",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "1.1",
									strokeLinecap: "round"
								})]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-quote-notes-text",
							children: label
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-quote-notes-chevron",
							"aria-hidden": "true",
							children: "▾"
						})
					]
				}), open && texts.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ph-quote-notes-list",
					children: texts.map((body, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-quote-notes-item",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-quote-notes-no",
							children: index + 1 + "."
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-quote-notes-body",
							children: body
						})]
					}, "qn" + index))
				}) : null]
			});
		}
		/** True once the transcript half is registered (it is a one-shot registration). */
		let notesBound = false;
		/**
		* Register the sent-message comment pill once: one uiConversation user-text
		* rule plus its conversation.user.text.node renderer, behind a single
		* uiConversation/slots injection so a host without them keeps working (the raw
		* blockquote then shows as plain text, as before).
		*/
		function bindQuoteNotes(ctx) {
			if (notesBound) return;
			notesBound = true;
			ensureQuoteStyle();
			ctx.inject(["uiConversation"], (notesCtx) => {
				try {
					notesCtx.uiConversation?.userText?.register(QUOTE_NOTES_RULE);
				} catch {}
			});
			ctx.inject(["slots"], (notesCtx) => {
				try {
					const slots = notesCtx.slots;
					slots.inject("conversation.user.text.node", function* () {
						yield slots.register({
							name: "conversation.user.text.node",
							key: QUOTE_NOTES_RULE.id,
							priority: 100
						}, QuoteNotesChip);
					});
				} catch {}
			});
		}
		//#endregion
		//#region src/client/locales.ts
		/**
		* Locale dictionaries for dsh-prompt-history (zh/en). The active language
		* follows the DSH app locale; `en` is the key-parity mirror of `zh`.
		*/
		/** The plugin's locale namespace. */
		const NS = "dsh-prompt-history";
		/** zh dictionary — the authoritative key set. */
		const zh = {
			"settings.title": ">_ 终端式输入",
			/** Settings-nav label (the `>_` glyph lives in the nav icon slot instead). */
			"settings.nav": "终端式输入",
			"settings.groupInput": "输入补全",
			"settings.groupClipboard": "剪贴板",
			"settings.groupNav": "会话导航",
			"sideChat.group": "侧聊（实验）",
			"sideChat.toggle": "启用侧聊：在右栏 / 分屏 / 浮窗里再开一条线程，与主会话并行干活（共享同一工作区，可写文件）",
			"sideChat.open": "打开侧聊",
			"sideChat.guideDesc": "与主会话并行干活的第二条线程（同工作区）",
			"sideChat.disabledHint": "侧聊未启用：设置 → 终端式输入 → 侧聊（实验）",
			"sideChat.title": "侧聊",
			"sideChat.thread1": "线程 1",
			"sideChat.newFork": "带上下文本线程",
			"sideChat.newBlank": "空白线程",
			"sideChat.empty": "还没有侧聊线程：新建一条即可与主会话并行干活（同工作区，可写文件）",
			"sideChat.input": "给这条线程发指令…（Enter 发送，Shift+Enter 换行）",
			"sideChat.send": "发送",
			"sideChat.stop": "停止",
			"sideChat.close": "关闭线程",
			"sideChat.float": "浮动为独立小窗",
			"sideChat.dock": "停靠回右栏",
			"sideChat.split": "分屏（右栏再开一栏）",
			"sideChat.closeTab": "关闭此标签页",
			"sideChat.unread": "未读完成",
			"sideChat.running": "运行中",
			"sideChat.origin.fork": "侧聊",
			"panel.hint": "Tab 补全",
			"sideChat.origin.blank": "侧聊",
			"sideChat.placeholder": "侧聊面板已接入（消息流与输入框正在实现中）",
			"sideChat.note": "注意：侧聊与主会话共享工作区，请避免两侧同时修改同一个文件。",
			"sideChat.guardToggle": "并行写冲突提醒（只提醒，不阻止）",
			"sideChat.guardParallel": "主会话与侧聊正在同时执行：避免两侧修改同一文件。",
			"sideChat.guardClash": "两侧都动过这些文件，注意覆盖：",
			"bridge.label": "预测桥接",
			"bridge.on": "已连接",
			"bridge.off": "不可用（宿主未提供 remote 服务）",
			"settings.copyGroup": "复制方式（选中文字时）",
			"copyMode.toolbar": "工具栏复制（推荐）",
			"copyMode.auto": "选中即自动复制",
			"paste.toggle": "右键直接粘贴：输入框上右键即粘贴剪贴板内容（终端风格，不弹菜单）",
			"history.global": "跨会话历史记忆：↑/↓ 历史在会话间保持（存于浏览器本地，上限 200 条）",
			"completion.toggle": "历史补全：打字时淡色补全历史里匹配的提示词，Tab 或 → 接受",
			"completion.aiToggle": "AI 续写：历史没有匹配时，停顿后让模型顺着你已打的半句补完后半句（Tab 或 → 接受，每次停顿一次小请求）",
			"completion.hint": "提示词补全（Tab 接受）",
			"suggest.toggle": "上下文预测：空输入框时用当前会话模型预测你下一句，浅色显示，Tab 或 → 接受（每轮最多一次，消耗少量模型额度）",
			"quote.commentLabel": "评论",
			"quote.save": "保存",
			"quote.commentPlaceholder": "写一句评论（可选）…",
			"quote.perItem": "让模型逐条回应",
			"quote.cancel": "取消",
			"quote.submit": "引用",
			"quote.toggle": "引用时先写评论（引用与评论合成一段带出处的引用块）",
			"quote.yieldToggle": "装了其他引用插件时让出划词工具栏（避免两条工具栏重叠）",
			"enhance.toggle": "提示词增强（✨）：把草稿改写为结构化提示词（不自动应用，可撤销）",
			"enhance.title": "提示词增强",
			"enhance.working": "正在改写草稿…",
			"enhance.workingHint": "用当前会话模型改写，草稿在应用前不会被改动。",
			"enhance.original": "原文",
			"enhance.result": "增强后",
			"enhance.apply": "应用",
			"enhance.copy": "复制",
			"enhance.cancel": "取消",
			"enhance.retry": "重试",
			"enhance.undo": "撤销",
			"enhance.applied": "已应用增强",
			"enhance.neverAutoApplied": "不会自动发送，也不会自动替换草稿",
			"enhance.errFailed": "这次改写没有拿到结果，草稿未被改动。",
			"enhance.errEmpty": "输入框是空的，先写点什么再增强。",
			"enhance.errBusy": "正在发送，稍后再试。",
			"enhance.errBridge": "宿主模型服务不可用。",
			"enhance.tooLong": "草稿过长，请先缩短再增强。",
			"suggest.pending": "正在预测下一条…",
			"suggest.keys": "键位：Tab 或 → 接受补全/预测 · Ctrl+R 反向搜索 · Ctrl+Shift+Space 立即预测一条",
			"suggest.accept": "按 Tab 键接受",
			"settings.note": "历史（↑/↓、前缀搜索、Ctrl+R）始终开启。设置存于浏览器本地，修改立即生效。",
			"toolbar.copy": "复制",
			"toolbar.quote": "引用",
			"toolbar.sideChat": "侧聊追问",
			"sideChat.sendToMain": "发回主会话",
			"sideChat.sentToMain": "已发回主会话草稿",
			"sideChat.askHint": "已把引用送入侧聊，输入你的问题即可",
			"pill.copied": "已复制",
			"pill.quoted": "已引用",
			"quote.selected": "所选文本",
			"quote.count": "条注",
			"quote.notes": "条注释",
			"quote.view": "查看引用",
			"quote.edit": "编辑",
			"quote.delete": "删除",
			"quote.clear": "清除全部引用",
			"search.noMatch": "无匹配",
			"tpl.toggle": "提示词模板（📋）：在输入框旁加一枚按钮，一键把常用提示词写进草稿",
			"tpl.title": "提示词模板",
			"tpl.count": "{n} 条",
			"tpl.close": "关闭",
			"tpl.filter": "筛选…",
			"tpl.empty": "还没有模板：在输入框里写好提示词，再点「存为模板」",
			"tpl.noMatch": "没有匹配的模板",
			"tpl.edit": "编辑",
			"tpl.delete": "删除",
			"tpl.deleteConfirm": "确认删除",
			"tpl.cancel": "取消",
			"tpl.saveAction": "保存",
			"tpl.saveCurrent": "存为模板",
			"tpl.saveHint": "点一行即可插入草稿",
			"tpl.noDraft": "输入框是空的，先写点什么",
			"tpl.namePlaceholder": "模板名",
			"tpl.bodyPlaceholder": "模板正文（插入到输入框的内容）",
			"tpl.bodyHint": "正文会原样插入到光标处",
			"tpl.seedReview.name": "代码审查",
			"tpl.seedReview.body": "请审查以下代码，按严重程度排序指出问题（正确性 → 可维护性 → 性能），每项给出具体位置和修改建议：\n\n",
			"tpl.seedExplain.name": "解释代码",
			"tpl.seedExplain.body": "请解释这段代码在做什么，分三层：整体意图、关键数据流、容易误解的细节：\n\n",
			"tpl.seedTests.name": "写测试",
			"tpl.seedTests.body": "为下面的代码设计测试用例，覆盖正常路径、边界值与失败场景；先给用例清单，再给最小可运行的测试代码：\n\n",
			"tpl.seedEdge.name": "找边界情况",
			"tpl.seedEdge.body": "找出这段实现可能出错的边界情况（输入、并发、空值、溢出、时区、编码），逐条说明触发条件：\n\n",
			"tpl.seedRefactor.name": "重构建议",
			"tpl.seedRefactor.body": "重构下面这段代码：先指出坏味道，再给出重构后的完整代码，对外行为保持不变：\n\n"
		};
		/** en dictionary (key parity enforced). */
		const en = {
			"settings.title": ">_ Terminal Input",
			"settings.nav": "Terminal Input",
			"settings.groupInput": "Input completion",
			"settings.groupClipboard": "Clipboard",
			"settings.groupNav": "Session navigation",
			"sideChat.group": "Side chat (experimental)",
			"sideChat.toggle": "Enable side chat: run a second thread in the right sidebar / split / floating panel, in parallel with the main conversation (same workspace, file writes allowed)",
			"sideChat.open": "Open side chat",
			"sideChat.guideDesc": "A second thread working in parallel with the main chat (same workspace)",
			"sideChat.disabledHint": "Side chat is off: Settings → Terminal input → Side chat (experimental)",
			"sideChat.title": "Side chat",
			"sideChat.thread1": "Thread 1",
			"sideChat.newFork": "New thread with context",
			"sideChat.newBlank": "Blank thread",
			"sideChat.empty": "No side threads yet: create one to work in parallel with the main conversation (same workspace, file writes allowed)",
			"sideChat.input": "Send an instruction to this thread… (Enter sends, Shift+Enter breaks)",
			"sideChat.send": "Send",
			"sideChat.stop": "Stop",
			"sideChat.close": "Close thread",
			"sideChat.float": "Float as a separate panel",
			"sideChat.dock": "Dock back into the sidebar",
			"sideChat.split": "Split (open another sidebar column)",
			"sideChat.closeTab": "Close this tab",
			"sideChat.unread": "unread completions",
			"sideChat.running": "running",
			"sideChat.origin.fork": "Side",
			"panel.hint": "Tab completes",
			"sideChat.origin.blank": "Side",
			"sideChat.placeholder": "Side-chat panel is wired up (message stream and composer are being implemented)",
			"sideChat.note": "Note: the side chat shares this workspace — avoid editing the same file from both sides at once.",
			"sideChat.guardToggle": "Warn about parallel writes (reminder only, never blocks)",
			"sideChat.guardParallel": "The main chat and a side thread are running at once: avoid editing the same file from both.",
			"sideChat.guardClash": "Both sides touched these files — mind the overwrite:",
			"bridge.label": "Prediction bridge",
			"bridge.on": "connected",
			"bridge.off": "unavailable (host exposes no remote service)",
			"settings.copyGroup": "Copy mode (on selection)",
			"copyMode.toolbar": "Toolbar copy (recommended)",
			"copyMode.auto": "Auto-copy on select",
			"paste.toggle": "Right-click pastes directly: right-click the input box to paste (terminal style, no context menu)",
			"history.global": "Cross-session history: Up/Down history persists across sessions (browser-local, capped at 200)",
			"completion.toggle": "History completion: ghost the rest of the matching history prompt while typing; accept with Tab or →",
			"completion.aiToggle": "AI continuation: when nothing in history matches, let the model finish the half-written message after a pause (Tab or → accepts, one small request per pause)",
			"completion.hint": "Prompt completion (Tab accepts)",
			"suggest.toggle": "Context prediction: with an empty composer, predict your next prompt with the current session model; accept with Tab or → (once per turn, small quota use)",
			"quote.commentLabel": "Comment",
			"quote.save": "Save",
			"quote.commentPlaceholder": "Add a comment (optional)…",
			"quote.perItem": "Ask the model to answer each quote in turn",
			"quote.cancel": "Cancel",
			"quote.submit": "Quote",
			"quote.toggle": "Write a comment before quoting (quote + comment become one block with its source)",
			"quote.yieldToggle": "Yield the selection toolbar to another quote plugin when one is installed",
			"enhance.toggle": "Prompt enhancement (✨): rewrite the draft into a structured prompt (never auto-applied, undoable)",
			"enhance.title": "Prompt enhancement",
			"enhance.working": "Rewriting the draft…",
			"enhance.workingHint": "The session model rewrites it; your draft is untouched until you apply.",
			"enhance.original": "Original",
			"enhance.result": "Enhanced",
			"enhance.apply": "Apply",
			"enhance.copy": "Copy",
			"enhance.cancel": "Cancel",
			"enhance.retry": "Retry",
			"enhance.undo": "Undo",
			"enhance.applied": "Enhancement applied",
			"enhance.neverAutoApplied": "Never sent or applied automatically",
			"enhance.errFailed": "The rewrite came back empty; your draft is unchanged.",
			"enhance.errEmpty": "The composer is empty — write something first.",
			"enhance.errBusy": "A message is sending; try again in a moment.",
			"enhance.errBridge": "The host model service is unavailable.",
			"enhance.tooLong": "Draft too long — shorten it before enhancing.",
			"suggest.pending": "Predicting the next prompt…",
			"suggest.keys": "Keys: Tab or → accepts a completion/prediction · Ctrl+R reverse search · Ctrl+Shift+Space predicts now",
			"suggest.accept": "Press Tab to accept",
			"settings.note": "History (Up/Down, prefix search, Ctrl+R) is always on. Settings are browser-local and take effect immediately.",
			"toolbar.copy": "Copy",
			"toolbar.quote": "Quote",
			"toolbar.sideChat": "Ask in side chat",
			"sideChat.sendToMain": "Send to main chat",
			"sideChat.sentToMain": "Sent to the main draft",
			"sideChat.askHint": "Quote moved into the side chat — type your question",
			"pill.copied": "Copied",
			"pill.quoted": "Quoted",
			"quote.selected": "Selected text",
			"quote.count": "notes",
			"quote.notes": "notes",
			"quote.view": "View quotes",
			"quote.edit": "Edit",
			"quote.delete": "Delete",
			"quote.clear": "Clear all quotes",
			"search.noMatch": "no match",
			"tpl.toggle": "Prompt templates (📋): a button beside the composer that writes a saved prompt into the draft",
			"tpl.title": "Prompt templates",
			"tpl.count": "{n} items",
			"tpl.close": "Close",
			"tpl.filter": "Filter…",
			"tpl.empty": "No templates yet: write a prompt in the composer, then hit \"Save as template\"",
			"tpl.noMatch": "No template matches",
			"tpl.edit": "Edit",
			"tpl.delete": "Delete",
			"tpl.deleteConfirm": "Confirm delete",
			"tpl.cancel": "Cancel",
			"tpl.saveAction": "Save",
			"tpl.saveCurrent": "Save as template",
			"tpl.saveHint": "Click a row to insert it",
			"tpl.noDraft": "The composer is empty — write something first",
			"tpl.namePlaceholder": "Template name",
			"tpl.bodyPlaceholder": "Template body (what gets inserted)",
			"tpl.bodyHint": "The body is inserted verbatim at the caret",
			"tpl.seedReview.name": "Code review",
			"tpl.seedReview.body": "Review the following code. List the problems by severity (correctness → maintainability → performance), each with its location and a concrete fix:\n\n",
			"tpl.seedExplain.name": "Explain code",
			"tpl.seedExplain.body": "Explain what this code does in three layers: the overall intent, the key data flow, and the details that are easy to misread:\n\n",
			"tpl.seedTests.name": "Write tests",
			"tpl.seedTests.body": "Design tests for the code below, covering the happy path, boundary values and failure modes. Give the case list first, then the smallest runnable test code:\n\n",
			"tpl.seedEdge.name": "Find edge cases",
			"tpl.seedEdge.body": "Find the edge cases this implementation can get wrong (input, concurrency, nulls, overflow, timezones, encoding), and the condition that triggers each one:\n\n",
			"tpl.seedRefactor.name": "Refactor plan",
			"tpl.seedRefactor.body": "Refactor the code below: name the code smells first, then give the complete refactored version with the external behaviour unchanged:\n\n"
		};
		//#endregion
		//#region src/client/sessionCtx.ts
		let rootContext;
		/** Keep the root context (called once from apply). */
		function bindRootContext(ctx) {
			rootContext = ctx;
		}
		/** The captured root context, or undefined before apply ran. */
		function rootContextOrNull() {
			return rootContext;
		}
		//#endregion
		//#region src/client/nodes.ts
		/** The node's ordering identity: anchorSeq (new), then seq (old), then data.seq. */
		function nodeSeq(node) {
			for (const key of ["anchorSeq", "seq"]) {
				const value = node[key];
				if (typeof value === "number" && Number.isFinite(value)) return value;
			}
			const data = node.data;
			return typeof data?.seq === "number" && Number.isFinite(data.seq) ? data.seq : 0;
		}
		/** The node's text content blocks (old `content` or new `data.content`). */
		function textBlocks(node) {
			const content = node.content;
			if (Array.isArray(content)) return content;
			const data = node.data;
			if (data !== void 0 && Array.isArray(data.content)) return data.content;
			return [];
		}
		/** Normalize one node into {kind, seq, text}; null for non-text/unsupported. */
		function promptMessage(node) {
			const n = node;
			if (n === null || n === void 0) return null;
			if (n.kind !== "user" && n.kind !== "steering") return null;
			let text = "";
			for (const block of textBlocks(n)) if (block !== null && typeof block === "object" && block.type === "text" && typeof block.text === "string") text += block.text;
			const trimmed = text.trim();
			if (trimmed === "") return null;
			return {
				kind: n.kind,
				seq: nodeSeq(n),
				text: trimmed
			};
		}
		/** The ordered node array out of whichever chat snapshot shape is present. */
		function snapshotNodes(snapshot) {
			const snap = snapshot;
			if (snap === null || snap === void 0) return [];
			const legacy = snap.legacy?.nodes;
			if (Array.isArray(legacy)) return legacy;
			const store = snap.nodes;
			if (Array.isArray(snap.order) && store !== void 0 && typeof store.get === "function") return snap.order.map((key) => store.get?.(key)).filter((node) => node !== null && node !== void 0);
			return Array.isArray(snap.nodes) ? snap.nodes : [];
		}
		/** Map one node kind onto the row role the side-chat log draws. */
		function rowRole(kind) {
			if (kind === "user" || kind === "steering") return "user";
			if (kind === "assistant") return "assistant";
			if (typeof kind === "string" && (kind.startsWith("tool") || kind.includes("call") || kind.includes("result"))) return "tool";
			return "other";
		}
		/**
		* Flatten assembled conversation nodes into the rows a compact log renders.
		*
		* Works for every generation because the text extraction above already handles
		* `content` and `data.content`; empty rows (pure containers) are skipped.
		* @param nodes - the ordered node array from a chat snapshot.
		* @returns the rows, oldest first.
		*/
		function chatRows(nodes) {
			const rows = [];
			for (const node of nodes) {
				const n = node;
				if (n === null || n === void 0) continue;
				let text = "";
				for (const block of textBlocks(n)) if (block !== null && typeof block === "object" && block.type === "text" && typeof block.text === "string") text += block.text;
				const trimmed = text.trim();
				if (trimmed === "") continue;
				rows.push({
					role: rowRole(n.kind),
					key: nodeSeq(n),
					text: trimmed
				});
			}
			return rows;
		}
		//#endregion
		//#region src/client/threads.ts
		/**
		* Side-chat threads: each thread is backed by a real session on the host, so the
		* main conversation and the side chat run their own turns in parallel over the
		* same workspace.
		*
		* Everything here goes through services the shell exposes on the client root
		* context: `sessions` (create / fork / retain) and `uiConversation` (the
		* per-session assembled chat target). Both are resolved lazily on every call —
		* they appear only after the host connection is up — and every face is typed
		* structurally so nothing is imported at runtime.
		*
		* @module dsh-prompt-history/client/threads
		*/
		/** Constant empty rows snapshot (stable identity). */
		const NO_ROWS$1 = [];
		/** Threads and their session references, shared by every panel of this page. */
		var ThreadStore = class {
			threads = [];
			refs = /* @__PURE__ */ new Map();
			rows = /* @__PURE__ */ new Map();
			turn = /* @__PURE__ */ new Map();
			listeners = /* @__PURE__ */ new Set();
			states = /* @__PURE__ */ new Map();
			watchers = /* @__PURE__ */ new Map();
			viewed = null;
			sequence = 0;
			cache = {
				threads: [],
				states: /* @__PURE__ */ new Map()
			};
			/** The lazy `sessions` service, or undefined before the host connection. */
			sessions() {
				return rootContextOrNull()?.get("sessions");
			}
			/** The lazy `uiConversation` service, or undefined before it is provided. */
			conversation() {
				return rootContextOrNull()?.get("uiConversation");
			}
			/** Current threads (stable array identity between changes). */
			list() {
				return this.threads;
			}
			/** Stable snapshot of threads and their live state. */
			snapshot() {
				return this.cache;
			}
			/** State of one thread (never undefined for a known id). */
			stateOf(threadId) {
				return this.states.get(threadId) ?? {
					running: false,
					unread: 0,
					baseline: 0
				};
			}
			/** Total unread completions, for the sidebar tab chip. */
			unreadTotal() {
				let total = 0;
				for (const state of this.states.values()) total += state.unread;
				return total;
			}
			/** Whether any thread is producing right now. */
			anyRunning() {
				for (const state of this.states.values()) if (state.running) return true;
				return false;
			}
			/**
			* Mark the thread the user is looking at: it stops being unread.
			* @param threadId - the on-screen thread, or null when the panel shows none.
			*/
			setViewed(threadId) {
				this.viewed = threadId;
				if (threadId === null) return;
				const state = this.states.get(threadId);
				if (state === void 0 || state.unread === 0) return;
				this.states.set(threadId, {
					...state,
					unread: 0
				});
				this.notify();
			}
			/** Subscribe to the thread list. */
			subscribe(listener) {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			}
			/** Notify the panel that the thread list changed. */
			notify() {
				this.cache = {
					threads: [...this.threads],
					states: new Map(this.states)
				};
				for (const listener of [...this.listeners]) try {
					listener();
				} catch {}
			}
			/**
			* Start a thread: fork the source session (full context) or create a blank one.
			* @param origin - fork inherits the whole conversation; blank starts empty.
			* @param sourceSessionId - the conversation to fork from (required for 'fork').
			* @param label - the panel label the thread is numbered under.
			* @returns the created thread, or null when the services are unavailable.
			*/
			async start(origin, sourceSessionId, label) {
				const sessions = this.sessions();
				if (sessions === void 0) return null;
				try {
					const sessionId = origin === "fork" && sourceSessionId !== "" ? await sessions.fork({ sessionId: sourceSessionId }) : await sessions.create({});
					const reference = sessions.retain(sessionId, { source: "dsh-prompt-history.side-chat" });
					this.sequence += 1;
					const thread = {
						id: `t${this.sequence}`,
						sessionId,
						origin,
						title: `${label} ${this.sequence}`
					};
					this.refs.set(thread.id, reference);
					this.states.set(thread.id, {
						running: false,
						unread: 0,
						baseline: this.rowsOf(sessionId).getSnapshot().length
					});
					this.threads.push(thread);
					this.watchTurn(thread.id, thread.sessionId);
					this.notify();
					return thread;
				} catch (error) {
					console.warn("[dsh-prompt-history] side-chat session start failed:", error);
					return null;
				}
			}
			/** Send one prompt to a thread. */
			async send(thread, text) {
				const reference = this.refs.get(thread.id);
				if (reference === void 0 || text.trim() === "") return false;
				try {
					await reference.binding.session.prompt([{
						type: "text",
						text
					}], "queue");
					return true;
				} catch (error) {
					console.warn("[dsh-prompt-history] side-chat prompt failed:", error);
					return false;
				}
			}
			/** Cancel the thread's running turn. */
			async cancel(thread) {
				const reference = this.refs.get(thread.id);
				if (reference === void 0) return;
				try {
					await reference.binding.session.cancel();
				} catch {}
			}
			/** Close a thread and release its session reference. */
			close(threadId) {
				const reference = this.refs.get(threadId);
				if (reference !== void 0) {
					try {
						reference.release();
					} catch {}
					this.refs.delete(threadId);
				}
				const stopWatching = this.watchers.get(threadId);
				if (stopWatching !== void 0) {
					stopWatching();
					this.watchers.delete(threadId);
				}
				this.states.delete(threadId);
				if (this.viewed === threadId) this.viewed = null;
				const index = this.threads.findIndex((thread) => thread.id === threadId);
				if (index >= 0) this.threads.splice(index, 1);
				this.notify();
			}
			/**
			* Follow a thread's turn so a completion can be badged even while the user is
			* looking at another thread (or the panel is collapsed).
			* @param threadId - local thread identity.
			* @param sessionId - the thread's session.
			*/
			watchTurn(threadId, sessionId) {
				const observable = this.runningOf(sessionId);
				let wasRunning = observable.getSnapshot();
				const stop = observable.subscribe(() => {
					const running = observable.getSnapshot();
					const state = this.states.get(threadId) ?? {
						running: false,
						unread: 0,
						baseline: 0
					};
					const finished = wasRunning && !running;
					wasRunning = running;
					this.states.set(threadId, {
						running,
						unread: finished && this.viewed !== threadId ? state.unread + 1 : state.unread,
						baseline: state.baseline
					});
					this.notify();
				});
				this.watchers.set(threadId, stop);
			}
			/**
			* The thread's rendered rows, assembled by the shell's own conversation
			* pipeline (the same snapshot the official view draws).
			* @param sessionId - the thread's session.
			* @returns an observable of rows, stable per session.
			*/
			rowsOf(sessionId) {
				const existing = this.rows.get(sessionId);
				if (existing !== void 0) return existing;
				const conversation = this.conversation();
				if (conversation === void 0) return {
					getSnapshot: () => NO_ROWS$1,
					subscribe: () => () => {}
				};
				const target = conversation.binding(sessionId).target("chat");
				const listeners = /* @__PURE__ */ new Set();
				let cache = chatRows(snapshotNodes(target.getSnapshot()));
				const unsubscribe = target.subscribe(() => {
					cache = chatRows(snapshotNodes(target.getSnapshot()));
					for (const listener of [...listeners]) try {
						listener();
					} catch {}
				});
				const observable = {
					getSnapshot: () => cache,
					subscribe: (listener) => {
						listeners.add(listener);
						return () => {
							listeners.delete(listener);
							if (listeners.size === 0) {
								unsubscribe();
								this.rows.delete(sessionId);
							}
						};
					}
				};
				this.rows.set(sessionId, observable);
				return observable;
			}
			/**
			* Whether the thread is producing a turn.
			* @param sessionId - the thread's session.
			* @returns an observable boolean, stable per session.
			*/
			runningOf(sessionId) {
				const existing = this.turn.get(sessionId);
				if (existing !== void 0) return existing;
				const conversation = this.conversation();
				if (conversation === void 0) return {
					getSnapshot: () => false,
					subscribe: () => () => {}
				};
				const openTurn = conversation.binding(sessionId).openTurn;
				const listeners = /* @__PURE__ */ new Set();
				let cache = openTurn.getSnapshot() !== void 0;
				const unsubscribe = openTurn.subscribe(() => {
					cache = openTurn.getSnapshot() !== void 0;
					for (const listener of [...listeners]) try {
						listener();
					} catch {}
				});
				const observable = {
					getSnapshot: () => cache,
					subscribe: (listener) => {
						listeners.add(listener);
						return () => {
							listeners.delete(listener);
							if (listeners.size === 0) {
								unsubscribe();
								this.turn.delete(sessionId);
							}
						};
					}
				};
				this.turn.set(sessionId, observable);
				return observable;
			}
		};
		/** The page-wide thread store. */
		const threads = new ThreadStore();
		//#endregion
		//#region src/client/completion.ts
		/**
		* Prompt-history completion (Codex/fish-style type-ahead).
		*
		* Pure matching: given the live draft and the prompt history (oldest → newest)
		* return the remaining suffix of the newest entry the draft is a prefix of.
		* Rendering lives in ghost.ts; acceptance is wired up by InputHistory so the
		* feature can be toggled from Settings.
		*/
		/** Hide absurdly long tails (a 3 KB suffix is never a useful ghost). */
		const MAX_SUFFIX = 400;
		/**
		* Whether a draft can be completed at all.
		*
		* Only single-line plain prompts: a ghost suffix cannot be laid out across
		* lines, and `/` / `@` drafts belong to the built-in command/reference menus —
		* the plugin must not compete with them.
		* @param draft - the live composer draft.
		* @returns true when the draft may be completed.
		*/
		function completionEligible(draft) {
			if (draft === "") return false;
			if (draft.includes("\n")) return false;
			const head = draft.trimStart();
			if (head.startsWith("/") || head.startsWith("@")) return false;
			return true;
		}
		/** The tail of `entry` after `cut` characters, or null when it is not useful. */
		function suffixOf(entry, cut) {
			const suffix = entry.slice(cut);
			if (suffix === "") return null;
			return suffix.length > MAX_SUFFIX ? null : suffix;
		}
		/**
		* The completion suffix for `draft`, or null when nothing matches.
		*
		* A case-sensitive pass runs first so the user's own casing preference wins;
		* a case-insensitive pass then handles e.g. `git st` → `Git status` (the ghost
		* always renders the history entry's original casing).
		* @param draft - the live composer draft.
		* @param history - prompt history, oldest → newest.
		* @returns the ghost suffix, or null.
		*/
		function matchCompletion(draft, history) {
			if (!completionEligible(draft)) return null;
			for (let i = history.length - 1; i >= 0; i -= 1) {
				const entry = history[i];
				if (entry === void 0 || entry.length <= draft.length) continue;
				if (entry.includes("\n")) continue;
				if (entry.startsWith(draft)) return suffixOf(entry, draft.length);
			}
			const lowered = draft.toLowerCase();
			for (let i = history.length - 1; i >= 0; i -= 1) {
				const entry = history[i];
				if (entry === void 0 || entry.length <= draft.length) continue;
				if (entry.includes("\n")) continue;
				if (entry.toLowerCase().startsWith(lowered)) return suffixOf(entry, draft.length);
			}
			return null;
		}
		//#endregion
		//#region src/client/browse.ts
		/**
		* Prompt-history browsing, shared by the main composer and the side-chat
		* composer: bash-style prefix matching for ↑/↓, and substring matching for the
		* Ctrl+R reverse search. Pure functions so both composers keep the same feel.
		*
		* @module dsh-prompt-history/client/browse
		*/
		/** Indices of history entries that start with `prefix`, newest last. */
		function prefixMatches(history, prefix) {
			const out = [];
			if (prefix === "") {
				for (let i = 0; i < history.length; i += 1) out.push(i);
				return out;
			}
			history.forEach((entry, index) => {
				if (entry.startsWith(prefix)) out.push(index);
			});
			return out;
		}
		/** Indices of history entries containing `query`, newest last. */
		function containsMatches(history, query) {
			const out = [];
			if (query === "") return prefixMatches(history, "");
			history.forEach((entry, index) => {
				if (entry.includes(query)) out.push(index);
			});
			return out;
		}
		/** Not browsing. */
		const RESET_BROWSE = {
			index: -1,
			saved: "",
			lastSet: null
		};
		/**
		* Step one position through the matches of a prefix search.
		* @param history - prompt history, oldest → newest.
		* @param state - the current browse session (must carry a prefix).
		* @param delta - -1 for older, +1 for newer.
		* @returns the next state and line, or null when the walk leaves the matches.
		*/
		function stepPrefix(history, state, delta) {
			const matches = prefixMatches(history, state.prefix ?? "");
			const position = matches.indexOf(state.index);
			const next = position < 0 ? -1 : position + delta;
			if (next < 0 || next >= matches.length) return null;
			const index = matches[next] ?? 0;
			return {
				state: {
					...state,
					index,
					lastSet: history[index] ?? ""
				},
				text: history[index] ?? ""
			};
		}
		//#endregion
		//#region src/client/suggest.ts
		/**
		* Hand-written consumer descriptors for this package's host face. The official
		* packages generate these; the shape is public
		* (`InvocationDescriptor` in @deepseek-ai/dsh-typert-protocol) and the
		* `src-json` codec needs no schema.
		*/
		/**
		* A minimal strict codec. The consumer side only validates `mode === 'strict'`
		* (schema materialization happens on the host), so a pass-through schema keeps
		* this plugin free of a schema dependency.
		* @param typeSymbol - stable host-face symbol for diagnostics.
		* @returns one strict codec descriptor.
		*/
		function strictCodec(typeSymbol) {
			return {
				mode: "strict",
				typeSymbol,
				create: () => ({ safeParse: (value) => ({
					success: true,
					data: value
				}) })
			};
		}
		const CONTRIBUTION = {
			package: "dsh-prompt-history",
			descriptors: [
				{
					id: "dsh-prompt-history#promptSuggest/suggest",
					service: "promptSuggest",
					namespace: "promptSuggest",
					method: "suggest",
					invocation: { kind: "direct" },
					parameters: [{
						name: "request",
						wire: "request",
						source: "json",
						codec: strictCodec("dsh-prompt-history#promptSuggest/suggest:request")
					}],
					result: strictCodec("dsh-prompt-history#promptSuggest/suggest:result")
				},
				{
					id: "dsh-prompt-history#promptSuggest/enhance",
					service: "promptSuggest",
					namespace: "promptSuggest",
					method: "enhance",
					invocation: { kind: "direct" },
					parameters: [{
						name: "request",
						wire: "request",
						source: "json",
						codec: strictCodec("dsh-prompt-history#promptSuggest/enhance:request")
					}],
					result: strictCodec("dsh-prompt-history#promptSuggest/enhance:result")
				},
				{
					id: "dsh-prompt-history#promptSuggest/enhanceStream",
					service: "promptSuggest",
					namespace: "promptSuggest",
					method: "enhanceStream",
					mode: "stream",
					invocation: { kind: "direct" },
					parameters: [{
						name: "request",
						wire: "request",
						source: "json",
						codec: strictCodec("dsh-prompt-history#promptSuggest/enhanceStream:request")
					}],
					cancellation: { parameter: "signal" },
					result: strictCodec("dsh-prompt-history#promptSuggest/enhanceStream:result")
				}
			]
		};
		/**
		* Mount this package's host face on the client Remote service.
		*
		* Must run inside a context that injects `remote`; the namespace service it
		* installs is `remote.<namespace>` (see the gateway's `remoteServiceKey`), so
		* binding happens from a second injected context that waits for that service.
		* @param ctx - a context with `remote` injected.
		* @returns true when the contribution mounted.
		*/
		async function mountContribution(ctx) {
			const remote = ctx.remote;
			if (remote === void 0 || typeof remote.$mount !== "function") return false;
			try {
				await remote.$mount(CONTRIBUTION);
				return true;
			} catch (error) {
				console.warn("[dsh-prompt-history] prompt-suggestion bridge unavailable:", error);
				return false;
			}
		}
		/**
		* Bind the mounted namespace service into a bridge.
		* @param ctx - a context with `remote.promptSuggest` injected.
		* @returns the bridge, or null when the namespace is not callable.
		*/
		function createBridge(ctx) {
			const getService = ctx.get;
			const api = typeof getService === "function" ? getService.call(ctx, "remote.promptSuggest") : void 0;
			const call = api?.suggest;
			const enhanceCall = api?.enhance;
			const streamCall = api?.enhanceStream;
			if (typeof call !== "function" || api === void 0) return null;
			return {
				async enhance(draft) {
					if (typeof enhanceCall !== "function" || draft.trim() === "") return "";
					try {
						const raw = await enhanceCall.call(api, { draft });
						const value = raw !== void 0 && typeof raw === "object" && "ok" in raw ? raw.ok ? raw.value : void 0 : raw;
						return typeof value?.text === "string" ? value.text.trim() : "";
					} catch (error) {
						console.warn("[dsh-prompt-history] prompt-enhance unavailable:", error);
						return "";
					}
				},
				async *enhanceStream(draft) {
					if (typeof streamCall !== "function" || draft.trim() === "") return;
					try {
						const iterable = streamCall.call(api, { draft });
						for await (const raw of iterable) {
							const text = (raw !== void 0 && raw !== null && typeof raw === "object" && "ok" in raw ? raw.ok ? raw.value : void 0 : raw)?.text;
							if (typeof text === "string") yield text;
						}
					} catch (error) {
						console.warn("[dsh-prompt-history] prompt-enhance stream unavailable:", error);
					}
				},
				async fetch(context, options = {}) {
					try {
						const draft = options.draft;
						const request = draft === void 0 || draft === "" ? { context } : {
							context,
							draft
						};
						const raw = await call.call(api, request);
						const value = raw !== void 0 && typeof raw === "object" && "ok" in raw ? raw.ok ? raw.value : void 0 : raw;
						return (typeof value?.text === "string" ? value.text.trim() : "").replace(/[\s，,。.；;：:]*按?\s*(?:Tab|tab)\s*(?:键)?\s*(?:接受|确认|补全|采纳)[。.!！]?\s*$/u, "").trim();
					} catch (error) {
						return "";
					}
				}
			};
		}
		/** The mounted bridge for this page (set by the plugin apply, read by the composer entry). */
		let activeBridge = null;
		/** Bridge-status subscribers (the settings section renders it). */
		const bridgeListeners = /* @__PURE__ */ new Set();
		/**
		* Publish the mounted bridge to the composer entry.
		* @param bridge - the mounted bridge, or null when unavailable.
		*/
		function setActiveBridge(bridge) {
			activeBridge = bridge;
			for (const fn of [...bridgeListeners]) try {
				fn();
			} catch {}
		}
		/**
		* Subscribe to bridge availability.
		* @param fn - listener invoked whenever the bridge changes.
		* @returns the unsubscribe disposer.
		*/
		function subscribeBridge(fn) {
			bridgeListeners.add(fn);
			return () => {
				bridgeListeners.delete(fn);
			};
		}
		/** The mounted bridge, or null when the host face is unavailable. */
		function getActiveBridge() {
			return activeBridge;
		}
		/** Longest conversation tail handed to the model. */
		const MAX_CONTEXT = 8e3;
		/** Rows of conversation inspected, newest last. */
		const MAX_ROWS = 12;
		/** Longest text kept from the START of one row (its question or opening). */
		const MAX_ROW_HEAD = 900;
		/** Marker inserted where a long row was cut. */
		const CUT = " … ";
		/** Row kinds that carry conversation. Tool/plan rows are UI, not dialogue. */
		const CONVERSATION_KINDS = /* @__PURE__ */ new Set([
			"user",
			"steering",
			"assistant"
		]);
		/**
		* Relative timestamps the transcript repaints constantly: they are not
		* conversation and would re-key the prediction cache on every repaint.
		*/
		const TIMESTAMP = /(?:刚刚|\d+\s*(?:秒|分钟|小时|天|周|个月|年)前?|\b\d{1,2}:\d{2}\b)/g;
		/**
		* Keep both ends of a long row.
		*
		* A long assistant answer carries the question at the top and its conclusion,
		* caveat or proposed next step at the BOTTOM. The old head-only slice handed the
		* model the preamble and hid the part that decides what to ask next, which is
		* why predictions read as if the model had not read the answer at all.
		* @param text - the row's normalized text.
		* @returns the text, cut in the middle when it is too long.
		*/
		function condense(text) {
			if (text.length <= 1600) return text;
			return `${text.slice(0, MAX_ROW_HEAD)}${CUT}${text.slice(-700)}`;
		}
		/**
		* Flatten the visible conversation into role-tagged text for the predictor.
		*
		* Reads the rendered rows (they carry both sides of the conversation, which the
		* node projection does not) and normalizes whitespace so the prompt stays
		* compact. Rows whose flow kind is not a conversation turn are skipped: a tool
		* call card, a plan block or a diff summary is not something the user said.
		* @returns the context tail, or '' when the conversation is not readable.
		*/
		function buildContext() {
			const all = document.querySelectorAll("[data-chat-anchor-key]");
			const rows = [];
			for (let i = all.length - 1; i >= 0 && rows.length < MAX_ROWS; i -= 1) {
				const row = all[i];
				if (row !== void 0) rows.unshift(row);
			}
			const parts = [];
			for (const row of rows) {
				const kind = row.getAttribute("data-chat-flow-kind");
				if (kind !== null && !CONVERSATION_KINDS.has(kind)) continue;
				const role = kind === "user" || kind === "steering" ? "user" : "assistant";
				const text = condense((row.textContent ?? "").replace(TIMESTAMP, " ").replace(/\s+/g, " ").trim());
				if (text !== "") parts.push(`${role}: ${text}`);
			}
			const joined = parts.join("\n");
			return joined.length > MAX_CONTEXT ? joined.slice(-8e3) : joined;
		}
		//#endregion
		//#region src/client/occlusion.ts
		/**
		* Occlusion helper for the composer overlays.
		*
		* Both ghosts are `position: fixed` at `z-index: 2147482000` so they stay above
		* the composer's own content. The side effect is that any popup which happens
		* to cover the composer — the permission-preset menu, a context menu, a dialog
		* — is painted *under* the ghost, so the hint bleeds around the popup's edges
		* and across approval cards.
		*
		* This module answers a single question: what is covering this box, and how
		* high is it stacked? An overlay can then drop to just below that surface and
		* let the popup cover it cleanly. Tooltip bubbles are the exception: nested in
		* the anchor's stacking context, they have no dependable layer to slide under,
		* so the overlay hides while a tooltip covers it instead.
		*
		* @module dsh-prompt-history/client/occlusion
		*/
		/** Popup surfaces that may float above the composer. */
		const POPUP_SELECTOR = [
			"[role=\"menu\"]",
			"[role=\"listbox\"]",
			"[role=\"dialog\"]",
			"[aria-modal=\"true\"]",
			"[data-popper-placement]",
			"[role=\"tooltip\"]"
		].join(",");
		/**
		* Probing is the last cost left in the paint pass: five hit tests plus a popup
		* query, once per painted frame. Two cheap gates keep it off the common path —
		* no overlay is covered while nothing on the page has changed.
		*
		* `domDirty` starts true so the first paint always probes; any mutation sets it
		* again (streaming a turn keeps it set, which is correct: cards and menus appear
		* during a turn). Scrolling does not mutate the DOM, so a scroll burst after one
		* clean frame costs no hit tests at all.
		*/
		let domDirty = true;
		/**
		* Per-overlay cover state. Two overlays paint in the same frame; a shared flag
		* would let whichever painted first decide for the other one (and clear the
		* page-level dirty flag before its sibling probed).
		*/
		const coveredByOverlay = /* @__PURE__ */ new WeakMap();
		let observer = null;
		/** The flag is page-level; every overlay in the frame must still see it. */
		onFrameEnd(() => {
			domDirty = false;
		});
		/**
		* Depth of our own DOM writes. The overlays hide placeholders and restyle
		* themselves on every paint, which are mutations too; counting them keeps our own
		* writes from marking the page dirty forever (that would defeat the gate).
		*/
		let selfWrites = 0;
		const dirtyListeners = /* @__PURE__ */ new Set();
		let notifyTimer = null;
		/**
		* Run a DOM write that must not count as "the page changed".
		* @param write - the mutation to perform.
		*/
		function asSelfWrite(write) {
			selfWrites += 1;
			try {
				write();
			} finally {
				window.setTimeout(() => {
					selfWrites = Math.max(0, selfWrites - 1);
				}, 0);
			}
		}
		/**
		* Register a callback for "something on the page changed, probe again".
		* @param listener - usually `() => scheduleFrame(paint)`.
		*/
		function subscribeOcclusionDirty(listener) {
			dirtyListeners.add(listener);
		}
		/**
		* Announce a page change once per burst instead of once per mutation.
		*
		* `domDirty` is cleared at the end of the frame that probed, so every overlay in
		* that frame still sees it (see frame.ts `onFrameEnd`).
		*/
		function notifyDirty() {
			domDirty = true;
			if (notifyTimer !== null) return;
			notifyTimer = window.setTimeout(() => {
				notifyTimer = null;
				for (const listener of [...dirtyListeners]) try {
					listener();
				} catch {}
			}, 200);
		}
		/** Watch the page so a newly mounted popup or card re-enables probing. */
		function watchDom() {
			if (observer !== null || typeof MutationObserver !== "function") return;
			observer = new MutationObserver(() => {
				if (selfWrites > 0) return;
				notifyDirty();
			});
			observer.observe(document.body, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: [
					"style",
					"class",
					"hidden",
					"aria-hidden",
					"open"
				]
			});
		}
		/**
		* Points sampled across the box. Corners plus center catch partial overlaps,
		* which a single corner probe misses — a menu that only covers the left half
		* of the composer leaves the top-left corner untouched.
		*/
		function probePoints(box) {
			return [
				[box.left + 6, box.top + 6],
				[box.left + box.width - 6, box.top + 6],
				[box.left + box.width / 2, box.top + box.height / 2],
				[box.left + box.width / 2, box.top + box.height - 6],
				[box.left + box.width - 6, box.top + box.height - 6]
			];
		}
		/** Elements covering `box` that do not belong to `probe` (the composer). */
		function coveringElements(box, probe) {
			const out = [];
			for (const [x, y] of probePoints(box)) {
				const hit = document.elementFromPoint(x, y);
				if (hit === null) continue;
				if (probe !== null && probe.contains(hit)) continue;
				out.push(hit);
			}
			for (const popup of document.querySelectorAll(POPUP_SELECTOR)) out.push(popup);
			return out;
		}
		/**
		* The highest numeric z-index among elements covering `box`.
		*
		* Returns `null` when nothing covers the box, or when every cover is stacked
		* with `z-index: auto` — there is no surface to slide under in that case, so
		* callers keep their own default stacking.
		*
		* @param box - the overlay's target box, in viewport coordinates.
		* @param probe - the composer element the overlay belongs to; its descendants
		*   never count as covers.
		*/
		function coveringZIndex(box, probe) {
			let max = -1;
			for (const el of coveringElements(box, probe)) {
				const rect = el.getBoundingClientRect();
				if (rect.width <= 0 || rect.height <= 0) continue;
				if (!(rect.right > box.left && rect.left < box.left + box.width && rect.bottom > box.top && rect.top < box.top + box.height)) continue;
				if (el.matches("[role=\"tooltip\"]")) return null;
				const z = Number.parseInt(window.getComputedStyle(el).zIndex, 10);
				if (Number.isFinite(z) && z > max) max = z;
			}
			return max > 1 ? max : null;
		}
		/**
		* Keep `el` behind whatever covers `box`.
		*
		* Two cases, because a cover is not always a popup:
		*
		* - the cover has a numeric z-index (menus, dialogs, poppers) — sit just below
		*   it, so the panel covers the hint exactly where they overlap and the hint
		*   keeps its place in the composer;
		* - the cover has no numeric z-index (an approval card rendered in normal flow
		*   above the composer) — there is no layer to slide under, so hide the hint
		*   softly: the node, its text and the tick stay alive, and the hint is back on
		*   the next paint after the cover goes away.
		*
		* The state is recomputed on every paint, which runs on a 250 ms tick and on
		* every viewport change, so both cases recover on their own.
		*
		* @param el - the overlay element to restack.
		* @param box - the box the overlay is drawn into, in viewport coordinates.
		* @param probe - the editor element the overlay belongs to; its content never
		*   counts as a cover.
		*/
		function sitBelowCover(el, box, probe) {
			watchDom();
			const inViewport = box.top + box.height > 0 && box.top < window.innerHeight;
			const wasCovered = coveredByOverlay.get(el) === true;
			if (!inViewport || !domDirty && !wasCovered && document.querySelector(POPUP_SELECTOR) === null) {
				el.style.zIndex = "";
				el.style.visibility = "";
				return;
			}
			const covered = coveringElements(box, probe).some((el2) => intersects(box, el2));
			coveredByOverlay.set(el, covered);
			const z = covered ? coveringZIndex(box, probe) : null;
			asSelfWrite(() => {
				if (!covered) {
					el.style.zIndex = "";
					el.style.visibility = "";
				} else if (z === null) el.style.visibility = "hidden";
				else {
					el.style.zIndex = String(z - 1);
					el.style.visibility = "";
				}
			});
		}
		/** Whether `el`'s border box intersects `box`. */
		function intersects(box, el) {
			const rect = el.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return false;
			return rect.right > box.left && rect.left < box.left + box.width && rect.bottom > box.top && rect.top < box.top + box.height;
		}
		//#endregion
		//#region src/client/typeStyle.ts
		let cached = null;
		let cachedLine = null;
		/**
		* The type style for a composer card (or the editor host when it has no card).
		* @param element - the card element, or null to fall back to the document body.
		* @returns the cached style for that element.
		*/
		function composerTypeStyle(element) {
			if (cached !== null && cached.element === element) return cached.style;
			const computed = window.getComputedStyle(element ?? document.body);
			const fontSize = Number.parseFloat(computed.fontSize) || 14;
			const rawLine = Number.parseFloat(computed.lineHeight);
			const style = {
				fontFamily: computed.fontFamily === "" ? "inherit" : computed.fontFamily,
				fontWeight: computed.fontWeight === "" ? "inherit" : computed.fontWeight,
				fontStyle: computed.fontStyle === "" ? "normal" : computed.fontStyle,
				letterSpacing: computed.letterSpacing,
				fontSize,
				lineHeight: Number.isFinite(rawLine) && rawLine > 0 ? rawLine : fontSize * 1.5
			};
			cached = {
				element,
				style
			};
			return style;
		}
		/**
		* Publish a type style on an overlay node as CSS custom properties.
		*
		* The node lives on `document.body`, outside the composer subtree, so it cannot
		* inherit the editor's type. Between "inline everything" (what the overlays used
		* to do, unreachable from a theme) and "inherit nothing", the middle ground is:
		* our stylesheet reads these variables, and a theme rule targeting the overlay
		* simply outranks that rule — the typography stays theme-able (issue #17).
		* @param element - the overlay node.
		* @param style - the editor's type style.
		* @param lineHeight - the line box to occupy, in px.
		*/
		function applyTypeVariables(element, style, lineHeight, fontScale = 1) {
			element.style.setProperty("--dsh-ph-font-family", style.fontFamily);
			element.style.setProperty("--dsh-ph-font-weight", style.fontWeight);
			element.style.setProperty("--dsh-ph-font-style", style.fontStyle);
			element.style.setProperty("--dsh-ph-font-size", `${style.fontSize * fontScale}px`);
			element.style.setProperty("--dsh-ph-letter-spacing", style.letterSpacing);
			element.style.setProperty("--dsh-ph-line-height", `${lineHeight}px`);
		}
		/**
		* The **editor host's** line box height.
		*
		* The ghost mirrors the draft's text, so it must use the draft's line box — the
		* card's line height can differ from the editor's (a card style and an editor
		* style are separate declarations), and the caret rect's height differs from both
		* (issue #12). Cached per element, invalidated with the rest of the type cache.
		* @param element - the composer editor host.
		* @returns the computed line height in px (1.5em when it computes to normal).
		*/
		function editorLineHeight(element) {
			if (cachedLine !== null && cachedLine.element === element) return cachedLine.lineHeight;
			const computed = window.getComputedStyle(element);
			const size = Number.parseFloat(computed.fontSize) || 14;
			const raw = Number.parseFloat(computed.lineHeight);
			const lineHeight = Number.isFinite(raw) && raw > 0 ? raw : size * 1.5;
			cachedLine = {
				element,
				lineHeight
			};
			return lineHeight;
		}
		/**
		* The CSS `zoom` actually in effect on a node, ancestors included.
		*
		* `getBoundingClientRect()` reports viewport pixels — already through this factor —
		* while `style.left`, `style.width` and `font-size` are CSS pixels, applied before
		* it. Copying one into the other without dividing by this factor is off by exactly
		* this much: a theme that sets `zoom` on `body` (and compensates fixed overlays with
		* `zoom: 1 / scale`) makes an overlay's text render at the wrong size.
		* `offsetWidth` rounds to whole layout pixels but is not scaled by the *ancestors*,
		* and `getBoundingClientRect()` is — so the ratio is the factor the ancestors apply.
		* @param element - a rendered element; a zero-width one falls back to `fallback`.
		* @param fallback - the factor to assume while the element has no box yet.
		* @returns the net zoom, or `fallback` when it cannot be measured.
		*/
		function nodeZoom(element, fallback = 1) {
			const own = element.offsetWidth;
			if (own <= 0) return fallback;
			const zoom = element.getBoundingClientRect().width / own;
			return Number.isFinite(zoom) && zoom > 0 ? zoom : fallback;
		}
		const styleListeners = /* @__PURE__ */ new Set();
		let watchInstalled = false;
		/**
		* Watch for theme changes.
		*
		* A theme switch is an attribute change on `<html>`/`<body>` or a stylesheet swap
		* in `<head>`; none of those fire `resize`, so the cached type style would keep
		* serving the previous theme's metrics (issue #17). Registered lazily because the
		* overlays are the only consumers.
		*/
		function watchThemeChanges() {
			if (watchInstalled || typeof MutationObserver !== "function") return;
			watchInstalled = true;
			const observer = new MutationObserver(() => {
				invalidateTypeStyle();
				for (const listener of [...styleListeners]) try {
					listener();
				} catch {}
			});
			observer.observe(document.documentElement, {
				attributes: true,
				childList: false
			});
			observer.observe(document.body, {
				attributes: true,
				childList: false
			});
			observer.observe(document.head, { childList: true });
		}
		/**
		* Subscribe to theme/type changes.
		* @param listener - usually `() => scheduleFrame(paint)`.
		* @returns disposer removing the listener.
		*/
		function subscribeTypeStyle(listener) {
			watchThemeChanges();
			styleListeners.add(listener);
			return () => {
				styleListeners.delete(listener);
			};
		}
		/** Drop the caches (zoom, theme or window changes move the computed metrics). */
		function invalidateTypeStyle() {
			cached = null;
			cachedLine = null;
		}
		//#endregion
		//#region src/client/overlayExclusion.ts
		let hideSuggestion$1 = null;
		let hideGhost$1 = null;
		/**
		* Register the prediction overlay's hide function (called once at module init).
		* @param hider - the module's `hideSuggestion`.
		*/
		function registerSuggestionHider(hider) {
			hideSuggestion$1 = hider;
		}
		/**
		* Register the completion ghost's hide function (called once at module init).
		* @param hider - the module's `hideGhost`.
		*/
		function registerGhostHider(hider) {
			hideGhost$1 = hider;
		}
		/**
		* Give the composer to one overlay, dropping the other.
		* @param kind - the overlay that is about to show.
		*/
		function claimComposer(kind) {
			if (kind === "suggestion") hideGhost$1?.();
			else hideSuggestion$1?.();
		}
		//#endregion
		//#region src/client/suggestOverlay.ts
		/**
		* The context-suggestion overlay: the predicted next prompt, ghosted in the
		* empty composer with a "press Tab" hint, matching the Codex composer look.
		*
		* Vanilla DOM (like the plugin's other overlays) so it can be driven from event
		* handlers without re-rendering the composer. It sits inside the editor's
		* content box with the same font, and never receives pointer events.
		*
		* @module dsh-prompt-history/client/suggestOverlay
		*/
		const CLASS = "dsh-ph-suggest";
		/** ③ Predictions are clamped to a single line, ending with an ellipsis. */
		const MAX_TEXT_LINES = 1;
		/** Toggled on the composer card while a prediction is on screen. */
		const CARD_CLASS = "dsh-ph-suggesting";
		/** The composer's own placeholder ("描述你想要构建的内容…"). */
		const PLACEHOLDER = "[data-composer-placeholder], [class*=\"placeholder\"]";
		let node$1 = null;
		/** Placeholders hidden for the current overlay, with their previous inline value. */
		let hiddenPlaceholders = [];
		/** Self-healing tick: re-hides a remounted placeholder and re-measures the box. */
		let tickTimer$1 = null;
		/** What is on screen right now, so a layout change can repaint it. */
		let current$1 = null;
		/** Watches the host's size: a sidebar toggle resizes the column, not the window. */
		let resizeObserver$1 = null;
		/**
		* What the DOM currently shows. Painting rebuilds two spans and rewrites the
		* inline geometry, so an unchanged paint is skipped: the fallback tick used to
		* rebuild identical content once a second (issue #13's residual cost).
		*/
		let paintedSignature$1 = "";
		/**
		* Keep the overlay correct while it is on screen.
		*
		* The composer is mounted in stages (its card and placeholder can be replaced
		* right after the first prediction), so a light poll re-hides the placeholder
		* and drops a dead host. Geometry is NOT measured here: that is forced layout,
		* and it belongs to the coalesced frame (see frame.ts).
		*/
		function startTick$1() {
			if (tickTimer$1 !== null) return;
			tickTimer$1 = window.setInterval(tick, 1e3);
		}
		/** Observe the host's box so a column resize repaints in the same frame. */
		function startResizeWatch$1(host) {
			stopResizeWatch$1();
			if (typeof ResizeObserver !== "function") return;
			resizeObserver$1 = new ResizeObserver(() => {
				scheduleFrame(paint$1);
			});
			resizeObserver$1.observe(host);
		}
		/** Stop watching the host. */
		function stopResizeWatch$1() {
			resizeObserver$1?.disconnect();
			resizeObserver$1 = null;
		}
		/** Stop the self-healing poll. */
		function stopTick$1() {
			if (tickTimer$1 !== null) {
				window.clearInterval(tickTimer$1);
				tickTimer$1 = null;
			}
		}
		/**
		* One self-healing pass.
		*
		* Kept only as the fallback for layout changes no event reports (a column that
		* moves without resizing). It is deliberately slow: each paint is a forced
		* layout, and the scroll path — the actual cost in issue #14 — is now coalesced
		* into frames instead.
		*/
		function tick() {
			if (node$1 === null || current$1 === null) {
				stopTick$1();
				return;
			}
			if (!current$1.host.isConnected) {
				hideSuggestion();
				return;
			}
			if (node$1.style.visibility !== "hidden" && current$1.hidePlaceholder) hidePlaceholders();
			scheduleFrame(paint$1);
		}
		/**
		* Queue a repaint for the coming frame.
		*
		* Scroll and resize fire far more often than frames; measuring inside the event
		* is what forced a synchronous layout per event. The queue collapses a burst
		* into one measurement.
		*/
		function onViewportChange$1() {
			if (node$1 === null || current$1 === null) return;
			scheduleFrame(paint$1);
		}
		/** Hide the composer placeholder (inline + via the card class for re-renders). */
		function hidePlaceholders() {
			asSelfWrite(() => hidePlaceholdersInner());
		}
		/** The actual placeholder hiding (wrapped as a self write by the caller). */
		function hidePlaceholdersInner() {
			document.querySelector(COMPOSER_CARD)?.classList.add(CARD_CLASS);
			for (const el of document.querySelectorAll(PLACEHOLDER)) {
				if (el.style.visibility === "hidden") continue;
				hiddenPlaceholders.push({
					el,
					prev: el.style.visibility
				});
				el.style.visibility = "hidden";
			}
		}
		/** Restore every placeholder this overlay hid. */
		function restorePlaceholders() {
			asSelfWrite(() => {
				document.querySelector(COMPOSER_CARD)?.classList.remove(CARD_CLASS);
				for (const { el, prev } of hiddenPlaceholders) el.style.visibility = prev;
				hiddenPlaceholders = [];
			});
		}
		/** Create the overlay style tag once. */
		function ensureStyle$3() {
			if (document.querySelector("style[data-plugin-css=\"dsh-ph-suggest\"]") !== null) return;
			const tag = document.createElement("style");
			tag.dataset.pluginCss = "dsh-ph-suggest";
			tag.textContent = [
				`.${CLASS}{position:fixed;z-index:2147482000;pointer-events:none;overflow:hidden;`,
				"white-space:pre-wrap;word-break:break-word;",
				"font-family:var(--dsh-ph-font-family,inherit);font-size:var(--dsh-ph-font-size,inherit);",
				"font-weight:var(--dsh-ph-font-weight,inherit);font-style:var(--dsh-ph-font-style,normal);",
				"letter-spacing:var(--dsh-ph-letter-spacing,normal);line-height:var(--dsh-ph-line-height,normal);}",
				`.${CLASS} .dsh-ph-suggest-text{color:var(--dsw-alias-label-caption,currentColor);opacity:1;}`,
				`.${CLASS}--pending .dsh-ph-suggest-text{opacity:1;font-style:inherit;}`,
				`[data-composer-card].${CARD_CLASS} [data-composer-placeholder],`,
				`[data-composer-card].${CARD_CLASS} [class*="placeholder"]{visibility:hidden !important;}`
			].join("");
			document.head.appendChild(tag);
		}
		/**
		* Install the overlay stylesheet. Called once from the plugin body so the
		* placeholder-hiding rule exists even before the first prediction.
		*/
		function installSuggestStyle() {
			ensureStyle$3();
			window.addEventListener("resize", () => {
				invalidateTypeStyle();
				onViewportChange$1();
			}, { passive: true });
			window.addEventListener("scroll", onViewportChange$1, {
				passive: true,
				capture: true
			});
		}
		subscribeOcclusionDirty(() => {
			scheduleFrame(paint$1);
		});
		subscribeTypeStyle(() => {
			scheduleFrame(paint$1);
		});
		registerSuggestionHider(hideSuggestion);
		/** Is a suggestion currently on screen? */
		function suggestionVisible() {
			return node$1 !== null;
		}
		/** Remove the suggestion overlay (idempotent). */
		function hideSuggestion() {
			stopTick$1();
			stopResizeWatch$1();
			paintedSignature$1 = "";
			current$1 = null;
			restorePlaceholders();
			if (node$1 !== null) {
				node$1.remove();
				node$1 = null;
			}
		}
		/** The editor's content box plus its line height, or null when unmeasurable. */
		function editorBox(host) {
			const rect = host.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return null;
			const style = window.getComputedStyle(host);
			const zoom = nodeZoom(host, 1);
			const pad = (side) => (Number.parseFloat(style.getPropertyValue(side)) || 0) * zoom;
			const fontSize = Number.parseFloat(style.fontSize) || 14;
			const rawLine = Number.parseFloat(style.lineHeight);
			const line = Number.isFinite(rawLine) && rawLine > 0 ? rawLine : fontSize * 1.5;
			return {
				left: rect.left + pad("padding-left"),
				top: rect.top + pad("padding-top"),
				width: Math.max(40, rect.width - pad("padding-left") - pad("padding-right")),
				height: Math.max(line * zoom, rect.height - pad("padding-top") - pad("padding-bottom")),
				line
			};
		}
		/**
		* Re-measure the host and rewrite the overlay's geometry and content.
		*
		* Everything positional is derived here and nowhere else, so a repaint after a
		* sidebar toggle, a window resize or a composer remount puts the ghost back
		* exactly on the editor's content box.
		* @returns whether the overlay was painted.
		*/
		function paint$1() {
			const painted = current$1;
			const el = node$1;
			if (painted === null || el === null) return false;
			if (editorText(painted.host).trim() !== "") {
				hideSuggestion();
				return false;
			}
			const box = editorBox(painted.host);
			if (box === null) {
				if (painted.host.getClientRects().length === 0) hideSuggestion();
				return false;
			}
			const style = composerTypeStyle(painted.host);
			const signature = [
				painted.text,
				painted.hint,
				painted.pending === true ? "1" : "0",
				round$1(box.left),
				round$1(box.top),
				round$1(box.width),
				round$1(box.height),
				round$1(box.line),
				style.fontFamily,
				style.fontWeight,
				style.fontStyle,
				style.letterSpacing,
				round$1(style.fontSize)
			].join("\0");
			sitBelowCover(el, box, painted.host);
			if (signature === paintedSignature$1) return true;
			if (el.style.visibility === "hidden") restorePlaceholders();
			else if (painted.hidePlaceholder) hidePlaceholders();
			el.classList.toggle(`${CLASS}--pending`, painted.pending === true);
			const textEl = document.createElement("span");
			textEl.className = "dsh-ph-suggest-text";
			textEl.textContent = painted.text;
			const maxLines = MAX_TEXT_LINES;
			textEl.style.display = "-webkit-box";
			textEl.style.webkitLineClamp = String(maxLines);
			textEl.style.webkitBoxOrient = "vertical";
			textEl.style.overflow = "hidden";
			const zoom = nodeZoom(el, 1);
			const typeScale = nodeZoom(painted.host, 1) / zoom;
			asSelfWrite(() => {
				el.textContent = "";
				el.append(textEl);
				applyTypeVariables(el, style, box.line * typeScale, typeScale);
				el.style.left = `${box.left / zoom}px`;
				el.style.top = `${box.top / zoom}px`;
				el.style.width = `${box.width / zoom}px`;
				el.style.lineHeight = `${box.line * typeScale}px`;
				el.style.height = `${box.height / zoom}px`;
			});
			const textHeight = textEl.getBoundingClientRect().height / zoom;
			asSelfWrite(() => {
				const height = Math.max(box.height / zoom, textHeight);
				el.style.height = `${height}px`;
			});
			paintedSignature$1 = signature;
			return true;
		}
		/** Signature component: sub-pixel churn must not count as a change. */
		function round$1(value) {
			return Math.round(value * 100) / 100;
		}
		/**
		* Show progress in the composer while a request is in flight.
		*
		* Waiting in silence is what makes a probabilistic feature feel broken: the
		* prediction can take a few seconds, and an empty composer shows nothing at all
		* until it lands. The pending line uses the same overlay (and the same
		* self-correcting geometry), so the real prediction simply replaces it.
		* @param host - the composer editor host to align against.
		* @param host2 - unused placeholder kept for symmetry with showSuggestion.
		* @returns whether the pending line is on screen.
		*/
		function showPending(text, host, options = {}) {
			if (text === "") return false;
			if (editorText(host).trim() !== "") return false;
			if (editorBox(host) === null) return false;
			claimComposer("suggestion");
			ensureStyle$3();
			const hidePlaceholder = options.hidePlaceholder !== false;
			if (hidePlaceholder) hidePlaceholders();
			if (node$1 === null) {
				node$1 = document.createElement("div");
				node$1.className = CLASS;
				node$1.setAttribute("aria-hidden", "true");
				document.body.appendChild(node$1);
			}
			current$1 = {
				text,
				hint: "",
				host,
				hidePlaceholder,
				pending: true
			};
			if (!paint$1()) {
				hideSuggestion();
				return false;
			}
			startTick$1();
			return true;
		}
		function showSuggestion(text, hint, host, options = {}) {
			if (text === "") {
				hideSuggestion();
				return false;
			}
			if (editorText(host).trim() !== "") {
				hideSuggestion();
				return false;
			}
			if (editorBox(host) === null) {
				hideSuggestion();
				return false;
			}
			claimComposer("suggestion");
			ensureStyle$3();
			const hidePlaceholder = options.hidePlaceholder !== false;
			if (hidePlaceholder) hidePlaceholders();
			if (node$1 === null) {
				node$1 = document.createElement("div");
				node$1.className = CLASS;
				node$1.setAttribute("aria-hidden", "true");
				document.body.appendChild(node$1);
			}
			current$1 = {
				text,
				hint,
				host,
				hidePlaceholder
			};
			startResizeWatch$1(host);
			if (!paint$1()) {
				hideSuggestion();
				return false;
			}
			startTick$1();
			return true;
		}
		//#endregion
		//#region src/client/panelComposer.tsx
		/**
		* The side-chat composer: the same prompt affordances as the main composer,
		* but on a panel-owned <textarea> instead of the shell's editor.
		*
		* Reused as-is: the history matcher (`browse.ts`), the completion matcher
		* (`completion.ts`), the host prediction bridge (`suggest.ts`) and the ghost
		* overlay (`suggestOverlay.ts`). Only the editor wiring differs — the shell
		* composer reads its caret through the DOM selection, this one owns its value.
		*
		* Keys: ↑/↓ browse (prefix search when the line is non-empty), Tab or → accept
		* (history suffix, model continuation, or the predicted prompt while empty),
		* Esc dismiss, Enter send, Shift+Enter newline.
		*
		* @module dsh-prompt-history/client/panelComposer
		*/
		/** Debounce before asking the host to predict. */
		const PREDICT_DELAY = 450;
		/** Shorter drafts are too ambiguous to continue usefully. */
		const AI_MIN_DRAFT$1 = 3;
		/** The side-chat composer entry. */
		function PromptComposer(props) {
			const { value, onChange, onSubmit, running, history, predictContext, placeholder } = props;
			const areaRef = (0, react.useRef)(null);
			const browseRef = (0, react.useRef)(RESET_BROWSE);
			const predictionRef = (0, react.useRef)(null);
			const dismissedRef = (0, react.useRef)(null);
			const timerRef = (0, react.useRef)(null);
			const abortRef = (0, react.useRef)(null);
			const [bridged, setBridged] = (0, react.useState)(() => getActiveBridge() !== null);
			/** The model's continuation for the current draft (null while unknown). */
			const [aiSuffix, setAiSuffix] = (0, react.useState)(null);
			const aiTimerRef = (0, react.useRef)(null);
			const aiAbortRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => subscribeBridge(() => {
				setBridged(getActiveBridge() !== null);
			}), []);
			/** The history suffix that would complete the current draft. */
			const historySuffix = (0, react.useMemo)(() => matchCompletion(value, history), [value, history]);
			/** What Tab accepts: history first (free and exact), then the model's tail. */
			const suffix = historySuffix ?? aiSuffix;
			const clearPrediction = (0, react.useCallback)(() => {
				if (timerRef.current !== null) {
					window.clearTimeout(timerRef.current);
					timerRef.current = null;
				}
				abortRef.current?.abort();
				abortRef.current = null;
				predictionRef.current = null;
				hideSuggestion();
			}, []);
			/** Drop a scheduled or in-flight continuation for the draft that just changed. */
			const clearContinuation = (0, react.useCallback)(() => {
				if (aiTimerRef.current !== null) {
					window.clearTimeout(aiTimerRef.current);
					aiTimerRef.current = null;
				}
				aiAbortRef.current?.abort();
				aiAbortRef.current = null;
				setAiSuffix(null);
			}, []);
			/** Ask the host for the next prompt and ghost it inside the empty field. */
			const requestPrediction = (0, react.useCallback)(() => {
				const area = areaRef.current;
				if (area === null) return;
				if (!getPrefs().contextSuggest || !getPrefs().sideChat) {
					clearPrediction();
					return;
				}
				if (value !== "" || running) {
					clearPrediction();
					return;
				}
				const bridge = getActiveBridge();
				if (bridge === null) return;
				const context = predictContext();
				if (context.trim() === "" || dismissedRef.current === context) {
					clearPrediction();
					return;
				}
				clearPrediction();
				const controller = new AbortController();
				abortRef.current = controller;
				timerRef.current = window.setTimeout(() => {
					timerRef.current = null;
					showPending(T("suggest.pending"), area, { hidePlaceholder: false });
					bridge.fetch(context, { signal: controller.signal }).then((text) => {
						if (controller.signal.aborted) return;
						if (text === "") {
							hideSuggestion();
							return;
						}
						predictionRef.current = text;
						showSuggestion(text, T("suggest.accept"), area, { hidePlaceholder: false });
					});
				}, PREDICT_DELAY);
			}, [
				clearPrediction,
				predictContext,
				running,
				value
			]);
			(0, react.useEffect)(() => {
				if (value !== "" || running) clearPrediction();
			}, [
				value,
				running,
				clearPrediction
			]);
			(0, react.useEffect)(() => {
				clearContinuation();
				if (value === "" || running || historySuffix !== null) return;
				if (!getPrefs().promptCompletion || !getPrefs().aiCompletion) return;
				if (!completionEligible(value) || value.trim().length < AI_MIN_DRAFT$1) return;
				const bridge = getActiveBridge();
				if (bridge === null) return;
				aiTimerRef.current = window.setTimeout(() => {
					aiTimerRef.current = null;
					const controller = new AbortController();
					aiAbortRef.current = controller;
					bridge.fetch(predictContext(), {
						draft: value,
						signal: controller.signal
					}).then((text) => {
						if (controller.signal.aborted || text === "") return;
						setAiSuffix(text);
					});
				}, PREDICT_DELAY);
			}, [
				value,
				running,
				historySuffix,
				predictContext,
				clearContinuation
			]);
			(0, react.useEffect)(() => {
				if (value === "" && !running) requestPrediction();
				return () => {};
			}, [
				predictContext,
				running,
				bridged
			]);
			(0, react.useEffect)(() => () => {
				clearPrediction();
				clearContinuation();
			}, [clearPrediction, clearContinuation]);
			(0, react.useEffect)(() => subscribePrefs(() => {
				if (value === "" && !running) requestPrediction();
			}), [
				requestPrediction,
				value,
				running
			]);
			/** Accept whatever hint is on screen. @returns whether something was accepted. */
			const accept = () => {
				const predicted = predictionRef.current;
				if (predicted !== null && suggestionVisible()) {
					clearPrediction();
					onChange(predicted);
					return true;
				}
				if (suffix !== null) {
					clearContinuation();
					onChange(value + suffix);
					return true;
				}
				return false;
			};
			const onKeyDown = (event) => {
				if (event.key === "ArrowUp" || event.key === "ArrowDown") {
					if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
					event.preventDefault();
					const delta = event.key === "ArrowUp" ? -1 : 1;
					const browse = browseRef.current;
					if (browse.index === -1) {
						if (delta === 1) return;
						const matches = prefixMatches(history, value);
						if (matches.length === 0) return;
						const index = matches[matches.length - 1] ?? 0;
						browseRef.current = {
							index,
							saved: value,
							lastSet: history[index] ?? "",
							prefix: value
						};
						onChange(history[index] ?? "");
						return;
					}
					const stepped = stepPrefix(history, browse, delta);
					if (stepped === null) {
						browseRef.current = RESET_BROWSE;
						onChange(browse.saved);
						return;
					}
					browseRef.current = stepped.state;
					onChange(stepped.text);
					return;
				}
				if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.code === "Space" || event.key === " ")) {
					event.preventDefault();
					dismissedRef.current = null;
					requestPrediction();
					return;
				}
				if (event.key === "Escape") {
					if (suggestionVisible()) {
						dismissedRef.current = predictContext();
						clearPrediction();
						return;
					}
					if (suffix !== null) return;
					return;
				}
				if ((event.key === "Tab" || event.key === "ArrowRight") && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
					if (accept()) event.preventDefault();
					return;
				}
				if (event.key === "Enter" && !event.shiftKey) {
					event.preventDefault();
					clearPrediction();
					clearContinuation();
					onSubmit();
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-panelComposer",
				children: [suffix !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-panelHint",
					children: [
						T("panel.hint"),
						"：",
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-panelHintText",
							children: suffix
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
					ref: areaRef,
					className: "dsh-ph-sidechat-input",
					rows: 2,
					value,
					placeholder,
					onChange: (event) => {
						onChange(event.target.value);
					},
					onKeyDown,
					onFocus: () => {
						if (value === "" && !running) requestPrediction();
					}
				})]
			});
		}
		//#endregion
		//#region src/client/guard.ts
		/**
		* File-looking tokens inside tool output: an absolute, home-relative or
		* dot-relative path ending in a short extension. Deliberately conservative —
		* a false positive here would nag the user about a file nobody touched.
		*/
		const PATH_PATTERN = /(?:^|[\s"'`(（[<=])((?:~|\.{1,2}|\/)[\w./@+-]*\.[A-Za-z0-9]{1,8})(?=[\s"'`),，。:：;\]}>]|$)/g;
		/** Extract the files a set of rows mentions. */
		function extractPaths(rows) {
			const found = /* @__PURE__ */ new Set();
			for (const row of rows) {
				PATH_PATTERN.lastIndex = 0;
				let match = PATH_PATTERN.exec(row.text);
				while (match !== null) {
					const path = match[1];
					if (path !== void 0 && path.length > 2) found.add(normalize(path));
					match = PATH_PATTERN.exec(row.text);
				}
			}
			return found;
		}
		/**
		* Normalize one path so the two sides compare equal: trailing sentence
		* punctuation is not part of the path.
		* @param path - raw token.
		* @returns the comparison form.
		*/
		function normalize(path) {
			return path.replace(/[.,;:]+$/, "");
		}
		/**
		* Files both sides touched.
		* @param left - one side's paths.
		* @param right - the other side's paths.
		* @returns the shared paths, sorted, capped by the caller when rendering.
		*/
		function overlaps(left, right) {
			const shared = [];
			const [small, large] = left.size <= right.size ? [left, right] : [right, left];
			for (const path of small) if (large.has(path)) shared.push(path);
			return shared.sort();
		}
		//#endregion
		//#region src/client/sideChat.tsx
		/**
		* Side chat (experimental): a second work thread inside the same workspace,
		* hosted as a right-sidebar tab so the main conversation keeps running.
		*
		* The shell owns the sidebar mechanics (docked pane, split, floating panel), so
		* this module only contributes a tab type and its body:
		*
		* 1. stage one registers the type through `ctx.sidebarRightTabs`;
		* 2. stage two registers the body under `sidebar.right.pane.tab`, keyed by the
		*    definition id;
		* 3. `openSideChat` opens (or reveals) a tab through `ctx.sidebarRight`.
		*
		* @module dsh-prompt-history/client/sideChat
		*/
		/** Tab type identity (the body slot and the title seat are keyed by it). */
		const SIDE_CHAT_ID = "dsh-prompt-history.side-chat";
		/** Kind discriminator passed to `openTab`. */
		const SIDE_CHAT_KIND = "side-chat";
		/** Root client context, captured once the sidebar services are available. */
		let serviceCtx = null;
		/** Read the thread snapshot (the list plus each thread's badges). */
		function useThreadSnapshot() {
			return (0, react.useSyncExternalStore)(threads.subscribe.bind(threads), threads.snapshot.bind(threads));
		}
		/** The sidebar tab chip: the title plus the aggregate badges. */
		function SideChatTitle() {
			useThreadSnapshot();
			const unread = threads.unreadTotal();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dsh-ph-sidechat-title",
				children: [
					T("sideChat.title"),
					unread > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ph-sidechat-badge",
						"aria-label": `${T("sideChat.unread")} ${unread}`,
						children: unread
					}),
					unread === 0 && threads.anyRunning() && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ph-sidechat-running",
						"aria-label": T("sideChat.running"),
						children: "⟳"
					})
				]
			});
		}
		/** Stable fallbacks so the body's hooks are unconditional. */
		const NO_ROWS = [];
		const EMPTY_ROWS = {
			getSnapshot: () => NO_ROWS,
			subscribe: () => () => {}
		};
		const EMPTY_RUNNING = {
			getSnapshot: () => false,
			subscribe: () => () => {}
		};
		/** One conversation row. */
		function Row({ row }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `dsh-ph-sidechat-row dsh-ph-sidechat-row--${row.role}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ph-sidechat-role",
					children: row.role
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ph-sidechat-text",
					children: row.text
				})]
			});
		}
		/** The tab body: thread strip, conversation area and composer. */
		function SideChatBody(props) {
			const snapshot = useThreadSnapshot();
			const list = snapshot.threads;
			const [activeId, setActiveId] = (0, react.useState)(null);
			const [draft, setDraft] = (0, react.useState)("");
			const active = list.find((thread) => thread.id === activeId) ?? list[list.length - 1] ?? null;
			const rowsObs = active === null ? EMPTY_ROWS : threads.rowsOf(active.sessionId);
			const runObs = active === null ? EMPTY_RUNNING : threads.runningOf(active.sessionId);
			const rows = (0, react.useSyncExternalStore)(rowsObs.subscribe.bind(rowsObs), rowsObs.getSnapshot.bind(rowsObs));
			const running = (0, react.useSyncExternalStore)(runObs.subscribe.bind(runObs), runObs.getSnapshot.bind(runObs));
			const logRef = (0, react.useRef)(null);
			const mainSessionId = props.sessionId ?? "";
			const mainRowsObs = mainSessionId === "" ? EMPTY_ROWS : threads.rowsOf(mainSessionId);
			const mainRunObs = mainSessionId === "" ? EMPTY_RUNNING : threads.runningOf(mainSessionId);
			const mainRows = (0, react.useSyncExternalStore)(mainRowsObs.subscribe.bind(mainRowsObs), mainRowsObs.getSnapshot.bind(mainRowsObs));
			const mainRunning = (0, react.useSyncExternalStore)(mainRunObs.subscribe.bind(mainRunObs), mainRunObs.getSnapshot.bind(mainRunObs));
			const anyThreadRunning = list.some((thread) => threads.stateOf(thread.id).running);
			const guardOn = getPrefs().writeGuard && getPrefs().sideChat;
			const history = (0, react.useMemo)(() => {
				const out = [];
				for (const row of rows) {
					if (row.role !== "user") continue;
					if (out[out.length - 1] !== row.text) out.push(row.text);
				}
				return out;
			}, [rows]);
			const predictContext = (0, react.useCallback)(() => rows.slice(-8).map((row) => `${row.role}: ${row.text}`).join("\n").slice(-6e3), [rows]);
			const startRef = (0, react.useRef)(() => {});
			(0, react.useEffect)(() => {
				return subscribeSideChatInsert((text) => {
					setDraft((previous) => previous === "" ? text : `${previous}\n\n${text}`);
					if (threads.list().length === 0) startRef.current("fork");
				});
			}, []);
			(0, react.useEffect)(() => {
				threads.setViewed(active?.id ?? null);
			}, [active?.id, snapshot]);
			(0, react.useEffect)(() => {
				const log = logRef.current;
				if (log !== null) log.scrollTop = log.scrollHeight;
			}, [rows.length, active?.id]);
			const sourceId = props.sessionId ?? "";
			const start = (origin) => {
				const label = origin === "fork" ? T("sideChat.origin.fork") : T("sideChat.origin.blank");
				threads.start(origin, sourceId, label).then((thread) => {
					if (thread !== null) setActiveId(thread.id);
				});
			};
			const baseline = active === null ? 0 : threads.stateOf(active.id).baseline;
			const ownRows = rows.slice(baseline);
			const guard = (0, react.useMemo)(() => {
				if (!guardOn || ownRows.length === 0 || mainRows.length === 0) return {
					parallel: false,
					clash: []
				};
				const clash = overlaps(extractPaths(ownRows.slice(-80)), extractPaths(mainRows.slice(-80)));
				return {
					parallel: mainRunning && anyThreadRunning,
					clash
				};
			}, [
				guardOn,
				ownRows,
				mainRows,
				mainRunning,
				anyThreadRunning
			]);
			startRef.current = start;
			/**
			* Hand this thread's conclusion back to the main composer: the last assistant
			* answer when there is one, otherwise the tail of the transcript (a thread can
			* still be mid-turn, and its tool output is often the useful part).
			*/
			const sendToMain = () => {
				const text = [...rows].reverse().find((row) => row.role === "assistant")?.text ?? rows.slice(-6).map((row) => `${row.role}: ${row.text}`).join("\n");
				if (text.trim() === "") return;
				if (insertIntoMain(quoteBlock(text))) flashCopied(null, T("sideChat.sentToMain"));
			};
			const submit = () => {
				if (draft.trim() === "") return;
				const text = draft;
				const target = active;
				setDraft("");
				if (target !== null) {
					threads.send(target, text);
					return;
				}
				threads.start("fork", sourceId, T("sideChat.origin.fork")).then((thread) => {
					if (thread !== null) {
						setActiveId(thread.id);
						threads.send(thread, text);
					}
				});
			};
			let info;
			try {
				info = props.useTabInfo?.();
			} catch {
				info = void 0;
			}
			const tabId = info?.tab?.id;
			const paneId = info?.panel?.id;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-sidechat",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-sidechat-head",
						children: [
							tabId !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-iconButton",
								title: T("sideChat.float"),
								onClick: () => {
									floatSideChatTab(tabId);
								},
								children: "⧉"
							}),
							paneId !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-iconButton",
								title: T("sideChat.split"),
								onClick: () => {
									splitSideChatTab(paneId);
								},
								children: "◫"
							}),
							paneId !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-iconButton",
								title: T("sideChat.dock"),
								onClick: () => {
									dockSideChatTab(paneId);
								},
								children: "⤓"
							}),
							rows.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-iconButton",
								title: T("sideChat.sendToMain"),
								onClick: sendToMain,
								children: "⇧"
							}),
							info?.tab?.actions?.close !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-iconButton",
								title: T("sideChat.closeTab"),
								onClick: () => {
									info?.tab?.actions?.close?.();
								},
								children: "✕"
							})
						]
					}),
					guardOn && (guard.clash.length > 0 || guard.parallel) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: guard.clash.length > 0 ? "dsh-ph-guard dsh-ph-guard--clash" : "dsh-ph-guard",
						children: guard.clash.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("sideChat.guardClash") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dsh-ph-guardList",
							children: guard.clash.slice(0, 4).map((path) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: path }, path))
						})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("sideChat.guardParallel") })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-sidechat-strip",
						children: [
							list.map((thread) => {
								const state = snapshot.states.get(thread.id);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: thread.id === active?.id ? "dsh-ph-sidechat-chip dsh-ph-sidechat-chip--on" : "dsh-ph-sidechat-chip",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "dsh-ph-sidechat-chipLabel",
										onClick: () => {
											setActiveId(thread.id);
										},
										children: [
											state?.running === true && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dsh-ph-sidechat-running",
												"aria-label": T("sideChat.running"),
												children: "⟳ "
											}),
											thread.title,
											state !== void 0 && state.unread > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dsh-ph-sidechat-badge",
												children: state.unread
											})
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dsh-ph-sidechat-chipClose",
										"aria-label": T("sideChat.close"),
										onClick: () => {
											threads.close(thread.id);
										},
										children: "×"
									})]
								}, thread.id);
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dsh-ph-sidechat-chip",
								onClick: () => {
									start("fork");
								},
								children: ["＋", T("sideChat.newFork")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dsh-ph-sidechat-chip",
								onClick: () => {
									start("blank");
								},
								children: ["＋", T("sideChat.newBlank")]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ph-sidechat-log",
						ref: logRef,
						children: active === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-ph-sidechat-empty",
							children: T("sideChat.empty")
						}) : rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-ph-sidechat-empty",
							children: T("sideChat.placeholder")
						}) : rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, { row }, `${row.key}:${row.text.length}`))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-sidechat-compose",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptComposer, {
							value: draft,
							onChange: setDraft,
							onSubmit: submit,
							running,
							history,
							predictContext,
							placeholder: T("sideChat.input")
						}), running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-button",
							onClick: () => {
								if (active !== null) threads.cancel(active);
							},
							children: T("sideChat.stop")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-button",
							onClick: submit,
							children: T("sideChat.send")
						})]
					})
				]
			});
		}
		/**
		* Register the side-chat tab type and body while the feature is enabled, and
		* withdraw both when it is switched off (no reload required).
		* @param ctx - client context with `sidebarRightTabs` and `slots` injected.
		* @returns disposer that withdraws the registration.
		*/
		function installSideChat(ctx) {
			const disposeType = ctx.effect(() => ctx.sidebarRightTabs.register({
				id: SIDE_CHAT_ID,
				kind: SIDE_CHAT_KIND,
				multiple: true,
				keepMounted: true,
				priority: "extension",
				title: () => T("sideChat.title"),
				guide: [{
					id: "open",
					order: 30,
					title: () => T("sideChat.title"),
					description: () => T("sideChat.guideDesc")
				}]
			}), "dsh-prompt-history: side-chat type");
			const disposeBody = ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
				name: "sidebar.right.pane.tab",
				key: SIDE_CHAT_ID,
				locale: NS
			}, SideChatBody)), "dsh-prompt-history: side-chat body");
			const disposeTitle = ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab.title", () => ctx.slots.register({
				name: "sidebar.right.pane.tab.title",
				key: SIDE_CHAT_ID,
				locale: NS
			}, SideChatTitle)), "dsh-prompt-history: side-chat title");
			return () => {
				disposeTitle();
				disposeBody();
				disposeType();
			};
		}
		/**
		* Bind the side chat to the sidebar services and follow the settings toggle.
		* @param ctx - a context that injects `sidebarRightTabs`, `sidebarRight` and `slots`.
		*/
		function bindSideChat(ctx) {
			serviceCtx = ctx;
			let dispose = null;
			const sync = () => {
				if (getPrefs().sideChat) {
					if (dispose === null) dispose = installSideChat(ctx);
				} else if (dispose !== null) {
					dispose();
					dispose = null;
				}
			};
			sync();
			ctx.effect(() => subscribePrefs(sync), "dsh-prompt-history: side-chat toggle");
		}
		/**
		* Open (or reveal) a side-chat tab.
		* @param thread - thread identity passed to the body as navigation params.
		*/
		function openSideChat(thread = "t1") {
			if (serviceCtx === null || !getPrefs().sideChat) return false;
			serviceCtx.sidebarRight.openTab(SIDE_CHAT_KIND, {
				params: { thread },
				preferNewPane: true,
				revealIfOpened: true
			});
			return true;
		}
		/**
		* Float the tab into its own panel (the shell owns the mechanics).
		* @param tabId - this tab's id from `useTabInfo`.
		*/
		function floatSideChatTab(tabId) {
			try {
				serviceCtx?.sidebarRight.float(tabId);
			} catch {}
		}
		/** Return a floating panel to the docked column. */
		function dockSideChatTab(paneId) {
			try {
				serviceCtx?.sidebarRight.dock(paneId);
			} catch {}
		}
		/**
		* Split the pane holding this tab and seed the new pane.
		* @param paneId - the containing pane from `useTabInfo`.
		*/
		function splitSideChatTab(paneId) {
			try {
				serviceCtx?.sidebarRight.split(paneId);
			} catch {}
		}
		//#endregion
		//#region src/client/bridge.ts
		/**
		* The bridge between the main conversation and the side chat.
		*
		* Two directions, one small registry each:
		*
		* - main → side: the selection toolbar (or any caller) hands text to the panel
		*   composer; the panel registers a listener when it is mounted, and anything
		*   sent while it is closed waits in a queue.
		* - side → main: the panel appends its conclusion to the main composer's draft
		*   through the inserter the composer entry registers for its session.
		*
		* @module dsh-prompt-history/client/bridge
		*/
		/** Format selection text as a plain markdown blockquote (the plugin's quote style). */
		function quoteBlock(text) {
			return `> ${text.replace(/\n/g, "\n> ")}`;
		}
		/** Registered by the main composer entry for its session. */
		let mainInserter = null;
		/**
		* Register the main composer's "append to draft" behaviour.
		* @param insert - receives the text; returns whether it landed.
		* @returns disposer that clears the registration when the same handler is current.
		*/
		function registerMainInserter(insert) {
			mainInserter = insert;
			return () => {
				if (mainInserter === insert) mainInserter = null;
			};
		}
		/**
		* Append text to the main composer draft.
		* @param text - already-formatted text (quote or plain).
		* @returns whether a main composer accepted it.
		*/
		function insertIntoMain(text) {
			return mainInserter === null ? false : mainInserter(text);
		}
		/** Side-chat composer listeners (the panel registers while mounted). */
		const panelListeners = /* @__PURE__ */ new Set();
		/** Text sent while the panel was closed. */
		const pending = [];
		/**
		* Send text to the side-chat composer, opening the panel first.
		*
		* Text is delivered to a mounted panel immediately, or queued until one mounts
		* (the panel drains the queue when it subscribes).
		* @param text - already-formatted text (typically a quote block).
		*/
		function sendToSideChat(text) {
			if (text.trim() === "") return;
			if (!openSideChat()) {
				flashCopied(null, T("sideChat.disabledHint"));
				return;
			}
			if (panelListeners.size === 0) {
				pending.push(text);
				return;
			}
			for (const listener of [...panelListeners]) try {
				listener(text);
			} catch {}
		}
		/**
		* Subscribe the panel composer to incoming text.
		* @param listener - receives text (queued text is flushed immediately).
		* @returns disposer removing the listener.
		*/
		function subscribeSideChatInsert(listener) {
			panelListeners.add(listener);
			for (const text of pending.splice(0)) try {
				listener(text);
			} catch {}
			return () => {
				panelListeners.delete(listener);
			};
		}
		//#endregion
		//#region src/client/useClipboard.ts
		/**
		* Clipboard behaviour for the composer: terminal-style right-click paste, the
		* two copy-on-select modes, the selection toolbar (复制 / 引用 / 侧聊追问), and
		* the quote that queues selected text as a note instead of writing it into the
		* draft (the note card above the composer owns it until the message is sent).
		*
		* Both halves install document-level capture listeners once; everything they
		* need at event time comes through the composer's live ref, so no listener is
		* ever re-registered for a draft or settings change.
		*
		* @module dsh-prompt-history/client/useClipboard
		*/
		/**
		* Other plugins' text-selection toolbars.
		*
		* `.dshq-actions` is the historical third-party quote bar. The official host
		* renders its registry-driven action surface as
		* `[data-text-interaction-surface]`, whose `aria-hidden` flips to `"false"` while
		* an interaction (e.g. message-quotes) is active; its action is a CSS-module
		* button, so a class check cannot see it.
		*/
		const FOREIGN_BAR = ".dshq-actions";
		const FOREIGN_SURFACE_ACTION = "[data-text-interaction-surface]:not([aria-hidden=\"true\"]) button";
		/**
		* Whether another plugin is showing a quote/text toolbar for this selection.
		* @returns true when a foreign toolbar is on screen.
		*/
		function foreignToolbarPresent() {
			if (document.querySelector(FOREIGN_BAR) !== null) return true;
			const action = document.querySelector(FOREIGN_SURFACE_ACTION);
			return action !== null && action.getClientRects().length > 0;
		}
		let foreignWatch = null;
		/** Stop watching for a foreign toolbar (idempotent). */
		function stopForeignWatch() {
			foreignWatch?.disconnect();
			foreignWatch = null;
		}
		/**
		* Hide our toolbar if another plugin's toolbar appears after ours.
		*
		* The official surface usually activates on the same `selectionchange`, but its
		* React commit and the plugin's own gesture dispatch can land a frame later; a
		* one-shot check at show time was the race this guard removes. The observer
		* lives only while our bar is on screen (it self-stops on the removal).
		*/
		function watchForeignToolbar() {
			if (foreignWatch !== null) return;
			foreignWatch = new MutationObserver(() => {
				if (!getPrefs().quoteYield || document.querySelector(".dsh-ph-toolbar") === null) {
					stopForeignWatch();
					return;
				}
				if (foreignToolbarPresent()) {
					stopForeignWatch();
					hideSelectionToolbar();
				}
			});
			foreignWatch.observe(document.body, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: [
					"aria-hidden",
					"class",
					"style",
					"hidden"
				]
			});
		}
		/**
		* Replay the whole clipboard into the composer through its own paste handler.
		*
		* `execCommand('paste')` is blocked on ordinary Chromium web content and
		* `readText()` only carries `text/plain`, which is why right-click used to drop
		* images and files. The async Clipboard API can read every type; rebuilding a
		* DataTransfer and dispatching a paste event hands the content to the composer
		* (image intake, file attachments, chip matching) exactly like Ctrl+V.
		* @param host - the composer editor host.
		* @returns whether a paste event was dispatched.
		*/
		async function pasteAllTypes(host) {
			if (typeof navigator.clipboard?.read !== "function") return false;
			let items;
			try {
				items = await navigator.clipboard.read();
			} catch {
				return false;
			}
			if (items.length === 0) return false;
			const data = new DataTransfer();
			for (const item of items) for (const type of item.types) {
				const blob = await item.getType(type).catch(() => null);
				if (blob === null) continue;
				if (type.startsWith("text/") || type === "text/uri-list") data.setData(type, await blob.text());
				else data.items.add(new File([blob], clipboardFileName(type), { type }));
			}
			if (data.types.length === 0) return false;
			host.dispatchEvent(new ClipboardEvent("paste", {
				clipboardData: data,
				bubbles: true,
				cancelable: true
			}));
			return true;
		}
		/**
		* File name for a pasted blob, derived from its MIME type.
		* @param type - the clipboard item's MIME type.
		* @returns a safe `paste.<ext>` name.
		*/
		function clipboardFileName(type) {
			const slash = type.indexOf("/");
			return `paste.${(slash < 0 ? "bin" : type.slice(slash + 1)).replace(/[^a-z0-9.+-]/gi, "") || "bin"}`;
		}
		/**
		* Install the composer's clipboard behaviour.
		* @param input - the composer's live ref.
		*/
		function useClipboard(input) {
			const { liveRef, sessionId } = input;
			(0, react.useEffect)(() => {
				const pasteInto = (host) => {
					focusEditor(host);
					if (document.execCommand("paste")) return;
					pasteClipboard(host);
				};
				const pasteClipboard = async (host) => {
					if (await pasteAllTypes(host)) return;
					const text = await navigator.clipboard.readText().catch(() => "");
					if (text === "") return;
					const sel = editorSelectionOffsets(host);
					const start = sel?.start ?? liveRef.current.draft.length;
					const end = sel?.end ?? start;
					const draft = liveRef.current.draft;
					const next = draft.slice(0, start) + text + draft.slice(end);
					liveRef.current.inputActions.setDraft?.(next);
					const caret = start + text.length;
					requestAnimationFrame(() => {
						setEditorCaret(host, caret);
					});
				};
				const onContextMenu = (e) => {
					const target = e.target;
					if (!isEditorTarget(target)) return;
					const live = liveRef.current;
					if (live.phase === "adjudicating" || live.phase === "submitting" || live.removed) return;
					if (!getPrefs().rightClickPaste) return;
					e.preventDefault();
					e.stopPropagation();
					const host = editorHost();
					if (host === null) return;
					focusEditor(host);
					pasteInto(host);
				};
				document.addEventListener("contextmenu", onContextMenu, true);
				return () => {
					document.removeEventListener("contextmenu", onContextMenu, true);
				};
			}, [liveRef]);
			(0, react.useEffect)(() => {
				let timer;
				let lastKey = "";
				let dragStartedInEditor = false;
				const selectionRect = () => {
					try {
						const sel = document.getSelection();
						if (sel !== null && !sel.isCollapsed && sel.rangeCount > 0) {
							const rect = sel.getRangeAt(0).getBoundingClientRect();
							if (rect.width > 0 || rect.height > 0) return rect;
						}
					} catch {}
					const host = editorHost();
					if (host !== null && document.activeElement === host) {
						const rect = host.getBoundingClientRect();
						if (rect.width > 0 || rect.height > 0) return rect;
					}
					return null;
				};
				const copyText = (text, key, focusHost) => {
					if (key === lastKey) return;
					lastKey = key;
					if (focusHost !== void 0 && document.activeElement !== focusHost) focusEditor(focusHost);
					let ok = false;
					try {
						ok = document.execCommand("copy");
					} catch {
						ok = false;
					}
					if (ok) {
						flashCopied(selectionRect());
						return;
					}
					if (text === "") return;
					navigator.clipboard.writeText(text).then(() => {
						flashCopied(selectionRect());
					}, (error) => {
						console.warn("[dsh-prompt-history] clipboard copy failed:", error);
					});
				};
				const copySelection = () => {
					const live = liveRef.current;
					if (live.phase === "adjudicating" || live.phase === "submitting" || live.removed) return;
					const host = editorHost();
					if (host !== null && (document.activeElement === host || dragStartedInEditor)) {
						const text = editorSelectedText(host);
						if (text !== "") {
							copyText(text, `ed:${text}`, host);
							return;
						}
					}
					const sel = document.getSelection();
					if (sel === null || sel.isCollapsed || sel.rangeCount === 0) return;
					const text = sel.toString();
					if (text === "") return;
					copyText(text, `doc:${text}`);
				};
				const onMouseDown = (e) => {
					if (e.button !== 0) return;
					dragStartedInEditor = isEditorTarget(e.target);
				};
				const quoteSelection = () => {
					const live = liveRef.current;
					if (live.phase === "adjudicating" || live.phase === "submitting" || live.removed) return;
					const host = editorHost();
					if (host === null) return;
					const sel = document.getSelection();
					if (sel !== null && sel.rangeCount > 0 && sel.anchorNode !== null && host.contains(sel.anchorNode)) return;
					const context = captureQuoteContext();
					if (context === null) return;
					const anchor = selectionAnchor();
					const rect = selectionRect();
					const apply = (comment, perItem) => {
						addQuoteEntry(sessionId, context.text, anchor, {
							fence: context.fence,
							comment,
							perItem
						});
						flashQuoteRow(context.row);
					};
					if (!getPrefs().quoteComment) {
						apply("", false);
						return;
					}
					showQuoteComposer(rect ?? new DOMRect(window.innerWidth / 2 - 180, window.innerHeight / 2, 0, 0), context.text, false).then((result) => {
						if (result === null) return;
						apply(result.comment, result.perItem);
					});
				};
				const onSelectionChange = () => {
					const live = liveRef.current;
					if (live.phase === "adjudicating" || live.phase === "submitting" || live.removed) {
						hideSelectionToolbar();
						return;
					}
					const mode = getPrefs().copyMode;
					const host = editorHost();
					const editorActive = host !== null && (document.activeElement === host || dragStartedInEditor) && editorSelectedText(host) !== "";
					const sel = document.getSelection();
					const domActive = sel !== null && !sel.isCollapsed;
					if (!editorActive && !domActive) {
						window.clearTimeout(timer);
						hideSelectionToolbar();
						return;
					}
					window.clearTimeout(timer);
					timer = window.setTimeout(() => {
						if (mode === "auto") copySelection();
						else {
							if (getPrefs().quoteYield && foreignToolbarPresent()) {
								hideSelectionToolbar();
								return;
							}
							const rect = selectionRect();
							if (rect !== null) {
								const askInSideChat = getPrefs().sideChat ? () => {
									const selection = document.getSelection();
									const text = selection !== null && !selection.isCollapsed ? selection.toString() : "";
									if (text.trim() === "") return;
									sendToSideChat(quoteBlock(text));
								} : void 0;
								showSelectionToolbar(rect, quoteSelection, askInSideChat);
								if (getPrefs().quoteYield) watchForeignToolbar();
							}
						}
					}, 150);
				};
				const onKeyDown = (e) => {
					if (e.key === "Escape") hideSelectionToolbar();
				};
				const onPointerDown = (e) => {
					if (e.target instanceof Element && e.target.closest(".dsh-ph-toolbar") !== null) return;
					hideSelectionToolbar();
				};
				const onScroll = () => {
					if (document.querySelector(".dsh-ph-toolbar") === null) return;
					hideSelectionToolbar();
				};
				document.addEventListener("selectionchange", onSelectionChange);
				document.addEventListener("mousedown", onMouseDown, true);
				document.addEventListener("keydown", onKeyDown, true);
				document.addEventListener("pointerdown", onPointerDown, true);
				document.addEventListener("scroll", onScroll, true);
				window.addEventListener("resize", hideSelectionToolbar);
				console.info("[dsh-prompt-history] copy modes active (toolbar/auto)");
				return () => {
					document.removeEventListener("selectionchange", onSelectionChange);
					document.removeEventListener("mousedown", onMouseDown, true);
					document.removeEventListener("keydown", onKeyDown, true);
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("scroll", onScroll, true);
					window.removeEventListener("resize", hideSelectionToolbar);
					window.clearTimeout(timer);
					hideSelectionToolbar();
				};
			}, [liveRef]);
		}
		//#endregion
		//#region src/client/historyRing.ts
		/** Storage key for the persisted ring. */
		const RING_KEY = "dsh-prompt-history.global";
		/**
		* Read the persisted ring.
		* @returns the stored prompts, oldest first (empty when unreadable).
		*/
		function loadRing() {
			try {
				const raw = localStorage.getItem(RING_KEY);
				if (raw === null) return [];
				const parsed = JSON.parse(raw);
				return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === "string") : [];
			} catch {
				return [];
			}
		}
		/**
		* Persist the ring, capped.
		* @param history - the full ring, oldest first.
		*/
		function saveRing(history) {
			try {
				localStorage.setItem(RING_KEY, JSON.stringify(history.slice(-200)));
			} catch {}
		}
		/**
		* Fold newly-arrived user messages into the history list.
		*
		* The history is the session's own message log, so every submit becomes
		* recallable as its node lands. Dedup is consecutive duplicates for the
		* per-session list, and "already anywhere in the ring" when the cross-session
		* ring is on (that list outlives the session, so a prompt may come back).
		*
		* A node that yields no prompt text is passed as null and stays unmarked, so it
		* is retried on the next update.
		* @param params - the message batch, the seen-seq set, the list, and the mode.
		* @returns whether anything was appended.
		*/
		function foldHistory(params) {
			const { messages, seen, history, globalOn } = params;
			let appended = false;
			for (const message of messages) {
				if (message === null) continue;
				if (seen.has(message.seq)) continue;
				seen.add(message.seq);
				if (message.text === null) continue;
				if (globalOn ? !history.includes(message.text) : history[history.length - 1] !== message.text) {
					history.push(message.text);
					appended = true;
				}
			}
			return appended;
		}
		//#endregion
		//#region src/client/useHistory.ts
		/**
		* The composer's prompt history: the append-only list built from the session's
		* own user messages, the cross-session ring when that setting is on, and the
		* per-session resets.
		*
		* The refs themselves stay with the composer (the key handlers and the
		* completion ghost read them at event time); this hook owns the effects that
		* fill and reset them.
		*
		* @module dsh-prompt-history/client/useHistory
		*/
		/**
		* Keep the history list fed and session-scoped.
		* @param input - session identity, the message batch, and the owned refs.
		*/
		function useHistory(input) {
			const { sessionId, rawNodes, historyRef, seenRef, browseRef, searchRef } = input;
			(0, react.useEffect)(() => {
				if (getPrefs().globalHistory && historyRef.current.length === 0) historyRef.current = loadRing();
			}, [historyRef]);
			(0, react.useEffect)(() => {
				if (!getPrefs().globalHistory) historyRef.current = [];
				seenRef.current = /* @__PURE__ */ new Set();
				browseRef.current = RESET_BROWSE;
				searchRef.current = null;
				hideSearchOverlay();
			}, [
				sessionId,
				historyRef,
				seenRef,
				browseRef,
				searchRef
			]);
			(0, react.useEffect)(() => {
				const seen = seenRef.current;
				let first = rawNodes.length;
				while (first > 0) {
					const seq = promptMessage(rawNodes[first - 1])?.seq;
					if (seq !== void 0 && seen.has(seq)) break;
					first -= 1;
				}
				if (first === rawNodes.length) return;
				const fresh = rawNodes.slice(first).map((node) => {
					const message = promptMessage(node);
					return message !== null && seen.has(message.seq) ? null : message;
				});
				const globalOn = getPrefs().globalHistory;
				foldHistory({
					messages: fresh,
					seen,
					history: historyRef.current,
					globalOn
				});
				if (globalOn) saveRing(historyRef.current);
			}, [
				rawNodes,
				historyRef,
				seenRef
			]);
		}
		//#endregion
		//#region src/client/useBrowse.ts
		/**
		* History browsing and reverse search, as key handlers.
		*
		* Two state machines and their keys:
		*
		* - ↑/↓ browse: a plain walk over the list (Down at the live line stays native),
		*   or a bash-style prefix search when the draft is non-empty; the bottom edge
		*   restores the pending line, and an edit ends the browse session.
		* - Ctrl+R reverse search: starts on the newest entry, prints feed the query,
		*   Backspace shortens it, Enter keeps the match, Escape restores the draft, and
		*   any other key exits the search while keeping the match.
		*
		* Each handler returns whether it consumed the event, so the composer keeps the
		* original key order (this module never reorders the caller's chain).
		*
		* @module dsh-prompt-history/client/useBrowse
		*/
		/**
		* Own history browsing and reverse search for one composer.
		* @param input - the live composer state and the three refs.
		* @returns the key handlers.
		*/
		function useBrowse(input) {
			const { liveRef, historyRef, browseRef, searchRef } = input;
			const recall = (0, react.useCallback)((index) => historyRef.current[index] ?? "", [historyRef]);
			return {
				handleCtrlR: (0, react.useCallback)((event) => {
					const active = searchRef.current;
					const history = historyRef.current;
					if (active !== null) {
						event.preventDefault();
						event.stopPropagation();
						const matches = containsMatches(history, active.query);
						const position = matches.indexOf(active.matchIndex);
						if (position > 0) {
							const matchIndex = matches[position - 1] ?? 0;
							searchRef.current = {
								...active,
								matchIndex
							};
							liveRef.current.inputActions.setDraft?.(recall(matchIndex));
							showSearchOverlay(active.query, recall(matchIndex));
						}
						return true;
					}
					if (history.length === 0) return false;
					event.preventDefault();
					event.stopPropagation();
					hideSelectionToolbar();
					const matchIndex = history.length - 1;
					searchRef.current = {
						preSearch: liveRef.current.draft,
						query: "",
						matchIndex
					};
					liveRef.current.inputActions.setDraft?.(recall(matchIndex));
					showSearchOverlay("", recall(matchIndex));
					return true;
				}, [
					historyRef,
					liveRef,
					recall,
					searchRef
				]),
				handleSearchKey: (0, react.useCallback)((event) => {
					const active = searchRef.current;
					if (active === null) return false;
					const history = historyRef.current;
					const setDraft = (text) => {
						liveRef.current.inputActions.setDraft?.(text);
					};
					if (event.key === "Enter" && !event.shiftKey) {
						event.preventDefault();
						event.stopPropagation();
						searchRef.current = null;
						hideSearchOverlay();
						return true;
					}
					if (event.key === "Escape") {
						event.preventDefault();
						event.stopPropagation();
						searchRef.current = null;
						hideSearchOverlay();
						setDraft(active.preSearch);
						return true;
					}
					if (event.key === "Backspace") {
						event.preventDefault();
						event.stopPropagation();
						const query = active.query.slice(0, -1);
						const matches = containsMatches(history, query);
						if (query === "") {
							const matchIndex = history.length - 1;
							searchRef.current = {
								...active,
								query,
								matchIndex
							};
							setDraft(recall(matchIndex));
							showSearchOverlay("", recall(matchIndex));
						} else if (matches.length > 0) {
							const matchIndex = matches[matches.length - 1] ?? 0;
							searchRef.current = {
								...active,
								query,
								matchIndex
							};
							setDraft(recall(matchIndex));
							showSearchOverlay(query, recall(matchIndex));
						} else {
							searchRef.current = {
								...active,
								query,
								matchIndex: -1
							};
							showSearchOverlay(query, "(无匹配)");
						}
						return true;
					}
					if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
						event.preventDefault();
						event.stopPropagation();
						const query = active.query + event.key;
						const matches = containsMatches(history, query);
						const matchIndex = matches.length > 0 ? matches[matches.length - 1] ?? 0 : -1;
						searchRef.current = {
							...active,
							query,
							matchIndex
						};
						if (matchIndex >= 0) {
							setDraft(recall(matchIndex));
							showSearchOverlay(query, recall(matchIndex));
						} else {
							setDraft(active.preSearch);
							showSearchOverlay(query, "(无匹配)");
						}
						return true;
					}
					searchRef.current = null;
					hideSearchOverlay();
					return true;
				}, [
					historyRef,
					liveRef,
					recall,
					searchRef
				]),
				handleArrow: (0, react.useCallback)((event) => {
					if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return false;
					if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
					const history = historyRef.current;
					if (history.length === 0) return false;
					const browse = browseRef.current;
					if (event.key === "ArrowDown" && browse.index === -1) return false;
					if (event.key === "ArrowUp" && browse.index === -1) {
						const host = editorHost();
						if (host !== null && caretOnFirstLine(host) === false) return false;
					}
					event.preventDefault();
					event.stopPropagation();
					const setDraft = (text) => {
						liveRef.current.inputActions.setDraft?.(text);
					};
					if (event.key === "ArrowUp") {
						if (browse.index === -1) {
							const draft = liveRef.current.draft;
							if (draft !== "") {
								const matches = prefixMatches(history, draft);
								if (matches.length === 0) return true;
								const index = matches[matches.length - 1] ?? 0;
								browseRef.current = {
									index,
									saved: draft,
									lastSet: recall(index),
									prefix: draft
								};
								setDraft(recall(index));
							} else {
								const index = history.length - 1;
								browseRef.current = {
									index,
									saved: "",
									lastSet: recall(index)
								};
								setDraft(recall(index));
							}
						} else if (browse.prefix !== void 0) {
							const matches = prefixMatches(history, browse.prefix);
							const position = matches.indexOf(browse.index);
							if (position > 0) {
								const index = matches[position - 1] ?? 0;
								browseRef.current = {
									...browse,
									index,
									lastSet: recall(index)
								};
								setDraft(recall(index));
							}
						} else {
							const index = Math.max(0, browse.index - 1);
							browseRef.current = {
								...browse,
								index,
								lastSet: recall(index)
							};
							setDraft(recall(index));
						}
						return true;
					}
					if (browse.prefix !== void 0) {
						const matches = prefixMatches(history, browse.prefix);
						const position = matches.indexOf(browse.index);
						if (position < matches.length - 1) {
							const index = matches[position + 1] ?? 0;
							browseRef.current = {
								...browse,
								index,
								lastSet: recall(index)
							};
							setDraft(recall(index));
						} else {
							browseRef.current = RESET_BROWSE;
							setDraft(browse.saved);
						}
					} else if (browse.index + 1 >= history.length) {
						browseRef.current = RESET_BROWSE;
						setDraft(browse.saved);
					} else {
						const index = browse.index + 1;
						browseRef.current = {
							...browse,
							index,
							lastSet: recall(index)
						};
						setDraft(recall(index));
					}
					return true;
				}, [
					browseRef,
					historyRef,
					liveRef,
					recall
				]),
				searching: (0, react.useCallback)(() => searchRef.current !== null, [searchRef])
			};
		}
		//#endregion
		//#region src/client/useComposerKeys.ts
		/**
		* The composer's key chain, in one place.
		*
		* Order is the contract here — each step exists because an earlier one must not
		* win: the prediction accepts Tab/→ from anywhere except another text field
		* (the caret wanders while reading a suggestion), then only composer-targeted
		* keys continue past the IME and `/`-menu guards, the manual predict shortcut
		* runs, reverse search owns its keys, the prediction and completion hints take
		* Escape/Tab/→, and the arrows fall through to history browsing last.
		*
		* The hooks are read through a ref updated every render, so the listener is
		* installed once and always sees the current controls.
		*
		* @module dsh-prompt-history/client/useComposerKeys
		*/
		/** The `/` and `@` menus render a listbox inside the card while open. */
		const OPEN_MENU$1 = "[role=\"listbox\"]";
		/**
		* Install the composer's key listener once.
		* @param input - the live ref and the three control sets.
		*/
		function useComposerKeys(input) {
			const { liveRef, historyRef } = input;
			const apiRef = (0, react.useRef)({
				live: liveRef.current,
				history: historyRef.current,
				suggestion: input.suggestion,
				completion: input.completion,
				browsing: input.browsing
			});
			apiRef.current = {
				live: liveRef.current,
				history: historyRef.current,
				suggestion: input.suggestion,
				completion: input.completion,
				browsing: input.browsing
			};
			(0, react.useEffect)(() => {
				const onKeyDown = (e) => {
					const { live, suggestion, completion, browsing } = apiRef.current;
					const target = e.target;
					if ((e.key === "Tab" || e.key === "ArrowRight") && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && suggestion.visible() && liveRef.current.draft === "") {
						const active = document.activeElement;
						if (!(active instanceof HTMLElement && active !== document.body && active.closest("[data-composer-card]") === null && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable))) {
							e.preventDefault();
							e.stopPropagation();
							suggestion.accept();
							return;
						}
					}
					if (!isEditorTarget(target)) return;
					const card = target.closest(COMPOSER_CARD);
					if (card === null) return;
					if (e.isComposing || e.keyCode === 229) return;
					if (card.querySelector(OPEN_MENU$1) !== null) return;
					if (live.phase === "adjudicating" || live.phase === "submitting" || live.removed) return;
					if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.code === "Space" || e.key === " ")) {
						if (live.draft !== "" || live.phase !== "plain" || live.removed) return;
						e.preventDefault();
						e.stopPropagation();
						suggestion.requestNow();
						return;
					}
					if (e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "r") {
						browsing.handleCtrlR(e);
						return;
					}
					if (browsing.handleSearchKey(e)) return;
					if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
						if (e.key === "Escape" && suggestion.visible()) {
							suggestion.dismiss();
							return;
						}
						if ((e.key === "Tab" || e.key === "ArrowRight") && live.draft === "" && suggestion.accept()) {
							e.preventDefault();
							e.stopPropagation();
							return;
						}
					}
					if (getPrefs().promptCompletion && !e.ctrlKey && !e.metaKey && !e.altKey) {
						if (e.key === "Escape" && completion.visible()) {
							completion.dismiss();
							return;
						}
						if ((e.key === "Tab" || e.key === "ArrowRight" && !e.shiftKey) && !e.shiftKey) {
							const suffix = completion.current();
							const host = editorHost();
							if (suffix !== null && suffix !== "" && host !== null) {
								e.preventDefault();
								e.stopPropagation();
								const actions = live.inputActions;
								let inserted = false;
								if (typeof actions.captureInsertion === "function" && typeof actions.insertText === "function") try {
									inserted = actions.insertText(suffix, actions.captureInsertion()) === true;
								} catch {
									inserted = false;
								}
								if (!inserted) {
									const full = live.draft + suffix;
									actions.setDraft?.(full);
									setEditorCaret(host, full.length);
								}
								completion.sync();
								return;
							}
						}
					}
					browsing.handleArrow(e);
				};
				document.addEventListener("keydown", onKeyDown, true);
				return () => {
					document.removeEventListener("keydown", onKeyDown, true);
				};
			}, [liveRef]);
		}
		//#endregion
		//#region src/client/EnhanceAction.tsx
		/**
		* Prompt enhancement in the composer.
		*
		* A ✨ button next to the composer actions rewrites the current draft into a
		* structured prompt through the host's own model (the same `promptSuggest`
		* bridge the prediction uses). The rewrite is never applied automatically: it
		* opens a compare panel, and only "应用" writes it back — with a one-click undo
		* for as long as the draft is still the rewrite.
		*
		* Every failure is local and non-destructive: the draft is only ever replaced
		* by an explicit click, and a failed call leaves it exactly as typed.
		*
		* @module dsh-prompt-history/client/EnhanceAction
		*/
		/** Longest draft the panel accepts; the host refuses longer ones too. */
		const MAX_INPUT = 12e3;
		/** Milliseconds the undo bar stays on screen. */
		const UNDO_MS = 2e4;
		const STYLE_ID$1 = "dsh-ph-enhance-style";
		/** Inject the panel's stylesheet once. */
		function ensureStyle$2() {
			if (document.getElementById(STYLE_ID$1) !== null) return;
			const tag = document.createElement("style");
			tag.id = STYLE_ID$1;
			tag.textContent = [
				".dsh-ph-enh-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;",
				"border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);",
				"font-size:14px;line-height:1;cursor:pointer;padding:0;transition:background .15s,color .15s;}",
				".dsh-ph-enh-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}",
				".dsh-ph-enh-btn:disabled{opacity:.4;cursor:default;}",
				".dsh-ph-enh-panel{position:fixed;z-index:2147483000;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;",
				"max-height:60vh;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;",
				"background:var(--dsw-alias-bg-layer-1);box-shadow:0 8px 28px rgba(0,0,0,.25);}",
				".dsh-ph-enh-head{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);}",
				".dsh-ph-enh-head span{flex:1;}",
				".dsh-ph-enh-close{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;}",
				".dsh-ph-enh-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;min-height:0;}",
				".dsh-ph-enh-col{display:flex;flex-direction:column;gap:4px;min-width:0;min-height:0;}",
				".dsh-ph-enh-col h4{margin:0;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary);text-transform:uppercase;}",
				".dsh-ph-enh-col pre{margin:0;overflow:auto;max-height:38vh;padding:8px;border-radius:8px;font-size:12px;line-height:1.6;",
				"white-space:pre-wrap;word-break:break-word;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);}",
				".dsh-ph-enh-foot{display:flex;align-items:center;gap:8px;}",
				".dsh-ph-enh-foot span{flex:1;font-size:12px;color:var(--dsw-alias-label-tertiary);}",
				".dsh-ph-enh-act{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);cursor:pointer;",
				"background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;}",
				".dsh-ph-enh-act:hover{background:var(--dsw-alias-bg-layer-2);}",
				".dsh-ph-enh-act--primary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-1);border-color:transparent;}",
				".dsh-ph-enh-undo{position:fixed;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:999px;",
				"border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);",
				"box-shadow:0 4px 16px rgba(0,0,0,.2);font-size:12px;color:var(--dsw-alias-label-secondary);}",
				".dsh-ph-enh-undo button{border:0;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;font-size:12px;text-decoration:underline;}"
			].join("");
			document.head.appendChild(tag);
		}
		/**
		* The ✨ button and its compare panel.
		* @param props - draft, phase, input actions and session id.
		* @returns the button, plus a portal panel while open.
		*/
		function EnhanceAction(props) {
			const prefs = (0, react.useSyncExternalStore)(subscribePrefs, getPrefs);
			const [bridge, setBridge] = (0, react.useState)(() => getActiveBridge());
			const [open, setOpen] = (0, react.useState)(false);
			const [busy, setBusy] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)(null);
			const [enhanced, setEnhanced] = (0, react.useState)("");
			const [undo, setUndo] = (0, react.useState)(null);
			const originalRef = (0, react.useRef)("");
			const requestRef = (0, react.useRef)(0);
			const anchorRef = (0, react.useRef)({
				bottom: 160,
				width: 720
			});
			(0, react.useEffect)(() => subscribeBridge(() => setBridge(getActiveBridge())), []);
			(0, react.useEffect)(() => {
				ensureStyle$2();
			}, []);
			(0, react.useEffect)(() => {
				if (!open && undo === null) return;
				const place = () => {
					const rect = document.querySelector("[data-composer-card]")?.getBoundingClientRect();
					anchorRef.current = {
						bottom: rect === void 0 ? 160 : Math.max(24, window.innerHeight - rect.top + 8),
						width: Math.min(760, Math.max(320, rect?.width ?? 720))
					};
				};
				place();
				window.addEventListener("resize", place);
				return () => {
					window.removeEventListener("resize", place);
				};
			}, [open, undo]);
			(0, react.useEffect)(() => {
				if (undo === null) return;
				if (props.draft !== undo.applied) {
					setUndo(null);
					return;
				}
				const timer = setTimeout(() => {
					setUndo(null);
				}, UNDO_MS);
				return () => {
					clearTimeout(timer);
				};
			}, [undo, props.draft]);
			(0, react.useEffect)(() => () => {
				requestRef.current += 1;
			}, [props.sessionId]);
			const usable = bridge !== null && prefs.promptEnhance;
			const tooLong = props.draft.length > MAX_INPUT;
			const canEnhance = usable && !busy && !tooLong && props.draft.trim() !== "" && props.phase !== "submitting" && props.phase !== "adjudicating";
			const run = (0, react.useCallback)(async () => {
				if (!canEnhance || bridge === null) return;
				const draft = props.draft;
				const ticket = requestRef.current + 1;
				requestRef.current = ticket;
				originalRef.current = draft;
				setFailure(null);
				setEnhanced("");
				setOpen(true);
				setBusy(true);
				let result = "";
				let sawFrame = false;
				try {
					for await (const chunk of bridge.enhanceStream(draft)) {
						if (requestRef.current !== ticket) return;
						sawFrame = true;
						result = chunk;
						if (chunk !== "") setEnhanced(chunk);
					}
				} catch {}
				if (requestRef.current !== ticket) return;
				if (!sawFrame) {
					result = await bridge.enhance(draft);
					if (requestRef.current !== ticket) return;
					if (result !== "") setEnhanced(result);
				}
				setBusy(false);
				if (result.trim() === "") {
					setEnhanced("");
					setFailure("failed");
					return;
				}
				setEnhanced(result);
			}, [
				bridge,
				canEnhance,
				props.draft
			]);
			const apply = (0, react.useCallback)(() => {
				if (enhanced === "") return;
				props.actions.setDraft?.(enhanced);
				setUndo({
					original: originalRef.current,
					applied: enhanced
				});
				setOpen(false);
			}, [enhanced, props.actions]);
			const undoNow = (0, react.useCallback)(() => {
				if (undo === null) return;
				props.actions.setDraft?.(undo.original);
				setUndo(null);
			}, [undo, props.actions]);
			const copy = (0, react.useCallback)(() => {
				if (enhanced === "") return;
				navigator.clipboard?.writeText(enhanced).catch(() => {});
			}, [enhanced]);
			const retry = (0, react.useCallback)(() => {
				run();
			}, [run]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onKey = (e) => {
					if (e.key === "Escape") {
						e.stopPropagation();
						setOpen(false);
					}
				};
				window.addEventListener("keydown", onKey, true);
				return () => {
					window.removeEventListener("keydown", onKey, true);
				};
			}, [open]);
			const failures = (0, react.useMemo)(() => ({
				empty: T("enhance.errEmpty"),
				failed: T("enhance.errFailed"),
				busy: T("enhance.errBusy"),
				"no-bridge": T("enhance.errBridge")
			}), []);
			if (!prefs.promptEnhance) return null;
			const button = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dsh-ph-enh-btn",
				title: tooLong ? T("enhance.tooLong") : T("enhance.title"),
				"aria-label": T("enhance.title"),
				disabled: !canEnhance,
				onClick: () => {
					run();
				},
				children: "✨"
			});
			const panel = open && typeof document !== "undefined" ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-enh-panel",
				style: {
					left: "50%",
					transform: "translateX(-50%)",
					bottom: anchorRef.current.bottom,
					width: anchorRef.current.width
				},
				role: "dialog",
				"aria-label": T("enhance.title"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-enh-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: busy ? T("enhance.working") : T("enhance.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-ph-enh-close",
						"aria-label": T("enhance.cancel"),
						onClick: () => {
							setOpen(false);
						},
						children: "×"
					})]
				}), busy && enhanced === "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ph-enh-foot",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("enhance.workingHint") })
				}) : failure !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-enh-foot",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: failures[failure] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-enh-act",
							onClick: () => {
								setOpen(false);
							},
							children: T("enhance.cancel")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-enh-act dsh-ph-enh-act--primary",
							onClick: retry,
							children: T("enhance.retry")
						})
					]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-enh-cols",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-enh-col",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: T("enhance.original") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", { children: originalRef.current })]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-enh-col",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: T("enhance.result") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", { children: enhanced })]
					})]
				}), busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ph-enh-foot",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("enhance.working") })
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-enh-foot",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("enhance.neverAutoApplied") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-enh-act",
							onClick: copy,
							children: T("enhance.copy")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-enh-act",
							onClick: () => {
								setOpen(false);
							},
							children: T("enhance.cancel")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-enh-act dsh-ph-enh-act--primary",
							onClick: apply,
							children: T("enhance.apply")
						})
					]
				})] })]
			}), document.body) : null;
			const undoBar = undo !== null && typeof document !== "undefined" ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-enh-undo",
				style: {
					left: "50%",
					transform: "translateX(-50%)",
					bottom: anchorRef.current.bottom + 8
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("enhance.applied") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: undoNow,
					children: T("enhance.undo")
				})]
			}), document.body) : null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				button,
				panel,
				undoBar
			] });
		}
		/** Longest accepted template body. */
		const BODY_MAX = 8e3;
		const STORAGE_KEY = "dsh-prompt-history.templates";
		/** Stored shape version; bump when the normalization rules change. */
		const STORE_VERSION = 1;
		/** Current list; replaced on every mutation (stable snapshot identity). */
		let items = [];
		/** Whether the starter set has been offered (persisted). */
		let seeded = false;
		const listeners = /* @__PURE__ */ new Set();
		/** Generate a collision-proof id without depending on crypto.randomUUID. */
		function newId() {
			return `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
		}
		/** Trim to a length the panel can render, or '' when the value is unusable. */
		function text(value, max) {
			if (typeof value !== "string") return "";
			const trimmed = value.trim();
			return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
		}
		/**
		* Normalize one stored entry, dropping anything that cannot render.
		* Ids are regenerated when missing so a hand-edited payload still loads.
		* @param raw - one unknown entry from storage.
		* @returns the template, or null when the entry carries no name and no body.
		*/
		function sanitize(raw) {
			if (raw === null || typeof raw !== "object") return null;
			const record = raw;
			const name = text(record.name, 40);
			const body = text(record.body, BODY_MAX);
			if (name === "" && body === "") return null;
			return {
				id: typeof record.id === "string" && record.id !== "" ? record.id : newId(),
				name: name === "" ? body.slice(0, 40) : name,
				body
			};
		}
		/**
		* Read the persisted library (any stored shape).
		* @returns the normalized templates, oldest first, capped.
		*/
		function load() {
			try {
				const raw = localStorage.getItem(STORAGE_KEY);
				if (raw === null) return {
					items: [],
					seeded: false
				};
				const parsed = JSON.parse(raw);
				if (parsed === null || typeof parsed !== "object") return {
					items: [],
					seeded: false
				};
				const record = parsed;
				const source = Array.isArray(parsed) ? parsed : Array.isArray(record.items) ? record.items : [];
				const out = [];
				for (const entry of source) {
					const template = sanitize(entry);
					if (template !== null) out.push(template);
					if (out.length >= 100) break;
				}
				return {
					items: out,
					seeded: record.seeded === true
				};
			} catch {
				return {
					items: [],
					seeded: false
				};
			}
		}
		/** Write the current list back. Failures are soft: memory stays authoritative. */
		function persist() {
			try {
				const payload = {
					version: STORE_VERSION,
					seeded,
					items
				};
				localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
			} catch {}
		}
		/** Announce a mutation to every subscriber (one faulty listener must not starve the rest). */
		function notify() {
			for (const fn of [...listeners]) try {
				fn();
			} catch {}
		}
		{
			const loaded = load();
			items = loaded.items;
			seeded = loaded.seeded;
		}
		/** The starter set offered on first run, localized through the plugin dictionary. */
		const SEEDS = [
			{
				name: "tpl.seedReview.name",
				body: "tpl.seedReview.body"
			},
			{
				name: "tpl.seedExplain.name",
				body: "tpl.seedExplain.body"
			},
			{
				name: "tpl.seedTests.name",
				body: "tpl.seedTests.body"
			},
			{
				name: "tpl.seedEdge.name",
				body: "tpl.seedEdge.body"
			},
			{
				name: "tpl.seedRefactor.name",
				body: "tpl.seedRefactor.body"
			}
		];
		/**
		* Write the starter templates once, on the first run of this build.
		*
		* Called from `apply()` after the translator is installed, so the seeds land in
		* the app's current language. Deleting them afterwards is permanent: `seeded`
		* is persisted alongside the list.
		*/
		function ensureSeeded() {
			if (seeded) return;
			seeded = true;
			const out = [...items];
			for (const seed of SEEDS) {
				if (out.length >= 100) break;
				const name = T(seed.name);
				const body = T(seed.body);
				if (name.startsWith("tpl.") || body.startsWith("tpl.")) continue;
				out.push({
					id: newId(),
					name: text(name, 40),
					body: text(body, BODY_MAX)
				});
			}
			items = out;
			persist();
			notify();
		}
		/** Current templates snapshot (stable until the next mutation). */
		function getTemplates() {
			return items;
		}
		/**
		* Subscribe to library mutations.
		* @param fn - called after every add/update/delete.
		* @returns the unsubscribe disposer.
		*/
		function subscribeTemplates(fn) {
			listeners.add(fn);
			return () => {
				listeners.delete(fn);
			};
		}
		/**
		* Create or update one template.
		*
		* `id === null` appends a new template; otherwise the entry with that id is
		* replaced in place, keeping its position in the list. Either way the caller's
		* strings are trimmed and length-capped before they are stored.
		*
		* @param id - the template to update, or null to create one.
		* @param name - the display name (falls back to the body's head when empty).
		* @param body - the text to insert.
		* @returns the stored template, or null when name and body are both empty.
		*/
		function saveTemplate(id, name, body) {
			const cleanName = text(name, 40);
			const cleanBody = text(body, BODY_MAX);
			if (cleanName === "" && cleanBody === "") return null;
			const next = {
				id: id === null || id === "" ? newId() : id,
				name: cleanName === "" ? cleanBody.slice(0, 40) : cleanName,
				body: cleanBody
			};
			if (id === null || id === "") {
				const out = [...items, next];
				items = out.length > 100 ? out.slice(out.length - 100) : out;
			} else {
				const index = items.findIndex((entry) => entry.id === id);
				if (index === -1) items = [...items, next];
				else {
					const out = [...items];
					out[index] = next;
					items = out;
				}
			}
			persist();
			notify();
			return next;
		}
		/**
		* Delete one template.
		* @param id - the template to drop; unknown ids are a no-op.
		*/
		function removeTemplate(id) {
			const index = items.findIndex((entry) => entry.id === id);
			if (index === -1) return;
			const out = [...items];
			out.splice(index, 1);
			items = out;
			persist();
			notify();
		}
		//#endregion
		//#region src/client/TemplatesAction.tsx
		/**
		* The prompt-template button and its floating panel.
		*
		* A 📋 button sits next to the ✨ enhancement action in the composer's input
		* slot. Clicking it opens a panel anchored to the button: the saved templates,
		* a filter, and one click to write a template's body into the composer at the
		* caret. New templates come from the current draft, so saving is "type it,
		* then keep it" rather than a separate editor.
		*
		* Insertion goes through the same host capability the prediction and the quote
		* marks use (`captureInsertion()` + `insertText()`), with `setDraft` as the
		* fallback for older hosts. Row mousedown is prevented so the composer keeps
		* focus and its caret: without that, clicking a row would collapse the
		* selection before the span is captured and every insertion would land at the
		* end of the draft.
		*
		* The panel carries `role="dialog"`, which is also how `occlusion.ts` learns to
		* make the plugin's own ghost overlays yield under it — the panel never has
		* prediction text bleeding across its rows.
		*
		* @module dsh-prompt-history/client/TemplatesAction
		*/
		const STYLE_ID = "dsh-ph-templates-style";
		/** Inject the panel's stylesheet once (theme tokens follow light/dark). */
		function ensureStyle$1() {
			if (document.getElementById(STYLE_ID) !== null) return;
			const tag = document.createElement("style");
			tag.id = STYLE_ID;
			tag.textContent = [
				".dsh-ph-tpl-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;",
				"border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);",
				"font-size:14px;line-height:1;cursor:pointer;padding:0;transition:background .15s,color .15s;}",
				".dsh-ph-tpl-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}",
				".dsh-ph-tpl-btn:disabled{opacity:.4;cursor:default;}",
				".dsh-ph-tpl-panel{position:fixed;z-index:2147483000;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;",
				"max-height:min(60vh,520px);padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;",
				"background:var(--dsw-alias-bg-layer-1);box-shadow:0 8px 28px rgba(0,0,0,.25);}",
				".dsh-ph-tpl-head{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);}",
				".dsh-ph-tpl-head span{flex:1;}",
				".dsh-ph-tpl-count{font-size:11px;font-weight:400;color:var(--dsw-alias-label-tertiary);}",
				".dsh-ph-tpl-close{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;}",
				".dsh-ph-tpl-filter{height:26px;box-sizing:border-box;padding:0 8px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);",
				"background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;}",
				".dsh-ph-tpl-list{flex:1 1 auto;min-height:0;overflow-y:auto;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px;}",
				".dsh-ph-tpl-row{display:flex;align-items:center;gap:6px;padding:5px 6px;border-radius:6px;cursor:pointer;}",
				".dsh-ph-tpl-row:hover,.dsh-ph-tpl-row--active{background:var(--dsw-alias-bg-layer-2);}",
				".dsh-ph-tpl-name{flex:1 1 auto;min-width:0;font-size:12.5px;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
				".dsh-ph-tpl-actions{display:flex;gap:2px;opacity:0;flex:0 0 auto;}",
				".dsh-ph-tpl-row:hover .dsh-ph-tpl-actions,.dsh-ph-tpl-row--active .dsh-ph-tpl-actions{opacity:1;}",
				".dsh-ph-tpl-icon{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;font-size:12px;line-height:1;padding:2px 4px;border-radius:4px;}",
				".dsh-ph-tpl-icon:hover{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);}",
				".dsh-ph-tpl-empty{margin:0;padding:8px 4px;font-size:12px;color:var(--dsw-alias-label-tertiary);}",
				".dsh-ph-tpl-foot{display:flex;gap:6px;align-items:center;border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px;}",
				".dsh-ph-tpl-foot span{flex:1;font-size:11px;color:var(--dsw-alias-label-tertiary);}",
				".dsh-ph-tpl-act{height:26px;padding:0 10px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);background:transparent;",
				"color:var(--dsw-alias-label-primary);font-size:12px;cursor:pointer;}",
				".dsh-ph-tpl-act:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);}",
				".dsh-ph-tpl-act:disabled{opacity:.4;cursor:default;}",
				".dsh-ph-tpl-act--primary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-1);border-color:transparent;}",
				".dsh-ph-tpl-edit{display:flex;flex-direction:column;gap:6px;min-height:0;}",
				".dsh-ph-tpl-input,.dsh-ph-tpl-body{width:100%;box-sizing:border-box;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);",
				"background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;padding:6px 8px;}",
				".dsh-ph-tpl-body{min-height:96px;resize:vertical;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;}",
				".dsh-ph-tpl-hint{font-size:11px;color:var(--dsw-alias-label-tertiary);}"
			].join("");
			document.head.appendChild(tag);
		}
		/**
		* Write a template body into the composer.
		*
		* Prefers the host's own insertion (keeps undo history and reference chips
		* intact); falls back to a draft write parked at the end for older hosts.
		*
		* `captured` is the span taken when the panel opened, while the composer still
		* owned the caret — the panel itself takes focus (so Enter edits the panel
		* instead of sending the message), which is exactly why the span has to be
		* snapshotted up front rather than read at click time.
		*
		* @param props - the composer facts captured by the caller.
		* @param body - the text to insert.
		* @param captured - the span snapshot, or null when none could be taken.
		* @returns whether anything was written.
		*/
		function insertBody(props, body, captured) {
			const host = editorHost();
			if (host === null) return false;
			const writer = props.actions;
			if (captured !== null && captured.draft === props.draft && typeof writer.insertText === "function") try {
				if (writer.insertText(body, captured.span) === true) {
					focusEditor(host);
					return true;
				}
			} catch {}
			focusEditor(host);
			if (typeof writer.captureInsertion === "function" && typeof writer.insertText === "function") try {
				if (writer.insertText(body, writer.captureInsertion()) === true) return true;
			} catch {}
			const next = props.draft === "" ? body : `${props.draft}\n\n${body}`;
			writer.setDraft?.(next);
			setEditorCaret(host, next.length);
			return true;
		}
		/**
		* The 📋 button and its panel.
		* @param props - draft, phase, composer actions and session id.
		* @returns the button, plus a portal panel while open.
		*/
		function TemplatesAction(props) {
			const prefs = (0, react.useSyncExternalStore)(subscribePrefs, getPrefs);
			const templates = (0, react.useSyncExternalStore)(subscribeTemplates, getTemplates);
			const [open, setOpen] = (0, react.useState)(false);
			const [query, setQuery] = (0, react.useState)("");
			const [active, setActive] = (0, react.useState)(0);
			const [editing, setEditing] = (0, react.useState)(null);
			const [confirming, setConfirming] = (0, react.useState)(null);
			const buttonRef = (0, react.useRef)(null);
			const panelRef = (0, react.useRef)(null);
			const filterRef = (0, react.useRef)(null);
			const spanRef = (0, react.useRef)(null);
			const [anchor, setAnchor] = (0, react.useState)({
				bottom: 140,
				right: 24
			});
			(0, react.useEffect)(() => {
				ensureStyle$1();
			}, []);
			(0, react.useEffect)(() => {
				setOpen(false);
				setEditing(null);
				setConfirming(null);
			}, [props.sessionId]);
			const filtered = (0, react.useMemo)(() => {
				const needle = query.trim().toLowerCase();
				if (needle === "") return templates;
				return templates.filter((entry) => `${entry.name}\n${entry.body}`.toLowerCase().includes(needle));
			}, [templates, query]);
			(0, react.useEffect)(() => {
				setActive((current) => filtered.length === 0 ? 0 : Math.min(current, filtered.length - 1));
			}, [filtered.length]);
			/** Anchor the panel above the button, right-aligned to it. */
			const place = (0, react.useCallback)(() => {
				const rect = buttonRef.current?.getBoundingClientRect();
				if (rect === void 0) return;
				const next = {
					bottom: Math.max(12, window.innerHeight - rect.top + 8),
					right: Math.max(12, window.innerWidth - rect.right)
				};
				setAnchor((current) => current.bottom === next.bottom && current.right === next.right ? current : next);
			}, []);
			/** Close the panel and hand focus back to the composer. */
			const close = (0, react.useCallback)(() => {
				setOpen(false);
				const host = editorHost();
				if (host !== null) focusEditor(host);
			}, []);
			(0, react.useEffect)(() => {
				if (!open) return;
				filterRef.current?.focus();
			}, [open]);
			(0, react.useEffect)(() => {
				if (!open) return;
				place();
				window.addEventListener("resize", place);
				return () => {
					window.removeEventListener("resize", place);
				};
			}, [open, place]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onKey = (event) => {
					if (event.key !== "Escape") return;
					event.stopPropagation();
					if (editing !== null) {
						setEditing(null);
						return;
					}
					if (confirming !== null) {
						setConfirming(null);
						return;
					}
					close();
				};
				const onPointerDown = (event) => {
					const target = event.target;
					if (!(target instanceof Node)) return;
					if (panelRef.current?.contains(target) === true) return;
					if (buttonRef.current?.contains(target) === true) return;
					setOpen(false);
				};
				window.addEventListener("keydown", onKey, true);
				window.addEventListener("pointerdown", onPointerDown, true);
				return () => {
					window.removeEventListener("keydown", onKey, true);
					window.removeEventListener("pointerdown", onPointerDown, true);
				};
			}, [
				open,
				editing,
				confirming,
				close
			]);
			const choose = (0, react.useCallback)((template) => {
				if (props.phase === "submitting" || props.phase === "adjudicating") return;
				if (insertBody(props, template.body, spanRef.current)) setOpen(false);
			}, [props]);
			const startNew = (0, react.useCallback)(() => {
				setEditing({
					id: null,
					name: "",
					body: props.draft
				});
				setConfirming(null);
			}, [props.draft]);
			const commit = (0, react.useCallback)(() => {
				if (editing === null) return;
				if (saveTemplate(editing.id, editing.name, editing.body) === null) return;
				setEditing(null);
			}, [editing]);
			const canInsert = props.phase !== "submitting" && props.phase !== "adjudicating";
			if (!prefs.promptTemplates) return null;
			const button = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				ref: buttonRef,
				type: "button",
				className: "dsh-ph-tpl-btn",
				title: T("tpl.title"),
				"aria-label": T("tpl.title"),
				"aria-expanded": open,
				disabled: !canInsert,
				onClick: () => {
					if (open) {
						setOpen(false);
						return;
					}
					const writer = props.actions;
					let span = null;
					try {
						span = typeof writer.captureInsertion === "function" ? writer.captureInsertion() : null;
					} catch {
						span = null;
					}
					spanRef.current = span === null ? null : {
						span,
						draft: props.draft
					};
					setOpen(true);
					setQuery("");
					setEditing(null);
					setConfirming(null);
				},
				children: "📋"
			});
			const list = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ul", {
				className: "dsh-ph-tpl-list",
				role: "list",
				children: [filtered.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
					className: "dsh-ph-tpl-empty",
					children: templates.length === 0 ? T("tpl.empty") : T("tpl.noMatch")
				}), filtered.map((template, index) => {
					const isConfirming = confirming === template.id;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: `dsh-ph-tpl-row${index === active ? " dsh-ph-tpl-row--active" : ""}`,
						onMouseDown: (event) => {
							event.preventDefault();
						},
						onMouseEnter: () => {
							setActive(index);
						},
						onClick: () => {
							if (!isConfirming) choose(template);
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-tpl-name",
							title: template.body,
							children: template.name
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-tpl-actions",
							children: isConfirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-tpl-icon",
								title: T("tpl.deleteConfirm"),
								"aria-label": T("tpl.deleteConfirm"),
								onClick: (event) => {
									event.stopPropagation();
									removeTemplate(template.id);
									setConfirming(null);
								},
								children: "✓"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-tpl-icon",
								title: T("tpl.cancel"),
								"aria-label": T("tpl.cancel"),
								onClick: (event) => {
									event.stopPropagation();
									setConfirming(null);
								},
								children: "↩"
							})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-tpl-icon",
								title: T("tpl.edit"),
								"aria-label": T("tpl.edit"),
								onClick: (event) => {
									event.stopPropagation();
									setEditing({
										id: template.id,
										name: template.name,
										body: template.body
									});
									setConfirming(null);
								},
								children: "✎"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-tpl-icon",
								title: T("tpl.delete"),
								"aria-label": T("tpl.delete"),
								onClick: (event) => {
									event.stopPropagation();
									setConfirming(template.id);
								},
								children: "✕"
							})] })
						})]
					}, template.id);
				})]
			});
			const editor = editing !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-tpl-edit",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						className: "dsh-ph-tpl-input",
						value: editing.name,
						maxLength: 40,
						placeholder: T("tpl.namePlaceholder"),
						"aria-label": T("tpl.namePlaceholder"),
						onChange: (event) => {
							setEditing({
								...editing,
								name: event.target.value
							});
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						className: "dsh-ph-tpl-body",
						value: editing.body,
						maxLength: BODY_MAX,
						placeholder: T("tpl.bodyPlaceholder"),
						"aria-label": T("tpl.bodyPlaceholder"),
						onChange: (event) => {
							setEditing({
								...editing,
								body: event.target.value
							});
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-tpl-foot",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("tpl.bodyHint") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-tpl-act",
								onClick: () => {
									setEditing(null);
								},
								children: T("tpl.cancel")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-ph-tpl-act dsh-ph-tpl-act--primary",
								onClick: commit,
								children: T("tpl.saveAction")
							})
						]
					})
				]
			}) : null;
			const panel = open && typeof document !== "undefined" ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: panelRef,
				className: "dsh-ph-tpl-panel",
				style: {
					bottom: anchor.bottom,
					right: anchor.right,
					width: 360,
					maxWidth: "calc(100vw - 24px)"
				},
				role: "dialog",
				"aria-label": T("tpl.title"),
				onKeyDown: (event) => {
					if (editing !== null) return;
					if (event.key === "ArrowDown") {
						event.preventDefault();
						setActive((current) => filtered.length === 0 ? 0 : (current + 1) % filtered.length);
					} else if (event.key === "ArrowUp") {
						event.preventDefault();
						setActive((current) => filtered.length === 0 ? 0 : (current - 1 + filtered.length) % filtered.length);
					} else if (event.key === "Enter") {
						const target = filtered[active];
						if (target !== void 0) {
							event.preventDefault();
							choose(target);
						}
					}
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ph-tpl-head",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("tpl.title") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ph-tpl-count",
							children: T("tpl.count").replace("{n}", String(filtered.length))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-tpl-close",
							"aria-label": T("tpl.close"),
							onClick: close,
							children: "×"
						})
					]
				}), editor ?? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: filterRef,
						className: "dsh-ph-tpl-filter",
						value: query,
						placeholder: T("tpl.filter"),
						"aria-label": T("tpl.filter"),
						onChange: (event) => {
							setQuery(event.target.value);
						}
					}),
					list,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ph-tpl-foot",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: T("tpl.saveHint") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-tpl-act dsh-ph-tpl-act--primary",
							disabled: props.draft.trim() === "" || !canInsert,
							title: props.draft.trim() === "" ? T("tpl.noDraft") : T("tpl.saveCurrent"),
							onClick: startNew,
							children: T("tpl.saveCurrent")
						})]
					})
				] })]
			}), document.body) : null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [button, panel] });
		}
		//#endregion
		//#region src/client/ghost.ts
		const GHOST_CLASS = "dsh-ph-ghost";
		let node = null;
		/** Create the overlay style tag once. */
		function ensureStyle() {
			if (document.querySelector("style[data-plugin-css=\"dsh-ph-ghost\"]") !== null) return;
			const tag = document.createElement("style");
			tag.dataset.pluginCss = "dsh-ph-ghost";
			tag.textContent = [
				`.${GHOST_CLASS}{position:fixed;z-index:2147482000;pointer-events:none;`,
				"white-space:pre;overflow:hidden;",
				"font-family:var(--dsh-ph-font-family,inherit);font-size:var(--dsh-ph-font-size,inherit);",
				"font-weight:var(--dsh-ph-font-weight,inherit);font-style:var(--dsh-ph-font-style,normal);",
				"letter-spacing:var(--dsh-ph-letter-spacing,normal);line-height:var(--dsh-ph-line-height,normal);",
				"color:var(--dsw-alias-label-caption,currentColor);opacity:1;}"
			].join("");
			document.head.appendChild(tag);
			window.addEventListener("resize", () => {
				invalidateTypeStyle();
				onViewportChange();
			}, { passive: true });
			window.addEventListener("scroll", onViewportChange, {
				passive: true,
				capture: true
			});
		}
		/** Remove the ghost (idempotent). */
		subscribeOcclusionDirty(() => {
			scheduleFrame(paint);
		});
		subscribeTypeStyle(() => {
			scheduleFrame(paint);
		});
		/** Remove the ghost overlay (idempotent). */
		function hideGhost() {
			stopTick();
			stopResizeWatch();
			paintedSignature = "";
			current = null;
			if (node !== null) {
				node.remove();
				node = null;
			}
		}
		/** Signature component: sub-pixel churn must not count as a change. */
		function round(value) {
			return Math.round(value * 100) / 100;
		}
		/** A caret box with a usable height, or null. */
		function usable(rect) {
			if (rect === void 0 || rect === null) return null;
			if (rect.height <= 0 && rect.width <= 0) return null;
			return rect;
		}
		/** Caret box inside a contenteditable host (collapsed selection, then fallback). */
		function editableCaretRect(host) {
			const sel = document.getSelection();
			if (sel === null || sel.rangeCount === 0) return null;
			const range = sel.getRangeAt(0);
			const anchor = sel.anchorNode;
			if (anchor === null || !(anchor === host || host.contains(anchor))) return null;
			const direct = usable(range.getBoundingClientRect());
			if (direct !== null && direct.height > 0) return direct;
			const rects = range.getClientRects();
			for (const rect of rects) {
				const hit = usable(rect);
				if (hit !== null && hit.height > 0) return hit;
			}
			const before = range.cloneRange();
			try {
				before.setStart(range.startContainer, Math.max(0, range.startOffset - 1));
				before.setEnd(range.startContainer, range.startOffset);
				const prev = usable(before.getBoundingClientRect());
				if (prev !== null && prev.height > 0) return prev;
			} catch {}
			return null;
		}
		/** Caret box inside a legacy textarea, via a hidden mirror of the text before it. */
		function textareaCaretRect(host) {
			const box = host.getBoundingClientRect();
			if (box.height <= 0) return null;
			const style = window.getComputedStyle(host);
			const mirror = document.createElement("div");
			const caret = document.createElement("span");
			mirror.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;white-space:pre-wrap;left:${box.left}px;top:${box.top}px;width:${box.width}px;font:${style.font};letter-spacing:${style.letterSpacing};padding:${style.padding};border:${style.borderWidth} solid transparent;box-sizing:${style.boxSizing};`;
			mirror.textContent = host.value.slice(0, host.selectionStart ?? 0);
			caret.textContent = "​";
			mirror.appendChild(caret);
			document.body.appendChild(mirror);
			const rect = usable(caret.getBoundingClientRect());
			mirror.remove();
			if (rect === null) return null;
			return rect;
		}
		/** What the ghost currently shows: the suffix and the host holding the caret. */
		let current = null;
		/** Self-healing tick: the composer moves whenever a sidebar opens or closes. */
		let tickTimer = null;
		/** Watches the host's size: a sidebar toggle resizes the column, not the window. */
		let resizeObserver = null;
		/** What the DOM currently shows; an unchanged paint is skipped (issue #13). */
		let paintedSignature = "";
		/** Width measured on the last real write: restacking needs it without re-reading. */
		let paintedWidth = 0;
		/** Start following the caret while the ghost is on screen. */
		function startTick() {
			if (tickTimer !== null) return;
			tickTimer = window.setInterval(() => {
				if (node === null || current === null) {
					stopTick();
					return;
				}
				if (!current.host.isConnected) {
					hideGhost();
					return;
				}
				scheduleFrame(paint);
			}, 1e3);
		}
		/** Stop following the caret. */
		function stopTick() {
			if (tickTimer !== null) {
				window.clearInterval(tickTimer);
				tickTimer = null;
			}
		}
		/** Observe the host's box so a column resize repaints in the same frame. */
		function startResizeWatch(host) {
			stopResizeWatch();
			if (typeof ResizeObserver !== "function") return;
			resizeObserver = new ResizeObserver(() => {
				scheduleFrame(paint);
			});
			resizeObserver.observe(host);
		}
		/** Stop watching the host. */
		function stopResizeWatch() {
			resizeObserver?.disconnect();
			resizeObserver = null;
		}
		/** Queue a repaint for the coming frame (scroll fires far more often than that). */
		function onViewportChange() {
			if (node === null || current === null) return;
			scheduleFrame(paint);
		}
		/**
		* Re-measure the caret and move the ghost onto it.
		*
		* The position is derived here and nowhere else, so a sidebar toggle or a window
		* resize puts the ghost back beside the caret instead of leaving it where the
		* composer used to be.
		* @returns whether the ghost was painted.
		*/
		function paint() {
			const shown = current;
			const el = node;
			if (shown === null || el === null) return false;
			const rect = caretRect(shown.host);
			if (rect === null) {
				if (shown.host.getClientRects().length === 0) hideGhost();
				return false;
			}
			const type = composerTypeStyle(shown.host);
			const line = editorLineHeight(shown.host) || rect.height;
			const top = rect.top - (line * nodeZoom(shown.host, 1) - rect.height) / 2;
			const signature = [
				shown.text,
				round(rect.right),
				round(top),
				round(line),
				round(rect.height),
				type.fontFamily,
				type.fontWeight,
				type.fontStyle,
				type.letterSpacing,
				round(type.fontSize)
			].join("\0");
			if (signature !== paintedSignature) {
				const zoom = nodeZoom(el, 1);
				const typeScale = nodeZoom(shown.host, 1) / zoom;
				asSelfWrite(() => {
					el.textContent = shown.text;
					applyTypeVariables(el, type, line * typeScale, typeScale);
					el.style.left = `${rect.right / zoom}px`;
					el.style.top = `${top / zoom}px`;
					el.style.height = `${line * typeScale}px`;
					el.style.lineHeight = `${line * typeScale}px`;
				});
				paintedWidth = el.getBoundingClientRect().width;
				paintedSignature = signature;
			}
			sitBelowCover(el, {
				left: rect.right,
				top,
				width: Math.max(1, paintedWidth),
				height: line
			}, shown.host);
			return true;
		}
		/** The caret box for the composer host, or null when it cannot be measured. */
		function caretRect(host) {
			if (host instanceof HTMLTextAreaElement) return textareaCaretRect(host);
			return editableCaretRect(host);
		}
		/** A prediction must let go of the composer when the completion ghost appears. */
		registerGhostHider(hideGhost);
		/**
		* Render `text` as a dim ghost right after the caret inside the composer.
		* @param text - the suffix to ghost.
		* @param host - the composer editor host holding the caret.
		* @returns whether the ghost is on screen.
		*/
		function showGhost(text, host) {
			if (text === "") {
				hideGhost();
				return false;
			}
			if (caretRect(host) === null) {
				hideGhost();
				return false;
			}
			claimComposer("ghost");
			ensureStyle();
			if (node === null) {
				node = document.createElement("div");
				node.className = GHOST_CLASS;
				node.setAttribute("aria-hidden", "true");
				document.body.appendChild(node);
			}
			current = {
				text,
				host
			};
			startResizeWatch(host);
			if (!paint()) {
				hideGhost();
				return false;
			}
			startTick();
			return true;
		}
		//#endregion
		//#region src/client/useCompletion.ts
		/**
		* Prompt completion for the composer: the ghosted suffix after the caret.
		*
		* Two sources, one overlay, strict precedence:
		*
		* 1. **History** — the draft is a prefix of a prompt the user already sent. Free
		*    and instant, so it always wins.
		* 2. **Model continuation** — nothing in history matches, so after a short pause
		*    the host is asked to finish the half-written message from the conversation.
		*    This is what makes typing a first clause useful: the model sees what the
		*    assistant just said and completes the sentence in the user's own register,
		*    instead of the feature being dead until a prompt is retyped verbatim.
		*
		* Rendering lives in ghost.ts; acceptance is wired up by InputHistory so the
		* feature can be toggled from Settings.
		*
		* @module dsh-prompt-history/client/useCompletion
		*/
		/** The `/` and `@` menus render a listbox inside the card while open. */
		const OPEN_MENU = "[role=\"listbox\"]";
		/** Quiet time after the last keystroke before asking the model. */
		const AI_DELAY_MS = 450;
		/** Shorter drafts are too ambiguous to continue usefully. */
		const AI_MIN_DRAFT = 3;
		/** Draft → suffix pairs remembered per session (oldest evicted). */
		const AI_CACHE_LIMIT = 40;
		/**
		* Remember one continuation, evicting the oldest beyond the cap.
		* @param cache - the per-session cache.
		* @param key - `${sessionId}:${draft}`.
		* @param value - the suffix the model produced.
		*/
		function remember(cache, key, value) {
			cache.delete(key);
			cache.set(key, value);
			while (cache.size > AI_CACHE_LIMIT) {
				const oldest = cache.keys().next().value;
				if (oldest === void 0) return;
				cache.delete(oldest);
			}
		}
		/**
		* Own the completion ghost for one composer.
		* @param input - live composer state, the history list, the draft and the session.
		* @returns the controls, plus the effects that keep the ghost in sync.
		*/
		function useCompletion(input) {
			const { liveRef, historyRef, sessionId } = input;
			const dismissedRef = (0, react.useRef)(null);
			/** The suffix currently painted, so Tab accepts what is on screen. */
			const shownRef = (0, react.useRef)(null);
			/** Model continuations, keyed `${sessionId}:${draft}`. */
			const cacheRef = (0, react.useRef)(/* @__PURE__ */ new Map());
			const timerRef = (0, react.useRef)(null);
			const abortRef = (0, react.useRef)(null);
			/** Draft an in-flight request belongs to (a newer draft retires it). */
			const pendingDraftRef = (0, react.useRef)(null);
			/** Drop any scheduled or in-flight model request. */
			const cancelAi = (0, react.useCallback)(() => {
				if (timerRef.current !== null) {
					window.clearTimeout(timerRef.current);
					timerRef.current = null;
				}
				abortRef.current?.abort();
				abortRef.current = null;
				pendingDraftRef.current = null;
			}, []);
			/** Paint (or clear) the ghost and remember what it shows. */
			const paint = (0, react.useCallback)((suffix, host) => {
				if (suffix === null || suffix === "") {
					shownRef.current = null;
					hideGhost();
					return;
				}
				shownRef.current = suffix;
				showGhost(suffix, host);
			}, []);
			/**
			* Everything the ghost needs, or null when it must not show at all.
			* @returns the host and the draft when a ghost is allowed.
			*/
			const gate = (0, react.useCallback)(() => {
				if (!getPrefs().promptCompletion) return null;
				const host = editorHost();
				if (host === null) return null;
				const card = document.querySelector(COMPOSER_CARD);
				if (card !== null && card.querySelector(OPEN_MENU) !== null) return null;
				const live = liveRef.current;
				if (live.phase === "adjudicating" || live.phase === "submitting" || live.removed) return null;
				const draft = live.draft;
				if (!completionEligible(draft)) return null;
				if (dismissedRef.current === draft) return null;
				const offsets = editorSelectionOffsets(host);
				if (offsets === null || offsets.start !== draft.length || offsets.end !== draft.length) return null;
				return {
					host,
					draft
				};
			}, [liveRef]);
			/**
			* Ask the model to finish `draft` after the quiet period.
			* @param draft - the draft the ghost is being computed for.
			*/
			const requestAi = (0, react.useCallback)((draft) => {
				if (!getPrefs().aiCompletion) return;
				if (draft.trim().length < AI_MIN_DRAFT) return;
				if (getActiveBridge() === null) return;
				if (pendingDraftRef.current === draft && (timerRef.current !== null || abortRef.current !== null)) return;
				cancelAi();
				pendingDraftRef.current = draft;
				timerRef.current = window.setTimeout(() => {
					timerRef.current = null;
					if (liveRef.current.draft !== draft) {
						pendingDraftRef.current = null;
						return;
					}
					let context = "";
					try {
						context = buildContext();
					} catch {
						pendingDraftRef.current = null;
						return;
					}
					const controller = new AbortController();
					abortRef.current = controller;
					getActiveBridge()?.fetch(context, {
						draft,
						signal: controller.signal
					}).then((suffix) => {
						if (abortRef.current === controller) abortRef.current = null;
						if (pendingDraftRef.current === draft) pendingDraftRef.current = null;
						if (!controller.signal.aborted || suffix !== "") remember(cacheRef.current, `${sessionId}:${draft}`, suffix);
						if (controller.signal.aborted) return;
						if (suffix === "") return;
						if (liveRef.current.draft !== draft) return;
						const allowed = gate();
						if (allowed === null || allowed.draft !== draft) return;
						paint(suffix, allowed.host);
					});
				}, AI_DELAY_MS);
			}, [
				cancelAi,
				gate,
				liveRef,
				paint,
				sessionId
			]);
			const sync = (0, react.useCallback)(() => {
				const allowed = gate();
				if (allowed === null) {
					cancelAi();
					if (shownRef.current !== null) {
						shownRef.current = null;
						hideGhost();
					}
					return;
				}
				const fromHistory = matchCompletion(allowed.draft, historyRef.current);
				if (fromHistory !== null) {
					cancelAi();
					paint(fromHistory, allowed.host);
					return;
				}
				const cached = cacheRef.current.get(`${sessionId}:${allowed.draft}`);
				if (cached !== void 0) {
					cancelAi();
					paint(cached === "" ? null : cached, allowed.host);
					return;
				}
				if (shownRef.current !== null) {
					shownRef.current = null;
					hideGhost();
				}
				requestAi(allowed.draft);
			}, [
				cancelAi,
				gate,
				historyRef,
				paint,
				requestAi,
				sessionId
			]);
			const visible = (0, react.useCallback)(() => {
				return document.querySelector(".dsh-ph-ghost") !== null;
			}, []);
			const current = (0, react.useCallback)(() => {
				return document.querySelector(".dsh-ph-ghost") === null ? null : shownRef.current;
			}, []);
			const dismiss = (0, react.useCallback)(() => {
				dismissedRef.current = liveRef.current.draft;
				cancelAi();
				shownRef.current = null;
				hideGhost();
			}, [cancelAi, liveRef]);
			(0, react.useEffect)(() => {
				dismissedRef.current = null;
			}, [input.draft]);
			(0, react.useEffect)(() => {
				cacheRef.current.clear();
				shownRef.current = null;
				dismissedRef.current = null;
				cancelAi();
				hideGhost();
			}, [sessionId, cancelAi]);
			(0, react.useEffect)(() => {
				const queued = () => {
					scheduleFrame(sync);
				};
				queued();
				document.addEventListener("selectionchange", queued);
				window.addEventListener("resize", queued);
				window.addEventListener("scroll", queued, true);
				return () => {
					document.removeEventListener("selectionchange", queued);
					window.removeEventListener("resize", queued);
					window.removeEventListener("scroll", queued, true);
					cancelAi();
					hideGhost();
				};
			}, [
				sync,
				input.draft,
				getPrefs().promptCompletion,
				cancelAi
			]);
			return {
				sync,
				visible,
				current,
				dismiss
			};
		}
		//#endregion
		//#region src/client/useSuggestion.ts
		/**
		* Next-prompt prediction orchestration for the composer.
		*
		* Everything about the prediction lives here: the cache keyed by session +
		* context, the dismissal per context, the debounce and the empty-context retry
		* loop, the pending line, and accepting the text into the editor. The composer
		* keeps only its key bindings and calls into this hook.
		*
		* Deliberately a hook, not a service: it reads the live draft/phase through the
		* ref the composer owns, so a listener registered once always sees current state
		* without re-registering.
		*
		* @module dsh-prompt-history/client/useSuggestion
		*/
		/** How long to wait for the composer frame before reading the transcript. */
		const SETTLE_MS = 300;
		/** Retries while the transcript is not readable yet (fresh session). */
		const EMPTY_CONTEXT_RETRIES = 20;
		/** Retry interval for an unreadable transcript. */
		const EMPTY_CONTEXT_INTERVAL_MS = 1200;
		/** Silent retries for an empty model answer per context. */
		const EMPTY_ANSWER_RETRIES = 2;
		/**
		* Own the prediction lifecycle for one composer.
		* @param input - session identity, live state, and the effect dependencies.
		* @returns the controls, plus the effects that trigger predictions.
		*/
		function useSuggestion(input) {
			const { liveRef } = input;
			/** Last prediction, keyed by session + context so it never crosses sessions. */
			const cachedRef = (0, react.useRef)(null);
			/** Context the user dismissed with Escape (suppressed until it changes). */
			const dismissedContextRef = (0, react.useRef)(null);
			const abortRef = (0, react.useRef)(null);
			const timerRef = (0, react.useRef)(null);
			/** One attempt chain at a time: overlapping triggers would cancel each other. */
			const pendingRef = (0, react.useRef)(false);
			/** Empty model answers already retried for the current context. */
			const emptyAnswersRef = (0, react.useRef)(0);
			/**
			* Resume the chain, but only while it waits on a transcript that is not
			* readable yet (a fresh session); null once a model call is on its way.
			*/
			const retryRef = (0, react.useRef)(null);
			/** The context that already went through a model call (asked at most once). */
			const askedContextRef = (0, react.useRef)(null);
			/** Stop any scheduled or in-flight prediction and drop the overlay. */
			const clear = (0, react.useCallback)(() => {
				if (timerRef.current !== null) {
					window.clearTimeout(timerRef.current);
					timerRef.current = null;
				}
				abortRef.current?.abort();
				abortRef.current = null;
				pendingRef.current = false;
				retryRef.current = null;
				askedContextRef.current = null;
				hideSuggestion();
			}, []);
			/** Predict the next prompt and ghost it in the empty composer. */
			const request = (0, react.useCallback)(() => {
				if (!getPrefs().contextSuggest) {
					clear();
					return;
				}
				const live = liveRef.current;
				if (live.draft !== "" || live.phase !== "plain" || live.removed) {
					clear();
					return;
				}
				if (pendingRef.current || suggestionVisible()) return;
				let current = "";
				try {
					current = buildContext();
				} catch {
					current = "";
				}
				if (current.trim() !== "" && askedContextRef.current === current) return;
				const bridge = getActiveBridge();
				if (bridge === null) return;
				const host = editorHost();
				if (host === null) return;
				pendingRef.current = true;
				const controller = new AbortController();
				abortRef.current = controller;
				let attempts = 0;
				const attempt = () => {
					timerRef.current = null;
					const now = liveRef.current;
					if (controller.signal.aborted || now.draft !== "" || now.phase !== "plain" || now.removed) {
						pendingRef.current = false;
						return;
					}
					let context = "";
					try {
						context = buildContext();
					} catch {
						pendingRef.current = false;
						return;
					}
					if (context.trim() === "") {
						hideSuggestion();
						attempts += 1;
						if (attempts < EMPTY_CONTEXT_RETRIES) {
							retryRef.current = attempt;
							timerRef.current = window.setTimeout(attempt, EMPTY_CONTEXT_INTERVAL_MS);
						} else pendingRef.current = false;
						return;
					}
					retryRef.current = null;
					if (dismissedContextRef.current === context) {
						pendingRef.current = false;
						return;
					}
					const key = `${input.sessionId}:${context.slice(-600)}`;
					if (cachedRef.current?.key !== key) emptyAnswersRef.current = 0;
					const cached = cachedRef.current;
					if (cached !== null && cached.key === key) {
						pendingRef.current = false;
						askedContextRef.current = context;
						if (cached.text !== "") showSuggestion(cached.text, T("suggest.accept"), host);
						return;
					}
					askedContextRef.current = context;
					showPending(T("suggest.pending"), host);
					bridge.fetch(context, { signal: controller.signal }).then((text) => {
						pendingRef.current = false;
						if (controller.signal.aborted) return;
						const latest = liveRef.current;
						if (latest.draft !== "" || latest.phase !== "plain" || latest.removed) return;
						if (text === "") {
							hideSuggestion();
							if (emptyAnswersRef.current < EMPTY_ANSWER_RETRIES) {
								emptyAnswersRef.current += 1;
								if (timerRef.current !== null) window.clearTimeout(timerRef.current);
								retryRef.current = attempt;
								timerRef.current = window.setTimeout(attempt, SETTLE_MS);
							}
							return;
						}
						emptyAnswersRef.current = 0;
						cachedRef.current = {
							key,
							text
						};
						showSuggestion(text, T("suggest.accept"), host);
					});
				};
				timerRef.current = window.setTimeout(attempt, SETTLE_MS);
			}, [
				clear,
				input.sessionId,
				liveRef
			]);
			/** Predict now, ignoring a dismissal. */
			const requestNow = (0, react.useCallback)(() => {
				dismissedContextRef.current = null;
				pendingRef.current = false;
				askedContextRef.current = null;
				hideSuggestion();
				request();
			}, [request]);
			/** A real prediction (not the pending line) is on screen. */
			const visible = (0, react.useCallback)(() => suggestionVisible() && cachedRef.current !== null, []);
			/** The user dismissed the current context. */
			const dismiss = (0, react.useCallback)(() => {
				try {
					dismissedContextRef.current = buildContext();
				} catch {
					dismissedContextRef.current = null;
				}
				clear();
			}, [clear]);
			/** Accept the visible prediction into the composer. */
			const accept = (0, react.useCallback)(() => {
				const predicted = cachedRef.current;
				if (predicted === null || predicted.text === "") return false;
				const host = editorHost();
				if (host === null) return false;
				const actions = liveRef.current.inputActions;
				focusEditor(host);
				let inserted = false;
				if (typeof actions.captureInsertion === "function" && typeof actions.insertText === "function") try {
					inserted = actions.insertText(predicted.text, actions.captureInsertion()) === true;
				} catch {
					inserted = false;
				}
				if (!inserted) {
					actions.setDraft?.(predicted.text);
					setEditorCaret(host, predicted.text.length);
				}
				clear();
				dismissedContextRef.current = null;
				return true;
			}, [clear, liveRef]);
			(0, react.useEffect)(() => {
				cachedRef.current = null;
				dismissedContextRef.current = null;
				emptyAnswersRef.current = 0;
				clear();
			}, [input.sessionId, clear]);
			(0, react.useEffect)(() => {
				const card = document.querySelector(COMPOSER_CARD);
				if (card === null) return;
				const onFocusIn = (event) => {
					if (!isEditorTarget(event.target)) return;
					request();
				};
				card.addEventListener("focusin", onFocusIn);
				const onEdit = () => {
					clear();
				};
				card.addEventListener("beforeinput", onEdit, true);
				card.addEventListener("input", onEdit, true);
				card.addEventListener("paste", onEdit, true);
				const scrollport = document.querySelector("[data-conversation-scroll]") ?? document.body;
				let settle = null;
				const observer = new MutationObserver(() => {
					retryRef.current?.();
					if (settle !== null) window.clearTimeout(settle);
					settle = window.setTimeout(() => {
						settle = null;
						request();
					}, SETTLE_MS);
				});
				observer.observe(scrollport, {
					childList: true,
					subtree: true,
					characterData: true
				});
				return () => {
					card.removeEventListener("focusin", onFocusIn);
					card.removeEventListener("beforeinput", onEdit, true);
					card.removeEventListener("input", onEdit, true);
					card.removeEventListener("paste", onEdit, true);
					if (settle !== null) window.clearTimeout(settle);
					observer.disconnect();
				};
			}, [request, clear]);
			(0, react.useEffect)(() => {
				if (input.draft !== "") {
					clear();
					return;
				}
				if (input.phase === "plain") request();
				else clear();
			}, [
				input.draft,
				input.phase,
				input.messagesLength,
				clear,
				request
			]);
			return {
				request,
				requestNow,
				clear,
				accept,
				visible,
				dismiss
			};
		}
		//#endregion
		//#region src/client/InputHistory.tsx
		/**
		* InputHistory: bash-like prompt history + right-click paste for the composer
		* (dsh-prompt-history). Renders nothing — it mounts capture-phase listeners on
		* the document while the session's composer card is live.
		*
		* Prompt history: Up recalls previously submitted prompts (newest first), Down
		* walks forward and restores the line that was being typed before browsing
		* began; editing the draft while browsing drops back to the live line. The '/'
		* and '@' suggestion menus keep their own arrow-key navigation: while the menu
		* (role=listbox inside the composer card) is open, the history listener
		* declines and the input trigger pipeline owns the keys.
		*
		* Right-click paste (terminal-style, like Linux): a right-click on the composer
		* textarea pastes the clipboard directly — no context menu. Chromium blocks a
		* programmatic paste, so the clipboard is read (every type) and replayed as a
		* paste event through the composer's own handler — image intake, files and
		* reference chips behave like Ctrl+V — with a text-only splice fallback when
		* clipboard-read is unavailable.
		*
		* Copy on select: any selection in the composer textarea (left-drag,
		* double-click, keyboard Shift+arrows, Ctrl+A) auto-copies once it stabilizes
		* — so select → right-click paste works end to end. Copy prefers the
		* composer's own handler (execCommand), with a navigator.clipboard fallback.
		*
		* History is fed from the conversation snapshot's user nodes (kind 'user' and
		* 'steering'), appended as they land — so everything submitted while the page
		* is open is recallable even after the session event window slides. Consecutive
		* duplicates collapse; on a session switch the window's in-window user messages
		* seed the list. Unlike a parallel storage ring, the history IS the session's
		* own message log: it stays consistent with the transcript, survives reloads
		* through the session itself, and needs no configuration or extra storage.
		*
		* Interception guards: composer textarea target only, no modifier keys
		* (Shift+Up still extends selection), no IME composition, machine not
		* adjudicating/submitting, session not removed.
		*/
		/** Pull the ordered node array out of whichever snapshot shape is present. */
		function rawNodesOf(snapshot) {
			const legacy = snapshot.legacy?.nodes;
			if (Array.isArray(legacy)) return legacy;
			const order = snapshot.order;
			const store = snapshot.nodes;
			if (Array.isArray(order) && store !== void 0 && typeof store.get === "function") return order.map((key) => store.get?.(key)).filter((n) => n !== null && n !== void 0);
			if (Array.isArray(snapshot.nodes)) return snapshot.nodes;
			return [];
		}
		/**
		* The composer history + right-click-paste entry.
		* @param props - framework standard kit (useInput/useSession/inputActions/sessionId).
		* @returns null (the entry is invisible chrome).
		*/
		function InputHistory(props) {
			const { useInput, useSession, inputActions, sessionId } = props;
			const useChat = props.useChat;
			const nodesHook = typeof useChat === "function" ? useChat : useSession;
			const sessionHook = useSession;
			const draft = useInput((s) => s.draft);
			const phase = useInput((s) => s.phase);
			const rawNodes = nodesHook?.((s) => rawNodesOf(s)) ?? [];
			const messagesLength = rawNodes.length;
			const removed = sessionHook?.((s) => s.removed) ?? false;
			/** Submitted prompt texts, oldest → newest (per session; append-only). */
			const historyRef = (0, react.useRef)([]);
			/** User-node seqs already folded into historyRef (append-once dedup). */
			const seenRef = (0, react.useRef)(/* @__PURE__ */ new Set());
			const browseRef = (0, react.useRef)(RESET_BROWSE);
			const searchRef = (0, react.useRef)(null);
			const liveRef = (0, react.useRef)({
				draft,
				phase,
				removed,
				inputActions
			});
			(0, react.useSyncExternalStore)(subscribePrefs, getPrefs);
			const suggestion = useSuggestion({
				sessionId,
				liveRef,
				draft,
				phase,
				messagesLength
			});
			const completion = useCompletion({
				sessionId,
				liveRef,
				historyRef,
				draft
			});
			useClipboard({
				liveRef,
				sessionId: sessionId?.toString()
			});
			const browsing = useBrowse({
				liveRef,
				historyRef,
				browseRef,
				searchRef
			});
			useHistory({
				sessionId,
				rawNodes,
				historyRef,
				seenRef,
				browseRef,
				searchRef
			});
			liveRef.current = {
				draft,
				phase,
				removed,
				inputActions
			};
			/** Draft the user dismissed the ghost on (Esc); cleared whenever it changes. */
			(0, react.useEffect)(() => registerMainInserter((text) => {
				const host = editorHost();
				if (host === null) return false;
				const live = liveRef.current;
				const next = live.draft === "" ? text : `${live.draft}\n\n${text}`;
				const actions = live.inputActions;
				if (typeof actions.captureInsertion === "function" && typeof actions.insertText === "function") try {
					if (actions.insertText(`${live.draft === "" ? "" : "\n\n"}${text}`, actions.captureInsertion()) === true) return true;
				} catch {}
				actions.setDraft?.(next);
				setEditorCaret(host, next.length);
				return true;
			}), []);
			(0, react.useEffect)(() => {
				const browse = browseRef.current;
				if (browse.index !== -1 && draft !== browse.lastSet) browseRef.current = RESET_BROWSE;
			}, [draft]);
			useComposerKeys({
				liveRef,
				historyRef,
				suggestion,
				completion,
				browsing
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(EnhanceAction, {
					draft,
					phase,
					actions: inputActions,
					sessionId: sessionId?.toString()
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TemplatesAction, {
					draft,
					phase,
					actions: inputActions,
					sessionId: sessionId?.toString()
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuoteOverlay, {
					sessionId: sessionId?.toString(),
					draft,
					phase,
					inputActions
				})
			] });
		}
		//#endregion
		//#region src/client/SettingsSection.tsx
		/**
		* The settings-page section for dsh-prompt-history: grouped toggles for the two
		* composer completion sources, the clipboard behaviors and the session
		* navigation helpers, plus a bridge status line so a broken host link is
		* visible without opening the console.
		*/
		/** Copy-mode options in display order (keys resolve through the locale seat). */
		const COPY_MODES = [{
			value: "toolbar",
			label: "copyMode.toolbar"
		}, {
			value: "auto",
			label: "copyMode.auto"
		}];
		/** Section entry: grouped preferences plus the prediction-bridge status. */
		function SettingsSection({ t }) {
			const prefs = (0, react.useSyncExternalStore)(subscribePrefs, getPrefs);
			const bridgeReady = (0, react.useSyncExternalStore)(subscribeBridge, () => getActiveBridge() !== null);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ph-settings",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h4", {
						className: "dsh-ph-title",
						children: [
							t("settings.title"),
							"（dsh-prompt-history v",
							PLUGIN_VERSION,
							"）"
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-group",
						children: t("settings.groupInput")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.contextSuggest,
							onChange: (e) => {
								setPref("contextSuggest", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("suggest.toggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.promptCompletion,
							onChange: (e) => {
								setPref("promptCompletion", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("completion.toggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.quoteComment,
							onChange: (e) => {
								setPref("quoteComment", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("quote.toggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.quoteYield,
							onChange: (e) => {
								setPref("quoteYield", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("quote.yieldToggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.promptEnhance,
							onChange: (e) => {
								setPref("promptEnhance", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("enhance.toggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.promptTemplates,
							onChange: (e) => {
								setPref("promptTemplates", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("tpl.toggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.aiCompletion,
							onChange: (e) => {
								setPref("aiCompletion", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("completion.aiToggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-group",
						children: t("settings.groupClipboard")
					}),
					COPY_MODES.map((mode) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "dsh-ph-copy-mode",
							checked: prefs.copyMode === mode.value,
							onChange: () => {
								setPref("copyMode", mode.value);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(mode.label) })]
					}, mode.value)),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.rightClickPaste,
							onChange: (e) => {
								setPref("rightClickPaste", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("paste.toggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-group",
						children: t("settings.groupNav")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.globalHistory,
							onChange: (e) => {
								setPref("globalHistory", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("history.global") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-group",
						children: t("sideChat.group")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.sideChat,
							onChange: (e) => {
								setPref("sideChat", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("sideChat.toggle") })]
					}),
					prefs.sideChat && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ph-row",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-ph-button",
							onClick: () => {
								openSideChat();
							},
							children: t("sideChat.open")
						})
					}),
					prefs.sideChat && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ph-row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.writeGuard,
							onChange: (e) => {
								setPref("writeGuard", e.target.checked);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("sideChat.guardToggle") })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-note",
						children: t("sideChat.note")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: "dsh-ph-note",
						children: [
							t("bridge.label"),
							"：",
							bridgeReady ? t("bridge.on") : t("bridge.off")
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-note",
						children: t("suggest.keys")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ph-note",
						children: t("settings.note")
					})
				]
			});
		}
		//#endregion
		//#region src/client/index.ts
		/** Required services: the slot registry, the locale service. */
		const inject = ["slots", "locale"];
		/** One-time style tag for the settings section (theme tokens adapt to light/dark). */
		const SETTINGS_CSS = [
			".dsh-ph-settings{padding:4px 2px;}",
			".dsh-ph-title{margin:0 0 10px;font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary);}",
			".dsh-ph-row{display:flex;align-items:flex-start;gap:8px;margin:8px 0;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-primary);cursor:pointer;}",
			".dsh-ph-row input{margin-top:3px;accent-color:var(--dsw-static-blue-900);}",
			".dsh-ph-note{margin:10px 0 0;font-size:12px;color:var(--dsw-alias-label-tertiary);}",
			".dsh-ph-group{margin:8px 0 4px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);}",
			".dsh-ph-button{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:4px 12px;font-size:12px;line-height:1.4;cursor:pointer;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}",
			".dsh-ph-button:hover{background:var(--dsw-alias-bg-layer-3);}",
			".dsh-ph-sidechat{display:flex;flex-direction:column;height:100%;min-height:0;gap:8px;padding:10px;}",
			".dsh-ph-sidechat-strip{display:flex;gap:6px;flex-wrap:wrap;flex:0 0 auto;}",
			".dsh-ph-sidechat-chip{border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:2px 10px;font-size:12px;cursor:pointer;background:transparent;color:var(--dsw-alias-label-secondary);}",
			".dsh-ph-sidechat-chip--on{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);}",
			".dsh-ph-sidechat-log{flex:1 1 auto;min-height:0;overflow-y:auto;border-radius:8px;border:1px dashed var(--dsw-alias-border-l1);padding:10px;}",
			".dsh-ph-sidechat-empty{margin:0;font-size:12px;color:var(--dsw-alias-label-tertiary);}",
			".dsh-ph-sidechat-chipLabel{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:0;}",
			".dsh-ph-sidechat-chipClose{border:0;background:transparent;color:inherit;cursor:pointer;opacity:.6;font-size:12px;padding:0 0 0 6px;}",
			".dsh-ph-sidechat-chipClose:hover{opacity:1;}",
			".dsh-ph-sidechat-row{display:flex;gap:8px;padding:6px 2px;border-bottom:1px solid var(--dsw-alias-border-l1);}",
			".dsh-ph-sidechat-row:last-child{border-bottom:0;}",
			".dsh-ph-sidechat-role{flex:0 0 62px;font-size:11px;text-transform:uppercase;letter-spacing:.03em;color:var(--dsw-alias-label-tertiary);}",
			".dsh-ph-sidechat-text{flex:1 1 auto;min-width:0;white-space:pre-wrap;word-break:break-word;font-size:12px;color:var(--dsw-alias-label-primary);}",
			".dsh-ph-sidechat-row--tool .dsh-ph-sidechat-text{color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;}",
			".dsh-ph-sidechat-row--user .dsh-ph-sidechat-text{color:var(--dsw-alias-label-primary);}",
			".dsh-ph-sidechat-compose{display:flex;gap:6px;align-items:flex-end;flex:0 0 auto;}",
			".dsh-ph-guard{flex:0 0 auto;border-radius:6px;padding:6px 8px;font-size:11px;line-height:1.5;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);}",
			".dsh-ph-guard--clash{background:color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);color:var(--dsw-alias-label-primary);}",
			".dsh-ph-guardList{margin:4px 0 0;padding-left:16px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;}",
			".dsh-ph-sidechat-head{display:flex;gap:4px;justify-content:flex-end;flex:0 0 auto;}",
			".dsh-ph-iconButton{border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;border-radius:4px;font-size:12px;line-height:1;padding:3px 6px;}",
			".dsh-ph-iconButton:hover{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);}",
			".dsh-ph-sidechat-title{display:inline-flex;align-items:center;gap:4px;}",
			".dsh-ph-sidechat-badge{display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:15px;padding:0 4px;border-radius:999px;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-2);font-size:10px;font-weight:600;line-height:1;}",
			".dsh-ph-sidechat-running{font-size:10px;opacity:.7;}",
			".dsh-ph-panelComposer{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-width:0;}",
			".dsh-ph-panelHint{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
			".dsh-ph-panelHintText{color:var(--dsw-alias-label-secondary);}",
			".dsh-ph-sidechat-input{flex:1 1 auto;min-width:0;resize:vertical;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);",
			"background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:12px system-ui,sans-serif;padding:6px 8px;}"
		].join("");
		/**
		* Client plugin body: register the dictionaries, the composer input-history
		* entry, and the settings section (locale-aware label). Declarations live in
		* other packages whose apply order is unconstrained — slots.inject waits on
		* each declaration and retires the contribution with this plugin's fiber.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			const style = document.createElement("style");
			style.dataset.pluginCss = "dsh-ph-settings";
			style.textContent = SETTINGS_CSS;
			document.head.appendChild(style);
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-prompt-history: dictionaries");
			setTranslator(ctx.locale.bind(NS));
			ensureSeeded();
			bindRootContext(ctx);
			bindQuoteNotes(ctx);
			installSuggestStyle();
			try {
				if (window.localStorage.getItem("dsh-prompt-history.testSeam") === "1") Reflect.set(window, "__dshPhTest", {
					showSuggestion,
					showPending,
					hideSuggestion,
					showGhost,
					hideGhost,
					suggestionVisible: () => document.querySelector(".dsh-ph-suggest") !== null,
					ghostVisible: () => document.querySelector(".dsh-ph-ghost") !== null
				});
			} catch {}
			ctx.inject([
				"sidebarRightTabs",
				"sidebarRight",
				"slots"
			], (sideCtx) => {
				bindSideChat(sideCtx);
			});
			ctx.inject(["remote"], (remoteCtx) => {
				mountContribution(remoteCtx).then((mounted) => {
					if (!mounted) return;
					setActiveBridge(createBridge(remoteCtx));
				});
			});
			ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
				name: "conversation.input.right",
				id: "dsh-prompt-history"
			}, InputHistory));
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "dsh-prompt-history",
				order: 60,
				locale: NS,
				label: () => T("settings.nav")
			}, SettingsSection));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map