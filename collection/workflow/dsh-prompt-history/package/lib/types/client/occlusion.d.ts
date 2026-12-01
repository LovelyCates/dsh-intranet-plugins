/** A box in viewport coordinates, as measured for the composer. */
export interface Box {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
}
/**
 * Whether the next paint still owes an occlusion probe.
 *
 * A repaint that would change nothing must still run when the page changed (or a
 * cover persisted), because restacking is an occlusion decision rather than a
 * content one.
 * @returns true when a probe is pending.
 */
export declare function occlusionNeedsProbe(): boolean;
/**
 * Run a DOM write that must not count as "the page changed".
 * @param write - the mutation to perform.
 */
export declare function asSelfWrite(write: () => void): void;
/**
 * Register a callback for "something on the page changed, probe again".
 * @param listener - usually `() => scheduleFrame(paint)`.
 */
export declare function subscribeOcclusionDirty(listener: () => void): void;
/**
 * The highest numeric z-index among elements covering `box`.
 *
 * Returns `null` when nothing covers the box, or when every cover is stacked
 * with `z-index: auto` — there is no surface to slide under in that case, so
 * callers keep their own default stacking.
 *
 * @param box - the overlay's target box, in viewport coordinates.
 * @param probe - the composer element the overlay belongs to; its descendants
 *   never count as covers.
 */
export declare function coveringZIndex(box: Box, probe: Element | null): number | null;
/**
 * Keep `el` behind whatever covers `box`.
 *
 * Two cases, because a cover is not always a popup:
 *
 * - the cover has a numeric z-index (menus, dialogs, poppers) — sit just below
 *   it, so the panel covers the hint exactly where they overlap and the hint
 *   keeps its place in the composer;
 * - the cover has no numeric z-index (an approval card rendered in normal flow
 *   above the composer) — there is no layer to slide under, so hide the hint
 *   softly: the node, its text and the tick stay alive, and the hint is back on
 *   the next paint after the cover goes away.
 *
 * The state is recomputed on every paint, which runs on a 250 ms tick and on
 * every viewport change, so both cases recover on their own.
 *
 * @param el - the overlay element to restack.
 * @param box - the box the overlay is drawn into, in viewport coordinates.
 * @param probe - the editor element the overlay belongs to; its content never
 *   counts as a cover.
 */
export declare function sitBelowCover(el: HTMLElement, box: Box, probe: Element | null): void;
//# sourceMappingURL=occlusion.d.ts.map