export interface PimRow {
    sku: string;
    title: string;
    gtin: string;
    price: string;
}
export interface PimIssue {
    sku: string;
    field: string;
    code: string;
}
export type PimErrorCode = 'E_PIM_CSV_EMPTY' | 'E_PIM_HEADER' | 'E_PIM_CSV_ROW';
export declare class PimError extends Error {
    readonly code: PimErrorCode;
    /** Technical detail for logs — never shown to the user. */
    readonly detail: string;
    constructor(code: PimErrorCode, detail?: string);
}
export declare function gtinValid(raw: string): boolean;
export interface GtinInfo {
    gtin: string;
    valid: boolean;
    format: 'GTIN-8' | 'GTIN-12' | 'GTIN-13' | 'GTIN-14' | 'unknown';
    indicator: number | null;
    variable_measure: boolean;
}
export declare function gtinInfo(raw: string): GtinInfo;
export declare function parseCsv(text: string): PimRow[];
export declare function validateRows(rows: PimRow[]): PimIssue[];
/**
 * SSCC (Serial Shipping Container Code) check per the GS1 General Specifications: 18 digits,
 * the final digit is the mod-10 check digit computed over the first 17 with weights 3/1 from the right.
 */
export interface SsccResult {
    sscc: string;
    valid: boolean;
    reason?: string;
}
export declare function ssccCheck(raw: string): SsccResult;
