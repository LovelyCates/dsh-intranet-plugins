/**
 * dsh-skill-bundle — a two-level lazy skill capability.
 *
 * A bundle "box" holds a root `SKILL.md` beside sibling sub-directories, each
 * with its own `SKILL.md`. This plugin:
 *  1. exposes only each box's root skill in the model-facing catalog
 *     (`provider.list()`), so sub-skill names never reach the model up front;
 *  2. registers a `skill_browse` tool that reveals a box's sub-skill names on
 *     demand (metadata only — never their bodies);
 *  3. lazy-loads a sub-skill body only when named via the existing `skill`
 *     tool (`provider.get()`).
 *
 * The default `@deepseek-ai/dsh-tool-skill` loader stays untouched; this is a
 * pure addition beside it.
 *
 * @module dsh-skill-bundle
 */
import type { Context } from '@deepseek-ai/cordis';
import type Schema from '@deepseek-ai/schemastery';
/** Name of this plugin, used as the loader row name. */
export declare const name = "dsh-skill-bundle";
/** Core services required before discovery can run. */
export declare const inject: string[];
/** Plugin configuration. */
export interface Config {
    /** Absolute path of the boxes root or undefined to resolve beside this package. */
    boxesDir?: string;
}
export declare const Config: Schema<Config>;
/**
 * Register the provider and the skill_browse tool.
 * @param ctx - plugin context.
 * @param config - plugin configuration.
 */
export declare function apply(ctx: Context, config?: Config): void;
