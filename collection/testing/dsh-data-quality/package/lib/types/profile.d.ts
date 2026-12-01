/**
 * Deterministic dataset profiling: per-column type inference, missingness,
 * cardinality, numeric distribution, IQR outlier counts, and duplicate-row
 * detection. Pure functions over a parsed {@link Table} — no clock, no RNG,
 * no I/O; `generatedAt` is injected by the caller.
 * @module dsh-data-quality/profile
 */
import { type EncodingInfo, type Table } from './dataset.js';
import { type DataQualityScorecard, type ScorecardDimensionName } from './scorecard.js';
/** Inferred column type from parsed cell classes. */
export type InferredType = 'number' | 'date' | 'boolean' | 'string' | 'empty' | 'mixed';
/** Numeric distribution of one numeric column. */
export interface NumericProfile {
    /** Number of numeric values the distribution covers. */
    readonly count: number;
    /** Distinct numeric values among the profiled rows. */
    readonly distinct: number;
    readonly min: number;
    readonly max: number;
    readonly mean: number;
    readonly median: number;
    readonly p25: number;
    readonly p75: number;
    /** Values outside `[p25 - 1.5*IQR, p75 + 1.5*IQR]`. */
    readonly outliers: number;
}
/** One column's profile card. */
export interface ColumnProfile {
    readonly name: string;
    readonly inferredType: InferredType;
    /** Missing cells over the profiled rows. */
    readonly missing: number;
    /** `missing / profiledRows` (0 when the column has no rows). */
    readonly missingRate: number;
    /** Distinct non-missing values over the profiled rows. */
    readonly unique: number;
    /** Numeric distribution; present only for `number` columns with values. */
    readonly numeric?: NumericProfile;
    /** Up to 5 most frequent values for low-cardinality (<= 10 distinct) string/boolean columns. */
    topValues?: Array<{
        readonly value: string;
        readonly count: number;
    }>;
    /** Suspicion notes, e.g. mixed-type composition. */
    notes: string[];
}
/** Full-content duplicate detection over ALL rows. */
export interface DuplicateDetection {
    /** Rows whose full sha256 content duplicates an earlier row. */
    readonly duplicateRows: number;
    /** `duplicateRows / rowCount` (0 when the table has no rows). */
    readonly duplicateRate: number;
    /** 0-based indexes of duplicated rows, capped by the sample limit. */
    readonly duplicateSampleRowIndexes: number[];
}
/** The full profile report (also the persisted and tool-returned value). */
export interface ProfileReport {
    /** The persisted-report schema version (see {@link REPORT_SCHEMA_VERSION}). */
    readonly schemaVersion: number;
    readonly dataset: string;
    readonly rowCount: number;
    /** Whether column cards describe a systematic sample rather than every row. */
    readonly sampled: boolean;
    /** Rows the column cards were computed over. */
    readonly profiledRows: number;
    readonly columnCount: number;
    /** Rows whose full content duplicates an earlier row (over ALL rows). */
    readonly duplicateRows: number;
    /** `duplicateRows / rowCount` (0 when the table has no rows). */
    readonly duplicateRate: number;
    /** 0-based indexes of duplicated rows (capped by the configured sample limit). */
    readonly duplicateSampleRowIndexes: number[];
    /** DAMA six-dimension quality scorecard. */
    readonly scorecard: DataQualityScorecard;
    /** Detected file encoding (BOM/UTF-8 validity); present only for file-loaded tables. */
    readonly encoding?: EncodingInfo;
    columns: ColumnProfile[];
    /** Storage-domain key of the persisted report, when persistence is on (set by the provider). */
    readonly reportKey?: string;
    /** Injected generation timestamp (epoch ms). */
    readonly generatedAt: number;
}
/** Compute the numeric distribution of already-parsed values. */
export declare function numericProfile(values: readonly number[]): NumericProfile | undefined;
/**
 * Detect full-content duplicate rows with a bounded sample of their 0-based
 * indexes. The first occurrence of each content is never counted; later rows
 * with identical full content are duplicates.
 * @param table - the parsed dataset.
 * @param options - sample cap and optional abort signal.
 * @returns the duplicate count, rate, and capped sample indexes.
 */
export declare function detectDuplicateRows(table: Table, options: {
    sampleLimit: number;
    signal?: AbortSignal | undefined;
}): DuplicateDetection;
/** Count rows whose full content duplicates an earlier row (first occurrence is not counted). */
export declare function countDuplicateRows(table: Table, signal?: AbortSignal): number;
/**
 * Profile a parsed table. Column cards are computed over a deterministic
 * systematic sample when `sample` is given; row counts and duplicate counts
 * always cover the full table.
 * @param table - the parsed dataset.
 * @param options - dataset label, optional sample size, injected timestamp, abort signal.
 * @returns the profile report.
 */
export declare function profileTable(table: Table, options: {
    dataset: string;
    sample?: number | undefined;
    generatedAt: number;
    signal?: AbortSignal | undefined;
    duplicateSampleLimit?: number | undefined;
    declaredSchema?: Readonly<Record<string, InferredType>> | undefined;
    scorecardWeights?: Readonly<Record<ScorecardDimensionName, number>> | undefined;
}): ProfileReport;
/** Human-readable profile summary for the tool's Native render. */
export declare function renderProfileText(report: ProfileReport): string;
//# sourceMappingURL=profile.d.ts.map