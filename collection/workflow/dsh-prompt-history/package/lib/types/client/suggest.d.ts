/**
 * Client half of the prompt-suggestion bridge.
 *
 * The browser cannot call a model, so the host service registered by this
 * package's node half (`promptSuggest/suggest`) is mounted here through the
 * Typert Gateway and called with the recent conversation. Every failure is
 * swallowed: a missing host, an unmounted descriptor or a dead connection must
 * never disturb the composer.
 *
 * @module dsh-prompt-history/client/suggest
 */
/** One prediction request (mirrors the host contract). */
export interface SuggestRequest {
    /** Recent conversation, oldest → newest, flattened to plain text. */
    readonly context: string;
    /** The in-progress draft, when this is a continuation rather than a prediction. */
    readonly draft?: string;
    /** Provider route override; the host default is used when absent. */
    readonly provider?: string;
    /** Provider-owned model id override; the host default is used when absent. */
    readonly model?: string;
}
/** One prompt-enhancement request (mirrors the host contract). */
export interface EnhanceRequest {
    /** The composer draft to rewrite. */
    readonly draft: string;
    /** Provider route override; the host default is used when absent. */
    readonly provider?: string;
    /** Provider-owned model id override; the host default is used when absent. */
    readonly model?: string;
}
/** One prompt-enhancement result (mirrors the host contract). */
export interface EnhanceResult {
    /** The rewritten prompt, or '' when unavailable. */
    readonly text: string;
}
/** One prediction result (mirrors the host contract). */
export interface SuggestResult {
    /** Single-line predicted prompt (or continuation suffix), or '' when unavailable. */
    readonly text: string;
}
/** One bridge call's options. */
export interface SuggestOptions {
    /**
     * The draft being continued. Present means "finish this message"; the answer
     * is the text that follows the draft, not a fresh prompt.
     */
    readonly draft?: string;
    /** Cancellation (a new keystroke or a submit aborts it). */
    readonly signal?: AbortSignal;
}
/** The mounted bridge: fetch one prediction, or '' when unavailable. */
export interface SuggestBridge {
    /**
     * Ask the host for a predicted next prompt, or for the rest of a draft.
     * @param context - recent conversation text.
     * @param options - the draft being continued and/or the abort signal.
     * @returns the predicted single line (or continuation suffix), '' when unavailable.
     */
    fetch(context: string, options?: SuggestOptions): Promise<string>;
    /**
     * Rewrite a draft into a structured prompt.
     * @param draft - the composer draft.
     * @returns the rewritten prompt, or '' when the rewrite failed/unavailable.
     */
    enhance(draft: string): Promise<string>;
    /**
     * Rewrite a draft, yielding the accumulated text as it arrives.
     *
     * Yields nothing when the host stream is unavailable, so the caller can fall
     * back to {@link enhance}.
     * @param draft - the composer draft.
     * @returns each partial rewrite (raw), ending with the sanitized final text.
     */
    enhanceStream(draft: string): AsyncGenerator<string>;
}
/**
 * Mount this package's host face on the client Remote service.
 *
 * Must run inside a context that injects `remote`; the namespace service it
 * installs is `remote.<namespace>` (see the gateway's `remoteServiceKey`), so
 * binding happens from a second injected context that waits for that service.
 * @param ctx - a context with `remote` injected.
 * @returns true when the contribution mounted.
 */
export declare function mountContribution(ctx: unknown): Promise<boolean>;
/**
 * Bind the mounted namespace service into a bridge.
 * @param ctx - a context with `remote.promptSuggest` injected.
 * @returns the bridge, or null when the namespace is not callable.
 */
export declare function createBridge(ctx: unknown): SuggestBridge | null;
/**
 * Publish the mounted bridge to the composer entry.
 * @param bridge - the mounted bridge, or null when unavailable.
 */
export declare function setActiveBridge(bridge: SuggestBridge | null): void;
/**
 * Subscribe to bridge availability.
 * @param fn - listener invoked whenever the bridge changes.
 * @returns the unsubscribe disposer.
 */
export declare function subscribeBridge(fn: () => void): () => void;
/** The mounted bridge, or null when the host face is unavailable. */
export declare function getActiveBridge(): SuggestBridge | null;
/**
 * Flatten the visible conversation into role-tagged text for the predictor.
 *
 * Reads the rendered rows (they carry both sides of the conversation, which the
 * node projection does not) and normalizes whitespace so the prompt stays
 * compact. Rows whose flow kind is not a conversation turn are skipped: a tool
 * call card, a plan block or a diff summary is not something the user said.
 * @returns the context tail, or '' when the conversation is not readable.
 */
export declare function buildContext(): string;
//# sourceMappingURL=suggest.d.ts.map