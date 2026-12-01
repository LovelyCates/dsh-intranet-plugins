/**
 * Durable report storage over the harness storage domain. The `data_quality`
 * domain keeps one record per profile/clean/verify/citations run, keyed by an
 * injected timestamp plus a path fingerprint, so reports survive a restart
 * and stay queryable without touching the session log.
 * @module dsh-data-quality/store
 */
import z from 'zod';
/** Zod schema of one persisted report record (durable-boundary validation). */
export declare const reportRecordSchema: z.ZodObject<{
    kind: z.ZodEnum<{
        profile: "profile";
        clean: "clean";
        verify: "verify";
        citations: "citations";
        "clean-diff": "clean-diff";
    }>;
    at: z.ZodNumber;
    dataset: z.ZodString;
    report: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, z.core.$strip>;
/** One persisted report record. */
export interface ReportRecord {
    readonly kind: 'profile' | 'clean' | 'verify' | 'citations' | 'clean-diff';
    /** Injected run timestamp (epoch ms). */
    readonly at: number;
    /** Workspace-relative dataset path as the caller gave it. */
    readonly dataset: string;
    /** The full run report (profile/clean/verify/citations shape by `kind`). */
    readonly report: Record<string, unknown>;
}
/** A persisted report plus its storage key (the query surface's return value). */
export interface StoredReport extends ReportRecord {
    /** The storage key the record was written under. */
    readonly key: string;
}
/** The `dsh-data-quality` storage-domain declaration. */
export declare const dataQualityDomainSpec: {
    name: string;
    version: number;
    tables: {
        reports: import("@deepseek-ai/dsh-storage-domain").DomainTableSpec<string, ReportRecord>;
    };
};
/** Handle over the reports table with deterministic key construction. */
export interface ReportStore {
    /**
     * Persist one run report.
     * @param record - the report envelope (kind/dataset/at/report).
     * @returns the storage key the record was written under.
     */
    put(record: ReportRecord): Promise<string>;
    /**
     * Read one persisted report.
     * @param key - the key {@link put} returned.
     * @returns the record, or `undefined` when absent.
     */
    get(key: string): ReportRecord | undefined;
    /**
     * Snapshot of every record of one kind, ordered by key (chronological).
     * @param kind - the report kind.
     * @returns the stored reports (empty when none match).
     */
    list(kind: ReportRecord['kind']): StoredReport[];
}
/**
 * Whether `key` is a well-formed, path-safe storage report key. Rejects any
 * key with separators, traversal, or unexpected characters before it can be
 * handed to the storage backend.
 * @param key - candidate report key.
 * @returns whether the key matches the deterministic report-key format.
 */
export declare function isValidReportKey(key: string): boolean;
/**
 * Build the storage key for one run: `YYYYMMDDHHmmssSSS-<kind>-<pathFp>`.
 * UTC digits keep the key timezone-independent and filename-safe everywhere.
 * @param record - the report envelope.
 * @returns the deterministic key.
 */
export declare function reportKeyOf(record: ReportRecord): string;
//# sourceMappingURL=store.d.ts.map