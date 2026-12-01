/**
 * "What has this squad done lately": every run the Host recorded for the
 * squad, newest first - the whole-squad runs AND the single-member runs, which
 * keep the exact behaviour they had in M1 (status label and open-session
 * action; the member card itself is untouched).
 *
 * The list is capped by `RUN_HISTORY_LIMIT` because the Host keeps 200 records:
 * a phone should not lay out a year of history to answer "what happened last".
 */
import type { ReactNode } from 'react';
import type { RunRecord, TeamDefinition } from '../protocol.ts';
export interface RunHistoryProps {
    team: TeamDefinition;
    /** Every run the Host published; this view selects the squad's own. */
    runs: readonly RunRecord[];
    /** Switch the GUI to an existing session; absent when the deployment has none. */
    openSession?: (sessionId: string) => void;
}
/**
 * Render the squad's run history.
 * @param props - the squad, the published runs and the session opener.
 */
export declare function RunHistory({ team, runs, openSession }: RunHistoryProps): ReactNode;
