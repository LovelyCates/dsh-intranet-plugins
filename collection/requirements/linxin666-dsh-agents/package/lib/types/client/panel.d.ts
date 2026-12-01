import type { ReactNode } from 'react';
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { AgentsTransport } from './host-api.ts';
import type { SessionFacesStore } from './session-faces.ts';
/** The panel id shared by the sidebar row and the main-slot occupant. */
export declare const AGENTS_PANEL_ID = "agents";
/**
 * The sidebar row glyph the shell asks for at its own size and active state.
 * The shell owns the button, label, tooltip and rail geometry; this component
 * draws only the glyph, like every other panel row. The glyph carries
 * `data-dsh-panel-entry` because it is the only DOM this plugin owns inside
 * that shell-owned row (L2 contract, skins).
 * @param props - the shell's icon share: square edge and selection state.
 * @returns the decorative agents glyph.
 */
export declare function AgentsPanelIcon({ size }: {
    size: number;
    active: boolean;
}): React.ReactElement;
/** The injected face the main-slot page receives from its own registration. */
export interface AgentsPanelFace {
    transport: AgentsTransport;
    /**
     * The per-instance capability store. The page SUBSCRIBES to it rather than
     * reading it once, so an opener or session catalog that appears after this
     * page mounted turns the session entry points on without a reload.
     */
    faces: SessionFacesStore;
}
/**
 * The main-slot page. The layout mounts it only while the agents row is the
 * selected panel, so the conversation keeps the center column the rest of the
 * time.
 * @param props - this entry's injected face.
 * @returns the agents page.
 */
export declare function AgentsPanelPage({ transport, faces }: AgentsPanelFace): ReactNode;
/**
 * Register the agents sidebar row and center-column page.
 * @param ctx - client root context (service: slots).
 * @param transport - the frozen-contract transport the page drives.
 * @param faces - the per-instance capability store the page subscribes to.
 * @returns disposer releasing both registrations.
 */
export declare function registerAgentsPanel(ctx: ClientContext, transport: AgentsTransport, faces: SessionFacesStore): () => void;
