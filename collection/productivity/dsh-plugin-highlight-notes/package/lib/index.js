// Use the schema implementation supplied by the host.
import Schema from '@deepseek-ai/schemastery';
var name = "highlight-notes";
var inject = [];
var Config = Schema.object({
  presets: Schema.array(Schema.object({
    label: Schema.string().default(""),
    prompt: Schema.string().default("")
  })).required(false).volatile()
});
function apply(_ctx) {
}
export {
  Config,
  apply,
  inject,
  name
};
