/**
 * The squad-run seam: which sessions belong to a whole-squad run this Host
 * started, and what the Lead is told about the squad it leads.
 *
 * The native Agent Teams runtime owns collaboration: its task board is the plan,
 * its policy section is the rule, and its members are ordinary subagents. This
 * file therefore owns exactly two facts:
 * - Which live Session leads a squad run this Host launched, so that session's
 *   Team mode is switched on and no other session is touched.
 * - What the Lead must know about its members BEFORE it spawns anything: each
 *   member's name, preset, model route and brief. It arrives as a system-prompt
 *   CONTEXT, not a section: a preset that registers a `complete` section drops
 *   every untagged section (docs/member-prompt.md), and contexts survive it.
 *
 * @module @linxin666/dsh-agents/host/squad
 */
import type { RunRecord, TeamDefinition } from '../protocol.ts';
/** A squad run and the definition it launched. */
export interface SquadRunView {
    readonly run: RunRecord;
    readonly team: TeamDefinition;
}
/** The ledger facts these decisions read. */
export interface SquadLedgerView {
    readonly teams: readonly TeamDefinition[];
    readonly runs: readonly RunRecord[];
}
/**
 * The newest squad run recorded for one session.
 * @param sessionId - the session to look up.
 * @param view - the ledger snapshot.
 * @returns the squad run and its team, or undefined when this session leads none.
 */
export declare function squadRunFor(sessionId: string | undefined, view: SquadLedgerView): SquadRunView | undefined;
/**
 * One member's brief, flattened to a single line.
 *
 * The whole brief travels, not a summary: the Lead opens its spawn prompt with
 * this text verbatim, so a truncated brief is a member that never learns its own
 * operating instructions.
 * @param brief - the member's brief, when it has one.
 * @returns the collapsed brief, or a placeholder for a member without one.
 */
export declare function briefText(brief: string | undefined): string;
/**
 * The `team:squad` system-prompt context text for one assembly.
 *
 * The Lead must know who exists and what each member runs as BEFORE it spawns
 * anything: a member preset with a `complete` section drops untagged sections,
 * so the roster cannot ride a section and cannot ride the member briefs either
 * (those are the Lead's own spawn prompts).
 * @param sessionId - the assembling session id.
 * @param view - the ledger snapshot.
 * @returns the roster and goal for a squad Lead, or '' for every other session.
 */
export declare function squadContextText(sessionId: string | undefined, view: SquadLedgerView): string;
