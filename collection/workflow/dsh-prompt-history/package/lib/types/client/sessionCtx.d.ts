/**
 * The root client context, captured at apply time.
 *
 * A client plugin's apply() runs on the root context, and per-session services
 * are reached through it lazily: they are provided only after the host
 * connection is up, so they are resolved on every call rather than captured.
 *
 * @module dsh-prompt-history/client/sessionCtx
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
/** Keep the root context (called once from apply). */
export declare function bindRootContext(ctx: ClientContext): void;
/** The captured root context, or undefined before apply ran. */
export declare function rootContextOrNull(): ClientContext | undefined;
//# sourceMappingURL=sessionCtx.d.ts.map