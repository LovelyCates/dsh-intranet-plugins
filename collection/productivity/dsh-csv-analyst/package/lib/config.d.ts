/** Loader-validated resource and presentation limits. @module */
import Schema from '@deepseek-ai/schemastery';
/** Limits applied independently to each tool call. */
export interface Config {
    /** Maximum file size in bytes; oversized input is refused, never sampled. */
    maxBytes: number;
    /** Maximum complete data records, excluding the header and empty lines. */
    maxRows: number;
    /** Maximum header fields. */
    maxColumns: number;
    /** Maximum UTF-16 code units in any header or cell. */
    maxCellChars: number;
    /** Maximum returned rows per page. */
    maxReturnedRows: number;
    /** Default preview size, capped by maxReturnedRows. */
    defaultPreviewRows: number;
    /** Default query page size, capped by maxReturnedRows. */
    defaultPageRows: number;
    /** Maximum filters, selected columns, group columns, metrics or sort keys. */
    maxOperations: number;
    /** Maximum distinct aggregation groups. */
    maxGroups: number;
    /** Maximum UTF-8 bytes of a serialized successful result. */
    maxOutputBytes: number;
    /** Maximum decimal digits per numeric input, including leading zeros. */
    maxNumericDigits: number;
    /** Decimal places for averages, rounded half up; sums remain exact. */
    averageDecimalPlaces: number;
    /** Records processed between cancellation checkpoints and event-loop yields. */
    batchRows: number;
}
/** Resource defaults; all deployment-varying limits can be changed in YAML. */
export declare const Config: Schema<Partial<Config>, Config>;
