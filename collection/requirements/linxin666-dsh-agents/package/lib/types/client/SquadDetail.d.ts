import type { ReactNode } from 'react';
import type { MemberNotice } from './MemberCard.tsx';
import type { SquadNotice, SquadRunRequest } from './SquadRunPanel.tsx';
import type { SquadTeamSnapshot } from './team-source.ts';
import type { RunRecord, TeamDefinition } from '../protocol.ts';
/** Everything the detail view can ask the page to do. */
export interface SquadActions {
    back(): void;
    editTeam(): void;
    deleteTeam(): void;
    addMember(): void;
    editMember(memberId: string): void;
    deleteMember(memberId: string): void;
    run(memberId: string): void;
    /** Launch the whole squad as one Lead session. */
    runSquad(request: SquadRunRequest): void;
    openSession?: (sessionId: string) => void;
}
export interface SquadDetailProps {
    team: TeamDefinition;
    /** Every run the Host published; each view picks its own rows. */
    runs: readonly RunRecord[];
    /** A page-level action is in flight. */
    busy: boolean;
    notice: MemberNotice | undefined;
    /** The outcome of the last squad-run attempt. */
    squadNotice: SquadNotice | undefined;
    /** Agent preset ids the Host reports; empty when it reports none. */
    presets: readonly string[];
    /** Live team of the newest squad run, or undefined while the squad never ran as a whole. */
    teamView: SquadTeamSnapshot | undefined;
    actions: SquadActions;
}
/**
 * Render the squad detail page.
 * @param props - the squad, the run list, the live team and the page actions.
 */
export declare function SquadDetail({ team, runs, busy, notice, squadNotice, presets, teamView, actions }: SquadDetailProps): ReactNode;
