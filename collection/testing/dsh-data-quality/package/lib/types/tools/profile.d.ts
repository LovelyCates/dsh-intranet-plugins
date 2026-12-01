/**
 * The `data_profile` model tool: deterministic dataset profiling through
 * `ctx.dataQuality.profileDataset` — never model arithmetic.
 * @module dsh-data-quality/tools/profile
 */
import type { DataQualityService } from '../service.js';
/**
 * Build the `data_profile` tool definition against a mounted service.
 * @param service - the mounted ctx.dataQuality implementation.
 * @returns the tool definition to register.
 */
export declare function defineProfileTool(service: DataQualityService): import("@deepseek-ai/dsh-tools").ToolDefinition;
//# sourceMappingURL=profile.d.ts.map