/**
 * Pure, dependency-free core for dsh-plugin-session-archive.
 *
 * Turns a DSH session event log into a redacted Markdown/JSON transcript.
 * Only allowlisted text fields are read; no arbitrary event data is serialized,
 * and no network or filesystem access happens here.
 */
export interface ExportOptions {
    /** Hard cap on the returned text, in UTF-8 bytes. */
    maxBytes?: number;
    /** Max characters kept from one tool result. */
    toolResultChars?: number;
}
export interface ExportRow {
    seq: number | null;
    time: number | null;
    type: string;
    text: string;
    route?: {
        provider: string;
        model: string;
    };
}
export declare const DEFAULT_MAX_BYTES: number;
/** Strip credential-looking substrings from any string we are about to emit. */
export declare function redact(value: unknown): string;
/** Extract plain text from DSH content blocks without touching unknown fields. */
export declare function textOf(content: unknown): string;
/** Convert events into safe, renderable rows. Unknown event types are ignored. */
export declare function rowsFromEvents(events: readonly unknown[], options?: ExportOptions): ExportRow[];
/** Cut at a character boundary so the result never exceeds maxBytes. */
export declare function truncateUtf8(text: string, maxBytes: number): string;
export declare function exportMarkdown(events: readonly unknown[], options?: ExportOptions): string;
export declare function exportJson(events: readonly unknown[], options?: ExportOptions): string;
