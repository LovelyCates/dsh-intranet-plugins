/**
 * The Host's HTTP surface: the six routes of the frozen contract, served under
 * the root-absolute `/dsh-agents/api` prefix.
 *
 * Every route answers JSON in both directions. A refusal is a stable machine
 * code plus one bounded sentence; no stack trace, no ledger content, no session
 * text ever reaches the browser. The fence admits only this machine's own
 * browser: a cross-site marker is refused outright, the socket must be loopback,
 * and a browser same-origin signal (fetch metadata, an origin matching the Host,
 * or the Host's own browser-auth cookie) must be present.
 *
 * @module @linxin666/dsh-agents/host/routes
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver';
import type { AgentsHostService } from './service.ts';
/** Byte cap for every request body this API accepts. */
export declare const AGENTS_BODY_LIMIT: number;
/** Whether the request came over a loopback socket. */
export declare function isLoopbackAddress(address: string | undefined): boolean;
/**
 * Whether the request carries a browser same-origin signal. This is a tripwire,
 * not the authority: the loopback socket check carries that.
 */
export declare function hasBrowserSameOriginMarker(req: IncomingMessage): boolean;
/**
 * The route fence: cross-site refused, non-loopback refused, and a
 * marker-less request refused.
 * @param req - the incoming request.
 * @returns whether the request may reach the squad API.
 */
export declare function isTrustedAgentsRequest(req: IncomingMessage): boolean;
/**
 * Serve one refusal for anything a handler threw.
 * @param res - the response to write.
 * @param error - the caught value.
 */
export declare function replyFailure(res: ServerResponse, error: unknown): void;
/**
 * Build the route table. The paths are exactly {@link DSH_AGENTS_ROUTE_PATHS};
 * registering another route means amending the frozen contract first.
 * @param service - the squad service the routes act on.
 * @returns one exact route per contract path, in contract order.
 */
export declare function makeAgentsRoutes(service: AgentsHostService): WebRoute[];
