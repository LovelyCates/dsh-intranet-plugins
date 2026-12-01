/**
 * The composer's type style, cached.
 *
 * Both ghosts mirror the composer's **editor** type so they sit in the same slot
 * the placeholder occupies. The editor is the element that matters: a theme can
 * style the card and the editor separately (dsh-claude-style sets the card to
 * 15px and the editor to 14px), and reading the card produced a 15px prediction
 * in a 24px line box (issue #17).
 *
 * Reading it with `getComputedStyle` is a forced style recalc, and the overlays
 * repaint on every coalesced frame — so the read is cached per element and
 * invalidated when the viewport (and therefore zoom/theme metrics) changes.
 *
 * @module dsh-prompt-history/client/typeStyle
 */
export interface TypeStyle {
    /**
     * Individual longhands, never the `font` shorthand: the shorthand resets
     * font-style/weight/line-height, and writing it inline locks the overlay's
     * typography away from both inheritance and theme overrides (issue #17).
     */
    readonly fontFamily: string;
    readonly fontWeight: string;
    readonly fontStyle: string;
    readonly letterSpacing: string;
    /** Parsed font size in px, for the smaller hint line. */
    readonly fontSize: number;
    /**
     * Parsed line height in px. The ghost must use the composer's line box, not the
     * caret rect's height: those differ (a 15px font can have a 25px line box and a
     * 20px caret), and forcing the caret height drops the ghost ~2px below the draft
     * baseline and condenses it (issue #12).
     */
    readonly lineHeight: number;
}
/**
 * The type style for a composer card (or the editor host when it has no card).
 * @param element - the card element, or null to fall back to the document body.
 * @returns the cached style for that element.
 */
export declare function composerTypeStyle(element: Element | null): TypeStyle;
/**
 * Publish a type style on an overlay node as CSS custom properties.
 *
 * The node lives on `document.body`, outside the composer subtree, so it cannot
 * inherit the editor's type. Between "inline everything" (what the overlays used
 * to do, unreachable from a theme) and "inherit nothing", the middle ground is:
 * our stylesheet reads these variables, and a theme rule targeting the overlay
 * simply outranks that rule — the typography stays theme-able (issue #17).
 * @param element - the overlay node.
 * @param style - the editor's type style.
 * @param lineHeight - the line box to occupy, in px.
 */
export declare function applyTypeVariables(element: HTMLElement, style: TypeStyle, lineHeight: number, fontScale?: number): void;
/**
 * The **editor host's** line box height.
 *
 * The ghost mirrors the draft's text, so it must use the draft's line box — the
 * card's line height can differ from the editor's (a card style and an editor
 * style are separate declarations), and the caret rect's height differs from both
 * (issue #12). Cached per element, invalidated with the rest of the type cache.
 * @param element - the composer editor host.
 * @returns the computed line height in px (1.5em when it computes to normal).
 */
export declare function editorLineHeight(element: Element): number;
/**
 * The CSS `zoom` actually in effect on a node, ancestors included.
 *
 * `getBoundingClientRect()` reports viewport pixels — already through this factor —
 * while `style.left`, `style.width` and `font-size` are CSS pixels, applied before
 * it. Copying one into the other without dividing by this factor is off by exactly
 * this much: a theme that sets `zoom` on `body` (and compensates fixed overlays with
 * `zoom: 1 / scale`) makes an overlay's text render at the wrong size.
 * `offsetWidth` rounds to whole layout pixels but is not scaled by the *ancestors*,
 * and `getBoundingClientRect()` is — so the ratio is the factor the ancestors apply.
 * @param element - a rendered element; a zero-width one falls back to `fallback`.
 * @param fallback - the factor to assume while the element has no box yet.
 * @returns the net zoom, or `fallback` when it cannot be measured.
 */
export declare function nodeZoom(element: HTMLElement, fallback?: number): number;
/**
 * Subscribe to theme/type changes.
 * @param listener - usually `() => scheduleFrame(paint)`.
 * @returns disposer removing the listener.
 */
export declare function subscribeTypeStyle(listener: () => void): () => void;
/** Drop the caches (zoom, theme or window changes move the computed metrics). */
export declare function invalidateTypeStyle(): void;
//# sourceMappingURL=typeStyle.d.ts.map