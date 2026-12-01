/**
 * Browser half of the dsh-agents plugin: registers the zh/en dictionaries, the
 * two shell seats (sidebar row + center page), and the settings card that
 * exposes the agent announcement switch.
 *
 * The Host half owns the routes and the protocol; this entry needs the slot
 * and locale services and bridges the two optional faces its session entry
 * points read - the workspace opener and the shared session catalog - per
 * instance, so a provider that mounts after this row still enables them.
 *
 * @module @linxin666/dsh-agents/client
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import type { AgentsSettings } from './AgentsSettingsCard.tsx';
import type { AgentsKey } from './locales.ts';
import type { SettingsPluginItemOwnerProps } from './plugin-card-seat.ts';
/**
 * Services cordis waits for before it runs apply. The locale seat is required,
 * not optional: dictionaries registered after the first paint leave the page
 * rendering raw keys, so a load-order race must pend the apply instead of
 * being absorbed. The registration helper keeps its own guard for a deployment
 * that genuinely serves no locale seat.
 */
export declare const inject: string[];
/**
 * Settings namespace this card edits: the family identity of this plugin's own
 * settings form, and the row id a standalone bundle install carries (this
 * package's patch row id is exactly its namespace).
 */
export declare const SETTINGS_NAMESPACE = "dsh-agents";
/**
 * Bind the settings form the card stages over.
 *
 * The family binder comes first: it resolves this package's namespace onto the
 * profile entry id the Host serves the form under. A page without that group
 * binds through the shared forms service on the entry id its describe mirror
 * justifies — see {@link createServedEntryForm} for why a one-shot guess cannot
 * be right for both an aggregate and a standalone install.
 * @param ctx - the browser plugin context.
 * @returns the form the settings card reads and writes.
 */
export declare function bindSettingsForm(ctx: ClientContext): ConfigForm<AgentsSettings>;
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface SlotMap {
        /**
         * The child slot the Web UI plugin group declares; this card registers into
         * the group's list seat rather than the official bundle-configuration seat.
         * Declared here so this package needs no dependency on the sibling UI
         * package.
         */
        'web-ui.plugin.item': {
            kind: 'list';
            scope: 'root';
            owner: SettingsPluginItemOwnerProps;
        };
    }
    interface LocaleNamespaceMap {
        /** The squad page and settings card copy. */
        'dsh-agents': AgentsKey;
    }
}
/**
 * Mount the agents plugin.
 *
 * The session opener and the live-team surface are OPTIONAL faces of other
 * plugins, so they are bridged per instance (`session-faces.ts`) instead of
 * being probed while this row applies: on a deployment where the workspace or
 * session plugin loads later, a probe would read `undefined` once and leave the
 * page without a session entry point for the life of the process.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
