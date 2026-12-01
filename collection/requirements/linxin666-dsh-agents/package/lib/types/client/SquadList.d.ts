/**
 * The squad list: the page's landing view, including its empty state.
 *
 * A squad row is one button, so opening a squad is a single tap on a phone;
 * the description is clamped rather than wrapping the grid into a ragged
 * column, and no row carries board metadata (this view has no columns, no drag
 * handles and no bulk actions).
 */
import type { ReactNode } from 'react';
import type { TeamDefinition } from '../protocol.ts';
export interface SquadListProps {
    teams: readonly TeamDefinition[];
    onOpen: (teamId: string) => void;
    onNew: () => void;
}
/**
 * Render the squad list or its empty state.
 * @param props - squads to list and the page actions.
 */
export declare function SquadList({ teams, onOpen, onNew }: SquadListProps): ReactNode;
