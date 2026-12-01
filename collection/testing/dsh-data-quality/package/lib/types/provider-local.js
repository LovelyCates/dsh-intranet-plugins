/**
 * The local deterministic Provider of the `ctx.dataQuality` seam: orchestrates
 * dataset loading, the pure engines, durable report persistence, and the
 * adaptive `data-quality/*` session events. All computation is TypeScript in
 * this process — no model arithmetic, no external processes.
 * @module dsh-data-quality/provider-local
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadDocument, loadTable, resolveWorkspacePath, throwIfAborted } from "./dataset.js";
import { applyCleanRules, serializeDelimited } from "./clean.js";
import { computeCleanContract, computeCleanProfileDiff } from "./contract.js";
import { profileTable } from "./profile.js";
import { checkCitations, verifyTable } from "./verify.js";
import { appendDataQualityEvent } from "./events.js";
import { isValidReportKey, reportKeyOf } from "./store.js";
import { resolveIndustryPreset } from "./presets.js";
import { truncateRow } from "./present.js";
import { DataQualityService, } from "./service.js";
/**
 * The local deterministic `dataQuality` implementation. Mounted by the plugin
 * entry; third-party plugins consume it through `ctx.dataQuality`.
 */
export class LocalDataQualityService extends DataQualityService {
    config;
    deps;
    /**
     * @param ctx - the plugin context.
     * @param config - the resolved plugin config.
     * @param deps - store handle plus the injected clock.
     */
    constructor(ctx, config, deps) {
        super(ctx);
        this.config = config;
        this.deps = deps;
    }
    /** The absolute root for service-level calls without a session workspace. */
    serviceRoot() {
        return this.config.workspaceRoot !== '' ? path.resolve(this.config.workspaceRoot) : process.cwd();
    }
    /** Persist one report when persistence is on; returns the storage key. */
    async persist(kind, dataset, report) {
        const store = this.deps.store;
        if (store === undefined)
            return undefined;
        const record = { kind, at: this.deps.now(), dataset, report };
        const key = reportKeyOf(record);
        await store.put({ ...record });
        return key;
    }
    /** Emit the adaptive session event when the call carries a session. */
    emitEvent(session, kind, dataset, reportKey, summary) {
        if (session === undefined)
            return;
        appendDataQualityEvent(session, `data-quality/${kind}`, {
            kind,
            dataset,
            ...(reportKey !== undefined ? { reportKey } : {}),
            summary,
        });
    }
    /** @inheritdoc DataQualityService.profileDataset */
    async profileDataset(request) {
        throwIfAborted(request.signal);
        const absolute = resolveWorkspacePath(request.workspace, request.dataset, this.config);
        const table = await loadTable(absolute, this.config, request.signal);
        const declaredSchema = request.industryPreset === undefined ? undefined : resolveIndustryPreset(request.industryPreset).columns;
        const report = profileTable(table, {
            dataset: request.dataset,
            sample: request.sample,
            generatedAt: this.deps.now(),
            signal: request.signal,
            duplicateSampleLimit: this.config.evidenceRowLimit,
            declaredSchema,
            scorecardWeights: this.config.scorecardWeights,
        });
        const reportKey = await this.persist('profile', request.dataset, report);
        this.emitEvent(request.session, 'profile', request.dataset, reportKey, { rows: report.rowCount, columns: report.columnCount });
        return { ...report, ...(reportKey !== undefined ? { reportKey } : {}) };
    }
    /** @inheritdoc DataQualityService.cleanDataset */
    async cleanDataset(request) {
        throwIfAborted(request.signal);
        const dryRun = request.dryRun === true;
        const absolute = resolveWorkspacePath(request.workspace, request.dataset, this.config);
        const table = await loadTable(absolute, this.config, request.signal);
        const result = applyCleanRules(table, request.rules, { signal: request.signal });
        let writtenPath;
        if (!dryRun && request.outputPath !== undefined) {
            const outputAbsolute = resolveWorkspacePath(request.workspace, request.outputPath, this.config);
            if (outputAbsolute === absolute) {
                throw new Error(`outputPath ${JSON.stringify(request.outputPath)} would overwrite the input dataset; choose a different path`);
            }
            const ext = path.extname(outputAbsolute).toLowerCase();
            const text = ext === '.csv' || ext === '.tsv'
                ? serializeDelimited(result.columns, result.rows, ext === '.csv' ? ',' : '\t')
                : ext === '.jsonl'
                    ? `${result.rows.map((row) => JSON.stringify(row)).join('\n')}\n`
                    : `${JSON.stringify(result.rows, null, 2)}\n`;
            await mkdir(path.dirname(outputAbsolute), { recursive: true });
            throwIfAborted(request.signal);
            await writeFile(outputAbsolute, text, 'utf8');
            writtenPath = request.outputPath;
        }
        const generatedAt = this.deps.now();
        // The contract summary is part of the model-visible canonical value, so it
        // must also be part of the durable report (model-visible ⟺ logged).
        const contract = computeCleanContract(result, request.rules, { signal: request.signal });
        const outputTable = {
            columns: result.columns,
            rows: result.rows,
            ...(table.encoding !== undefined ? { encoding: table.encoding } : {}),
        };
        // The before/after profile diff preview is the expected diff in a dry run
        // and the durable audit artifact (separate `clean-diff` record) otherwise.
        const diff = computeCleanProfileDiff(table, outputTable, {
            dataset: request.dataset,
            generatedAt,
            scorecardWeights: this.config.scorecardWeights,
            signal: request.signal,
        });
        // The preview is part of the model-visible canonical value, so it must
        // also be part of the durable report: otherwise the clean result's preview
        // could not be reconstructed from the session log (model-visible ⟺ logged).
        const preview = { columns: result.columns, rows: result.rows.slice(0, this.config.evidenceRowLimit).map((row) => truncateRow(row)) };
        if (dryRun) {
            this.emitEvent(request.session, 'clean', request.dataset, undefined, { rows: result.outputRows, columns: result.columns.length, rules: result.logs.length });
            return {
                dataset: request.dataset,
                inputRows: result.inputRows,
                outputRows: result.outputRows,
                dryRun: true,
                logs: result.logs,
                contract,
                preview,
                diffPreview: diff,
                generatedAt,
            };
        }
        const reportKey = await this.persist('clean', request.dataset, {
            dataset: request.dataset,
            inputRows: result.inputRows,
            outputRows: result.outputRows,
            dryRun: false,
            logs: result.logs,
            contract,
            preview,
            ...(writtenPath !== undefined ? { outputPath: writtenPath } : {}),
            generatedAt,
        });
        await this.persist('clean-diff', request.dataset, diff);
        this.emitEvent(request.session, 'clean', request.dataset, reportKey, { rows: result.outputRows, columns: result.columns.length, rules: result.logs.length });
        return {
            dataset: request.dataset,
            inputRows: result.inputRows,
            outputRows: result.outputRows,
            dryRun: false,
            logs: result.logs,
            contract,
            preview,
            ...(writtenPath !== undefined ? { outputPath: writtenPath } : {}),
            ...(reportKey !== undefined ? { reportKey } : {}),
            generatedAt,
        };
    }
    /** @inheritdoc DataQualityService.getReport */
    async getReport(key) {
        if (!isValidReportKey(key)) {
            throw new Error(`invalid reportKey ${JSON.stringify(key)}: expected the deterministic <timestamp>-<kind>-<fingerprint> format`);
        }
        const store = this.deps.store;
        if (store === undefined) {
            throw new Error('report storage is disabled (storeReports is false); no persisted reports to read');
        }
        const record = store.get(key);
        if (record === undefined) {
            throw new Error(`no persisted report found for reportKey ${JSON.stringify(key)}`);
        }
        return { key, ...record };
    }
    /** @inheritdoc DataQualityService.listReports */
    async listReports(kind) {
        const store = this.deps.store;
        if (store === undefined) {
            throw new Error('report storage is disabled (storeReports is false); no persisted reports to read');
        }
        return store.list(kind);
    }
    /** @inheritdoc DataQualityService.verifyDataset */
    async verifyDataset(request) {
        throwIfAborted(request.signal);
        const absolute = resolveWorkspacePath(request.workspace, request.dataset, this.config);
        const table = await loadTable(absolute, this.config, request.signal);
        const outcome = verifyTable(table, request.rules, {
            evidenceRowLimit: this.config.evidenceRowLimit,
            now: this.deps.now,
            signal: request.signal,
            expectations: request.expectations,
            defaultTolerance: this.config.defaultTolerance,
        });
        const report = { dataset: request.dataset, ...outcome };
        const failedRules = report.rules.filter((rule) => !rule.passed).length;
        const failedExpectations = report.expectations.filter((expectation) => !expectation.passed).length;
        const reportKey = await this.persist('verify', request.dataset, report);
        this.emitEvent(request.session, 'verify', request.dataset, reportKey, {
            rows: report.rowCount,
            rules: report.rules.length,
            failedRules,
            passed: report.passed,
            expectations: report.expectations.length,
            failedExpectations,
        });
        return { ...report, ...(reportKey !== undefined ? { reportKey } : {}) };
    }
    /** @inheritdoc DataQualityService.verifyCitations */
    async verifyCitations(request) {
        const absolute = resolveWorkspacePath(this.serviceRoot(), request.dataset, this.config);
        const document = await loadDocument(absolute, this.config);
        const result = checkCitations(document, request.citations, this.config.defaultTolerance);
        const verified = result.results.filter((entry) => entry.status === 'verified').length;
        const mismatched = result.results.filter((entry) => entry.status === 'mismatch').length;
        const notFound = result.results.filter((entry) => entry.status === 'not-found').length;
        const unverifiable = result.results.filter((entry) => entry.status === 'unverifiable').length;
        await this.persist('citations', request.dataset, {
            dataset: request.dataset,
            checked: result.results.length,
            verified,
            mismatched,
            notFound,
            unverifiable,
            results: result.results,
            generatedAt: this.deps.now(),
        });
        return result;
    }
}
//# sourceMappingURL=provider-local.js.map