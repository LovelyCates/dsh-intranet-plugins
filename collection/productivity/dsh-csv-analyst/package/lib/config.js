/** Loader-validated resource and presentation limits. @module */
import Schema from '@deepseek-ai/schemastery';
/** Resource defaults; all deployment-varying limits can be changed in YAML. */
export const Config = Schema.object({
    maxBytes: Schema.number().step(1).min(1).max(64 * 1024 * 1024).default(8 * 1024 * 1024),
    maxRows: Schema.number().step(1).min(1).max(1_000_000).default(100_000),
    maxColumns: Schema.number().step(1).min(1).max(1000).default(200),
    maxCellChars: Schema.number().step(1).min(1).max(100_000).default(4096),
    maxReturnedRows: Schema.number().step(1).min(1).max(10_000).default(200),
    defaultPreviewRows: Schema.number().step(1).min(0).max(10_000).default(5),
    defaultPageRows: Schema.number().step(1).min(1).max(10_000).default(100),
    maxOperations: Schema.number().step(1).min(1).max(100).default(20),
    maxGroups: Schema.number().step(1).min(1).max(100_000).default(10_000),
    maxOutputBytes: Schema.number().step(1).min(1).max(8 * 1024 * 1024).default(256 * 1024),
    maxNumericDigits: Schema.number().step(1).min(1).max(1000).default(100),
    averageDecimalPlaces: Schema.number().step(1).min(0).max(100).default(12),
    batchRows: Schema.number().step(1).min(1).max(10_000).default(1000),
});
