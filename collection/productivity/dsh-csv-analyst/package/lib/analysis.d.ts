import type { Config } from './config.ts';
import type { Table } from './csv.ts';
import type { InspectArgs, InspectResult, QueryArgs, QueryResult } from './schema.ts';
/** File identity for one completed bounded read. */
export interface Source {
    path: string;
    sha256: string;
    bytes: number;
    delimiter: string;
}
/**
 * Compute quality counts over every record and return a bounded preview.
 * @param table - Complete validated records.
 * @param args - Validated inspection arguments.
 * @param source - Identity of the bytes actually read.
 * @param config - Resource limits.
 * @param signal - Cancellation during quality scanning.
 * @returns Full-file quality counts and an explicitly marked sample.
 */
export declare function inspectTable(table: Table, args: InspectArgs, source: Source, config: Config, signal: AbortSignal): Promise<InspectResult>;
/**
 * Filter, aggregate, sort and page a complete table without executing user code.
 * @param table - Complete validated records.
 * @param args - Schema-validated declarative query.
 * @param source - Identity of the bytes actually read.
 * @param config - Resource and average-rounding limits.
 * @param signal - Cancellation during full-table scanning.
 * @returns Exact decimal strings, full counts, and explicitly marked paging.
 */
export declare function queryTable(table: Table, args: QueryArgs, source: Source, config: Config, signal: AbortSignal): Promise<QueryResult>;
