import type { AgentsModelOption, AgentsStateView } from '../protocol.ts';
/** One row of either picker: the value a pin stores and the text the select shows. */
export interface PickRow {
    /** The exact value stored; the inherit choice is '' and is never a row here. */
    value: string;
    label: string;
}
/**
 * The model catalog the Host published.
 * @returns the rows, or undefined when the Host published none — an empty list
 *   is treated as none, so a picker never renders as "no model exists here".
 */
export declare function modelsOf(state: AgentsStateView): readonly AgentsModelOption[] | undefined;
/** The deployment-wide level list the Host published, under the same empty-is-none rule. */
export declare function effortsOf(state: AgentsStateView): readonly string[] | undefined;
/**
 * The rows of the model picker: every route the catalog offers, in catalog
 * order, keyed by the route a pin stores.
 *
 * A stored pin the catalog no longer lists is appended and labelled instead of
 * dropped: the member keeps the pin it has, the user can see what it is, and
 * choosing the inherit row is how it goes away.
 * @param models - the catalog rows.
 * @param pinned - the member's stored route, '' for no pin.
 * @returns the rows, without the inherit choice the caller renders first.
 */
export declare function modelRows(models: readonly AgentsModelOption[], pinned: string): PickRow[];
/**
 * The levels the effort picker may offer for one model.
 *
 * A route the catalog describes speaks for itself: its own declared levels, or
 * none at all. A route it does not describe falls back to the deployment-wide
 * list the Host published — still the Host's own list, never one made up here.
 * @param models - the catalog rows, when the Host published any.
 * @param efforts - the deployment-wide levels, when the Host published any.
 * @param pinned - the model route currently chosen, '' for no pin.
 * @returns the level ids to offer, in catalog order.
 */
export declare function effortLevels(models: readonly AgentsModelOption[] | undefined, efforts: readonly string[] | undefined, pinned: string): readonly string[];
/**
 * Whether the catalog described this route and found no level in it — the one
 * state where the picker says "none" instead of offering levels.
 * @param models - the catalog rows, when the Host published any.
 * @param pinned - the model route currently chosen, '' for no pin.
 */
export declare function modelDeclaresNoLevels(models: readonly AgentsModelOption[] | undefined, pinned: string): boolean;
/**
 * The rows of the effort picker, with a stored level the offered list does not
 * contain kept and labelled instead of dropped.
 * @param levels - the levels to offer.
 * @param pinned - the member's stored level, '' for the model default.
 */
export declare function effortRows(levels: readonly string[], pinned: string): PickRow[];
