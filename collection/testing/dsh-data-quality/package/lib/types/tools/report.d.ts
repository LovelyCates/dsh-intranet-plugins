/**
 * The `data_report` model tool: read persisted profile/clean-diff reports
 * back from the `data_quality` storage domain, by exact `reportKey` or by
 * `kind`. Deterministic read-only consumption — no model arithmetic.
 * @module dsh-data-quality/tools/report
 */
import type { DataQualityService } from '../service.js';
/**
 * Build the `data_report` tool definition against a mounted service.
 * @param service - the mounted ctx.dataQuality implementation.
 * @returns the tool definition to register.
 */
export declare function defineReportTool(service: DataQualityService): import("@deepseek-ai/dsh-tools").ToolDefinition;
//# sourceMappingURL=report.d.ts.map