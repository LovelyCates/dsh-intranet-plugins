import type { ReactElement } from 'react';
import type { Context as ClientContext } from '@deepseek-ai/cordis';
/** Where in the transcript a quote came from (element + text offsets). */
export interface QuoteAnchor {
    /** Element that held the selection when the quote was taken. */
    readonly element: Element;
    /** Offset of the selection start inside the element's textContent. */
    readonly start: number;
    /** Offset of the selection end inside the element's textContent. */
    readonly end: number;
}
/** One queued quote. */
export interface QuoteEntry {
    /** Stable identity, used by the card's per-row actions. */
    readonly id: number;
    /** Display number (1-based, renumbered on every change). */
    readonly n: number;
    /** Quoted text as the user selected it. */
    readonly text: string;
    /** Transcript anchor for the badge, null when the quote came from elsewhere. */
    readonly anchor: QuoteAnchor | null;
    /** Opening code fence captured with the selection, null for prose. */
    readonly fence: string | null;
    /** The user's comment on the quote, '' when there is none. */
    readonly comment: string;
    /** Whether the formatted block carries the reply-per-quote instruction. */
    readonly perItem: boolean;
}
/** Subscribe to one session's quote list; returns the unsubscribe function. */
export declare function subscribeQuotes(sessionId: string | undefined, listener: () => void): () => void;
/** The session's quote list (identity-stable between changes). */
export declare function quoteEntries(sessionId: string | undefined): readonly QuoteEntry[];
/** Append one quote and return it. */
export declare function addQuoteEntry(sessionId: string | undefined, text: string, anchor: QuoteAnchor | null, extras?: {
    readonly fence?: string | null;
    readonly comment?: string;
    readonly perItem?: boolean;
}): QuoteEntry;
/** Drop one quote (the card's delete button). */
export declare function removeQuoteEntry(sessionId: string | undefined, entry: QuoteEntry): void;
/** Drop every quote (the card's x pill). */
export declare function clearQuotes(sessionId: string | undefined): void;
/** Rewrite one quote's text and comment (the card's edit button). */
export declare function editQuoteEntry(sessionId: string | undefined, entry: QuoteEntry, text: string, comment?: string): void;
/** The draft prefix a message gets: every quote, blocks separated by a blank line. */
export declare function quotePayload(entries: readonly QuoteEntry[]): string;
/** The composer's action face, as far as quote injection needs it. */
export interface QuoteInsertActions {
    /** Snapshot of the caret span plus the draft revision it belongs to. */
    captureInsertion(): {
        readonly draftRev: number;
    };
    /**
     * Insert plain text at a captured span.
     *
     * @param text - text to insert.
     * @param span - the captured revision with the span to replace.
     * @returns false when the draft moved on or submission locked the editor.
     */
    insertText(text: string, span: {
        readonly start: number;
        readonly end: number;
        readonly draftRev: number;
    }): boolean;
    /** Replace the whole draft (fallback when a span write is refused). */
    setDraft?(text: string): void;
    /** The composer's own send action (the button/Enter submission path). */
    submit?(): void;
}
/** Where the current selection sits, as an element + text offsets. */
export declare function selectionAnchor(): QuoteAnchor | null;
/** Install the quote card + pill + badge stylesheet once. */
export declare function ensureQuoteStyle(): void;
/** Props of the composer-side quote chrome. */
export interface QuoteOverlayProps {
    /** Session whose quote store is shown. */
    readonly sessionId: string | undefined;
    /** Current draft text (the primary control only sends with a non-empty draft). */
    readonly draft: string;
    /** Composer machine phase; quotes are only merged in while it is 'plain'. */
    readonly phase: string;
    /** The composer's public action face, provided by the slot. */
    readonly inputActions: QuoteInsertActions;
}
/**
 * The quote card above the composer plus the numbered badges over the quoted
 * transcript text. Renders nothing visible until the first quote exists: the
 * card stays collapsed to a "N 条注" pill until it is hovered, focused or
 * clicked, and the badges follow their text through the frame scheduler. The
 * queued notes are merged into the draft when the user starts a send.
 *
 * @param props - session, live composer facts and the composer's actions.
 */
export declare function QuoteOverlay({ sessionId, draft, phase, inputActions }: QuoteOverlayProps): ReactElement;
/** Parsed shapes a quoted run of a sent message carries. */
interface QuoteNotesData {
    readonly count: number;
    readonly texts: readonly string[];
}
/** The user-text candidate a matched quoted run produces. */
interface QuoteNotesCandidate {
    readonly id: string;
    readonly start: number;
    readonly end: number;
    readonly data: QuoteNotesData;
}
/** A uiConversation user-text rule (registered dynamically when available). */
export interface QuoteNotesRule {
    readonly id: string;
    readonly order: number;
    match: (text: string, from: number) => QuoteNotesCandidate | undefined;
}
/**
 * One comment pill for a sent message: the leading run of Markdown blockquote
 * lines the quote notes put before the prompt. Matching only at offset 0 keeps
 * a blockquote the user typed by hand mid-message untouched.
 */
export declare const QUOTE_NOTES_RULE: QuoteNotesRule;
/** Props of a conversation.user.text.node renderer, as far as quotes need them. */
interface QuoteNotesChipProps {
    readonly node?: {
        readonly data?: unknown;
    } | undefined;
}
/**
 * The sent-message stand-in for quoted text: a Codex-style "N 条注释" pill that
 * expands to the quoted lines. It renders inside the message bubble, so it
 * re-enables normal white-space (the bubble is pre-wrap) and sits full width of
 * its own line.
 */
export declare function QuoteNotesChip({ node }: QuoteNotesChipProps): ReactElement;
/**
 * Register the sent-message comment pill once: one uiConversation user-text
 * rule plus its conversation.user.text.node renderer, behind a single
 * uiConversation/slots injection so a host without them keeps working (the raw
 * blockquote then shows as plain text, as before).
 */
export declare function bindQuoteNotes(ctx: ClientContext): void;
export {};
//# sourceMappingURL=quoteMarks.d.ts.map