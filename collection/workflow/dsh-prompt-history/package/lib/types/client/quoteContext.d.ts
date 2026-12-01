/**
 * What the user selected, and how it becomes a quote in the draft.
 *
 * The composer's quote used to be a bare markdown blockquote: the model got the
 * text but not where it came from, and a selected code block arrived as prose.
 * This module captures the selection's source (conversation row and turn), the
 * fence/language when it is code, and formats a quote that carries both — the
 * cheap half of what `dsh-client-ui-quote` does, without touching any host
 * internal API.
 *
 * @module dsh-prompt-history/client/quoteContext
 */
/** One captured selection. */
export interface QuoteContext {
    /** The selected text, verbatim. */
    readonly text: string;
    /** The conversation row the selection starts in, when there is one. */
    readonly row: HTMLElement | null;
    /** Opening fence (```` ```ts ````) when the selection is code, else null. */
    readonly fence: string | null;
}
/**
 * Capture the current document selection as a quote.
 * @returns the context, or null when nothing usable is selected.
 */
export declare function captureQuoteContext(): QuoteContext | null;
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
export declare function formatQuote(context: QuoteContext, comment: string, perItem: boolean): string;
//# sourceMappingURL=quoteContext.d.ts.map