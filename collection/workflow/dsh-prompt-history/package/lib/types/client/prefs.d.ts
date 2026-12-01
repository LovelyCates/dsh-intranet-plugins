/**
 * Client-side preferences for dsh-prompt-history, backed by localStorage.
 * A tiny observable store: listeners subscribe via {@link subscribePrefs},
 * snapshots stay reference-stable until {@link setPref} replaces the object,
 * so React's useSyncExternalStore and the event-time reads in InputHistory
 * both see the same authoritative value.
 */
/** Copy behavior on text selection. */
export type CopyMode = 'toolbar' | 'auto';
/** The user-facing settings of this plugin. */
export interface PluginPrefs {
    /**
     * How a selection copies: 'toolbar' shows an explicit copy button above the
     * selection (the safe default — nothing writes the system clipboard until
     * the user clicks); 'auto' copies the selection directly (terminal-style,
     * floods clipboard history).
     */
    copyMode: CopyMode;
    /** Right-click on the composer textarea pastes the clipboard directly. */
    rightClickPaste: boolean;
    /** Keep one global prompt-history ring across sessions (localStorage). */
    globalHistory: boolean;
    /**
     * Codex-style prompt completion: while the draft is a prefix of an earlier
     * prompt, ghost the rest after the caret and accept it with Tab / →.
     */
    promptCompletion: boolean;
    /**
    /**
     * Quoting opens a small comment box first: the quote and the comment become one
     * block (with its source turn) instead of a bare blockquote. Off restores the
     * one-click quote.
     */
    quoteComment: boolean;
    /**
     * When another quote plugin shows its bar for the same selection, hide ours
     * instead of stacking two toolbars. Recognizes the official
     * `[data-text-interaction-surface]` action and the historical `.dshq-actions`
     * bar.
     */
    quoteYield: boolean;
    /**
     * Prompt enhancement: the composer shows a ✨ button that rewrites the draft
     * into a structured prompt through the session model. Never applies by itself —
     * the rewrite lands in a compare panel with an explicit apply and an undo.
     */
    promptEnhance: boolean;
    /**
     * Model continuation for the composer: when no history prompt matches the
     * draft, ask the session model to finish the half-written message from the
     * recent conversation and ghost the missing tail after the caret.
     *
     * Costs one small model call per typing pause; off means the ghost only ever
     * comes from history.
     */
    aiCompletion: boolean;
    /**
     * Remind when the side chat and the main conversation touch the same files in
     * parallel. Warning only: nothing is blocked.
     */
    writeGuard: boolean;
    /**
     * Experimental side chat: a second work thread in the right sidebar (docked
     * pane, split or floating) sharing this workspace. Off by default.
     */
    sideChat: boolean;
    /**
     * Codex-style next-prompt suggestion: when the composer is empty, ask the
     * host to predict the user's next prompt from the recent conversation and
     * ghost it. Costs a small model call per prediction.
     */
    contextSuggest: boolean;
    /**
     * Prompt templates: a 📋 button in the composer opens the saved prompt
     * library; clicking a template writes its body into the draft at the caret.
     */
    promptTemplates: boolean;
}
/** Current prefs snapshot (stable until the next setPref). */
export declare function getPrefs(): PluginPrefs;
/** Apply one setting and persist it. */
export declare function setPref<K extends keyof PluginPrefs>(key: K, value: PluginPrefs[K]): void;
/** Subscribe to pref changes; returns the unsubscribe disposer. */
export declare function subscribePrefs(fn: () => void): () => void;
//# sourceMappingURL=prefs.d.ts.map