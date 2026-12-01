import type { Config } from './config.ts';
/** Complete validated CSV records with a unique, nonempty header. */
export interface Table {
    columns: string[];
    rows: string[][];
}
/**
 * Parse an entire bounded UTF-8 CSV without inferring delimiters or numbers.
 * @param bytes - Complete file contents admitted by the filesystem byte limit.
 * @param delimiter - Explicit single-character field separator.
 * @param config - Record, field and cell limits.
 * @param signal - Cancellation checked before parsing and after every record.
 * @returns Header and complete data records, excluding physically empty lines.
 */
export declare function parseCsv(bytes: Uint8Array, delimiter: string, config: Config, signal: AbortSignal): Table;
