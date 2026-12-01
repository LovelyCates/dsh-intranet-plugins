import Schema from "@deepseek-ai/schemastery";
import { Context, Volatile } from "@deepseek-ai/cordis";
//#region src/index.d.ts
/** 插件名，即配置条目 id。 */
export declare const name = "dsh-edit-diff";
/** 设置命名空间，与包名一致，浏览器半身按同名取配置表单。 */
export declare const NS = "dsh-edit-diff";
/** 一个额外接管的工具，以及读取其参数用的参数名。 */
export interface ExtraTool {
  /** wire 工具名，即 tool.call.toolview 的 key。 */
  name: string;
  /** 读取文件路径的参数名，默认 file_path。 */
  pathKey?: string;
  /** 读取旧文本的参数名，默认 old_string。 */
  oldKey?: string;
  /** 读取新文本的参数名，默认 new_string。 */
  newKey?: string;
  /** 读取整文件内容的参数名，默认 content。 */
  contentKey?: string;
}
/** 插件配置。volatile 字段才能在客户端读到解析后的值。 */
export interface Config {
  /** 除 edit 与 write 外，额外接管 diff 卡片显示的工具。 */
  extraTools?: Volatile<ExtraTool[]>;
}
/** 配置 schema，默认值直接写在 schema 里。字段加 volatile 才会出现在设置表单中。 */
export declare const Config: Schema<{
  extraTools?: ExtraTool[];
}, Config>;
/**
 * 插件 apply：把入口配置声明成设置表单。
 * @param ctx - cordis 上下文。
 * @param config - 插件配置，解析后的值由浏览器半身经配置表单读取。
 */
export declare function apply(ctx: Context, _config?: Config): void;
//#endregion