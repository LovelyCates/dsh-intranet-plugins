/**
 * Agents settings card: the one switch this plugin exposes to the settings
 * page, whether its announcement joins every agent system prompt.
 *
 * The master switch stays on the plugin's profile row (schema key `enabled`),
 * so this card carries no editable copy of it: two controls for one field would
 * compete over which write wins. A read-only note says what that switch governs
 * instead.
 */
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import { type CardActions, type CardShell, type FieldState as CardFieldState } from './settings-form.ts';
/** The agents fields this card edits. */
export interface AgentsSettings {
    /** Whether the plugin announces itself in every agent's system prompt. */
    announceToAgent?: boolean;
}
/** What the agents card renders. */
export interface AgentsSettingsCardState extends CardShell {
    announceToAgent: CardFieldState;
}
/** The registration-side face the card's slot entry injects. */
export interface AgentsSettingsCardFace extends CardActions {
    hooks: {
        /** Card snapshot bound by the renderer as useAgentsSettingsCard. */
        agentsSettingsCard: SnapshotStore<AgentsSettingsCardState>;
    };
}
/** Bridges the `dsh-agents` settings form onto the card's staged form. */
export declare class AgentsSettingsCardController {
    private readonly form;
    private readonly store;
    /** @param scope - the bound configuration form of the entry that owns this namespace. */
    constructor(scope: ConfigForm<AgentsSettings>);
    private projection;
    /**
     * Build the face the card's slot registration injects.
     * @returns the card's snapshot and its form actions.
     */
    inject(): AgentsSettingsCardFace;
    /** Release the card's scope subscription and bound stores. */
    dispose(): void;
}
/** Props the renderer binds for the agents card. */
export type AgentsSettingsCardProps = PropsRuntime<'web-ui.plugin.item'> & PropsLocale<'dsh-agents'> & InjectFace<AgentsSettingsCardFace>;
/**
 * Render the agents card.
 * @param props - locale copy, the card snapshot, and its form actions.
 * @returns the card.
 */
export declare function AgentsSettingsCard(props: AgentsSettingsCardProps): import("react").JSX.Element;
