/**
 * Model-facing tools for the squad definitions: the DSH-native counterpart of
 * the squad panel.
 *
 * Every tool drives the same `AgentsHostService` the browser drives, so a squad
 * defined in the GUI is immediately operable from any session and vice versa.
 * Nothing here restates a business rule: each call builds the wire body its
 * route serves, gates it through the frozen parsers in protocol.ts, and lets the
 * service decide. A refusal therefore arrives as an `ok:false` value the model
 * can correct, never as a stack trace, and only a genuine fault (something this
 * plugin did not decide) leaves as an exception.
 *
 * Two parameter choices follow from that. An argument that only names a target
 * (`squadId`, `memberId`) stays schema-optional, so omitting one answers
 * `invalid-request` as a value instead of failing the tool protocol before the
 * body runs; the parser is the gate either way. A partial update carries the
 * values the definition already has, because the ledger applies a full-draft
 * replacement. A destructive call must be confirmed explicitly, and the
 * confirmation is checked before the ledger is read or written.
 *
 * @module @linxin666/dsh-agents/host/agent-tools
 */
import { type ToolDefinition } from '@deepseek-ai/dsh-tools';
import { type AgentsStateView, type MemberDraft, type RunRecord, type RunRequestBody, type SquadRunRequestBody, type TeamDefinition, type TeamDraft } from '../protocol.ts';
/** Registered tool names, in registration order. */
export declare const AGENTS_TOOL_NAMES: readonly ["squads_list", "squads_read", "squads_create", "squads_update", "squads_delete", "squad_member_add", "squad_member_update", "squad_member_remove", "squads_run_member", "squads_run_squad"];
/** Model-facing announcement: what the surface does, what it costs, what it refuses. */
export declare const AGENTS_TOOL_GUIDANCE = "dsh-agents owns this Host's agent-squad definitions, and the Web GUI squad panel edits the same ledger. squads_list and squads_read inspect definitions; squads_create, squads_update, squads_delete, squad_member_add, squad_member_update and squad_member_remove edit them; squads_run_member and squads_run_squad launch sessions. A squad is a named set of member definitions sharing one workspace; a member may pin an agent preset, a permission preset, a model route with a reasoning effort, and a brief that becomes that member session system prompt. An update is a partial merge: an omitted field keeps its current value and an empty string clears it, and a name must not be blank. squads_delete and squad_member_remove require confirm: true and answer with the deleted name. A run costs API quota: squads_run_member opens one real DSH session for that member, and squads_run_squad opens the Lead session of the whole squad with the goal carried by the squad context, never by a first message. A squad that pins no workspace is runnable: its session is composed in the Host default session directory. A run is refused before any session exists when a pinned workspace cannot be resolved on this Host, when the pinned agent preset is unknown, or when the ledger is unreadable; refusals arrive as ok:false with a stable code. Chinese triggers: \u5C0F\u961F / \u5C0F\u961F\u5B9A\u4E49 / \u667A\u80FD\u4F53\u5C0F\u961F.";
/**
 * The narrow Host face the tools need. `AgentsHostService` satisfies it
 * structurally, so a test can drive the same surface over a real ledger.
 */
export interface AgentsToolHost {
    /** Read the ledger snapshot the panel renders. */
    stateView(): Promise<AgentsStateView>;
    /** Create a squad, or replace the editable fields of the one the draft names. */
    saveTeam(draft: TeamDraft): TeamDefinition;
    /** Delete one squad with its member definitions. */
    deleteTeam(teamId: string): void;
    /** Add a member, or replace the editable fields of the member the draft names. */
    saveMember(teamId: string, draft: MemberDraft): TeamDefinition;
    /** Delete one member definition. */
    deleteMember(teamId: string, memberId: string): TeamDefinition;
    /** Launch one member session. */
    run(request: RunRequestBody): Promise<RunRecord>;
    /** Launch the Lead session of one whole squad. */
    runSquad(request: SquadRunRequestBody): Promise<RunRecord>;
}
/**
 * Build every squad tool bound to one Host service.
 * @param host - the Host service (or the structural face a test drives).
 * @returns the tool definitions, in {@link AGENTS_TOOL_NAMES} order.
 */
export declare function buildAgentsTools(host: AgentsToolHost): ToolDefinition[];
