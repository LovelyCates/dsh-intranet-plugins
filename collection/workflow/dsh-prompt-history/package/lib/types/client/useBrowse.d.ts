import type { BrowseState, SearchState } from './browse.ts';
import type { LiveComposer } from './useSuggestion.ts';
/** What the composer hands the hook. */
export interface BrowseInput {
    readonly liveRef: {
        readonly current: LiveComposer;
    };
    readonly historyRef: {
        readonly current: readonly string[];
    };
    readonly browseRef: {
        current: BrowseState;
    };
    readonly searchRef: {
        current: SearchState | null;
    };
}
/** The key handlers. */
export interface BrowseControls {
    /** Ctrl+R: start a search, or step to the older match. */
    handleCtrlR(event: KeyboardEvent): boolean;
    /** Keys while a reverse search is running (including the exit key). */
    handleSearchKey(event: KeyboardEvent): boolean;
    /** ↑/↓ browse or prefix search. */
    handleArrow(event: KeyboardEvent): boolean;
    /** Whether a reverse search is running. */
    searching(): boolean;
}
/**
 * Own history browsing and reverse search for one composer.
 * @param input - the live composer state and the three refs.
 * @returns the key handlers.
 */
export declare function useBrowse(input: BrowseInput): BrowseControls;
//# sourceMappingURL=useBrowse.d.ts.map