import type { Context } from '@deepseek-ai/cordis';
import { Config } from './config.ts';
/** Cordis plugin name. */
export declare const name = "csv-analyst";
/** Host-owned services; no replacement filesystem, model loop, or launcher. */
export declare const inject: string[];
export { Config };
/**
 * Register inspection and query tools; Cordis owns registration disposal.
 * @param ctx - Context providing filesystem access and the current tool registry.
 * @param config - Loader-validated limits and average-rounding precision.
 */
export declare function apply(ctx: Context, config: Config): void;
