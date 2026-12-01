/**
 * Pure, dependency-free core for dsh-plugin-bilingual-readme (Bilingual README Check).
 * Reads only metadata from session events; never prompts, tool bodies or file contents.
 */
/** Strip credential-looking substrings before anything is printed. */
export declare function redact(value: unknown): string;
export declare function isRecord(value: unknown): value is Record<string, unknown>;
export declare function analyze(events: readonly unknown[]): any;
export declare function formatReport(a: any, opts?: {
    json?: boolean;
}): string;
