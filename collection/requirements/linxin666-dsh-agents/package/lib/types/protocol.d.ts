/**
 * Frozen wire contract of the dsh-agents plugin.
 *
 * Owns the API prefix, the six route shapes, and the ledger record types the
 * Host serves and the browser imports. This file is the single source of the
 * contract: the client half type-imports these declarations and never restates
 * them, and no route outside the list below may be registered.
 *
 * M2 scope: definitions (teams and their members), single-member runs, and the
 * whole-squad run that creates the Lead session. Every M2 addition is additive:
 * a field this build adds is optional, and every M1 route keeps its exact shape,
 * so the existing browser half keeps compiling and working unchanged.
 *
 * @module @linxin666/dsh-agents/protocol
 */
/**
 * Root-absolute Host prefix. The browser half drops the leading slash, exactly
 * like the task board's `TASK_BOARD_API_PREFIX`.
 */
export declare const DSH_AGENTS_API_PREFIX = "/dsh-agents/api";
/** Ledger document generation this build reads and writes. */
export declare const DSH_AGENTS_SCHEMA_VERSION: 1;
/** Sandbox modes a member may pin; the DSH permission presets, verbatim. */
export declare const AGENTS_PERMISSIONS: readonly ["read-only", "workspace-write", "danger-full-access"];
/** One DSH permission preset a member may pin. */
export type AgentsPermission = (typeof AGENTS_PERMISSIONS)[number];
/** Longest accepted team or member display name. */
export declare const NAME_MAX_LENGTH = 120;
/** Longest accepted team description. */
export declare const DESCRIPTION_MAX_LENGTH = 2000;
/** Longest accepted member-level brief (it lands in the system prompt). */
export declare const BRIEF_MAX_LENGTH = 4000;
/** Longest accepted pinned target (preset id, model route, effort id, workspace id). */
export declare const PIN_MAX_LENGTH = 200;
/** Longest accepted definition id on the wire. */
export declare const ID_MAX_LENGTH = 128;
/** Longest accepted first user message on a run request. */
export declare const FIRST_MESSAGE_MAX_LENGTH = 32000;
/** Longest accepted squad goal; it reaches the Lead through the system prompt. */
export declare const SQUAD_GOAL_MAX_LENGTH = 4000;
/** Longest accepted rough intent handed to the description model. */
export declare const DESCRIBE_INTENT_MAX_LENGTH = 1000;
/**
 * Stable machine codes every error reply carries. The browser switches on this
 * value; the human-readable `error` text beside it is not a contract and never
 * carries a stack trace.
 */
export declare const AGENTS_ERROR_CODES: readonly ["invalid-request", "body-too-large", "json-required", "method-not-allowed", "forbidden", "team-not-found", "member-not-found", "preset-registry-unavailable", "preset-unknown", "preset-unavailable", "workspace-unavailable", "workspace-unknown", "model-pin-invalid", "session-create-failed", "session-rename-failed", "session-pin-failed", "session-prompt-failed", "permission-dispatcher-unavailable", "ledger-corrupt", "ledger-owned", "ledger-write-failed", "describe-unavailable", "describe-failed", "internal-error"];
/** One stable machine code from {@link AGENTS_ERROR_CODES}. */
export type AgentsErrorCode = (typeof AGENTS_ERROR_CODES)[number];
/**
 * One reusable member definition: a display name, an optional DSH agent preset,
 * a permission, a model pin, a reasoning effort, and a member-level brief that
 * becomes part of that member session's system prompt.
 */
export interface MemberDefinition {
    id: string;
    teamId: string;
    name: string;
    preset?: string;
    permission?: 'read-only' | 'workspace-write' | 'danger-full-access';
    model?: string;
    reasoningEffort?: string;
    brief?: string;
    createdAt: number;
    updatedAt: number;
}
/** One agent squad: an ordered set of member definitions sharing a workspace. */
export interface TeamDefinition {
    id: string;
    name: string;
    description?: string;
    workspaceId?: string;
    /**
     * Agent preset the whole-squad run composes the Lead session from. Absent
     * means the deployment (or the deployment preset) composes it.
     */
    leadPreset?: string;
    order?: number;
    createdAt: number;
    updatedAt: number;
    members: MemberDefinition[];
}
/** What one run launched: one member session, or the Lead session of a whole squad. */
export type RunKind = 'member' | 'squad';
/** One launched session: a member session, or the Lead session of a squad run. */
export interface RunRecord {
    id: string;
    teamId: string;
    /** The launched member; absent on a squad run, whose session leads the whole team. */
    memberId?: string;
    sessionId: string;
    createdAt: number;
    status: 'running' | 'settled' | 'failed';
    failure?: string;
    /** Absent on runs recorded before M2, which are member runs by construction. */
    kind?: RunKind;
    /** The goal handed to the Lead session of a squad run; absent on member runs. */
    goal?: string;
}
/** Definition fields a caller may write; `id` addresses an existing member. */
export type MemberDraft = Omit<MemberDefinition, 'id' | 'teamId' | 'createdAt' | 'updatedAt'> & {
    id?: string;
};
/** Definition fields a caller may write; `id` addresses an existing team. */
export type TeamDraft = Omit<TeamDefinition, 'id' | 'createdAt' | 'updatedAt' | 'members'> & {
    id?: string;
};
/**
 * One model route the Host's own model catalog offers, as a picker row of the
 * member form.
 */
export interface AgentsModelOption {
    /** Provider the route belongs to; the picker shows `provider/model`. */
    provider: string;
    /** Model id inside that provider. */
    model: string;
    /** Display label the catalog publishes; absent means show the route itself. */
    label?: string;
    /**
     * The reasoning levels the catalog declares for this route. Absent when the
     * catalog published no reasoning metadata for the model at all; an empty list
     * means it published some and the model declares no level. The picker treats
     * the two differently, so they are not collapsed into one.
     */
    efforts?: readonly string[];
}
/** `GET {DSH_AGENTS_API_PREFIX}/state`: everything the browser panel renders. */
/**
 * One host workspace a squad can pin, as the panel's picker needs it.
 *
 * The picker shows the title and the path; the id is what the squad stores and
 * what the run gate validates against the host registry.
 */
export interface AgentsWorkspaceOption {
    /** Workspace id this squad pins. */
    id: string;
    /** Display title the host registry gave it. */
    title: string;
    /** Canonical directory path, when the host reports one. */
    path?: string;
}
export interface AgentsStateView {
    teams: TeamDefinition[];
    runs: RunRecord[];
    host: {
        ownerPid: number;
    };
    /**
     * Agent preset ids this deployment serves, as the Host's own preset registry
     * reports them. Additive and optional: M1 Hosts answer without it, and the
     * browser then offers no preset list instead of inventing one. The squad page
     * uses it to offer the Lead preset of a whole-squad run.
     */
    presets?: readonly string[];
    /**
     * Host workspaces this deployment offers as a squad pin, in registry order.
     * Additive and optional under the same rule as `presets`: a deployment that
     * serves no workspace registry answers without the key, and the squad form
     * then falls back to a typed id instead of an empty picker that reads as
     * "this machine has no workspace".
     */
    workspaces?: readonly AgentsWorkspaceOption[];
    /**
     * Model routes this deployment's own catalog offers. Additive and optional,
     * under the same rule as `presets`: a Host whose catalog service is absent,
     * empty or failing answers without the key, and the member form then offers no
     * model picker instead of an empty one that reads as "no model exists here".
     */
    models?: readonly AgentsModelOption[];
    /**
     * Every reasoning-effort level the offered models declare, in catalog order.
     * Absent whenever `models` is absent, and absent when no offered model
     * declares a level. A picker reads one model's own levels off
     * {@link AgentsModelOption.efforts} and falls back to this list only for a
     * route the catalog does not describe.
     */
    efforts?: readonly string[];
}
/** `POST {DSH_AGENTS_API_PREFIX}/team` body. */
export interface TeamRequestBody {
    team: TeamDraft;
}
/** `POST {DSH_AGENTS_API_PREFIX}/team` reply. */
export interface TeamResponseBody {
    team: TeamDefinition;
}
/** `POST {DSH_AGENTS_API_PREFIX}/team/delete` body. */
export interface TeamDeleteRequestBody {
    teamId: string;
}
/** `POST {DSH_AGENTS_API_PREFIX}/member` body. */
export interface MemberRequestBody {
    teamId: string;
    member: MemberDraft;
}
/** `POST {DSH_AGENTS_API_PREFIX}/member` and `/member/delete` reply. */
export interface MemberResponseBody {
    team: TeamDefinition;
}
/** `POST {DSH_AGENTS_API_PREFIX}/member/delete` body. */
export interface MemberDeleteRequestBody {
    teamId: string;
    memberId: string;
}
/** `POST {DSH_AGENTS_API_PREFIX}/run` body. */
export interface RunRequestBody {
    teamId: string;
    memberId: string;
    /** Optional first user message; the member brief never travels here. */
    firstMessage?: string;
}
/** `POST {DSH_AGENTS_API_PREFIX}/run` reply. */
export interface RunResponseBody {
    run: RunRecord;
}
/**
 * `POST {DSH_AGENTS_API_PREFIX}/squad/run` body: launch the Lead session of one
 * whole squad. The goal travels through the `team:squad` system-prompt context,
 * never through the first user message, which is reserved for the user.
 */
export interface SquadRunRequestBody {
    teamId: string;
    /** What the squad must achieve; absent leaves the Lead without a stated goal. */
    goal?: string;
    /** Optional first user message queued on the Lead session. */
    firstMessage?: string;
}
/**
 * `POST {DSH_AGENTS_API_PREFIX}/describe` body: draft one squad description.
 *
 * The name is the identity the description has to fit; the intent is whatever
 * the user typed, which may be a bare phrase ("architecture review"). Both are
 * bounded here so a caller cannot turn the model call into a data pump.
 */
export interface DescribeRequestBody {
    /** The squad's display name. */
    name: string;
    /** The user's rough intent, when they wrote one. */
    intent?: string;
}
/** `POST {DSH_AGENTS_API_PREFIX}/describe` reply: one paragraph, ready to store. */
export interface DescribeResponseBody {
    description: string;
}
/** `POST {DSH_AGENTS_API_PREFIX}/team/delete` reply. */
export interface OkResponseBody {
    ok: true;
}
/** Every non-2xx reply: a stable code plus bounded human text, never a stack. */
export interface AgentsErrorBody {
    ok: false;
    code: AgentsErrorCode;
    error: string;
}
/** Whether a value names one of the sandbox modes a member may pin. */
export declare function isAgentsPermission(value: unknown): value is AgentsPermission;
/** What one wire gate decided: the accepted value, or the single reason it was refused. */
export type Gate<T> = {
    value: T;
} | {
    reason: string;
};
/**
 * Gate one member draft from the wire, naming the field that refuses it.
 *
 * Unknown fields are refused rather than ignored, so a caller cannot smuggle a
 * timestamp or an id the Host did not mint into a definition; the refusal names
 * them because a silently renamed field is otherwise undiagnosable.
 * @param value - decoded JSON value.
 * @returns the normalized draft, or the one reason it is not usable.
 */
export declare function gateMemberDraft(value: unknown): Gate<MemberDraft>;
/**
 * Gate one member draft from the wire.
 * @param value - decoded JSON value.
 * @returns the normalized draft, or undefined when the request is rejected.
 */
export declare function parseMemberDraft(value: unknown): MemberDraft | undefined;
/**
 * Gate one squad draft from the wire. Same rules as {@link gateMemberDraft}:
 * exact keys, bounded text, and `order` only as an integer.
 * @param value - decoded JSON value.
 * @returns the normalized draft, or the one reason it is not usable.
 */
export declare function gateTeamDraft(value: unknown): Gate<TeamDraft>;
/**
 * Gate one squad draft from the wire.
 * @param value - decoded JSON value.
 * @returns the normalized draft, or undefined when the request is rejected.
 */
export declare function parseTeamDraft(value: unknown): TeamDraft | undefined;
/**
 * Gate the `POST /team` body, naming the field that refuses it.
 * @param value - decoded JSON value.
 * @returns the body, or the one reason it is not usable.
 */
export declare function gateTeamRequestBody(value: unknown): Gate<TeamRequestBody>;
/** Gate the `POST /team` body. */
export declare function parseTeamRequestBody(value: unknown): TeamRequestBody | undefined;
/** Gate the `POST /team/delete` body. */
export declare function parseTeamDeleteRequestBody(value: unknown): TeamDeleteRequestBody | undefined;
/**
 * Gate the `POST /member` body, naming the field that refuses it.
 * @param value - decoded JSON value.
 * @returns the body, or the one reason it is not usable.
 */
export declare function gateMemberRequestBody(value: unknown): Gate<MemberRequestBody>;
/** Gate the `POST /member` body. */
export declare function parseMemberRequestBody(value: unknown): MemberRequestBody | undefined;
/** Gate the `POST /member/delete` body. */
export declare function parseMemberDeleteRequestBody(value: unknown): MemberDeleteRequestBody | undefined;
/**
 * Gate the `POST /run` body. The first message is bounded here only; whether a
 * run prompts at all is the Host's decision (an absent message launches the
 * session without one, and the member brief never rides this field).
 */
export declare function parseRunRequestBody(value: unknown): RunRequestBody | undefined;
/**
 * Gate the `POST /squad/run` body. Same exact-key rule as every other route:
 * a caller cannot smuggle a field this build does not read.
 */
export declare function parseSquadRunRequestBody(value: unknown): SquadRunRequestBody | undefined;
/**
 * Gate the `POST /describe` body. The name is required — the description is
 * written for it — while an absent intent is a legitimate request: it asks the
 * model to describe the squad from its name alone.
 */
export declare function parseDescribeRequestBody(value: unknown): DescribeRequestBody | undefined;
/**
 * The exact path of every route this plugin serves. The Host registers these
 * and nothing else; a caller that wants a new operation amends this list first.
 */
export declare const DSH_AGENTS_ROUTE_PATHS: readonly [string, string, string, string, string, string, string, string];
