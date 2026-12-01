/** The composer actions the hooks may call (all optional: hosts differ). */
export interface ComposerActions {
    captureInsertion?: () => unknown;
    /** The span is whatever the host's own captureInsertion() returned. */
    insertText?: (text: string, span: never) => boolean;
    setDraft?: (text: string) => void;
}
/** The composer state the hooks read at event time. */
export interface LiveComposer {
    readonly draft: string;
    readonly phase: string;
    readonly removed: boolean;
    readonly inputActions: ComposerActions;
}
/** What the composer must hand the hook each render. */
export interface SuggestionInput {
    /** Durable session identity: part of every cache key. */
    readonly sessionId: string;
    /** Live composer state, read at event time (never null: the composer owns it). */
    readonly liveRef: {
        readonly current: LiveComposer;
    };
    /** Current draft (effect dependency). */
    readonly draft: string;
    /** Current phase (effect dependency). */
    readonly phase: string;
    /** Conversation node count: the precondition re-runs as nodes arrive. */
    readonly messagesLength: number;
}
/** The controls the composer binds to keys and clicks. */
export interface SuggestionControls {
    /** Predict for the current context, respecting a dismissal and the cache. */
    request(): void;
    /** Predict now, ignoring a dismissal (the manual shortcut). */
    requestNow(): void;
    /** Cancel any scheduled or in-flight request and drop the overlay. */
    clear(): void;
    /** Accept the visible prediction into the composer. */
    accept(): boolean;
    /** A prediction (not just the pending line) is on screen. */
    visible(): boolean;
    /** The user dismissed this context with Esc. */
    dismiss(): void;
}
/**
 * Own the prediction lifecycle for one composer.
 * @param input - session identity, live state, and the effect dependencies.
 * @returns the controls, plus the effects that trigger predictions.
 */
export declare function useSuggestion(input: SuggestionInput): SuggestionControls;
//# sourceMappingURL=useSuggestion.d.ts.map