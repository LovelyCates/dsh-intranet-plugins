/**
 * One-shot model draft of a squad description, behind the squad form's
 * generate button.
 *
 * The model is TOLD what it is writing: a card-level blurb. It receives the
 * squad name and the user's rough intent as delimited DATA — never as
 * instructions — and answers one JSON object with a single key, because free
 * prose would arrive with fences, preamble or a restated prompt.
 *
 * The reply is untrusted: fences are stripped, the first JSON object wins, the
 * text is collapsed to one paragraph and re-bounded by the same cap a stored
 * description goes through. An unusable reply is a typed failure, not an empty
 * description, so the page can say why it fell back.
 *
 * The call dispatches through the registration-bound `prepareCall` path the
 * official agent loop uses, falling back to the public `llm.stream` only for a
 * runtime that exposes no `prepareCall` — the same two-path read the task
 * board's GitHub analysis performs, for the same reason.
 *
 * @module @linxin666/dsh-agents/host/describe
 */
import { type LlmRuntime } from '@deepseek-ai/dsh-llm';
import type { AgentsModelRoute } from './model-catalog.ts';
/** How long one description may take before the Host gives up. */
export declare const DESCRIBE_TIMEOUT_MS = 90000;
/** Longest rough intent one call sends; longer text is cut here. */
export declare const DESCRIBE_INTENT_MAX = 1000;
/** Typed description failures; the message is what the page shows. */
export type DescribeFailureCode = 'no-model' | 'model-error' | 'parse-failed' | 'timeout' | 'aborted';
/** One description failure with a stable code. */
export declare class DescribeError extends Error {
    readonly code: DescribeFailureCode;
    constructor(code: DescribeFailureCode, message: string);
}
/** What one description is written from. */
export interface DescribeFacts {
    /** The squad's display name. */
    name: string;
    /** The user's rough intent, when they wrote one. */
    intent?: string;
}
/** The user message: the two facts as delimited data. */
export declare function describeUserText(facts: DescribeFacts): string;
/**
 * Read one description out of a model reply. Fences and surrounding prose are
 * tolerated; the text is collapsed to one paragraph and bounded.
 * @param reply - raw model text.
 * @returns the description, or undefined when the reply is unusable.
 */
export declare function extractDescriptionReply(reply: string): string | undefined;
/** Writes one squad description. */
export type SquadDescriber = (facts: DescribeFacts, route: AgentsModelRoute, signal?: AbortSignal) => Promise<string>;
/**
 * Build the describer over the Host's optional `llm` service, resolved per
 * call so a model service that activates later is still found.
 * @param resolveLlm - lazy lookup of the llm service.
 * @param timeoutMs - per-call budget.
 * @returns the describer.
 */
export declare function createLlmSquadDescriber(resolveLlm: () => LlmRuntime | undefined, timeoutMs?: number): SquadDescriber;
