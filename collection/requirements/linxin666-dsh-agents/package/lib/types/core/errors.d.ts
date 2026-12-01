/**
 * The Host's own error type: every refusal leaves this plugin carrying one of
 * the frozen codes, so the route layer maps a failure to a status without
 * parsing prose, and the browser never receives a stack trace.
 *
 * @module @linxin666/dsh-agents/core/errors
 */
import type { AgentsErrorCode } from '../protocol.ts';
/** A refusal this plugin decided, carrying its stable machine code. */
export declare class AgentsError extends Error {
    readonly code: AgentsErrorCode;
    constructor(code: AgentsErrorCode, message: string);
}
/** Whether a caught value is this plugin's typed refusal. */
export declare function isAgentsError(value: unknown): value is AgentsError;
/** The HTTP status a refusal is served with. */
export declare function statusForCode(code: AgentsErrorCode): number;
