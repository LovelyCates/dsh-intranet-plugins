/**
 * Host half of the prompt-suggestion bridge.
 *
 * The browser cannot reach a model: the harness owns `ctx.llm` (provider
 * routes, credentials, quota). This service exposes one Remote method to the
 * plugin's client half through the Typert Gateway, so the composer can ask the
 * host for a predicted next prompt — or for the rest of a message the user is
 * halfway through typing.
 *
 * @module dsh-prompt-history/suggest
 */
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type { Context } from '@deepseek-ai/cordis';
/** One prediction request from the composer. */
export interface SuggestRequest {
    /** Recent conversation, oldest → newest, already flattened to plain text. */
    readonly context: string;
    /**
     * What the user has typed so far, when this is a continuation request.
     *
     * A non-empty draft means "finish this message": the answer is the text that
     * follows it, never a fresh prompt. Absent or empty is the next-prompt
     * prediction for an idle composer.
     */
    readonly draft?: string;
    /** Provider route override; the host default is used when absent. */
    readonly provider?: string;
    /** Provider-owned model id override; the host default is used when absent. */
    readonly model?: string;
}
/** One prompt-enhancement request. */
export interface EnhanceRequest {
    /** The composer draft to rewrite into a structured prompt. */
    readonly draft: string;
    /** Provider route override; the host default is used when absent. */
    readonly provider?: string;
    /** Provider-owned model id override; the host default is used when absent. */
    readonly model?: string;
}
/** One prompt-enhancement result. `text` is '' when the rewrite failed. */
export interface EnhanceResult {
    /** The rewritten prompt, or '' when unavailable. */
    readonly text: string;
}
/** One prediction result. `text` is '' when no suggestion could be produced. */
export interface SuggestResult {
    /** Single-line predicted prompt (or continuation suffix), or '' when unavailable. */
    readonly text: string;
}
/** Prompt-suggestion Remote service: turns recent conversation into a next prompt. */
export declare class PromptSuggestService extends TypertRemoteService {
    constructor(ctx: Context);
    /**
     * One enhancement call through the host LLM, as a stream of frames.
     *
     * Shared by both remote faces: {@link enhance} consumes the frames and keeps
     * the last one, {@link enhanceStream} forwards them so the panel fills in
     * while the model writes. The last frame is ALWAYS terminal — the sanitized
     * rewrite on success, `''` when the call failed or timed out — so a broken
     * stream surfaces as the panel's retry hint instead of leaving half a rewrite
     * behind for Apply.
     * @param request - the draft to rewrite and optional route override.
     * @param signal - carrier cancellation for this logical stream.
     * @returns each accumulated rewrite, then the terminal text.
     */
    private enhanceFrames;
    /**
     * Rewrite a composer draft into a structured prompt.
     *
     * One auxiliary call through the host's own LLM service, mirroring the
     * suggestion path: the same route resolution, a cancellation signal, and no
     * thrown errors — a failure is an empty result the browser renders as a hint.
     * @param request - the draft to rewrite and optional route override.
     * @returns the rewritten prompt, or '' when unavailable.
     */
    enhance(request: EnhanceRequest): Promise<EnhanceResult>;
    /**
     * Stream a draft rewrite as the model writes it.
     *
     * Same contract as {@link enhance}, but every frame carries the text
     * accumulated so far, so the compare panel fills in instead of holding a
     * blank spinner until the whole answer arrives. The final frame is the
     * sanitized rewrite (`''` when the call failed or was refused).
     * @param request - the draft to rewrite and optional route override.
     * @param signal - carrier cancellation for this logical stream.
     * @returns accumulated text after each delta, then the terminal text.
     */
    enhanceStream(request: EnhanceRequest, signal?: AbortSignal): AsyncGenerator<EnhanceResult>;
    suggest(request: SuggestRequest): Promise<SuggestResult>;
}
//# sourceMappingURL=suggest.d.ts.map