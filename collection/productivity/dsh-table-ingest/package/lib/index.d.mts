import Schema from "@deepseek-ai/schemastery";
import { Context } from "@deepseek-ai/cordis";
//#region src/config.d.ts
/**
 * Every tunable lives here so an operator can change behaviour from
 * `cordis.yml` without editing code (the family's "no hard-coded tunables"
 * redline).
 *
 * This package is a converter, not a rule checker, so there is no rule pack and
 * no disabled/only rule ids: the knobs are the heuristics' ceilings and the tool
 * timeout.
 */
export interface Config {
  /** Tool timeout budget in milliseconds. */
  timeoutMs: number;
  /** Rows scanned when looking for a header, from the top of the table. */
  headerScanRows: number;
  /** Default number of data rows echoed in the confirmation preview. */
  previewRows: number;
}
export declare const Config: Schema<Config>;
//#endregion
//#region src/index.d.ts
export declare const name = "dsh-table-ingest";
export declare const inject: string[];
/** Tool id exposed to the model, and the row id in `cordis.patch.yml`. */
export declare const TOOL_NAME = "table_ingest";
/**
 * Register the ingest tool.
 *
 * Registration is an effect: `ctx.tools.register` returns the disposer that
 * removes the tool when this plugin unloads, which is what keeps the plugin
 * hot-reloadable.
 *
 * @param ctx - plugin context, with `tools` already available.
 * @param config - validated configuration.
 */
export declare function apply(ctx: Context, config: Config): () => void;
//#endregion