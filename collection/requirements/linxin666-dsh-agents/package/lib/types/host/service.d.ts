import { type AgentsLedgerData } from './ledger.ts';
import { type SquadDescriber } from './describe.ts';
import { type MemberRunGateway, type WorkspaceRegistryFace } from './run-gateway.ts';
import type { AgentsStateView, DescribeRequestBody, MemberDraft, RunRecord, RunRequestBody, SquadRunRequestBody, TeamDefinition, TeamDraft } from '../protocol.ts';
/** Construction options. */
export interface AgentsHostServiceOptions {
    /** Plugin-owned directory; defaults to `$DSH_HOME/dsh-agents`. */
    dir?: string;
    /** The host run gateway. */
    gateway: MemberRunGateway;
    /**
     * The host workspace registry, resolved per call rather than captured here.
     * The Host's registry is an async service that activates after this row
     * applies, so a face read once at construction would stay undefined and the
     * panel would never be offered a workspace to pin.
     */
    workspaces?: () => WorkspaceRegistryFace | undefined;
    /**
     * Called with the squad run record once it is durable and before the Lead's
     * first message is queued.
     *
     * This is the only moment a Lead can be switched into Team mode: the Host
     * announces `agent/created` INSIDE session creation, which happens before the
     * run record exists, so an announce-time check can never see this run.
     */
    onSquadRun?: (run: RunRecord) => void;
    /**
     * Writes one squad description with a model. Absent when this deployment
     * serves no model service, and the description route then answers
     * `describe-unavailable` instead of silently returning nothing.
     */
    describer?: SquadDescriber;
    /** Clock seam. */
    now?: () => number;
    /** Id minting seam. */
    idFactory?: () => string;
}
/**
 * The Host service behind the routes and the member-brief section.
 *
 * A corrupt or foreign-owned ledger is not an exception the caller has to
 * unwrap: the service keeps the failure and refuses every operation with it, so
 * the browser receives `ledger-corrupt` and the bytes on disk stay untouched.
 */
export declare class AgentsHostService {
    private readonly gateway;
    private readonly workspaces;
    private readonly onSquadRun;
    private readonly describer;
    private readonly now;
    private readonly idFactory;
    private readonly directory;
    private readonly ledger;
    private readonly failure;
    constructor(options: AgentsHostServiceOptions);
    /** Absolute path of the ledger document this service owns. */
    get ledgerFile(): string;
    /** Absolute path of the owner lock. */
    get lockFile(): string;
    /** Pid that owns the ledger, or this process when the ledger never opened. */
    get ownerPid(): number;
    /**
     * The ledger snapshot alone: definitions, run history and the owning pid.
     * @returns teams in served order, runs newest first, and the owning pid.
     */
    get state(): AgentsStateView;
    /**
     * The whole `GET /state` body: the ledger snapshot, the agent presets this
     * deployment serves, and the model catalog its own gateway publishes.
     *
     * The preset list comes from the same registry read every preset pin resolves
     * through, and the catalog from the same face a run's model pin is applied
     * through, so a picker can never offer an id or a route a run would then
     * refuse. Each field is OMITTED rather than emptied when this deployment has
     * nothing to offer — no readable registry, no readable catalog, or nothing
     * usable inside one — because an empty list reads as "none exist here", which
     * the panel would then repeat as fact.
     * @returns the served state view; `presets`, `models` and `efforts` are present
     *   only when the host really serves something to offer.
     */
    stateView(): Promise<AgentsStateView>;
    /**
     * Draft one squad description with this deployment's model.
     *
     * The route is the catalog's own default, or the first route it offers: a
     * description is a convenience, so it spends the model this Host already
     * composes sessions from instead of introducing a second setting that can
     * disagree with it. Every refusal is a typed code the page explains, and the
     * definition is never touched here — the panel decides what to do with the
     * text it gets back.
     * @param request - the squad name and the user's rough intent.
     * @param signal - cancellation from the caller's own request.
     * @returns one bounded description.
     */
    describe(request: DescribeRequestBody, signal?: AbortSignal): Promise<string>;
    /**
     * The definition view the member-brief section reads at assemble time.
     * @returns the raw ledger snapshot, or an empty view while the ledger is
     *   unusable — an unreadable ledger must not fail a user's ordinary turn.
     */
    promptView(): AgentsLedgerData;
    /**
     * Create a team, or replace the editable fields of the one its draft names.
     * @param draft - validated draft.
     * @returns the created or replaced team.
     */
    saveTeam(draft: TeamDraft): TeamDefinition;
    /**
     * Delete a team with every member definition it holds. Run records stay: they
     * are the history of sessions this Host opened, not part of the definition.
     * @param teamId - the team to delete.
     */
    deleteTeam(teamId: string): void;
    /**
     * Create a member in a team, or replace the editable fields of the member its
     * draft names. The request's teamId and the draft's id must both resolve inside
     * that one team, so an edit can never move a member to another squad.
     * @param teamId - the team the member belongs to.
     * @param draft - validated draft.
     * @returns the team after the change.
     */
    saveMember(teamId: string, draft: MemberDraft): TeamDefinition;
    /**
     * Delete one member definition.
     * @param teamId - the team the member belongs to.
     * @param memberId - the member to delete.
     * @returns the team after the change.
     */
    deleteMember(teamId: string, memberId: string): TeamDefinition;
    /**
     * Launch one member session.
     *
     * Order is the contract: every definition check happens before a session
     * exists, so a rejected run costs no quota; once the session exists, any later
     * failure is recorded on the run and rethrown as a named error.
     * @param request - the validated run body.
     * @returns the run record of the launched session.
     */
    run(request: RunRequestBody): Promise<RunRecord>;
    /** Release the owner lock. Idempotent. */
    dispose(): void;
    /**
     * Resolve the team's pinned workspace for any run.
     *
     * An unpinned squad is not a refusal: the run is created without a workspace id
     * and the Host composes the session in its own default directory. A pin that IS
     * set still fails closed when this deployment cannot validate it, so a run
     * never lands in a directory other than the one the user chose.
     * @param team - the team about to run.
     * @returns the validated workspace id, or undefined when the team pins none.
     * @throws AgentsError `workspace-unavailable` when this deployment serves no
     *   registry, or `workspace-unknown` when it does not serve the pinned id.
     */
    private resolveWorkspacePin;
    /**
     * Whether one live session leads a squad run this Host started.
     *
     * The native Team service switches collaboration on per ROOT session, so only
     * the Lead answers true here; a teammate is a subagent the Lead started.
     * @param sessionId - the session's own id.
     * @returns whether this session is the Lead of a recorded squad run.
     */
    leadsSquadRun(sessionId: string | undefined): boolean;
    /**
     * The `team:squad` system-prompt context text for one assembly.
     * @param sessionId - the assembling session id.
     * @returns the Lead's roster and goal, or '' for every other session.
     */
    squadContext(sessionId: string | undefined): string;
    /**
     * Launch the Lead session of one whole squad.
     *
     * The Lead is composed exactly like a member session (resolved workspace pin,
     * optional pinned preset, title, first message). The difference is ordering:
     * the squad run record is written BEFORE the first message is queued, because
     * the Lead's first assembly reads it to learn which squad it leads, and the
     * Team-mode hook reads the same record to switch the native task board on.
     * @param request - the validated squad run body.
     * @returns the squad run record of the launched Lead session.
     */
    runSquad(request: SquadRunRequestBody): Promise<RunRecord>;
    /** Append one squad run record; it carries no member, because it leads the whole team. */
    private recordSquadRun;
    /** Settle one already-recorded run in place, keeping its place in the history. */
    private settleRun;
    /**
     * Append a failed run record for a session that exists, and return the error to
     * throw. A session this Host opened is never left without its record.
     */
    private failRun;
    private recordRun;
    private requireLedger;
}
