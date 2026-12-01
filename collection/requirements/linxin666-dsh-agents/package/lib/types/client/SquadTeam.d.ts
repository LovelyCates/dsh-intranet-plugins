/**
 * "What is this squad doing now": the Lead of the newest whole-squad run and the
 * teammates it has started so far.
 *
 * The roster is the Host's own subagent catalog (through `team-source.ts`): every
 * direct child of the Lead session, with the mode it was started under and, when
 * the store reports it, whether it is running. This file only joins that catalog
 * with the squad's definitions and renders it. The join key is the LABEL the Lead
 * passed to the subagent tool, which the squad context tells it to set to the
 * member name; a teammate started under another label keeps its row and reads its
 * pins as inherited.
 *
 * Each row's session entry point is the teammate session id the catalog reports,
 * so opening a teammate needs no extra host call. The Lead row is rendered beside
 * them from the squad's own pin, because the catalog describes children only.
 */
import type { ReactNode } from 'react';
import type { TeamDefinition } from '../protocol.ts';
import type { SquadTeamSnapshot } from './team-source.ts';
export interface SquadTeamSectionProps {
    team: TeamDefinition;
    /** The live-team snapshot; undefined while this squad never ran as a whole. */
    snapshot: SquadTeamSnapshot | undefined;
    /** Switch the GUI to an existing session; absent when the deployment has none. */
    openSession?: (sessionId: string) => void;
}
/**
 * Render the live roster of the newest squad run.
 * @param props - the squad, the live snapshot and the session opener.
 */
export declare function SquadTeamSection({ team, snapshot, openSession }: SquadTeamSectionProps): ReactNode;
