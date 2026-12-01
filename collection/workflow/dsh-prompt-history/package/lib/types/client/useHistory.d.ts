import type { BrowseState, SearchState } from './browse.ts';
/** What the composer hands the hook. */
export interface HistoryInput {
    /** Durable session identity: switching it resets the transient state. */
    readonly sessionId: string;
    /**
     * The ordered conversation nodes (unmapped): only the unseen tail is
     * normalized, never the whole window on every update.
     */
    readonly rawNodes: readonly unknown[];
    /** The history list (oldest → newest); the composer owns the ref. */
    readonly historyRef: {
        current: string[];
    };
    /** User-node seqs already folded (append-once dedup). */
    readonly seenRef: {
        current: Set<number>;
    };
    /** Browse position, reset on a session switch. */
    readonly browseRef: {
        current: BrowseState;
    };
    /** Reverse-search session, cleared on a session switch. */
    readonly searchRef: {
        current: SearchState | null;
    };
}
/**
 * Keep the history list fed and session-scoped.
 * @param input - session identity, the message batch, and the owned refs.
 */
export declare function useHistory(input: HistoryInput): void;
//# sourceMappingURL=useHistory.d.ts.map