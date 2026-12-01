/**
 * Where the squad page reads the live team of one whole-squad run.
 *
 * The source is the Host's own: `@deepseek-ai/dsh-subagent` publishes the
 * `subagentCatalog` projection on the parent Session, and the shared client
 * session catalog carries it under
 * `projectionsBySession[leadSessionId].values.subagentCatalog`. Reading it costs
 * no request and no poll.
 *
 * The `agentTeam` projection is NOT a member source: since 0.2.2-rc.2 it carries
 * the task board and the saved Team mode only (`{ enabled, tasks, failure? }`,
 * stateVersion 7) and its wire schema is strict, so a member row is not something
 * it can ever publish again.
 *
 * @module @linxin666/dsh-agents/client
 */
/** One live child session of the Lead, as the Host's catalog reports it. */
export interface SquadTeammateRow {
    /** Session id of the teammate session. */
    id: string;
    /** The `description` the Lead passed to the subagent tool: the member name when the roster was followed. */
    label?: string;
    /** Agent name the Host minted, when it reports one. */
    name?: string;
    /** How this child was started; the catalog's own vocabulary. */
    mode: 'one-shot' | 'continuable' | 'external' | 'unknown';
    /** Creation instant of the child session. */
    createdAt: number;
    /** Whether the Host reports this session as running; undefined when the store says nothing about it. */
    running?: boolean;
}
/** What the page knows about the live team of one squad run. */
export type SquadTeamSnapshot = 
/** No catalog surface answers in this deployment: say so instead of polling forever. */
{
    state: 'unavailable';
}
/** The surface is reachable but reports no teammate yet (the Lead has not spawned one). */
 | {
    state: 'pending';
    leadRunning?: boolean;
}
/** The Lead session and the children it has started so far. */
 | {
    state: 'ready';
    leadSessionId: string;
    rows: readonly SquadTeammateRow[];
    leadRunning?: boolean;
};
/** One place the page can read the live team from. */
export interface SquadTeamSource {
    /** Which surface this source is: the Host's published subagent catalog. */
    readonly kind: 'catalog';
    /**
     * Follow one Lead session.
     * @param sessionId - the Lead session id of the newest squad run.
     * @param onChange - receives the current snapshot now and after every change.
     * @returns the unsubscribe function.
     */
    watch(sessionId: string, onChange: (snapshot: SquadTeamSnapshot) => void): () => void;
}
/** The slice of the client session catalog this adapter reads. */
export interface SessionListFace {
    getSnapshot(): {
        readonly projectionsBySession?: Readonly<Record<string, SessionProjectionFace | undefined>>;
        /** Session summaries by id; the running flag is what the Host publishes about activity. */
        readonly byId?: Readonly<Record<string, {
            readonly running?: boolean;
        } | undefined>>;
    };
    subscribe(listener: () => void): () => void;
}
/** One session's projection row: the whole values map the host published. */
export interface SessionProjectionFace {
    readonly values: Readonly<Record<string, unknown>>;
}
/** The projection key the Host's subagent runtime publishes direct children under. */
export declare const SUBAGENT_CATALOG_PROJECTION_KEY = "subagentCatalog";
/**
 * Read one published `subagentCatalog` value.
 *
 * A row this build cannot read is skipped: the catalog is another plugin's wire,
 * so one malformed entry must not blank the whole roster.
 * @param value - whatever the projection key carried.
 * @returns the parsed rows, or undefined when the value is not a catalog at all.
 */
export declare function readCatalogValue(value: unknown): SquadTeammateRow[] | undefined;
/** A source that answers "this deployment has no session catalog" once. */
export declare function unavailableTeamSource(): SquadTeamSource;
/**
 * Read the live team from the shared session store.
 * @param list - the client session catalog's list face.
 * @returns the source the page watches.
 */
export declare function catalogTeamSource(list: SessionListFace): SquadTeamSource;
/**
 * Pick the live-team surface for this deployment.
 * @param list - the shared session catalog face, when this context serves one.
 * @returns the catalog source when the session store is reachable, else a source that says so.
 */
export declare function createTeamSource(list: SessionListFace | undefined): SquadTeamSource;
/**
 * Read the session catalog face off whatever this deployment exposes.
 * @param sessions - the client `sessions` service, when the context carries one.
 * @returns the list face, or undefined when the service or its shape is absent.
 */
export declare function sessionListFace(sessions: unknown): SessionListFace | undefined;
