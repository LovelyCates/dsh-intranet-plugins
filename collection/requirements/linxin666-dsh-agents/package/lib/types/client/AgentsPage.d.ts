import type { ReactNode } from 'react';
import type { AgentsTransport } from './host-api.ts';
import type { SquadTeamSource } from './team-source.ts';
/** Refresh cadence while the page is mounted. M1 polls; there is no stream. */
export declare const AGENTS_POLL_INTERVAL_MS = 5000;
export interface AgentsPageProps {
    transport: AgentsTransport;
    /** Switch the GUI to an existing member session; absent when the deployment has none. */
    openSession?: (sessionId: string) => void;
    /** Where the live team of a squad run is read from; absent when this context serves none. */
    teamSource?: SquadTeamSource;
}
/**
 * Render the whole agents page.
 * @param props - the transport, the optional session opener and the live-team source.
 */
export declare function AgentsPage({ transport, openSession, teamSource }: AgentsPageProps): ReactNode;
