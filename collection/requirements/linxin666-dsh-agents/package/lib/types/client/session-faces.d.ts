/**
 * The two optional faces a session entry point needs, held as one subscribable
 * per-instance snapshot instead of being probed once while the plugin applies.
 *
 * Both faces belong to OTHER official plugins - `uiWorkspace` to the workspace
 * plugin, and the shared session catalog to the session controller - and either
 * one can arrive after this plugin applied, because plugin load order between
 * two independent rows is not a contract. A probe performed inside `apply` read
 * `undefined` for the whole life of the process on such a deployment: the page
 * then offered no way into an existing session, and it read the live roster
 * from a route this build does not serve (see `team-source.ts`).
 *
 * So the faces are bridged with `ctx.inject` (never the module-level `inject`
 * array, which would make apply wait for services this row must mount without):
 * the callback runs when the providing plugin appears, its `inner.effect`
 * cleanup runs when that plugin goes away, and every change bumps the snapshot
 * version so the mounted page re-renders. The initial snapshot is exactly the
 * no-workspace deployment: no opener, and a live-team source that answers
 * "unavailable" until a session catalog is served.
 *
 * @module @linxin666/dsh-agents/client
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { SquadTeamSource } from './team-source.ts';
/** The slice of the GUI workspace service this plugin calls. */
export interface WorkspaceOpener {
    /**
     * Switch the GUI to an existing session.
     * @param sessionId - the exact session id to open.
     */
    openSession(sessionId: string): void;
}
/** What one mounted page can offer right now. */
export interface SessionFaces {
    /** Switch the GUI to an existing session; undefined when nothing serves it. */
    readonly openSession: ((sessionId: string) => void) | undefined;
    /** Where the live team of a squad run is read from; never undefined. */
    readonly teamSource: SquadTeamSource;
    /** Bumped on every change, so a consumer can detect a same-shape swap. */
    readonly version: number;
}
/**
 * The instance-level capability store one plugin instance owns.
 *
 * `getSnapshot`/`subscribe` are the `useSyncExternalStore` pair; the two
 * `offer*` calls are the bridge's write side, and passing `undefined` withdraws
 * a face because a provider unloaded.
 */
export interface SessionFacesStore {
    /**
     * Read the current snapshot; the same object is returned until a face changes.
     * @returns the current faces.
     */
    getSnapshot(): SessionFaces;
    /**
     * Subscribe to face changes.
     * @param listener - called once per change.
     * @returns the unsubscribe function.
     */
    subscribe(listener: () => void): () => void;
    /**
     * Publish or withdraw the session opener.
     * @param opener - the opener a workspace service answers with, or undefined.
     */
    offerOpener(opener: ((sessionId: string) => void) | undefined): void;
    /**
     * Publish or withdraw the live-team surface.
     * @param source - the catalog source when the session catalog is reachable,
     *   or undefined to answer "this deployment publishes no catalog".
     */
    offerTeamSource(source: SquadTeamSource | undefined): void;
}
/**
 * Wrap a workspace service's opener so the page holds a plain function.
 * @param workspace - whatever the context published under `uiWorkspace`.
 * @returns the opener, or undefined when this deployment serves none.
 */
export declare function openerFrom(workspace: unknown): ((sessionId: string) => void) | undefined;
/**
 * Build the capability store one plugin instance owns.
 *
 * The withdrawn surface is created once, so withdrawing the catalog source
 * returns the page to the very source it started with.
 * @returns the store the bridges write and the page subscribes to.
 */
export declare function createSessionFaces(): SessionFacesStore;
/**
 * Bridge both optional faces into the store.
 *
 * `ctx.inject` keeps each face optional in BOTH directions: a deployment that
 * serves no workspace or session service mounts the page with the initial
 * snapshot, a provider that appears later enables the face, and a provider that
 * unloads withdraws it again.
 * @param ctx - the browser root context.
 * @param store - the store of the plugin instance applying.
 */
export declare function bridgeSessionFaces(ctx: ClientContext, store: SessionFacesStore): void;
