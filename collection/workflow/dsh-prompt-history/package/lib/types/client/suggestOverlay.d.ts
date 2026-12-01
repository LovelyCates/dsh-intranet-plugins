/**
 * Install the overlay stylesheet. Called once from the plugin body so the
 * placeholder-hiding rule exists even before the first prediction.
 */
export declare function installSuggestStyle(): void;
/** Is a suggestion currently on screen? */
export declare function suggestionVisible(): boolean;
/** Remove the suggestion overlay (idempotent). */
export declare function hideSuggestion(): void;
/**
 * Show progress in the composer while a request is in flight.
 *
 * Waiting in silence is what makes a probabilistic feature feel broken: the
 * prediction can take a few seconds, and an empty composer shows nothing at all
 * until it lands. The pending line uses the same overlay (and the same
 * self-correcting geometry), so the real prediction simply replaces it.
 * @param host - the composer editor host to align against.
 * @param host2 - unused placeholder kept for symmetry with showSuggestion.
 * @returns whether the pending line is on screen.
 */
export declare function showPending(text: string, host: HTMLElement, options?: ShowSuggestionOptions): boolean;
/**
 * Draw the predicted prompt inside the empty composer, on a single line.
 *
 * The prediction is clamped to one line and ends with the clamp's ellipsis. The
 * composer is exactly one line tall while a prediction is on screen, so a second
 * line of anything — the prediction itself or an accept hint — would spill past
 * the input border and paint over the toolbar below it.
 * @param text - the predicted next prompt.
 * @param hint - no longer rendered; kept so existing call sites keep compiling.
 * @deprecated The `hint` argument is ignored. The overlay never draws a hint.
 * @returns whether the overlay is on screen.
 */
export interface ShowSuggestionOptions {
    /** Hide the composer's own placeholder under the ghost (off for panel fields). */
    readonly hidePlaceholder?: boolean;
}
export declare function showSuggestion(text: string, hint: string, host: HTMLElement, options?: ShowSuggestionOptions): boolean;
//# sourceMappingURL=suggestOverlay.d.ts.map