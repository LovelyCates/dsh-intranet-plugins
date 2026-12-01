//#region src/ingest/table-json.d.ts
type HeaderMode = 'auto' | number;
interface IngestHint {
  /** 0-based table index inside the document; `auto` scores the candidates. */
  tableIndex?: number | 'auto';
  /** Header row index inside the chosen table; `auto` scores the rows. */
  headerRow?: HeaderMode;
  /** Force a second header row (two-level header: 技术分 / 技术方案). */
  headerRows?: 1 | 2;
  /**
   * Column aliases the calling plugin understands. These double as the strongest
   * table-selection signal: the table whose header carries these words is almost
   * always the table the plugin wants.
   */
  expectedColumns?: readonly string[];
  /** Extra name aliases, canonical field -> source header text. */
  columnMap?: Record<string, string>;
  /** Words in the caption above the table that identify the main table. */
  captionKeywords?: readonly string[];
  /** Emit a `列1..列N` header when no header row is detected. Default true. */
  syntheticHeader?: boolean;
  /** What to do when no table is found. Default `error`. */
  fallback?: 'error' | 'text';
  /** Rows to include in the confirmation preview. Default 5. */
  previewRows?: number;
  /** When the top two tables are within 20 points and no alias matched: ask or take the first. */
  ambiguous?: 'fail' | 'first';
  /** Join a table with the next one when both repeat the same header. Default true. */
  mergeAdjacent?: boolean;
  /** Keep `w:trPr/w:tblHeader` continuation tables as separate candidates. */
  separatePageTables?: boolean;
}
interface TableJson {
  target: string;
  tableIndex: number;
  /** Header row indices used (1 or 2 entries). */
  headerRows: number[];
  /** Column names, in grid order, after phantom columns are dropped. */
  columns: string[];
  /** Scalars found outside the table (report number, project name). */
  header: Record<string, string>;
  rows: Record<string, string>[];
  warnings: string[];
  /** Cells that were empty in the XML and filled from a vMerge above. */
  mergedCells: number;
  /** Group-label rows dropped from the data, kept so the UI can show them. */
  sections: SectionRow[];
  /** True when some row's cell spans did not add up to the grid width. */
  ragged: boolean;
}
interface SectionRow {
  /** The dropped row's position among the kept data rows (1-based). */
  beforeRow: number;
  name: string;
}
interface Candidate {
  /** Stable identity, e.g. "0" or "0.1" for a nested table. */
  tableId: string;
  tableIndex: number;
  score: number;
  rows: number;
  cols: number;
  headerRow: number | null;
  caption: string;
  reasons: string[];
  /** How many of `hint.expectedColumns` the header matched. */
  aliasHits: number;
  /** Set when the table sits inside another table's cell. */
  parentTable?: number;
  /** Tables merged into this one because they continue its header. */
  mergedFrom?: number[];
}
interface HeaderChoice {
  index: number;
  /** 1 or 2: a two-level header consumes two rows. */
  rows: number;
  score: number;
  synthetic: boolean;
  reasons: string[];
}
interface IngestResult {
  ok: boolean;
  table?: TableJson;
  candidates: Candidate[];
  header: HeaderChoice | null;
  /** Markdown table for "I extracted this, is it right?" confirmation. */
  preview: string;
  confidence: 'high' | 'medium' | 'low';
  warnings: string[];
  error?: string;
  /** Paragraph text, when the source had no usable table. */
  textFallback?: string[];
}
//#endregion
//#region src/ingest/ingest.d.ts
interface DocxIngest extends IngestResult {
  /** All tables before merging, for a table picker UI. */
  allTables: Candidate[];
  /** Paragraphs of the document body, for text fallback and header scalars. */
  paragraphs: string[];
  /** Tables that live inside cells of another table. */
  nestedTables: Candidate[];
}
/** Read a `.docx` into table JSON. */
export declare function ingestDocx(source: Buffer, filename: string, hint?: IngestHint): DocxIngest;
/** Formats the ingest layer can read today. */
type IngestFormat = 'docx' | 'xlsx' | 'csv' | 'json' | 'yaml' | 'txt';
export declare function formatOf(filename: string): IngestFormat | undefined;
/**
 * Read any supported file into table JSON.
 *
 * xlsx is deliberately not wired yet: the xlsx reader has its own specification and
 * landing it here half-done would make the failure mode look like a doc layout
 * problem. The dispatch is in place so the caller's code does not change when it lands.
 */
export declare function ingestToTable(source: Buffer, filename: string, hint?: IngestHint): IngestResult;
//#endregion
//#region src/ingest/xlsx.d.ts
/**
 * Minimal xlsx / xlsm reader.
 *
 * Scope: read the first visible worksheet (or a named/indexed one) into a grid of
 * strings, resolving the four things that make a naive reader silently wrong:
 *
 *  1. A shared string cell carries an *index* in `<v>`, not the string.
 *  2. An inline string keeps its text in `<is>`, so reading `<v>` yields `''`.
 *  3. A date is a number plus three levels of indirection: `c@style` → `cellXfs`
 *     → `numFmtId`; ids ≥ 164 live in `<numFmts>`.
 *  4. Sheet order comes from `workbook.xml` plus `_rels`, so `sheet1.xml` is not
 *     necessarily the first sheet.
 *
 * Formula cells contribute their cached `<v>`; nothing is recalculated, because a
 * rule that says "the total must equal the sum of the rows" has to see the number
 * the user's file actually contains.
 */
/** One worksheet reduced to text. */
interface SheetGrid {
  /** Sheet name as shown in Excel. */
  name: string;
  /** Package path of the worksheet part, e.g. `xl/worksheets/sheet1.xml`. */
  part: string;
  /** Row-major grid of cell text; trailing empty cells are trimmed per row. */
  grid: string[][];
  /** True when the sheet tab is hidden. */
  hidden: boolean;
  /** Warnings collected while reading this sheet. */
  warnings: string[];
}
/** Everything read out of one workbook. */
interface Workbook {
  sheets: SheetGrid[];
  /** `true` when the file declares the 1904 date system (older Mac files). */
  date1904: boolean;
  warnings: string[];
}
/**
 * Split a spreadsheet cell reference into zero-based row and column indices.
 *
 * @param reference - e.g. `B7`.
 * @returns `{ row: 6, col: 1 }`; both are 0 when the reference is unparseable.
 */
export declare function cellRef(reference: string): {
  row: number;
  col: number;
};
/**
 * Whether a number format renders a date.
 *
 * Quoted literals must be removed first: a unit suffix such as `0"月"` contains
 * `月`, not a date token, and treating it as a date turns `12` into 1900-01-12.
 *
 * @param code - the format code, e.g. `yyyy-mm-dd`.
 * @returns true when the format carries a date or time token.
 */
export declare function isDateFormat(code: string): boolean;
/**
 * Convert an Excel serial number to an ISO date.
 *
 * @param serial - days since the workbook epoch.
 * @param date1904 - whether the workbook uses the 1904 date system.
 * @returns `YYYY-MM-DD`, or `''` when the serial is not a usable date.
 */
export declare function serialToDate(serial: number, date1904: boolean): string;
/**
 * Read a workbook into per-sheet grids.
 *
 * @param buffer - the `.xlsx` / `.xlsm` bytes.
 * @returns every sheet, in workbook order.
 * @throws XlsxError when the file is not a readable workbook.
 */
export declare function readWorkbook(buffer: Buffer): Workbook;
//#endregion
//#region src/ingest/csv.d.ts
/**
 * CSV / TSV reader.
 *
 * Deliberately small: a delimited text file has no merged cells, no styles and no
 * multiple tables, so the only decisions are the delimiter, the quoting and the
 * character encoding. The encoding matters in practice — Chinese CSV exported
 * from Excel on Windows is frequently GB18030, not UTF-8, and decoding it as
 * UTF-8 yields replacement characters in every column name.
 */
/** Result of reading a delimited text file. */
interface DelimitedTable {
  /** Row-major grid; every row is padded to the width of the widest row. */
  grid: string[][];
  /** The delimiter that was used. */
  delimiter: string;
  /** The encoding that was used to decode the bytes. */
  encoding: string;
  warnings: string[];
}
/**
 * Decode bytes, falling back to GB18030 when the file is not valid UTF-8.
 *
 * @param buffer - raw file bytes.
 * @returns the text and the encoding used.
 */
export declare function decodeText(buffer: Buffer): {
  text: string;
  encoding: string;
};
/**
 * Guess the delimiter from the first non-empty line.
 *
 * @param text - the decoded file.
 * @returns the delimiter with the highest count on the first line.
 */
export declare function sniffDelimiter(text: string): string;
/**
 * Parse delimited text into a grid, honouring RFC 4180 quoting.
 *
 * @param text - the decoded file.
 * @param delimiter - field separator.
 * @returns rows of fields, padded to equal width.
 */
export declare function parseDelimited(text: string, delimiter: string): string[][];
/**
 * Read a `.csv` / `.tsv` file into a grid.
 *
 * @param buffer - raw bytes.
 * @param filename - used only to prefer the tab delimiter for `.tsv`.
 * @returns the grid plus what was inferred.
 */
export declare function readDelimited(buffer: Buffer, filename: string): DelimitedTable;
//#endregion
export type { Candidate, DelimitedTable, HeaderChoice, IngestFormat, IngestHint, IngestResult, SectionRow, SheetGrid, TableJson, Workbook };