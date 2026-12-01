import { PromptSuggestService } from "./suggest.js";
/**
 * Host plugin body: register the suggestion service so the Gateway can export
 * `promptSuggest/suggest` to the plugin's own client half.
 * @param ctx - the plugin's root Cordis context.
 */
export function apply(ctx) {
    ctx.plugin(PromptSuggestService);
}
export { PromptSuggestService };
