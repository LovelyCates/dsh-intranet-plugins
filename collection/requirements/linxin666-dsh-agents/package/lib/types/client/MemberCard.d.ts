import type { ReactNode } from 'react';
import type { MemberDefinition, RunRecord } from '../protocol.ts';
/** One run outcome to show on the card it belongs to. */
export interface MemberNotice {
    memberId: string;
    kind: 'ok' | 'failed';
    message: string;
}
export interface MemberCardProps {
    member: MemberDefinition;
    /** Newest run of this member, if it ever ran. */
    run: RunRecord | undefined;
    /** A page-level action is in flight; every action on the card is disabled. */
    busy: boolean;
    notice: MemberNotice | undefined;
    /** Start this member's own session (点播). */
    onRun: () => void;
    /** Switch the GUI to an existing session; absent when the deployment has none. */
    onOpenSession: ((sessionId: string) => void) | undefined;
    onEdit: () => void;
    onDelete: () => void;
}
/**
 * Render one member card.
 * @param props - the member, its newest run, and the page actions.
 */
export declare function MemberCard({ member, run, busy, notice, onRun, onOpenSession, onEdit, onDelete }: MemberCardProps): ReactNode;
