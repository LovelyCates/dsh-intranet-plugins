/**
 * One row of the squad's live roster or of its run history.
 *
 * Both surfaces answer the same question about a different object - "what is
 * the state of this session, and how do I get to it" - so they are one
 * component family with an explicit variant rather than two card styles that
 * would drift: the lead and teammate variants carry the pinned facts of the
 * member that session runs as, the squad-run and member-run variants carry the
 * instant and the goal of a recorded launch.
 *
 * The status line is rendered whether or not there is anything to say, and its
 * height is reserved in the stylesheet, so a run that starts or settles never
 * moves the rows around it. It is a live region and it carries both a glyph and
 * a text label: status never rides on colour alone.
 */
import type { ReactNode } from 'react';
import type { StatusTone } from './runs.ts';
/** Which surface one row belongs to: a live session, or a recorded run. */
export type SessionRowVariant = 'lead' | 'teammate' | 'squad-run' | 'member-run';
/** One labelled fact of a row, rendered through the shared meta list. */
export interface SessionRowFact {
    label: string;
    value: string;
}
export interface SessionRowProps {
    variant: SessionRowVariant;
    /** The row's own name: a teammate name, or the member a run started. */
    title: string;
    /** The role badge: lead, teammate, squad run or member run. */
    badge: string;
    status: {
        label: string;
        tone: StatusTone;
    };
    /** Pinned facts of the member behind this session; absent on run rows. */
    facts?: readonly SessionRowFact[];
    /** The goal a squad run was given; absent on member runs and live rows. */
    detail?: string;
    /** When the run was recorded; absent on live roster rows. */
    time?: {
        iso: string;
        label: string;
    };
    /** Switch the GUI to this session; absent when the deployment serves no opener, and the action is then disabled. */
    onOpenSession?: () => void;
    /**
     * Whether this row names a session the GUI can open at all.
     *
     * False suppresses the action instead of disabling it: an external child runs
     * outside this Host, so there is no local session to open and a disabled
     * button would borrow the "this deployment serves no navigation" reason.
     */
    openable?: boolean;
    /** Label of the open-session action; defaults to the shared label. */
    openLabel?: string;
}
/**
 * Render one session row.
 * @param props - the row's facts, status and actions.
 */
export declare function SessionRow({ variant, title, badge, status, facts, detail, time, onOpenSession, openable, openLabel }: SessionRowProps): ReactNode;
