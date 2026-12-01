window.__ModuleLoader__.load({
  id: "dsh-plugin-highlight-notes",
  factory: (require) => {
    const module = { exports: {} };
    (function (module, exports, require) {
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);

// src/client/AnnotationPill.tsx
var import_react2 = require("react");

// src/client/useNotes.ts
var import_react = require("react");
function useNotes(store) {
  const [snapshot, setSnapshot] = (0, import_react.useState)(() => store.getSnapshot());
  (0, import_react.useEffect)(() => {
    setSnapshot(store.getSnapshot());
    return store.subscribe(() => setSnapshot(store.getSnapshot()));
  }, [store]);
  return snapshot;
}

// src/client/AnnotationPill.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function AnnotationPill({ store, t, sessionId, inputActions, draft, phase, occurrences, openTab }) {
  const snapshot = useNotes(store);
  (0, import_react2.useEffect)(() => {
    store.bind(sessionId, { draft, phase, occurrences, actions: inputActions });
  }, [store, sessionId, draft, phase, occurrences, inputActions]);
  (0, import_react2.useEffect)(() => () => {
    store.leaveConversation();
  }, [store]);
  const count = snapshot.sessionId === sessionId ? snapshot.annotations.filter((annotation) => annotation.kind === "quote").length : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "button",
    {
      type: "button",
      className: "dsh-notes-pill",
      title: t("pill.tip"),
      onClick: openTab,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 20h5l2.5-2.5" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14.5 4.5l5 5L9 20H4v-5L14.5 4.5z" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("pill.label") }),
        count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-notes-pill-count", children: count })
      ]
    }
  );
}

// src/client/NotesList.tsx
var import_react3 = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/compose.ts
function composeRemainder(note, instruction, noteLabel) {
  const blocks = [];
  const trimmed = note.trim();
  if (trimmed !== "") blocks.push(`${noteLabel}${trimmed}`);
  if (instruction !== "") blocks.push(instruction);
  return blocks.join("\n");
}

// src/client/NotesList.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function PencilIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: "false", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 20h5l2.5-2.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M14.5 4.5l5 5L9 20H4v-5L14.5 4.5z" })
  ] });
}
function Chevron() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { viewBox: "0 0 10 6", width: "9", height: "6", "aria-hidden": true, focusable: "false", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M1 1l4 4 4-4", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function NotesList({ store, t }) {
  const snapshot = useNotes(store);
  const [filterOpen, setFilterOpen] = (0, import_react3.useState)(false);
  const [presetFor, setPresetFor] = (0, import_react3.useState)(null);
  const [overflowFor, setOverflowFor] = (0, import_react3.useState)(null);
  const [editing, setEditing] = (0, import_react3.useState)(null);
  const [failure, setFailure] = (0, import_react3.useState)(null);
  const failureTimer = (0, import_react3.useRef)(0);
  (0, import_react3.useEffect)(() => () => {
    window.clearTimeout(failureTimer.current);
  }, []);
  const presets = snapshot.presets ?? [
    { label: t("preset.explain"), prompt: t("preset.explainPrompt") },
    { label: t("preset.disagree"), prompt: t("preset.disagreePrompt") }
  ];
  const primaryPreset = presets[0];
  const quotes = snapshot.annotations.filter((annotation) => annotation.kind === "quote").length;
  const marks = snapshot.annotations.length - quotes;
  const visible = snapshot.annotations.filter((annotation) => snapshot.filter === "all" || annotation.kind === snapshot.filter);
  const unusable = [...snapshot.statuses.values()].some((status) => status === "lost" || status === "missing");
  const filterLabel = snapshot.filter === "mark" ? t("filter.mark") : snapshot.filter === "all" ? t("filter.all") : t("filter.quote");
  const filterItems = [
    { id: "quote", label: `${t("filter.quote")} (${quotes})` },
    { id: "mark", label: `${t("filter.mark")} (${marks})` },
    { id: "all", label: `${t("filter.all")} (${snapshot.annotations.length})` }
  ];
  const handOff = (annotation, instruction) => {
    const result = store.insertQuote(annotation.quote, composeRemainder(annotation.note, instruction, t("note.label")));
    if (result === "ok") return;
    window.clearTimeout(failureTimer.current);
    setFailure(result === "busy" ? t("notice.busy") : t("notice.failed"));
    failureTimer.current = window.setTimeout(() => {
      setFailure(null);
    }, 3200);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "dsh-notes-panel-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-notes-panel-title", children: t("panel.count", { count: visible.length }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        import_dsh_client_ui_primitives.Menu,
        {
          open: filterOpen,
          align: "start",
          compact: true,
          portal: true,
          listClassName: "dsh-notes-menu-surface",
          items: filterItems,
          selectedId: snapshot.filter,
          onSelect: (id) => {
            store.setFilter(id);
            setFilterOpen(false);
          },
          onClose: () => {
            setFilterOpen(false);
          },
          anchor: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              type: "button",
              className: "dsh-notes-trigger",
              "aria-haspopup": "menu",
              "aria-expanded": filterOpen,
              onClick: () => {
                setFilterOpen((open) => !open);
              },
              children: [
                filterLabel,
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Chevron, {})
              ]
            }
          )
        }
      ),
      unusable && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Tooltip, { label: t("panel.lostHint"), side: "bottom", align: "end", portal: true, maxWidth: 240, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "span",
        {
          className: "dsh-notes-hint-icon",
          role: "img",
          tabIndex: 0,
          "aria-label": t("panel.lostHint"),
          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconWarningOutlineRegular, { size: 14 })
        }
      ) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("ul", { className: "dsh-notes-list", children: [
      visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { className: "dsh-notes-empty", children: snapshot.annotations.length === 0 ? t("panel.empty") : snapshot.filter === "mark" ? t("panel.emptyMarks") : t("panel.empty") }),
      visible.map((annotation) => {
        const status = snapshot.statuses.get(annotation.id) ?? "missing";
        const overflowItems = [
          {
            id: "kind",
            label: annotation.kind === "quote" ? t("item.toMark") : t("item.toQuote")
          },
          { type: "separator", id: "sep" },
          { id: "delete", label: t("item.delete"), danger: true }
        ];
        const presetItems = presets.map((preset, index) => ({
          id: `p${index}`,
          label: preset.label
        }));
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "li",
          {
            className: "dsh-notes-item",
            "data-kind": annotation.kind,
            "data-active": snapshot.activeId === annotation.id ? "true" : void 0,
            tabIndex: 0,
            onClick: () => {
              store.setActive(annotation.id);
              store.reveal(annotation.id);
            },
            onKeyDown: (event) => {
              const keys = ["ArrowDown", "ArrowUp", "Enter", " "];
              if (!keys.includes(event.key)) return;
              event.preventDefault();
              if (event.key === "Enter" || event.key === " ") {
                store.setActive(annotation.id);
                store.reveal(annotation.id);
                return;
              }
              const rows = [...event.currentTarget.parentElement?.querySelectorAll(".dsh-notes-item") ?? []];
              const here = rows.indexOf(event.currentTarget);
              const next = rows[here + (event.key === "ArrowDown" ? 1 : -1)];
              if (next instanceof HTMLElement) next.focus();
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-notes-quote", "data-kind": annotation.kind, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.QuotePreview, { text: annotation.quote }) }),
              editing?.id === annotation.id ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "textarea",
                {
                  className: "dsh-notes-note-edit",
                  autoFocus: true,
                  value: editing.text,
                  placeholder: t("item.notePlaceholder"),
                  onClick: (event) => {
                    event.stopPropagation();
                  },
                  onChange: (event) => {
                    setEditing({ id: annotation.id, text: event.target.value });
                  },
                  onBlur: () => {
                    store.setNote(annotation.id, editing.text.trim());
                    setEditing(null);
                  },
                  onKeyDown: (event) => {
                    if (event.key === "Escape") {
                      event.stopPropagation();
                      setEditing(null);
                    }
                    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault();
                      store.setNote(annotation.id, editing.text.trim());
                      setEditing(null);
                    }
                  }
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-notes-note-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dsh-notes-icon-button",
                    "aria-label": t("item.editNote"),
                    title: t("item.editNote"),
                    onClick: (event) => {
                      event.stopPropagation();
                      setEditing({ id: annotation.id, text: annotation.note });
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(PencilIcon, {})
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-notes-note", "data-empty": annotation.note.trim() === "" ? "true" : void 0, children: annotation.note.trim() === "" ? t("item.notePlaceholder") : annotation.note })
              ] }),
              snapshot.diagnostics && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-notes-meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-notes-badge", "data-status": status, children: status }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: `@${annotation.start}` })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-notes-actions", children: [
                annotation.kind === "quote" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dsh-notes-action",
                    onClick: (event) => {
                      event.stopPropagation();
                      handOff(annotation, "");
                    },
                    children: t("item.add")
                  }
                ),
                annotation.kind === "quote" && primaryPreset !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dsh-notes-split", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dsh-notes-split-main",
                      onClick: (event) => {
                        event.stopPropagation();
                        if (primaryPreset !== void 0) handOff(annotation, primaryPreset.prompt);
                      },
                      children: primaryPreset?.label ?? t("item.explain")
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    import_dsh_client_ui_primitives.Menu,
                    {
                      className: "dsh-notes-split-slot",
                      open: presetFor === annotation.id,
                      align: "start",
                      compact: true,
                      portal: true,
                      listClassName: "dsh-notes-menu-surface",
                      items: presetItems,
                      onSelect: (id) => {
                        const preset = presets[Number(id.slice(1))];
                        if (preset !== void 0) handOff(annotation, preset.prompt);
                        setPresetFor(null);
                      },
                      onClose: () => {
                        setPresetFor(null);
                      },
                      anchor: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "dsh-notes-split-chevron",
                          "aria-label": t("item.morePresets"),
                          "aria-haspopup": "menu",
                          "aria-expanded": presetFor === annotation.id,
                          onClick: (event) => {
                            event.stopPropagation();
                            setPresetFor((current) => current === annotation.id ? null : annotation.id);
                          },
                          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutlineRegular, {})
                        }
                      )
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  import_dsh_client_ui_primitives.Menu,
                  {
                    className: "dsh-notes-more-slot",
                    open: overflowFor === annotation.id,
                    align: "end",
                    compact: true,
                    portal: true,
                    listClassName: "dsh-notes-menu-surface",
                    items: overflowItems,
                    onSelect: (id) => {
                      setOverflowFor(null);
                      if (id === "kind") store.toggleKind(annotation.id);
                      if (id === "delete") store.remove(annotation.id);
                    },
                    onClose: () => {
                      setOverflowFor(null);
                    },
                    anchor: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "dsh-notes-more",
                        "aria-label": t("item.more"),
                        "aria-haspopup": "menu",
                        "aria-expanded": overflowFor === annotation.id,
                        onClick: (event) => {
                          event.stopPropagation();
                          setOverflowFor((current) => current === annotation.id ? null : annotation.id);
                        },
                        children: "\u22EF"
                      }
                    )
                  }
                )
              ] })
            ]
          },
          annotation.id
        );
      })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("footer", { className: "dsh-notes-panel-foot", children: [
      snapshot.locating && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-notes-foot-note", role: "status", children: t("panel.locating") }),
      failure !== null && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-notes-foot-note", role: "status", children: failure }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-notes-foot-button",
          "data-on": snapshot.diagnostics ? "true" : void 0,
          onClick: () => {
            store.toggleDiagnostics();
          },
          children: t("panel.diagnostics")
        }
      )
    ] })
  ] });
}

// src/client/SelectionLayer.tsx
var import_react4 = require("react");
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/anchor.ts
var CONTEXT_CHARS = 32;
var MESSAGE_ATTRIBUTE = "data-chat-node-key";
var SEAT_ATTRIBUTE = "data-chat-flow-key";
function escapeValue(value) {
  return typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}
function seatSelector(flowKey) {
  return `[${SEAT_ATTRIBUTE}="${escapeValue(flowKey)}"]`;
}
function buildTextModel(root) {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const segments = [];
  let text = "";
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const value = node.nodeValue ?? "";
    const start = text.length;
    text += value;
    segments.push({ node, start, end: text.length });
  }
  return { text, segments };
}
function pointAt(model, offset) {
  const clamped = Math.max(0, Math.min(offset, model.text.length));
  for (const segment of model.segments) {
    if (clamped < segment.end) return { node: segment.node, offset: clamped - segment.start };
  }
  const last = model.segments.at(-1);
  if (last === void 0) return void 0;
  return { node: last.node, offset: (last.node.nodeValue ?? "").length };
}
function rangeOf(model, start, end) {
  const from = pointAt(model, start);
  const to = pointAt(model, end);
  if (from === void 0 || to === void 0) return void 0;
  const range = from.node.ownerDocument.createRange();
  range.setStart(from.node, from.offset);
  range.setEnd(to.node, to.offset);
  return range;
}
function describeSelection(message, range) {
  const model = buildTextModel(message);
  const probe = message.ownerDocument.createRange();
  probe.selectNodeContents(message);
  probe.setEnd(range.startContainer, range.startOffset);
  const start = probe.toString().length;
  const end = start + range.toString().length;
  if (end <= start) return void 0;
  return {
    start,
    end,
    quote: model.text.slice(start, end),
    prefix: model.text.slice(Math.max(0, start - CONTEXT_CHARS), start),
    suffix: model.text.slice(end, end + CONTEXT_CHARS)
  };
}
function commonPrefix(a, b) {
  let index = 0;
  while (index < a.length && index < b.length && a[index] === b[index]) index += 1;
  return index;
}
function commonSuffix(a, b) {
  let index = 0;
  while (index < a.length && index < b.length && a[a.length - 1 - index] === b[b.length - 1 - index]) index += 1;
  return index;
}
function resolveRange(text, quote, prefix, suffix, start) {
  const length = quote.length;
  if (length === 0) return null;
  if (text.slice(start, start + length) === quote) return { offset: start, status: "exact" };
  let best = -1;
  let bestScore = -1;
  let candidates = 0;
  for (let at = text.indexOf(quote); at !== -1; at = text.indexOf(quote, at + 1)) {
    candidates += 1;
    const before = text.slice(Math.max(0, at - prefix.length), at);
    const after = text.slice(at + length, at + length + suffix.length);
    const score = commonSuffix(prefix, before) + commonPrefix(suffix, after);
    if (score > bestScore) {
      bestScore = score;
      best = at;
    }
  }
  const maximum = prefix.length + suffix.length;
  if (best !== -1 && (candidates === 1 || maximum > 0 && bestScore >= Math.min(6, maximum))) {
    return { offset: best, status: "fuzzy" };
  }
  return null;
}
function locate(annotation, cache) {
  const message = resolveSeat(annotation);
  if (message === null) return { status: "missing" };
  const cacheKey = annotation.flowKey ?? annotation.nodeKey;
  let model = cache?.get(cacheKey);
  if (model === void 0) {
    model = buildTextModel(message);
    cache?.set(cacheKey, model);
  }
  const match = resolveRange(model.text, annotation.quote, annotation.prefix, annotation.suffix, annotation.start);
  if (match === null) return { status: "lost" };
  const range = rangeOf(model, match.offset, match.offset + annotation.quote.length);
  return range === void 0 ? { status: "lost" } : { status: match.status, range };
}
function owningMessage(node) {
  const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  if (element === null) return null;
  return element.closest(`[${SEAT_ATTRIBUTE}]`) ?? element.closest(`[${MESSAGE_ATTRIBUTE}]`);
}
function resolveSeat(annotation) {
  if (annotation.flowKey !== void 0) {
    const seat = document.querySelector(seatSelector(annotation.flowKey));
    if (seat !== null) return seat;
  }
  const candidates = document.querySelectorAll(`[${MESSAGE_ATTRIBUTE}="${escapeValue(annotation.nodeKey)}"]`);
  let fallback = null;
  for (const candidate of candidates) {
    fallback ??= candidate;
    if (buildTextModel(candidate).text.includes(annotation.quote)) return candidate;
  }
  return fallback;
}

// src/client/highlights.ts
var NAMES = {
  quote: "dsh-notes-quote",
  quoteActive: "dsh-notes-quote-active",
  mark: "dsh-notes-mark",
  markActive: "dsh-notes-mark-active"
};
function supported() {
  return typeof CSS !== "undefined" && CSS.highlights !== void 0;
}
function paint(quote, mark, quoteActive, markActive) {
  if (!supported()) return;
  for (const name2 of Object.values(NAMES)) CSS.highlights.delete(name2);
  if (quote.length > 0) CSS.highlights.set(NAMES.quote, new Highlight(...quote));
  if (mark.length > 0) CSS.highlights.set(NAMES.mark, new Highlight(...mark));
  if (quoteActive !== void 0) CSS.highlights.set(NAMES.quoteActive, new Highlight(quoteActive));
  if (markActive !== void 0) CSS.highlights.set(NAMES.markActive, new Highlight(markActive));
}
function clear() {
  if (!supported()) return;
  for (const name2 of Object.values(NAMES)) CSS.highlights.delete(name2);
}

// src/client/SelectionLayer.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function isOwn(target) {
  const element = target.nodeType === Node.ELEMENT_NODE ? target : target.parentElement;
  return element !== null && element.closest("[data-dsh-notes]") !== null;
}
function SelectionLayer({ store, t }) {
  const snapshot = useNotes(store);
  const [menu, setMenu] = (0, import_react4.useState)(null);
  const [composer, setComposer] = (0, import_react4.useState)(null);
  const [note, setNote] = (0, import_react4.useState)("");
  const textareaRef = (0, import_react4.useRef)(null);
  (0, import_react4.useEffect)(() => {
    if (composer !== null) textareaRef.current?.focus();
  }, [composer]);
  (0, import_react4.useEffect)(() => {
    const onContextMenu = (event) => {
      const selection = window.getSelection();
      if (selection === null || selection.isCollapsed || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      const message = owningMessage(range.startContainer);
      if (message === null) return;
      if (message.getAttribute("data-chat-flow-kind") !== "assistant-step") return;
      if (owningMessage(range.endContainer) !== message) return;
      event.preventDefault();
      const draft = describeSelection(message, range);
      if (draft === void 0) return;
      const flowKey = message.getAttribute("data-chat-flow-key") ?? "";
      setMenu({
        x: Math.min(event.clientX, window.innerWidth - 150),
        y: Math.min(event.clientY, window.innerHeight - 120),
        nodeKey: message.getAttribute("data-chat-node-key") ?? "",
        turn: (() => {
          const raw = message.closest("[data-chat-turn]")?.getAttribute("data-chat-turn");
          const value = raw === null || raw === void 0 ? Number.NaN : Number(raw);
          return Number.isSafeInteger(value) ? value : void 0;
        })(),
        flowKey,
        draft,
        overlapId: store.findOverlapping(flowKey, draft.start, draft.end)?.id
      });
    };
    const onPointerDown = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const inChrome = target.closest("[data-dsh-notes]") !== null;
      if (!inChrome) setComposer(null);
      const onRow = target.closest(".dsh-notes-item") !== null;
      const onControl = target.closest(
        '[data-dsh-notes] button, [data-dsh-notes] textarea, [data-dsh-notes] input, [role="menu"]'
      ) !== null;
      if (onRow || onControl) return;
      if (store.getSnapshot().activeId !== void 0) store.setActive(void 0);
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setComposer(null);
      if (store.getSnapshot().activeId !== void 0) store.setActive(void 0);
    };
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("mousedown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("mousedown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [store, t]);
  (0, import_react4.useEffect)(() => {
    setMenu(null);
    setComposer(null);
    setNote("");
  }, [snapshot.viewEpoch]);
  (0, import_react4.useEffect)(() => {
    if (!supported()) console.warn("dsh-plugin-highlight-notes: CSS Custom Highlight API unavailable");
  }, [store, t]);
  (0, import_react4.useEffect)(() => {
    let scheduled = 0;
    const observer = new MutationObserver((mutations) => {
      if (mutations.every((mutation) => isOwn(mutation.target))) return;
      if (scheduled !== 0) return;
      scheduled = requestAnimationFrame(() => {
        scheduled = 0;
        store.refresh();
      });
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      if (scheduled !== 0) cancelAnimationFrame(scheduled);
    };
  }, [store]);
  const menuItems = menu === null ? [] : menu.overlapId === void 0 ? [
    { id: "mark", label: t("menu.mark") },
    { id: "quote", label: t("menu.annotate") },
    { id: "copy", label: t("menu.copy") }
  ] : [
    { id: "unannotate", label: t("menu.unannotate") },
    { id: "copy", label: t("menu.copy") }
  ];
  const handleMenuSelect = (id) => {
    const opened = menu;
    setMenu(null);
    if (opened === null) return;
    if (id === "unannotate") {
      store.remove(opened.overlapId ?? "");
      window.getSelection()?.removeAllRanges();
      return;
    }
    if (id === "copy") {
      void navigator.clipboard?.writeText(opened.draft.quote);
      return;
    }
    if (id === "quote") {
      setComposer({ ...opened, left: opened.x, bottom: opened.y });
      setNote("");
      return;
    }
    store.add({
      id: crypto.randomUUID(),
      sessionId: snapshot.sessionId ?? "",
      kind: "mark",
      nodeKey: opened.nodeKey,
      flowKey: opened.flowKey,
      turn: opened.turn,
      start: opened.draft.start,
      end: opened.draft.end,
      quote: opened.draft.quote,
      prefix: opened.draft.prefix,
      suffix: opened.draft.suffix,
      note: "",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    window.getSelection()?.removeAllRanges();
  };
  const insertFromComposer = () => {
    const opened = composer;
    if (opened === null) return;
    store.insertQuote(opened.draft.quote, composeRemainder(note, "", t("note.label")));
    setComposer(null);
    setNote("");
    window.getSelection()?.removeAllRanges();
  };
  const saveAnnotation = () => {
    if (composer === null) return;
    store.add({
      id: crypto.randomUUID(),
      sessionId: snapshot.sessionId ?? "",
      kind: "quote",
      nodeKey: composer.nodeKey,
      flowKey: composer.flowKey,
      turn: composer.turn,
      start: composer.draft.start,
      end: composer.draft.end,
      quote: composer.draft.quote,
      prefix: composer.draft.prefix,
      suffix: composer.draft.suffix,
      note,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    setComposer(null);
    setNote("");
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      import_dsh_client_ui_primitives2.Menu,
      {
        open: menu !== null,
        portal: true,
        compact: true,
        align: "start",
        listClassName: "dsh-notes-menu-surface",
        items: menuItems,
        onSelect: handleMenuSelect,
        onClose: () => {
          setMenu(null);
        },
        anchorPoint: menu === null ? void 0 : { x: menu.x, y: menu.y },
        anchor: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "data-notes-anchor": "" })
      }
    ),
    composer !== null && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "div",
      {
        className: "dsh-notes-composer",
        "data-dsh-notes": "",
        style: {
          left: Math.min(composer.left, window.innerWidth - 320),
          top: Math.min(composer.bottom + 8, window.innerHeight - 160)
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "textarea",
            {
              ref: textareaRef,
              value: note,
              placeholder: t("composer.placeholder"),
              onChange: (event) => {
                setNote(event.target.value);
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-notes-composer-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                onClick: () => {
                  window.getSelection()?.removeAllRanges();
                  setComposer(null);
                  setNote("");
                },
                children: t("composer.cancel")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", onClick: insertFromComposer, children: t("composer.insert") }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", "data-primary": "true", onClick: saveAnnotation, children: t("composer.save") })
          ] })
        ]
      }
    )
  ] });
}

// src/client/SettingsSection.tsx
var import_react6 = require("react");

// src/client/SettingsPage.tsx
var import_react5 = require("react");
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime4 = require("react/jsx-runtime");
function hasStoredPresets(user) {
  return typeof user === "object" && user !== null && Object.hasOwn(user, "presets");
}
function SettingsPage({ form, t, diagnostics }) {
  const copy = (key) => t?.(key) ?? key;
  const [draft, setDraft] = (0, import_react5.useState)(null);
  const [copied, setCopied] = (0, import_react5.useState)(false);
  (0, import_react5.useEffect)(() => {
    if (form === void 0) return;
    const state2 = form.state;
    setDraft(hasStoredPresets(state2.user) ? state2.value?.presets ?? [] : null);
  }, [form?.state]);
  if (form === void 0) return null;
  const state = form.state;
  const commit = (next) => {
    setDraft(next);
    void form.mutate([{ op: "set", path: ["presets"], value: next }]);
  };
  const reset = () => {
    setDraft(null);
    void form.mutate([{ op: "unset", path: ["presets"] }]);
  };
  const edit = (index, field, value) => {
    setDraft(rows.map((preset, at) => at === index ? { ...preset, [field]: value } : preset));
  };
  const disabled = !state.writable || state.status === "loading";
  const builtIn = [
    { label: copy("preset.explain"), prompt: copy("preset.explainPrompt") },
    { label: copy("preset.disagree"), prompt: copy("preset.disagreePrompt") }
  ];
  const configured = hasStoredPresets(state.user);
  const rows = draft ?? (configured ? state.value?.presets ?? [] : builtIn);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-notes-settings", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h2", { className: "dsh-notes-settings-title", children: copy("nav") }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "dsh-notes-settings-intro", children: copy("settings.hint") }),
    rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "dsh-notes-settings-empty", children: copy("settings.empty") }),
    rows.map((preset, index) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-notes-preset", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "input",
        {
          className: "dsh-notes-input",
          value: preset.label,
          placeholder: copy("settings.label"),
          "aria-label": copy("settings.label"),
          disabled,
          onChange: (event) => {
            edit(index, "label", event.target.value);
          },
          onBlur: () => {
            commit(rows);
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "input",
        {
          className: "dsh-notes-input",
          value: preset.prompt,
          placeholder: copy("settings.prompt"),
          "aria-label": copy("settings.prompt"),
          disabled,
          onChange: (event) => {
            edit(index, "prompt", event.target.value);
          },
          onBlur: () => {
            commit(rows);
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-notes-settings-trash",
          "aria-label": copy("settings.remove"),
          title: copy("settings.remove"),
          disabled,
          onClick: () => {
            commit(rows.filter((_, at) => at !== index));
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives3.IconTrashOutlineRegular, {})
        }
      )
    ] }, index)),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-notes-settings-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        import_dsh_client_ui_primitives3.Button,
        {
          variant: "outline",
          size: "sm",
          icon: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives3.IconPlusOutlineRegular, {}),
          disabled,
          onClick: () => {
            commit([...rows, { label: "", prompt: "" }]);
          },
          children: copy("settings.add")
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        import_dsh_client_ui_primitives3.Button,
        {
          variant: "ghost",
          size: "sm",
          disabled: disabled || !configured,
          onClick: reset,
          children: copy("settings.reset")
        }
      ),
      diagnostics !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        import_dsh_client_ui_primitives3.Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => {
            void navigator.clipboard?.writeText(diagnostics()).then(
              () => {
                setCopied(true);
                window.setTimeout(() => {
                  setCopied(false);
                }, 2e3);
              },
              () => {
              }
            );
          },
          children: copied ? copy("settings.copied") : copy("settings.copyDiagnostics")
        }
      )
    ] })
  ] });
}

// src/client/SettingsSection.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function SettingsSection({ t, form, diagnostics }) {
  const [state, setState] = (0, import_react6.useState)(() => form.getSnapshot());
  (0, import_react6.useEffect)(() => {
    const sync = () => {
      setState(form.getSnapshot());
    };
    const unsubscribe = form.subscribe(sync);
    sync();
    return unsubscribe;
  }, [form]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    SettingsPage,
    {
      t,
      diagnostics,
      form: { state, mutate: (ops, revision) => form.mutate(ops, revision) }
    }
  );
}

// src/client/locales.ts
var zh = {
  "nav": "\u6279\u6CE8",
  "pill.label": "\u6279\u6CE8",
  "pill.tip": "\u6279\u6CE8\u8FD9\u6BB5\u56DE\u7B54\u91CC\u7684\u6587\u5B57",
  "panel.title": "\u6279\u6CE8",
  "panel.count": "\u5171 {count} \u6761",
  "panel.empty": "\u8FD8\u6CA1\u6709\u6279\u6CE8\u3002\u9009\u4E2D\u56DE\u7B54\u91CC\u7684\u6587\u5B57\uFF0C\u53F3\u952E\u9009\u300C\u6279\u6CE8\u300D\u3002",
  "panel.lostHint": "\u6709\u6279\u6CE8\u5F53\u524D\u5B9A\u4F4D\u4E0D\u5230\uFF0C\u5C55\u5F00\u6298\u53E0\u5185\u5BB9\u540E\u53EF\u80FD\u6062\u590D\u3002",
  "panel.diagnostics": "\u8BCA\u65AD",
  "panel.locating": "\u6B63\u5728\u52A0\u8F7D\u66F4\u65E9\u7684\u5185\u5BB9\u2026",
  "filter.quote": "\u4EC5\u53EF\u5F15\u7528",
  "filter.mark": "\u4EC5\u9AD8\u4EAE",
  "filter.all": "\u5168\u90E8",
  "panel.emptyMarks": "\u6CA1\u6709\u4EC5\u9AD8\u4EAE\u7684\u6279\u6CE8\u3002",
  "item.explain": "\u89E3\u91CA\u8FD9\u90E8\u5206",
  "item.morePresets": "\u66F4\u591A\u6307\u4EE4",
  "item.more": "\u66F4\u591A\u64CD\u4F5C",
  "item.editNote": "\u7F16\u8F91\u5907\u6CE8",
  "item.notePlaceholder": "\u6DFB\u52A0\u5907\u6CE8\u2026",
  "item.add": "\u6DFB\u52A0",
  "notice.busy": "\u8F93\u5165\u6846\u6B63\u5728\u63D0\u4EA4\uFF0C\u7A0D\u540E\u518D\u8BD5",
  "notice.failed": "\u5199\u5165\u8F93\u5165\u6846\u5931\u8D25",
  "item.delete": "\u5220\u9664",
  "item.toMark": "\u8F6C\u4E3A\u4EC5\u9AD8\u4EAE",
  "item.toQuote": "\u8F6C\u4E3A\u53EF\u5F15\u7528",
  "menu.annotate": "\u6279\u6CE8\u2026",
  "menu.insert": "\u6DFB\u52A0\u5230\u5BF9\u8BDD",
  "menu.mark": "\u9AD8\u4EAE",
  "menu.copy": "\u590D\u5236",
  "menu.unannotate": "\u53D6\u6D88\u6279\u6CE8",
  "composer.placeholder": "\u5199\u70B9\u6CE8\u91CA\uFF08\u53EF\u7559\u7A7A\uFF09",
  "composer.save": "\u4FDD\u5B58\u6279\u6CE8",
  "composer.insert": "\u6DFB\u52A0\u5230\u5BF9\u8BDD",
  "composer.cancel": "\u53D6\u6D88",
  "note.label": "\u6211\u7684\u6279\u6CE8\uFF1A",
  "preset.explain": "\u89E3\u91CA",
  "preset.explainPrompt": "\u89E3\u91CA\u4E0A\u9762\u8FD9\u6BB5\u5185\u5BB9\u3002",
  "preset.disagree": "\u4E0D\u540C\u610F",
  "preset.disagreePrompt": "\u6211\u4E0D\u540C\u610F\u4E0A\u9762\u8FD9\u6BB5\uFF0C\u8BF4\u8BF4\u4F60\u7684\u7406\u7531\u3002",
  "settings.hint": "\u6309\u94AE\u6587\u5B57\u663E\u793A\u5728\u9762\u677F\u7684\u6309\u94AE\u4E0A\uFF1B\u6307\u4EE4\u8BED\u5199\u5728\u5F15\u7528\u548C\u5907\u6CE8\u4E4B\u540E\u3002\u4F8B\u5982\uFF1A\u6309\u94AE\u300C\u89E3\u91CA\u300D\u914D\u300C\u89E3\u91CA\u4E0A\u9762\u8FD9\u6BB5\u5185\u5BB9\u3002\u300D\uFF0C\u6309\u94AE\u300C\u4E0D\u540C\u610F\u300D\u914D\u300C\u6211\u4E0D\u540C\u610F\u4E0A\u9762\u8FD9\u6BB5\uFF0C\u8BF4\u8BF4\u4F60\u7684\u7406\u7531\u3002\u300D",
  "settings.empty": "\u5DF2\u5220\u9664\u5168\u90E8\u5FEB\u6377\u6307\u4EE4\uFF0C\u9762\u677F\u91CC\u53EA\u4FDD\u7559\u300C\u6DFB\u52A0\u300D\u3002\u70B9\u300C\u6062\u590D\u5185\u7F6E\u300D\u53EF\u4EE5\u53D6\u56DE\u9ED8\u8BA4\u4E24\u6761\u3002",
  "settings.add": "\u6DFB\u52A0\u5FEB\u6377\u6307\u4EE4",
  "settings.reset": "\u6062\u590D\u5185\u7F6E",
  "settings.copyDiagnostics": "\u590D\u5236\u8BCA\u65AD\u4FE1\u606F",
  "settings.copied": "\u5DF2\u590D\u5236",
  "settings.label": "\u6309\u94AE\u6587\u5B57",
  "settings.prompt": "\u6307\u4EE4\u8BED",
  "settings.remove": "\u5220\u9664"
};
var en = {
  "nav": "Annotations",
  "pill.label": "Annotations",
  "pill.tip": "Annotate text in this answer",
  "panel.title": "Annotations",
  "panel.count": "{count} in this chat",
  "panel.empty": "No annotations yet. Select text in an answer, then right-click and choose \u201CAnnotate\u201D.",
  "panel.lostHint": "Some annotations cannot be located right now; expanding collapsed content may restore them.",
  "panel.diagnostics": "Diagnostics",
  "panel.locating": "Loading earlier content\u2026",
  "filter.quote": "Quotable",
  "filter.mark": "Marks only",
  "filter.all": "All",
  "panel.emptyMarks": "No plain marks.",
  "item.explain": "Explain this",
  "item.morePresets": "More shortcuts",
  "item.more": "More actions",
  "item.editNote": "Edit note",
  "item.notePlaceholder": "Add a note\u2026",
  "item.add": "Add",
  "notice.busy": "The composer is submitting; try again in a moment",
  "notice.failed": "Could not write into the composer",
  "item.delete": "Delete",
  "item.toMark": "Make a mark",
  "item.toQuote": "Make quotable",
  "menu.annotate": "Annotate\u2026",
  "menu.insert": "Add to chat",
  "menu.mark": "Highlight",
  "menu.copy": "Copy",
  "menu.unannotate": "Remove annotation",
  "composer.placeholder": "Optional note",
  "composer.save": "Save annotation",
  "composer.insert": "Add to chat",
  "composer.cancel": "Cancel",
  "note.label": "My note: ",
  "preset.explain": "Explain",
  "preset.explainPrompt": "Explain the excerpt above.",
  "preset.disagree": "Disagree",
  "preset.disagreePrompt": "I disagree with the passage above; make your case.",
  "settings.hint": "The label is what the button shows; the prompt is written after the quote and its note. For example, label \u201CExplain\u201D with the prompt \u201CExplain the excerpt above.\u201D",
  "settings.empty": "Every shortcut was removed; the panel keeps only Add. Restore the defaults to bring the built-in pair back.",
  "settings.add": "Add shortcut",
  "settings.reset": "Use built-ins",
  "settings.copyDiagnostics": "Copy diagnostics",
  "settings.copied": "Copied",
  "settings.label": "Label",
  "settings.prompt": "Prompt",
  "settings.remove": "Remove"
};

// src/client/store.ts
var STORAGE_PREFIX = "dsh-plugin-highlight-notes/v1/";
var DIAGNOSTICS_KEY = "dsh-plugin-highlight-notes/diagnostics";
var FILTER_KEY = "dsh-plugin-highlight-notes/filter";
function storageKey(sessionId) {
  return `${STORAGE_PREFIX}${sessionId}`;
}
function readStored(sessionId) {
  try {
    const raw = localStorage.getItem(storageKey(sessionId));
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const normalized = normalizeAnnotation(item);
      return normalized === void 0 ? [] : [normalized];
    });
  } catch {
    return [];
  }
}
function turnOfSeatKey(flowKey) {
  const match = /(?:assistant-step|turn-process|turn-tail)(\d+)/.exec(flowKey);
  if (match === null) return void 0;
  const value = Number(match[1]);
  return Number.isSafeInteger(value) ? value : void 0;
}
function normalizeAnnotation(item) {
  if (typeof item !== "object" || item === null) return void 0;
  const candidate = item;
  if (typeof candidate.id !== "string") return void 0;
  if (typeof candidate.nodeKey !== "string") return void 0;
  if (typeof candidate.start !== "number" || typeof candidate.end !== "number") return void 0;
  if (typeof candidate.quote !== "string") return void 0;
  const kind = candidate.kind === "mark" ? "mark" : "quote";
  return { ...item, kind };
}
function writeStored(sessionId, list) {
  try {
    localStorage.setItem(storageKey(sessionId), JSON.stringify(list));
  } catch {
  }
}
var NotesStore = class {
  viewEpoch = 0;
  sessionId;
  annotations = [];
  statuses = /* @__PURE__ */ new Map();
  activeId;
  diagnostics = false;
  /** Set while reveal() is paging history towards an annotation's turn. */
  locating = false;
  /** Guards against two reveals paging at once; only the newest may finish. */
  locateToken = 0;
  filter = "quote";
  presets;
  input = { draft: "", phase: "plain", occurrences: 0, actions: void 0 };
  listeners = /* @__PURE__ */ new Set();
  signature = "";
  snapshot = {
    sessionId: void 0,
    viewEpoch: 0,
    annotations: [],
    statuses: /* @__PURE__ */ new Map(),
    activeId: void 0,
    diagnostics: false,
    locating: false,
    filter: "quote",
    presets: void 0,
    revision: 0
  };
  /**
   * Point the store at a session and refresh the editor facts.
   * @param sessionId - session the conversation column is showing.
   * @param input - current composer facts for that session.
   */
  bind(sessionId, input) {
    this.input = input;
    if (this.sessionId === sessionId) return;
    this.cancelReveal();
    clear();
    this.viewEpoch += 1;
    this.sessionId = sessionId;
    this.annotations = readStored(sessionId);
    this.activeId = void 0;
    this.statuses = /* @__PURE__ */ new Map();
    this.refresh();
  }
  /**
   * Build a bug-report payload: counts and capabilities only.
   *
   * Quotes, notes and session ids stay out of it — the point is to describe
   * the state that broke, not the user's text.
   * @returns JSON text ready for the clipboard.
   */
  diagnosticsReport() {
    const counts = { exact: 0, fuzzy: 0, lost: 0, missing: 0 };
    for (const status of this.statuses.values()) counts[status] = (counts[status] ?? 0) + 1;
    let storageBytes = 0;
    try {
      storageBytes = this.sessionId === void 0 ? 0 : localStorage.getItem(storageKey(this.sessionId))?.length ?? 0;
    } catch {
    }
    return JSON.stringify({
      plugin: "dsh-plugin-highlight-notes",
      annotations: {
        total: this.annotations.length,
        quote: this.annotations.filter((item) => item.kind === "quote").length,
        mark: this.annotations.filter((item) => item.kind === "mark").length,
        located: counts
      },
      highlights: typeof CSS !== "undefined" && CSS.highlights !== void 0,
      diagnosticsToggle: this.diagnostics,
      filter: this.filter,
      presets: this.presets === void 0 ? "built-in" : this.presets.length,
      storageBytes
    }, null, 2);
  }
  /**
   * Called when the conversation view unmounts: drop the transient surfaces
   * that belong to it.
   */
  leaveConversation() {
    if (this.sessionId === void 0) return;
    this.cancelReveal();
    this.viewEpoch += 1;
    this.publish();
  }
  /** Drop highlights and listeners; used when the plugin's fiber disposes. */
  dispose() {
    clear();
    this.listeners.clear();
  }
  /**
   * Subscribe to state changes.
   * @param listener - called after every notify.
   * @returns unsubscribe.
   */
  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  /** @returns the current immutable snapshot. */
  getSnapshot() {
    return this.snapshot;
  }
  /**
   * Re-locate every annotation of the current session and repaint.
   * Cheap enough to run once per animation frame while a message streams.
   */
  refresh() {
    if (this.sessionId === void 0) return;
    const cache = /* @__PURE__ */ new Map();
    const quoteRanges = [];
    const markRanges = [];
    const statuses = /* @__PURE__ */ new Map();
    let activeQuote;
    let activeMark;
    for (const annotation of this.annotations) {
      const result = locate(annotation, cache);
      statuses.set(annotation.id, result.status);
      if (result.range === void 0) continue;
      if (annotation.kind === "mark") {
        markRanges.push(result.range);
        if (annotation.id === this.activeId) activeMark = result.range;
      } else {
        quoteRanges.push(result.range);
        if (annotation.id === this.activeId) activeQuote = result.range;
      }
    }
    this.statuses = statuses;
    paint(quoteRanges, markRanges, activeQuote, activeMark);
    const list = this.annotations.map((annotation) => `${annotation.id}:${annotation.kind}:${annotation.note}:${statuses.get(annotation.id) ?? ""}`).join(",");
    const signature = `${this.sessionId}|${this.activeId ?? ""}|${list}`;
    if (signature === this.signature) return;
    this.signature = signature;
    this.publish();
  }
  /**
   * Store a new annotation and paint it.
   * @param annotation - the range and note to keep.
   */
  add(annotation) {
    if (this.sessionId === void 0) return;
    this.annotations = [...this.annotations, { ...annotation, sessionId: this.sessionId }];
    this.activeId = annotation.id;
    writeStored(this.sessionId, this.annotations);
    this.refresh();
  }
  /**
   * Delete one annotation.
   * @param id - annotation to drop.
   */
  remove(id) {
    if (this.sessionId === void 0) return;
    this.annotations = this.annotations.filter((annotation) => annotation.id !== id);
    if (this.activeId === id) this.activeId = void 0;
    writeStored(this.sessionId, this.annotations);
    this.refresh();
  }
  /**
   * Mark one annotation as the list's current item.
   * @param id - annotation id, or undefined to clear the highlight.
   */
  setActive(id) {
    if (id === void 0) this.cancelReveal();
    this.activeId = id;
    this.refresh();
  }
  /** Stop a reveal that is still paging history; safe to call when idle. */
  cancelReveal() {
    if (!this.locating) return;
    this.locateToken += 1;
    this.locating = false;
    this.publish();
  }
  /**
   * Find the annotation a selection overlaps.
   * @param flowKey - rendered seat the selection sits in.
   * @param start - selection start offset.
   * @param end - selection end offset.
   * @returns the first overlapping annotation, if any.
   */
  findOverlapping(flowKey, start, end) {
    return this.annotations.find((annotation) => annotation.flowKey === flowKey && annotation.start < end && start < annotation.end);
  }
  /**
   * Scroll the conversation so one annotation is centred in its scroll port.
   *
   * The scroll port is the conversation's own scroll container, not the
   * document: centring inside it keeps the target clear of the sticky header
   * and of the composer.
   * @param id - annotation to reveal.
   */
  reveal(id) {
    const annotation = this.annotations.find((candidate) => candidate.id === id);
    if (annotation === void 0) return;
    const token = this.locateToken + 1;
    this.locateToken = token;
    const stop = () => {
      if (this.locateToken !== token) return;
      this.locating = false;
      this.publish();
    };
    const idle = () => {
      if (!this.locating) return;
      this.locating = false;
      this.publish();
    };
    if (this.centerOn(annotation)) return idle();
    const turn = annotation.turn ?? turnOfSeatKey(annotation.flowKey);
    const scroller = document.querySelector("[data-conversation-scroll]");
    if (turn === void 0 || !(scroller instanceof HTMLElement)) {
      this.seatOf(annotation)?.scrollIntoView({ block: "center" });
      return idle();
    }
    const targetTurn = turn;
    this.locating = true;
    this.publish();
    const maxPages = 60;
    let pages = 0;
    const finish = () => {
      if (this.locateToken !== token) return;
      stop();
    };
    const step = () => {
      if (this.locateToken !== token) return;
      if (this.centerOn(annotation)) {
        requestAnimationFrame(() => {
          if (this.locateToken !== token) return;
          this.centerOn(annotation);
          finish();
        });
        return;
      }
      const turns = [...document.querySelectorAll("[data-chat-turn]")].map((row) => Number(row.getAttribute("data-chat-turn"))).filter((value) => Number.isSafeInteger(value));
      const oldest = turns.length === 0 ? void 0 : Math.min(...turns);
      if (oldest !== void 0 && oldest <= targetTurn) {
        document.querySelector(`[data-chat-turn="${targetTurn}"]`)?.scrollIntoView({ block: "center" });
        return finish();
      }
      if (pages >= maxPages) {
        this.seatOf(annotation)?.scrollIntoView({ block: "center" });
        return finish();
      }
      pages += 1;
      const height = scroller.scrollHeight;
      scroller.scrollTop = 0;
      const started = performance.now();
      const poll = () => {
        if (this.locateToken !== token) return;
        if (scroller.scrollHeight !== height || performance.now() - started > 1200) step();
        else window.setTimeout(poll, 60);
      };
      window.setTimeout(poll, 60);
    };
    requestAnimationFrame(step);
  }
  /**
   * Centre an annotation's range when its seat is currently mounted.
   * @param annotation - annotation to show.
   * @returns whether a range was found and scrolled to.
   */
  centerOn(annotation) {
    const range = locate(annotation).range;
    if (range === void 0) return false;
    const element = range.startContainer.parentElement;
    if (element === null) return false;
    const scroller = element.closest("[data-conversation-scroll]");
    if (!(scroller instanceof HTMLElement)) {
      element.scrollIntoView({ block: "center" });
      return true;
    }
    const rect = range.getBoundingClientRect();
    const box = scroller.getBoundingClientRect();
    scroller.scrollBy({ top: rect.top - box.top - box.height / 2 + rect.height / 2 });
    return true;
  }
  /**
   * Find the rendered seat an annotation belongs to, even when its text cannot
   * be located right now.
   * @param annotation - annotation whose seat to find.
   * @returns the seat element, or null.
   */
  seatOf(annotation) {
    const seats = document.querySelectorAll("[data-chat-flow-key], [data-chat-node-key]");
    const flowKey = annotation.flowKey ?? "";
    const nodeKey = annotation.nodeKey ?? "";
    for (const seat of seats) {
      if (flowKey !== "" && seat.getAttribute("data-chat-flow-key") === flowKey) return seat;
    }
    for (const seat of seats) {
      if (seat.getAttribute("data-chat-node-key") === nodeKey) return seat;
    }
    return null;
  }
  /** Read the persisted display flags; call once before the first render. */
  loadDiagnostics() {
    try {
      this.diagnostics = localStorage.getItem(DIAGNOSTICS_KEY) === "1";
      const stored = localStorage.getItem(FILTER_KEY);
      if (stored === "quote" || stored === "mark" || stored === "all") this.filter = stored;
    } catch {
    }
  }
  /**
   * Replace the shortcut list with the settings row's current value.
   * @param presets - configured presets; absent selects the built-ins, an empty
   * list means the user removed every shortcut.
   */
  setPresets(presets) {
    this.presets = presets === void 0 ? void 0 : presets.filter((preset) => preset.label.trim() !== "" || preset.prompt.trim() !== "");
    this.publish();
  }
  /**
   * Choose which kinds the list shows and remember it for this browser.
   * @param filter - target view.
   */
  setFilter(filter) {
    this.filter = filter;
    try {
      localStorage.setItem(FILTER_KEY, filter);
    } catch {
    }
    this.publish();
  }
  /**
   * Replace the note on one annotation.
   * @param id - annotation to edit.
   * @param note - new note text; an empty string clears it.
   */
  setNote(id, note) {
    if (this.sessionId === void 0) return;
    this.annotations = this.annotations.map((annotation) => annotation.id === id ? { ...annotation, note } : annotation);
    writeStored(this.sessionId, this.annotations);
    this.refresh();
  }
  /**
   * Flip one annotation between a plain mark and an actionable note.
   * @param id - annotation to convert.
   */
  toggleKind(id) {
    if (this.sessionId === void 0) return;
    this.annotations = this.annotations.map((annotation) => annotation.id === id ? { ...annotation, kind: annotation.kind === "quote" ? "mark" : "quote" } : annotation);
    writeStored(this.sessionId, this.annotations);
    this.refresh();
  }
  /**
   * Flip the diagnostics display and remember it for this browser.
   * @param on - target state; omitted toggles.
   */
  toggleDiagnostics(on) {
    this.diagnostics = on ?? !this.diagnostics;
    try {
      localStorage.setItem(DIAGNOSTICS_KEY, this.diagnostics ? "1" : "0");
    } catch {
    }
    this.publish();
  }
  /**
   * Push composed text into the composer without clobbering chips.
   *
   * An empty draft is replaced outright. A draft without reference chips is
   * appended as plain text. A draft carrying chips goes through the revision
   * guarded insert so the chips survive; a moved draft is retried once.
   * @param text - text to append.
   * @returns whether it landed.
   */
  insertText(text) {
    const { actions, draft, phase, occurrences } = this.input;
    if (actions === void 0) return "failed";
    if (phase !== "plain") return "busy";
    if (draft.trim() === "") {
      actions.setDraft(text);
      return "ok";
    }
    const separator = draft.endsWith("\n") ? "\n" : "\n\n";
    if (occurrences === 0) {
      actions.setDraft(`${draft}${separator}${text}`);
      return "ok";
    }
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const span = actions.captureInsertion();
      if (actions.insertText(`${separator}${text}`, span)) return "ok";
    }
    return "failed";
  }
  /**
   * Hand a quote to the composer the way the shell itself does.
   *
   * DSH 0.2.2 inserts a quote as an atomic node with its own preview and
   * remove control, so the plugin asks for that first and only falls back to
   * plain `> ` lines when the API is absent. Whatever follows the quote (the
   * note, the instruction) is appended after the node.
   * @param quote - selected excerpt, without quote markers.
   * @param rest - text to place after the quote; may be empty.
   * @returns whether both parts landed.
   */
  insertQuote(quote, rest) {
    const { actions, phase } = this.input;
    if (actions === void 0) return "failed";
    if (phase !== "plain") return "busy";
    const quoted = quote.split("\n").map((line) => `> ${line}`).join("\n");
    if (actions.insertQuote?.(quote) === true) {
      if (rest === "") return "ok";
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const span = actions.captureInsertion();
        if (actions.insertText(`
${rest}`, span)) return "ok";
      }
      return "failed";
    }
    return this.insertText(rest === "" ? quoted : `${quoted}
${rest}`);
  }
  /** Rebuild the snapshot object and notify subscribers. */
  publish() {
    this.snapshot = {
      sessionId: this.sessionId,
      viewEpoch: this.viewEpoch,
      annotations: this.annotations,
      statuses: this.statuses,
      activeId: this.activeId,
      diagnostics: this.diagnostics,
      locating: this.locating,
      filter: this.filter,
      presets: this.presets,
      revision: this.snapshot.revision + 1
    };
    for (const listener of this.listeners) listener();
  }
};

// src/client/styles.ts
var STYLES = `
/* The foreground is pinned to a dark ink: the amber plate is light in both
   palettes, so inheriting the dark theme's near-white text would wash out. */
::highlight(dsh-notes-quote) {
  background-color: color-mix(in srgb, #ffc400 72%, transparent);
  color: #1f2328;
}
::highlight(dsh-notes-quote-active) {
  background-color: color-mix(in srgb, #ff8f00 88%, transparent);
  color: #1f2328;
}
/* Plain marks are a cool plate so a page full of them reads as "noted", not
   "still to do". Kept light enough for the pinned dark ink in both palettes. */
::highlight(dsh-notes-mark) {
  background-color: color-mix(in srgb, #7dd3fc 72%, transparent);
  color: #1f2328;
}
::highlight(dsh-notes-mark-active) {
  background-color: color-mix(in srgb, #38bdf8 88%, transparent);
  color: #1f2328;
}

/* Matches the shipped statistics pills: 22px tall, 12px muted text, no
   border, 8px radius, transparent until hover. */
.dsh-notes-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 1px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #81858c);
  font: inherit;
  font-size: 12px;
  line-height: 20px;
  cursor: pointer;
  white-space: nowrap;
  /* The shipped pills sit one step lighter than label-secondary; matching the
     composite means fading the whole control rather than picking a new token. */
  opacity: 0.8;
}
.dsh-notes-pill svg {
  width: 14px;
  height: 14px;
  flex: none;
}
.dsh-notes-pill:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2328);
  opacity: 1;
}
.dsh-notes-pill-count {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

/* Hosted by the right sidebar tab: the list owns the column's height and
   scrolls inside it, so nothing here measures the transcript. */
.dsh-notes-tab {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 12px 12px 0;
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-panel-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-panel-title {
  flex: none;
  white-space: nowrap;
}
.dsh-notes-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  max-width: 132px;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12px;
  line-height: 20px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-notes-trigger:hover {
  background: var(--dsw-alias-bg-layer-3, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-trigger[aria-expanded='true'] {
  background: var(--dsw-alias-bg-layer-3, rgba(0, 0, 0, 0.06));
}

.dsh-notes-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin: 0;
  padding: 8px 0;
  list-style: none;
}
.dsh-notes-empty {
  padding: 10px 12px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12px;
  line-height: 1.7;
}
/* Option A: the row is transparent; the kind is carried by the 3px colour bar
   alone, and hover/selection are neutral washes. Tinted fills on every row
   made the list read as a colour chart next to the conversation. */
.dsh-notes-item {
  --dsh-notes-accent: #b6bcc6;
  border: 0;
  border-left: 3px solid var(--dsh-notes-accent);
  border-radius: 8px;
  padding: 6px 8px 6px 9px;
  margin-bottom: 8px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.55);
  box-shadow: 0 1px 3px rgba(15, 17, 21, 0.07), 0 0 1px rgba(15, 17, 21, 0.1);
  transition: background-color 120ms ease;
}
.dsh-notes-item[data-kind='quote'] {
  --dsh-notes-accent: #f0b429;
}
.dsh-notes-item[data-kind='mark'] {
  --dsh-notes-accent: #38a3e8;
}
.dsh-notes-item:hover {
  background: rgba(38, 49, 72, 0.04);
}
.dsh-notes-item:focus-visible {
  outline: none;
  box-shadow:
    0 1px 3px rgba(15, 17, 21, 0.09),
    0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #2563eb));
}
.dsh-notes-item[data-active='true'] {
  background: rgba(38, 49, 72, 0.07);
  box-shadow:
    0 1px 3px rgba(15, 17, 21, 0.09),
    0 0 1px rgba(15, 17, 21, 0.12),
    inset 0 0 0 1px rgba(15, 17, 21, 0.12);
}
body[data-ds-dark-theme] .dsh-notes-item:hover {
  background: rgba(255, 255, 255, 0.06);
}
body[data-ds-dark-theme] .dsh-notes-item {
  background: rgba(255, 255, 255, 0.04);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45), 0 0 1px rgba(255, 255, 255, 0.12);
}
body[data-ds-dark-theme] .dsh-notes-item[data-active='true'] {
  background: rgba(255, 255, 255, 0.1);
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.45),
    0 0 1px rgba(255, 255, 255, 0.14),
    inset 0 0 0 1px rgba(255, 255, 255, 0.16);
}

/* The excerpt carries weight rather than a tint: with the row's colour bar and
   the highlighted text in the transcript both already saying "quote", a third
   coloured block read as noise. */
/* \u5F15\u6587\u672C\u8EAB\u7531 shell \u7684 QuotePreview \u7ED8\u5236\uFF08\u5F15\u7528\u56FE\u6807 + \u4E1A\u52A1\u8272 + \u5355\u884C\u7701\u7565 + \u60AC\u505C\u5168\u6587\uFF09\uFF0C
   \u8FD9\u91CC\u53EA\u8BA9\u5B83\u5728\u4FA7\u680F\u91CC\u5360\u6EE1\u53EF\u7528\u5BBD\u5EA6\uFF1A\u7EC4\u4EF6\u9ED8\u8BA4\u7ED9\u8F93\u5165\u6846\u7559\u4E86 min(80%, 300px) \u7684\u4E0A\u9650\u3002 */
.dsh-notes-quote {
  display: block;
  min-width: 0;
  padding: 1px 0 2px;
}
.dsh-notes-quote [data-quote-preview] {
  max-width: 100%;
}
.dsh-notes-note-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}
.dsh-notes-icon-button {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  cursor: pointer;
}
.dsh-notes-icon-button:hover {
  background: rgba(38, 49, 72, 0.08);
  color: var(--dsw-alias-label-primary, #1f2328);
}
body[data-ds-dark-theme] .dsh-notes-icon-button:hover {
  background: rgba(255, 255, 255, 0.1);
}
.dsh-notes-note {
  font-size: 12px;
  line-height: 1.6;
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: pre-wrap;
  border-radius: 4px;
  padding: 1px 3px;
  margin-left: -3px;
}
.dsh-notes-note[data-empty='true'] {
  opacity: 0.65;
  font-style: italic;
}
.dsh-notes-note-edit {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-top: 4px;
  min-height: 48px;
  resize: vertical;
  font: inherit;
  font-size: 12px;
  line-height: 1.6;
  padding: 4px 6px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-notes-badge {
  border: 1px solid currentColor;
  border-radius: 999px;
  padding: 0 5px;
  font-size: 10px;
}
.dsh-notes-badge[data-status='exact'] { color: #047857; }
.dsh-notes-badge[data-status='fuzzy'] { color: #b45309; }
.dsh-notes-badge[data-status='lost'],
.dsh-notes-badge[data-status='missing'] { color: #b91c1c; }
.dsh-notes-hint-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  color: var(--dsw-alias-state-warning-primary, #b45309);
  cursor: default;
  outline: none;
}
.dsh-notes-hint-icon:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-notes-panel-foot {
  display: flex;
  justify-content: flex-end;
  padding: 2px 0 8px;
  margin-top: auto;
  border-top: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
}
.dsh-notes-foot-note {
  margin-right: auto;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--dsw-alias-state-error-primary, #b91c1c);
}
.dsh-notes-foot-button {
  font: inherit;
  font-size: 11px;
  padding: 2px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #81858c);
  cursor: pointer;
  opacity: 0.8;
}
.dsh-notes-foot-button:hover {
  background: var(--dsw-alias-bg-layer-3, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2328);
  opacity: 1;
}
.dsh-notes-foot-button[data-on='true'] {
  color: var(--dsw-alias-brand-primary, #2563eb);
  opacity: 1;
}
.dsh-notes-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  flex-wrap: wrap;
}
.dsh-notes-action {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  font: inherit;
  font-size: 12px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2328);
  cursor: pointer;
}
.dsh-notes-action:hover {
  background: rgba(38, 49, 72, 0.08);
}
body[data-ds-dark-theme] .dsh-notes-action:hover {
  background: rgba(255, 255, 255, 0.1);
}
/* Same shape as the app's open-with control: one hairline pill, a main
   action and a narrow chevron half split by a hairline. */
/* The shell's menu material is 58% opaque so it picks up whatever sits behind
   it. Inside this card that means a highlighted row tints the whole menu warm,
   while the same menu over plain text looks white. Pin our menus to the solid
   layer colour so all four read the same. */
.dsh-notes-menu-surface {
  --dsw-menu-surface-fill: var(--dsw-alias-bg-layer-2, #ffffff);
}

.dsh-notes-split {
  display: inline-flex;
  align-items: stretch;
  box-sizing: border-box;
  height: 24px;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l4, rgba(0, 0, 0, 0.15));
  border-radius: var(--dsw-radius-sm, 8px);
}
.dsh-notes-split-main,
.dsh-notes-split-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: none;
  color: var(--dsw-alias-label-primary, #1f2328);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-notes-split-main {
  gap: 4px;
  padding: 3px 5px;
}
.dsh-notes-split-chevron {
  padding: 3px 4px 3px 3px;
  border-left: 0.5px solid var(--dsw-alias-border-l4, rgba(0, 0, 0, 0.15));
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-notes-split-main:hover,
.dsh-notes-split-chevron:hover,
.dsh-notes-split-chevron[aria-expanded='true'] {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-notes-split-slot {
  display: inline-flex;
}

.dsh-notes-more-slot {
  margin-left: auto;
  display: inline-flex;
}
.dsh-notes-more {
  height: 24px;
  min-width: 24px;
  font: inherit;
  font-size: 13px;
  line-height: 1;
  padding: 0 6px;
  border-radius: 8px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  cursor: pointer;
}
.dsh-notes-more:hover {
  background: rgba(38, 49, 72, 0.08);
  color: var(--dsw-alias-label-primary, #1f2328);
}
body[data-ds-dark-theme] .dsh-notes-more:hover {
  background: rgba(255, 255, 255, 0.1);
}

.dsh-notes-composer {
  position: fixed;
  width: 300px;
  padding: 10px;
  border: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, #ffffff);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
  z-index: 40;
}
.dsh-notes-composer textarea {
  width: 100%;
  min-height: 64px;
  resize: vertical;
  box-sizing: border-box;
  font: inherit;
  font-size: 12.5px;
  padding: 6px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-composer-row {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 8px;
}
.dsh-notes-composer-row button {
  font: inherit;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2328);
  cursor: pointer;
}
.dsh-notes-composer-row button[data-primary='true'] {
  background: var(--dsw-alias-button-primary-fill, #2563eb);
  border-color: var(--dsw-alias-button-primary-fill, #2563eb);
  color: var(--dsw-alias-label-primary-inverted, #ffffff);
  font-weight: 500;
}
.dsh-notes-composer-row button[data-primary='true']:hover {
  filter: brightness(1.05);
}


/* Settings section. Mirrors the shell's settings pages: 18px heading, 13px
   intro, hairline rows, 32px inputs and primitive buttons. */
.dsh-notes-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 760px;
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-settings-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}
.dsh-notes-settings-intro,
.dsh-notes-settings-empty {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--dsw-alias-label-tertiary, #9aa0a6);
}
.dsh-notes-preset {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr) auto;
  align-items: center;
  gap: 6px;
  border: 0.5px solid var(--dsw-alias-border-l4, rgba(0, 0, 0, 0.15));
  border-radius: var(--dsw-radius-lg, 12px);
  padding: 6px;
}
.dsh-notes-input {
  box-sizing: border-box;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l4, rgba(0, 0, 0, 0.15));
  border-radius: var(--dsw-radius-md, 10px);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #1f2328);
}
.dsh-notes-input:focus {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary, #2563eb);
}
.dsh-notes-input::placeholder {
  color: var(--dsw-alias-label-dimmed, #b6bcc6);
}
.dsh-notes-input:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-notes-settings-trash {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #9aa0a6);
  cursor: pointer;
}
.dsh-notes-settings-trash:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover-danger, rgba(220, 38, 38, 0.08));
  color: var(--dsw-alias-state-error-primary, #dc2626);
}
.dsh-notes-settings-trash:disabled {
  cursor: default;
  opacity: 0.4;
}
.dsh-notes-settings-actions {
  display: flex;
  gap: 8px;
}
`;

// src/client/index.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var name = "highlight-notes";
var inject = ["slots", "locale", "configForms", "sidebarRight", "sidebarRightTabs"];
var LOCALE_NS = "highlight-notes";
var TAB_ID = "dsh-plugin-highlight-notes";
var TAB_KIND = "highlight-notes";
var SETTINGS_NAMESPACE = "dsh-plugin-highlight-notes";
function apply(ctx) {
  const store = new NotesStore();
  store.loadDiagnostics();
  ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh, en }));
  ctx.effect(() => {
    const style = document.createElement("style");
    style.textContent = STYLES;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  });
  ctx.effect(() => () => {
    store.dispose();
  });
  ctx.effect(() => {
    const form = ctx.configForms.get(SETTINGS_NAMESPACE);
    const sync = () => {
      const snapshot = form.getSnapshot();
      const stored = typeof snapshot.user === "object" && snapshot.user !== null && Object.hasOwn(snapshot.user, "presets");
      store.setPresets(stored ? snapshot.value?.presets ?? [] : void 0);
    };
    const unsubscribe = form.subscribe(sync);
    sync();
    return () => {
      unsubscribe();
    };
  });
  const openTab = () => {
    ctx.sidebarRight.openTab(TAB_KIND);
  };
  const Dock = (props) => {
    const draft = props.useInput((state) => state.draft);
    const phase = props.useInput((state) => state.phase);
    const occurrences = props.useInput((state) => state.occurrences.length);
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      AnnotationPill,
      {
        store,
        t: props.t,
        sessionId: props.sessionId,
        inputActions: props.inputActions,
        draft,
        phase,
        occurrences,
        openTab
      }
    );
  };
  const NotesTab = (props) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-notes-tab", "data-dsh-notes": "", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(NotesList, { store, t: props.t }) });
  const Overlay = (props) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(SelectionLayer, { store, t: props.t });
  ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register(
    { name: "conversation.composer.dock", id: "highlight-notes.annotations", order: 2, locale: LOCALE_NS },
    Dock
  ));
  ctx.slots.inject("shell.overlay", () => ctx.slots.register(
    { name: "shell.overlay", id: "highlight-notes.overlay", locale: LOCALE_NS },
    Overlay
  ));
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: TAB_ID,
    kind: TAB_KIND,
    // One page per kind: opening again focuses the tab already showing it.
    keepMounted: true,
    title: () => ctx.locale.bind(LOCALE_NS)("panel.title"),
    guide: [{
      id: "notes",
      order: 30,
      title: () => ctx.locale.bind(LOCALE_NS)("panel.title"),
      description: () => ctx.locale.bind(LOCALE_NS)("pill.tip")
    }]
  }), "highlight-notes: sidebar tab type");
  ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register(
    { name: "sidebar.right.pane.tab", key: TAB_ID, locale: LOCALE_NS },
    NotesTab
  ));
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "highlight-notes",
    order: 40,
    label: () => ctx.locale.bind(LOCALE_NS)("nav"),
    locale: LOCALE_NS,
    inject: () => ({
      form: ctx.configForms.get(SETTINGS_NAMESPACE),
      diagnostics: () => store.diagnosticsReport()
    })
  }, SettingsSection));
}

    })(module, module.exports, require);
    return module.exports;
  },
});
