/** Live composer state, read at event time. */
export interface LiveDraft {
    readonly draft: string;
    readonly phase: string;
    readonly removed: boolean;
}
/** What the composer hands the hook. */
export interface CompletionInput {
    /** Durable session identity: part of every cache key. */
    readonly sessionId: string;
    /** Live composer state, read at event time (never null: the composer owns it). */
    readonly liveRef: {
        readonly current: LiveDraft;
    };
    /** The prompt history, oldest → newest. */
    readonly historyRef: {
        readonly current: readonly string[];
    };
    /** Current draft (effect dependency). */
    readonly draft: string;
}
/** The controls the composer binds to keys and clicks. */
export interface CompletionControls {
    /** Recompute the ghost for the current draft (called on caret/layout changes). */
    sync(): void;
    /** A ghost is on screen. */
    visible(): boolean;
    /** The suffix on screen right now, or null (Tab accepts exactly this text). */
    current(): string | null;
    /** Esc: suppress the ghost for this exact draft. */
    dismiss(): void;
}
/**
 * Own the completion ghost for one composer.
 * @param input - live composer state, the history list, the draft and the session.
 * @returns the controls, plus the effects that keep the ghost in sync.
 */
export declare function useCompletion(input: CompletionInput): CompletionControls;
//# sourceMappingURL=useCompletion.d.ts.map