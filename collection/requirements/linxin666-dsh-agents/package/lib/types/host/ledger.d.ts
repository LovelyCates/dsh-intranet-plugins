import { DSH_AGENTS_SCHEMA_VERSION, type RunRecord, type TeamDefinition } from '../protocol.ts';
/** Ledger file name inside the plugin directory. */
export declare const AGENTS_LEDGER_FILE = "ledger.json";
/** Lock file name beside it. */
export declare const AGENTS_LEDGER_LOCK_FILE = "ledger.json.lock";
/** How many runs the ledger keeps; the oldest are dropped on append. */
export declare const RUN_HISTORY_LIMIT = 200;
/** The persisted document. `revision` increases with every committed write. */
export interface AgentsLedgerDocument {
    schemaVersion: typeof DSH_AGENTS_SCHEMA_VERSION;
    revision: number;
    teams: TeamDefinition[];
    runs: RunRecord[];
}
/** What the browser panel reads. */
export interface AgentsLedgerData {
    teams: TeamDefinition[];
    runs: RunRecord[];
}
/** Construction options; every field has a production default. */
export interface AgentsLedgerOptions {
    /** Plugin-owned directory; defaults to `$DSH_HOME/dsh-agents`. */
    dir?: string;
    /** Clock seam. */
    now?: () => number;
    /** Owner pid seam. */
    pid?: number;
}
/** Whether a pid names a live process. */
export declare function processIsAlive(pid: number): boolean;
/**
 * The single-writer ledger.
 *
 * Construct through {@link AgentsLedger.open}: it acquires the owner lock and
 * loads the document, throwing {@link AgentsError} with `ledger-owned` or
 * `ledger-corrupt` rather than starting on top of someone else's data.
 */
export declare class AgentsLedger {
    /** Absolute path of the ledger document. */
    readonly file: string;
    /** Absolute path of the owner lock. */
    readonly lockFile: string;
    /** Pid that owns this ledger's lock. */
    readonly ownerPid: number;
    private readonly now;
    private readonly lockToken;
    private lockFd;
    private document;
    private constructor();
    /**
     * Open the ledger in `dir`, taking the single-owner lock first.
     * @param options - directory, clock and pid seams.
     * @returns the opened ledger.
     * @throws AgentsError `ledger-owned` when a live process holds the lock, or
     *   `ledger-corrupt` when the document cannot be read exactly as written.
     */
    static open(options?: AgentsLedgerOptions): AgentsLedger;
    /** The current revision the document was written at. */
    get revision(): number;
    /**
     * Read the document. The returned value is a deep copy: a caller cannot
     * mutate ledger state without going through {@link mutate}.
     * @returns teams in stored order and runs newest first.
     */
    snapshot(): AgentsLedgerData;
    /**
     * Apply one change and commit it atomically.
     *
     * The callback receives a deep copy, so a callback that throws — or a write
     * that fails — leaves both the in-memory document and the file at their
     * previous state. `revision` increases by exactly one per committed write.
     * @param change - mutation of the draft document.
     * @returns whatever the callback returns.
     */
    mutate<T>(change: (document: AgentsLedgerDocument) => T): T;
    /** Release the owner lock. Idempotent. */
    dispose(): void;
    private commit;
    /**
     * Fsync + rename write of one document. The temporary file carries the owner
     * pid so a leftover from a crashed process is identifiable.
     */
    private commitDocument;
}
