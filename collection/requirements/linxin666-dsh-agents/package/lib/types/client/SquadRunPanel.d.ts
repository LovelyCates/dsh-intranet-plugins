import type { ReactNode } from 'react';
import type { TeamDefinition } from '../protocol.ts';
/** What the page is asked to run. */
export interface SquadRunRequest {
    /** The goal text, absent when the field was left empty. */
    goal: string | undefined;
    /** The Lead preset to apply to the squad before running; absent means "use what the squad pins". */
    leadPreset: string | undefined;
}
/** The outcome of one squad-run attempt, shown beside the button. */
export interface SquadNotice {
    kind: 'ok' | 'failed';
    message: string;
}
export interface SquadRunPanelProps {
    team: TeamDefinition;
    /** Preset ids the Host reports; empty when it reports none. */
    presets: readonly string[];
    busy: boolean;
    notice: SquadNotice | undefined;
    onRun: (request: SquadRunRequest) => void;
}
/**
 * Render the squad-run control.
 * @param props - the squad, the reported presets and the page actions.
 */
export declare function SquadRunPanel({ team, presets, busy, notice, onRun }: SquadRunPanelProps): ReactNode;
