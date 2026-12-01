/**
 * The local deterministic Provider of the `ctx.dataQuality` seam: orchestrates
 * dataset loading, the pure engines, durable report persistence, and the
 * adaptive `data-quality/*` session events. All computation is TypeScript in
 * this process — no model arithmetic, no external processes.
 * @module dsh-data-quality/provider-local
 */
import type { Context } from '@deepseek-ai/cordis';
import type { ResolvedConfig } from './config.js';
import { type ReportRecord, type ReportStore, type StoredReport } from './store.js';
import { DataQualityService, type CitationCheckRequest, type CitationCheckResult, type CleanRequest, type CleanRunReport, type ProfileRequest, type VerifyRequest } from './service.js';
import type { ProfileReport } from './profile.js';
import type { VerifyReport } from './verify.js';
import type { Session } from '@deepseek-ai/dsh-session';
/** Provider construction dependencies. */
export interface ProviderDeps {
    /** Report persistence; absent when `storeReports` is off. */
    readonly store?: ReportStore | undefined;
    /** Injected clock — the single time source for reports and freshness defaults. */
    readonly now: () => number;
}
/**
 * The local deterministic `dataQuality` implementation. Mounted by the plugin
 * entry; third-party plugins consume it through `ctx.dataQuality`.
 */
export declare class LocalDataQualityService extends DataQualityService {
    private readonly config;
    private readonly deps;
    /**
     * @param ctx - the plugin context.
     * @param config - the resolved plugin config.
     * @param deps - store handle plus the injected clock.
     */
    constructor(ctx: Context, config: ResolvedConfig, deps: ProviderDeps);
    /** The absolute root for service-level calls without a session workspace. */
    serviceRoot(): string;
    /** Persist one report when persistence is on; returns the storage key. */
    private persist;
    /** Emit the adaptive session event when the call carries a session. */
    emitEvent(session: Session | undefined, kind: 'profile' | 'clean' | 'verify', dataset: string, reportKey: string | undefined, summary: {
        rows: number;
        columns?: number;
        rules?: number;
        failedRules?: number;
        passed?: boolean;
        expectations?: number;
        failedExpectations?: number;
    }): void;
    /** @inheritdoc DataQualityService.profileDataset */
    profileDataset(request: ProfileRequest): Promise<ProfileReport>;
    /** @inheritdoc DataQualityService.cleanDataset */
    cleanDataset(request: CleanRequest): Promise<CleanRunReport>;
    /** @inheritdoc DataQualityService.getReport */
    getReport(key: string): Promise<StoredReport>;
    /** @inheritdoc DataQualityService.listReports */
    listReports(kind: ReportRecord['kind']): Promise<StoredReport[]>;
    /** @inheritdoc DataQualityService.verifyDataset */
    verifyDataset(request: VerifyRequest): Promise<VerifyReport>;
    /** @inheritdoc DataQualityService.verifyCitations */
    verifyCitations(request: CitationCheckRequest): Promise<CitationCheckResult>;
}
//# sourceMappingURL=provider-local.d.ts.map