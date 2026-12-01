/**
 * Dataset loading for `dsh-data-quality`: workspace-confined path resolution,
 * size/row guards, and deterministic parsers for CSV/TSV/JSON/JSONL. All
 * parsing is hand-rolled (no external runtime dependencies) and bounded by
 * the resolved config; oversized inputs reject loudly with actionable hints.
 * @module dsh-data-quality/dataset
 */
import type { JsonValue } from '@deepseek-ai/dsh-util-values';
import type { ResolvedConfig } from './config.js';
/** One cell of a tabular dataset: a JSON scalar, `null` for missing, or a nested JSON value (document rows). */
export type Cell = JsonValue;
/** One dataset row keyed by column name. */
export type Row = Record<string, Cell>;
/** Detected file encoding metadata (BOM presence + UTF-8 validity). */
export interface EncodingInfo {
    /** `'utf-8'` when a UTF-8 byte-order mark was present, else `null`. */
    readonly bom: 'utf-8' | null;
    /** Whether the bytes decode as valid UTF-8 (no replacement characters forced). */
    readonly validUtf8: boolean;
}
/** A tabular dataset: ordered columns plus rows. */
export interface Table {
    /** Column names in file order. */
    readonly columns: string[];
    /** Rows, each carrying every declared column (missing cells are `null`). */
    readonly rows: Row[];
    /** Detected file encoding; present only for tables loaded from a file. */
    readonly encoding?: EncodingInfo;
}
/** The root form a document load returns (citation checking walks this). */
export type DocumentRoot = {
    readonly kind: 'table';
    readonly columns: string[];
    readonly rows: Row[];
} | {
    readonly kind: 'json';
    readonly value: unknown;
};
/** Raised for every user-facing dataset failure; `code` is stable for tests and tooling. */
export declare class DatasetError extends Error {
    readonly code: 'path-escape' | 'extension-denied' | 'not-found' | 'too-large' | 'too-many-rows' | 'malformed' | 'not-tabular';
    /**
     * @param code - stable machine-readable reason.
     * @param message - actionable human-readable detail.
     */
    constructor(code: 'path-escape' | 'extension-denied' | 'not-found' | 'too-large' | 'too-many-rows' | 'malformed' | 'not-tabular', message: string);
}
/**
 * Resolve `requested` inside `root`, rejecting escapes and disallowed
 * extensions. Both sides go through `path.resolve` before comparison so
 * Windows backslash/forward-slash mixes never defeat the containment check.
 * @param root - absolute workspace root.
 * @param requested - the caller-supplied path (relative to root, or absolute inside root).
 * @param config - resolved config (extension allowlist).
 * @returns the normalized absolute path inside `root`.
 */
export declare function resolveWorkspacePath(root: string, requested: string, config: ResolvedConfig): string;
/**
 * Short deterministic fingerprint of a dataset path, used in storage keys.
 * @param datasetPath - the workspace-relative dataset path as callers gave it.
 * @returns an 8-hex-char fingerprint.
 */
export declare function pathFingerprint(datasetPath: string): string;
/** Assert the abort signal has not fired; throws the signal reason otherwise. */
export declare function throwIfAborted(signal: AbortSignal | undefined): void;
/**
 * Detect a UTF-8 byte-order mark and validate the byte sequence. Invalid
 * UTF-8 is a data-quality finding the profile reports (`validUtf8: false`)
 * rather than a structural error that blocks the read — the decoded text
 * keeps U+FFFD replacement characters so the profile can still run.
 * @param buffer - raw file bytes.
 * @returns the encoding metadata.
 */
export declare function detectEncoding(buffer: Uint8Array): EncodingInfo;
/**
 * Read a dataset file under the size cap, detecting its encoding.
 * @param absolutePath - normalized absolute path (from {@link resolveWorkspacePath}).
 * @param config - resolved config (size cap).
 * @param signal - optional abort signal honored around the read.
 * @returns the decoded UTF-8 text plus its encoding metadata.
 */
export declare function readDatasetFile(absolutePath: string, config: ResolvedConfig, signal?: AbortSignal): Promise<{
    text: string;
    encoding: EncodingInfo;
}>;
/**
 * Parse CSV/TSV text (RFC-4180-style: quoted fields, `""` escapes, CRLF/LF).
 * The first record is the header; short records pad with `null`, long records
 * fail loud. An empty field parses as `null` (missing).
 * @param text - file text.
 * @param delimiter - field delimiter (`,` or tab).
 * @param config - resolved config (row cap).
 * @param signal - optional abort signal, checked per 1024-record stride.
 * @returns the parsed table.
 */
export declare function parseDelimited(text: string, delimiter: string, config: ResolvedConfig, signal?: AbortSignal): Table;
/**
 * Parse a JSON or JSONL text into a tabular dataset. JSON must be an array of
 * flat objects; JSONL is one object per line. Non-scalar cell values are kept
 * as-is (engines treat them as non-scalar).
 * @param text - file text.
 * @param extension - `.json` or `.jsonl`.
 * @param config - resolved config (row cap).
 * @param signal - optional abort signal.
 * @returns the parsed table.
 */
export declare function parseJsonTable(text: string, extension: string, config: ResolvedConfig, signal?: AbortSignal): Table;
/**
 * Load a tabular dataset from a file already resolved inside the workspace.
 * @param absolutePath - normalized absolute dataset path.
 * @param config - resolved config.
 * @param signal - optional abort signal.
 * @returns the parsed table.
 */
export declare function loadTable(absolutePath: string, config: ResolvedConfig, signal?: AbortSignal): Promise<Table>;
/**
 * Load a dataset as a citation-checkable document root: CSV/TSV become
 * `{ columns, rows }` (so `rows[3].nav` resolves), JSON is the parsed value,
 * JSONL is the array of parsed lines.
 * @param absolutePath - normalized absolute dataset path.
 * @param config - resolved config.
 * @param signal - optional abort signal.
 * @returns the document root.
 */
export declare function loadDocument(absolutePath: string, config: ResolvedConfig, signal?: AbortSignal): Promise<DocumentRoot>;
/**
 * Deterministic systematic sample: every `ceil(total / count)`-th row from
 * index 0. No clock, no RNG — the same input always yields the same sample.
 * @param rows - full row list.
 * @param count - requested sample size.
 * @returns the sampled rows (identity when `count >= rows.length`).
 */
export declare function sampleRows(rows: Row[], count: number): Row[];
/**
 * Missingness: `null`, `undefined`, or a string empty after trimming. A
 * whitespace-only cell counts as missing even before any `trim` clean rule.
 * @param cell - the cell to test (`undefined` when the column is absent).
 * @returns whether the cell is missing.
 */
export declare function isMissing(cell: Cell | undefined): boolean;
/** Strict full-string numeric parse (no thousands separators, no unit suffixes). */
export declare function parseNumeric(cell: Cell | undefined): number | undefined;
/** Deterministic date-format labels in {@link DATE_PATTERNS} order. */
declare const DATE_FORMATS: readonly ["iso-date", "slash-date", "datetime"];
/** The format label of a recognized date cell (source pattern, not the epoch). */
export type DateFormat = (typeof DATE_FORMATS)[number];
/** A recognized date cell: its parsed epoch plus the source format label. */
export interface DateParse {
    /** Epoch milliseconds (UTC). */
    readonly epoch: number;
    /** Which {@link DATE_PATTERNS} entry matched. */
    readonly format: DateFormat;
}
/**
 * Deterministic date parse to epoch milliseconds. Accepts `YYYY-MM-DD`,
 * `YYYY/MM/DD`, and ISO-like datetimes (date-only forms read as UTC midnight).
 * Calendar-invalid dates (e.g. 2025-13-40) reject. Returns `undefined` when
 * the cell is not a recognized date.
 * @param cell - the cell to parse (`undefined` when the column is absent).
 * @returns epoch milliseconds, or `undefined`.
 */
export declare function parseDate(cell: Cell | undefined): number | undefined;
/**
 * Parse one date cell to its epoch plus source format label.
 * @param cell - the cell to parse (`undefined` when the column is absent).
 * @returns the parsed date, or `undefined` when the cell is not a recognized date.
 */
export declare function parseDateCell(cell: Cell | undefined): DateParse | undefined;
/**
 * The format label of a recognized date cell (`iso-date` / `slash-date` /
 * `datetime`); `undefined` when the cell is not a recognized date. Used to
 * measure a date column's format consistency.
 * @param cell - the cell to inspect (`undefined` when the column is absent).
 * @returns the source format label, or `undefined`.
 */
export declare function dateFormatOf(cell: Cell | undefined): DateFormat | undefined;
/** Boolean parse: true/false/yes/no/1/0, case-insensitive. */
export declare function parseBoolean(cell: Cell | undefined): boolean | undefined;
export {};
//# sourceMappingURL=dataset.d.ts.map