import type { ReactNode } from 'react';
import type { AgentsModelOption, AgentsWorkspaceOption, MemberDraft, MemberDefinition, TeamDefinition, TeamDraft } from '../protocol.ts';
/**
 * The full-draft view of one squad.
 *
 * The Host replaces every editable field with what a `POST /team` draft carries:
 * a field the draft omits is cleared, not preserved. Anything that saves a squad
 * therefore starts from this function, so an action that only changes one field
 * cannot silently drop the workspace pin, the Lead preset or the sort order.
 * @param team - the current squad.
 * @param overrides - fields the caller is changing; an explicit `undefined`
 *   clears that field.
 */
export declare function teamDraftOf(team: TeamDefinition, overrides?: {
    leadPreset?: string;
}): TeamDraft;
/** What the description button asks the page for. */
export interface DescribeDraft {
    /** The squad name the description has to fit. */
    name: string;
    /** The user's rough intent, when they wrote one. */
    intent?: string;
}
export interface TeamFormProps {
    /** The squad being edited; omitted when creating one. */
    team: TeamDefinition | undefined;
    busy: boolean;
    /** Agent preset ids the Host reports; empty when it reports none. */
    presets: readonly string[];
    /** Host workspaces to pin; empty when the Host reports none. */
    workspaces: readonly AgentsWorkspaceOption[];
    /**
     * Draft a description with the Host's model. Absent when this page cannot
     * offer the button at all, and the field stays a plain textarea.
     */
    onDescribe?: (draft: DescribeDraft) => Promise<string>;
    onSubmit: (draft: TeamDraft) => void;
    onCancel: () => void;
}
/**
 * Render the squad form.
 * @param props - the squad under edit and the page actions.
 */
export declare function TeamForm({ team, busy, presets, workspaces, onDescribe, onSubmit, onCancel }: TeamFormProps): ReactNode;
export interface MemberFormProps {
    teamId: string;
    /** The member being edited; omitted when adding one. */
    member: MemberDefinition | undefined;
    busy: boolean;
    /**
     * The model catalog the Host published. Absent when it published none, and
     * the form then offers no model picker at all instead of an empty one.
     */
    models?: readonly AgentsModelOption[];
    /** The deployment-wide reasoning levels the Host published, when it published any. */
    efforts?: readonly string[];
    onSubmit: (teamId: string, draft: MemberDraft) => void;
    onCancel: () => void;
}
/**
 * Render the member form.
 * @param props - the member under edit and the page actions.
 */
export declare function MemberForm({ teamId, member, busy, models, efforts, onSubmit, onCancel }: MemberFormProps): ReactNode;
