import z from "@deepseek-ai/schemastery";
import { Context } from "@deepseek-ai/cordis";
//#region src/shared/types.d.ts
/**
 * dsh-quick-replies — shared type surface.
 *
 * The reply library is a plain-JSON user-settings section owned by the Host
 * settings entry `dsh-quick-replies` (the plugin's own Loader entry id, whose
 * Host Config schema declares these fields as volatile). These are the ONLY
 * shapes the plugin reads or writes anywhere (Host half, client half,
 * import/export).
 */
/** One stored quick reply. Array order in the settings section IS display order. */
interface QuickReply {
  /** Plugin-generated, stable, unique across the library. */
  id: string;
  /** Short display title (1–40 Unicode code points). Full content lives separately. */
  label: string;
  /** Full body sent verbatim when clicked (1–8000 code points, not all whitespace). */
  content: string;
  /** Disabled entries stay stored but are not offered for sending. */
  enabled: boolean;
}
//#endregion
//#region src/host/settings.d.ts
/** Shape of the `dsh-quick-replies` config section (the settings form view). */
interface QuickRepliesConfigShape {
  /** Library document schema version (V1); the client refuses anything newer. */
  schemaVersion: number;
  /** The stored replies, in display order. */
  items: QuickReply[];
}
/**
 * The reply library's Config schema; also the settings form's field set.
 *
 * Every field is volatile, so `settings.mutate` commits a new library into the
 * running references without a remount. The `items` default carries the four
 * built-in replies, which is the composition `base` a fresh profile shows and
 * what a field clear reverts to — deleting every chip stores `items: []`, which
 * is a user override and never falls back to the built-ins.
 *
 * The explicit annotation is load-bearing in two ways: without it the inferred
 * schema type references schemastery's internal `Dict` from cosmokit, which the
 * emitted `.d.ts` cannot name (TS2883) and the build fails; and the second type
 * argument has to admit the volatile wrapper, because a `.volatile()` field's
 * output is a stable reference rather than the bare value the input side takes.
 */
declare const Config: z<QuickRepliesConfigShape, Record<string, unknown>>;
//#endregion
//#region src/host/index.d.ts
declare const name = "dsh-quick-replies";
/** No required services: settings presence is optional (see installPagePolicy). */
declare const inject: string[];
declare function apply(ctx: Context): void;
//#endregion
export { Config, type QuickRepliesConfigShape, apply, inject, name };