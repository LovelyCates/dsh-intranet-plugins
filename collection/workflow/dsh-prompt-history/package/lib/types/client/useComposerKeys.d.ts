import type { BrowseControls } from './useBrowse.ts';
import type { CompletionControls } from './useCompletion.ts';
import type { SuggestionControls } from './useSuggestion.ts';
import type { LiveComposer } from './useSuggestion.ts';
/** What the composer hands the hook. */
export interface ComposerKeysInput {
    readonly liveRef: {
        readonly current: LiveComposer;
    };
    readonly historyRef: {
        readonly current: readonly string[];
    };
    readonly suggestion: SuggestionControls;
    readonly completion: CompletionControls;
    readonly browsing: BrowseControls;
}
/**
 * Install the composer's key listener once.
 * @param input - the live ref and the three control sets.
 */
export declare function useComposerKeys(input: ComposerKeysInput): void;
//# sourceMappingURL=useComposerKeys.d.ts.map