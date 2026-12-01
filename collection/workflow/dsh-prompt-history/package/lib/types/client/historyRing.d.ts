/**
 * The cross-session history ring: the localStorage-backed prompt list used when
 * "cross-session history memory" is on, plus the folding rule that turns
 * newly-arrived conversation messages into history entries.
 *
 * Pure apart from the storage reads/writes, so the composer keeps only the thin
 * effects that call it.
 *
 * @module dsh-prompt-history/client/historyRing
 */
import type { PromptMessage } from './nodes.ts';
/** Storage key for the persisted ring. */
export declare const RING_KEY = "dsh-prompt-history.global";
/** Maximum entries kept (oldest dropped). */
export declare const RING_CAP = 200;
/**
 * Read the persisted ring.
 * @returns the stored prompts, oldest first (empty when unreadable).
 */
export declare function loadRing(): string[];
/**
 * Persist the ring, capped.
 * @param history - the full ring, oldest first.
 */
export declare function saveRing(history: readonly string[]): void;
/**
 * Fold newly-arrived user messages into the history list.
 *
 * The history is the session's own message log, so every submit becomes
 * recallable as its node lands. Dedup is consecutive duplicates for the
 * per-session list, and "already anywhere in the ring" when the cross-session
 * ring is on (that list outlives the session, so a prompt may come back).
 *
 * A node that yields no prompt text is passed as null and stays unmarked, so it
 * is retried on the next update.
 * @param params - the message batch, the seen-seq set, the list, and the mode.
 * @returns whether anything was appended.
 */
export declare function foldHistory(params: {
    readonly messages: readonly (PromptMessage | null)[];
    readonly seen: Set<number>;
    readonly history: string[];
    readonly globalOn: boolean;
}): boolean;
//# sourceMappingURL=historyRing.d.ts.map