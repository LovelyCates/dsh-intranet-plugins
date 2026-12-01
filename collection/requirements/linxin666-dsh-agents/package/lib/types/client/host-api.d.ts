import type { AgentsStateView, DescribeRequestBody, MemberDraft, RunRecord, SquadRunRequestBody, TeamDefinition, TeamDraft } from '../protocol.ts';
/**
 * Failure classes of the agents API. The class is what the UI branches on;
 * the message is already user-facing copy.
 */
export type AgentsFailure = 
/** The Host routes are absent: the plugin did not mount, or its row degraded. */
'not-mounted' | 'unauthorized' | 'forbidden'
/** The Host answered with a refusal of its own (see `message`). */
 | 'rejected'
/** The member pins a preset this deployment does not have. */
 | 'unknown-preset'
/** Neither the squad nor the member has a usable workspace. */
 | 'no-workspace'
/** This deployment serves no model route, so no description can be written. */
 | 'describe-unavailable'
/** The description model failed, timed out, or answered nothing usable. */
 | 'describe-failed'
/** The addressed squad is gone: deleted between the read and the write. */
 | 'squad-missing'
/** The Host refused to create the squad Lead session. */
 | 'lead-create-failed'
/** The Lead session exists but could not be renamed or prompted, so the run is dead. */
 | 'lead-prepare-failed'
/** The squad ledger is owned by another process, corrupt, or unwritable. */
 | 'ledger-unavailable' | 'timeout' | 'unreachable' | 'unexpected';
/** Transport failure carrying a stable class next to its user-facing message. */
export declare class AgentsApiError extends Error {
    readonly failure: AgentsFailure;
    readonly status?: number | undefined;
    constructor(failure: AgentsFailure, message: string, status?: number | undefined);
}
/** The client face of the frozen contract. */
export interface AgentsTransport {
    /** GET state: every squad, every run, and the owning Host pid. */
    state(signal?: AbortSignal): Promise<AgentsStateView>;
    createTeam(team: TeamDraft): Promise<TeamDefinition>;
    deleteTeam(teamId: string): Promise<void>;
    saveMember(teamId: string, member: MemberDraft): Promise<TeamDefinition>;
    deleteMember(teamId: string, memberId: string): Promise<TeamDefinition>;
    /** Start the member's own session (点播). */
    run(teamId: string, memberId: string, firstMessage?: string): Promise<RunRecord>;
    /** Start one whole squad: the Lead session whose model spawns the teammates. */
    runSquad(request: SquadRunRequestBody): Promise<RunRecord>;
    /**
     * Draft one squad description with this deployment's model.
     *
     * The Host spends a model call here, so the caller decides when to ask; a
     * deployment that serves no model route refuses with its own class rather
     * than answering an empty string.
     */
    describe(request: DescribeRequestBody, signal?: AbortSignal): Promise<string>;
}
/**
 * Build the transport over one fetch implementation.
 * @param fetchImpl - fetch to use (injected by tests; the page uses the global).
 */
export declare function createAgentsTransport(fetchImpl?: typeof fetch): AgentsTransport;
/**
 * Turn any thrown value into the class plus copy the page renders. A value
 * that is not an {@link AgentsApiError} is a defect in this half, never a
 * Host answer, so it gets the generic sentence instead of its raw text.
 */
export declare function failureOf(error: unknown): {
    failure: AgentsFailure;
    message: string;
};
