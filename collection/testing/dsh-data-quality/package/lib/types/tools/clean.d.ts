/**
 * The `data_clean` model tool: declarative cleaning rules through
 * `ctx.dataQuality.cleanDataset`. The source file is never overwritten;
 * without `outputPath` the run is preview-only.
 * @module dsh-data-quality/tools/clean
 */
import type { DataQualityService } from '../service.js';
/**
 * Build the `data_clean` tool definition against a mounted service.
 * @param service - the mounted ctx.dataQuality implementation.
 * @returns the tool definition to register.
 */
export declare function defineCleanTool(service: DataQualityService): import("@deepseek-ai/dsh-tools").ToolDefinition;
//# sourceMappingURL=clean.d.ts.map