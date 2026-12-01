import type { LiveComposer } from './useSuggestion.ts';
/** What the composer hands the hook. */
export interface ClipboardInput {
    /** Live composer state (draft, phase, removed, inputActions). */
    readonly liveRef: {
        readonly current: LiveComposer;
    };
    /** Session that owns the queued quote notes. */
    readonly sessionId: string | undefined;
}
/**
 * Install the composer's clipboard behaviour.
 * @param input - the composer's live ref.
 */
export declare function useClipboard(input: ClipboardInput): void;
//# sourceMappingURL=useClipboard.d.ts.map