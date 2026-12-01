/**
 * Declarative verification rules over a parsed {@link Table} (not-null,
 * unique, range, regex, enum, cross-column, freshness) plus the frozen
 * citation-checking semantics for `ctx.dataQuality.verifyCitations`. Pure and
 * deterministic: the freshness clock is injected, numeric comparison never
 * uses raw `===`, and evidence rows are capped by config.
 * @module dsh-data-quality/verify
 */
import { isMissing, parseDate, parseNumeric, throwIfAborted } from "./dataset.js";
/** Raised for invalid rules; `message` names the rule index and reason. */
export class VerifyRuleError extends Error {
    ruleIndex;
    /**
     * @param ruleIndex - index of the offending rule in the request array.
     * @param message - actionable human-readable detail.
     */
    constructor(ruleIndex, message) {
        super(message);
        this.ruleIndex = ruleIndex;
        this.name = 'VerifyRuleError';
    }
}
/** Raised for invalid expectations; `message` names the expectation index and reason. */
export class VerifyExpectationError extends Error {
    expectationIndex;
    /**
     * @param expectationIndex - index of the offending expectation in the request array.
     * @param message - actionable human-readable detail.
     */
    constructor(expectationIndex, message) {
        super(message);
        this.expectationIndex = expectationIndex;
        this.name = 'VerifyExpectationError';
    }
}
/** Assert `column` exists. */
function requireColumn(columns, column, ruleIndex) {
    if (!columns.includes(column)) {
        throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: unknown column ${JSON.stringify(column)} (columns: ${columns.join(', ')})`);
    }
}
/** The trimmed string form used for regex/enum/cross-column string comparison. */
function textOf(cell) {
    if (typeof cell === 'string')
        return cell.trim();
    if (cell === null || cell === undefined)
        return '';
    if (typeof cell === 'object')
        return JSON.stringify(cell);
    return String(cell);
}
/** Run one per-row predicate and collect capped evidence. */
function evaluate(table, ruleIndex, ruleName, columns, predicate, evidenceRowLimit, signal) {
    let failedCount = 0;
    const evidence = [];
    for (const [rowIndex, row] of table.rows.entries()) {
        if (rowIndex % 1024 === 0)
            throwIfAborted(signal);
        if (predicate(row))
            continue;
        failedCount += 1;
        if (evidence.length < evidenceRowLimit) {
            const values = {};
            for (const column of columns)
                values[column] = row[column] ?? null;
            evidence.push({ rowIndex, values });
        }
    }
    return {
        ruleIndex,
        rule: ruleName,
        passed: failedCount === 0,
        failedCount,
        checkedCount: table.rows.length,
        evidence,
    };
}
const CROSS_OPS = ['<', '<=', '==', '!=', '>=', '>'];
/** The metric ids, for validation and diagnostics. */
const VERIFY_METRICS = ['rowCount', 'columnSum', 'columnMean', 'uniqueCount', 'nullCount'];
/** Throw unless the expectation is well-formed (metric/column/tolerance). */
function validateExpectation(table, expectation, index) {
    if (!VERIFY_METRICS.includes(expectation.metric)) {
        throw new VerifyExpectationError(index, `expectation ${index}: unknown metric ${JSON.stringify(expectation.metric)} (expected one of ${VERIFY_METRICS.join(', ')})`);
    }
    if (expectation.metric !== 'rowCount') {
        if (expectation.column === undefined || expectation.column === '') {
            throw new VerifyExpectationError(index, `expectation ${index}: metric ${expectation.metric} requires a column`);
        }
        if (!table.columns.includes(expectation.column)) {
            throw new VerifyExpectationError(index, `expectation ${index}: unknown column ${JSON.stringify(expectation.column)} (columns: ${table.columns.join(', ')})`);
        }
    }
    else if (expectation.column !== undefined) {
        throw new VerifyExpectationError(index, `expectation ${index}: metric rowCount takes no column, got ${JSON.stringify(expectation.column)}`);
    }
    if (expectation.tolerance !== undefined && (typeof expectation.tolerance !== 'number' || !Number.isFinite(expectation.tolerance) || expectation.tolerance < 0 || expectation.tolerance > 1)) {
        throw new VerifyExpectationError(index, `expectation ${index}: tolerance must be a finite number in [0, 1], got ${String(expectation.tolerance)}`);
    }
}
/** Compute the deterministic actual value of one expectation's metric. */
function metricValueOf(table, expectation) {
    switch (expectation.metric) {
        case 'rowCount':
            return table.rows.length;
        case 'nullCount': {
            let count = 0;
            for (const row of table.rows) {
                if (isMissing(row[expectation.column]))
                    count += 1;
            }
            return count;
        }
        case 'uniqueCount': {
            const distinct = new Set();
            for (const row of table.rows) {
                const cell = row[expectation.column];
                if (isMissing(cell))
                    continue;
                distinct.add(typeof cell === 'string' ? cell : JSON.stringify(cell));
            }
            return distinct.size;
        }
        case 'columnSum':
        case 'columnMean': {
            let sum = 0;
            let count = 0;
            for (const row of table.rows) {
                const value = parseNumeric(row[expectation.column]);
                if (value === undefined)
                    continue;
                sum += value;
                count += 1;
            }
            return expectation.metric === 'columnSum' ? sum : count === 0 ? 0 : sum / count;
        }
    }
}
/**
 * Reconcile each expectation against its deterministic actual value. A
 * mismatch is a normal `passed: false` result, never a thrown error; invalid
 * metrics, columns, and tolerances fail loud.
 * @param table - the parsed dataset.
 * @param expectations - the expectations to reconcile.
 * @param defaultTolerance - configured fallback relative tolerance.
 * @param signal - optional abort signal.
 * @returns one outcome per expectation.
 */
export function verifyExpectations(table, expectations, defaultTolerance, signal) {
    return expectations.map((expectation, index) => {
        throwIfAborted(signal);
        validateExpectation(table, expectation, index);
        const actual = metricValueOf(table, expectation);
        const tolerance = expectation.tolerance ?? defaultTolerance;
        const passed = numericClose(actual, expectation.expected, tolerance);
        return {
            metric: expectation.metric,
            ...(expectation.column !== undefined ? { column: expectation.column } : {}),
            expected: expectation.expected,
            actual,
            tolerance,
            passed,
        };
    });
}
/**
 * Apply verification rules over a parsed table. A missing cell fails every
 * rule that reads it. The overall `passed` is the conjunction of rule passes
 * and expectation passes; a failing dataset is a normal result, never a
 * thrown error.
 * @param table - the parsed dataset.
 * @param rules - non-empty rule list.
 * @param options - evidence cap, injected clock for `freshness`, optional expectations, default tolerance, abort signal.
 * @returns the verify report (without the dataset label; the caller adds it).
 */
export function verifyTable(table, rules, options) {
    if (rules.length === 0) {
        throw new VerifyRuleError(0, 'rules must be a non-empty array');
    }
    const results = [];
    for (const [ruleIndex, rule] of rules.entries()) {
        throwIfAborted(options.signal);
        let result;
        switch (rule.rule) {
            case 'not-null': {
                requireColumn(table.columns, rule.column, ruleIndex);
                result = evaluate(table, ruleIndex, rule.rule, [rule.column], (row) => !isMissing(row[rule.column]), options.evidenceRowLimit, options.signal);
                break;
            }
            case 'unique': {
                if (rule.columns.length === 0) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: unique requires at least one column`);
                }
                for (const column of rule.columns)
                    requireColumn(table.columns, column, ruleIndex);
                const counts = new Map();
                for (const row of table.rows) {
                    const key = JSON.stringify(rule.columns.map((column) => row[column] ?? null));
                    counts.set(key, (counts.get(key) ?? 0) + 1);
                }
                result = evaluate(table, ruleIndex, rule.rule, rule.columns, (row) => (counts.get(JSON.stringify(rule.columns.map((column) => row[column] ?? null))) ?? 0) === 1, options.evidenceRowLimit, options.signal);
                break;
            }
            case 'range': {
                requireColumn(table.columns, rule.column, ruleIndex);
                if (rule.min === undefined && rule.max === undefined) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: range requires at least one of min/max`);
                }
                result = evaluate(table, ruleIndex, rule.rule, [rule.column], (row) => {
                    const value = parseNumeric(row[rule.column]);
                    if (value === undefined)
                        return false;
                    if (rule.min !== undefined && value < rule.min)
                        return false;
                    if (rule.max !== undefined && value > rule.max)
                        return false;
                    return true;
                }, options.evidenceRowLimit, options.signal);
                break;
            }
            case 'regex': {
                requireColumn(table.columns, rule.column, ruleIndex);
                let pattern;
                try {
                    pattern = new RegExp(rule.pattern, rule.flags ?? '');
                }
                catch (error) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: invalid regex ${JSON.stringify(rule.pattern)}: ${error instanceof Error ? error.message : String(error)}`);
                }
                result = evaluate(table, ruleIndex, rule.rule, [rule.column], (row) => {
                    const cell = row[rule.column];
                    if (isMissing(cell))
                        return false;
                    pattern.lastIndex = 0;
                    return pattern.test(textOf(cell));
                }, options.evidenceRowLimit, options.signal);
                break;
            }
            case 'enum': {
                requireColumn(table.columns, rule.column, ruleIndex);
                if (rule.values.length === 0) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: enum requires a non-empty values array`);
                }
                const allowed = new Set(rule.values);
                result = evaluate(table, ruleIndex, rule.rule, [rule.column], (row) => {
                    const cell = row[rule.column];
                    if (isMissing(cell))
                        return false;
                    return allowed.has(textOf(cell));
                }, options.evidenceRowLimit, options.signal);
                break;
            }
            case 'cross-column': {
                requireColumn(table.columns, rule.left, ruleIndex);
                if (!CROSS_OPS.includes(rule.op)) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: unsupported op ${JSON.stringify(rule.op)}`);
                }
                const hasColumn = rule.rightColumn !== undefined;
                const hasValue = rule.value !== undefined;
                if (hasColumn === hasValue) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: cross-column needs exactly one of rightColumn/value`);
                }
                if (hasColumn)
                    requireColumn(table.columns, rule.rightColumn, ruleIndex);
                const columns = hasColumn ? [rule.left, rule.rightColumn] : [rule.left];
                result = evaluate(table, ruleIndex, rule.rule, columns, (row) => {
                    const left = row[rule.left];
                    const right = hasColumn ? row[rule.rightColumn] : rule.value;
                    if (isMissing(left) || isMissing(right))
                        return false;
                    const leftNum = parseNumeric(left);
                    const rightNum = parseNumeric(right);
                    if (leftNum !== undefined && rightNum !== undefined) {
                        switch (rule.op) {
                            case '<': return leftNum < rightNum;
                            case '<=': return leftNum <= rightNum;
                            case '>': return leftNum > rightNum;
                            case '>=': return leftNum >= rightNum;
                            case '==': return Math.abs(leftNum - rightNum) <= 1e-12 * Math.max(Math.abs(leftNum), Math.abs(rightNum), 1);
                            case '!=': return Math.abs(leftNum - rightNum) > 1e-12 * Math.max(Math.abs(leftNum), Math.abs(rightNum), 1);
                        }
                    }
                    // Date fallback: both sides date-parseable compares epochs (the startDate < endDate case).
                    const leftDate = parseDate(left);
                    const rightDate = parseDate(right);
                    if (leftDate !== undefined && rightDate !== undefined) {
                        switch (rule.op) {
                            case '<': return leftDate < rightDate;
                            case '<=': return leftDate <= rightDate;
                            case '>': return leftDate > rightDate;
                            case '>=': return leftDate >= rightDate;
                            case '==': return leftDate === rightDate;
                            case '!=': return leftDate !== rightDate;
                        }
                    }
                    // String fallback: only equality operators are defined.
                    const leftText = textOf(left);
                    const rightText = textOf(right);
                    if (rule.op === '==')
                        return leftText === rightText;
                    if (rule.op === '!=')
                        return leftText !== rightText;
                    return false;
                }, options.evidenceRowLimit, options.signal);
                break;
            }
            case 'freshness': {
                requireColumn(table.columns, rule.column, ruleIndex);
                if (!Number.isFinite(rule.maxAgeDays) || rule.maxAgeDays <= 0) {
                    throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: freshness maxAgeDays must be a positive number, got ${String(rule.maxAgeDays)}`);
                }
                let asOf;
                if (rule.asOf !== undefined) {
                    const parsed = parseDate(rule.asOf);
                    if (parsed === undefined) {
                        throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: freshness asOf is not a recognized date: ${JSON.stringify(rule.asOf)}`);
                    }
                    asOf = parsed;
                }
                else {
                    asOf = options.now();
                }
                const maxAgeMs = rule.maxAgeDays * 86_400_000;
                result = evaluate(table, ruleIndex, rule.rule, [rule.column], (row) => {
                    const epoch = parseDate(row[rule.column]);
                    if (epoch === undefined)
                        return false;
                    return asOf - epoch <= maxAgeMs;
                }, options.evidenceRowLimit, options.signal);
                break;
            }
            default:
                throw new VerifyRuleError(ruleIndex, `rule ${ruleIndex}: unknown rule type ${JSON.stringify(rule.rule)}`);
        }
        results.push(result);
    }
    const expectations = verifyExpectations(table, options.expectations ?? [], options.defaultTolerance ?? 1e-9, options.signal);
    return {
        passed: results.every((result) => result.passed) && expectations.every((expectation) => expectation.passed),
        rowCount: table.rows.length,
        rules: results,
        expectations,
        generatedAt: options.now(),
    };
}
/** Human-readable verify summary for the tool's Native render. */
export function renderVerifyText(report) {
    const lines = [];
    lines.push(`Verification of ${report.dataset}: ${report.passed ? 'PASSED' : 'FAILED'} (${report.rowCount} rows, ${report.rules.length} rules)`);
    for (const rule of report.rules) {
        lines.push(`- [${rule.passed ? 'pass' : 'FAIL'}] rule ${rule.ruleIndex} (${rule.rule}): ${rule.failedCount}/${rule.checkedCount} row(s) failed`);
        for (const row of rule.evidence) {
            const cells = Object.entries(row.values).map(([column, value]) => `${column}=${JSON.stringify(value)}`).join(', ');
            lines.push(`    row ${row.rowIndex}: ${cells}`);
        }
        if (rule.failedCount > rule.evidence.length) {
            lines.push(`    … and ${rule.failedCount - rule.evidence.length} more failing row(s)`);
        }
    }
    for (const expectation of report.expectations) {
        const target = expectation.column !== undefined ? `${expectation.metric}(${expectation.column})` : expectation.metric;
        lines.push(`- [${expectation.passed ? 'pass' : 'FAIL'}] expectation ${target}: actual ${expectation.actual} vs expected ${expectation.expected} (tolerance ${expectation.tolerance})`);
    }
    return lines.join('\n');
}
/**
 * Parse a JSON-path-ish locator (`rows[3].nav`, `summary.annualReturn`,
 * `[0].value`) into walk segments. Throws on unparsable input.
 * @param locator - the citation's path string.
 * @returns ordered walk segments.
 */
export function parseLocator(locator) {
    if (locator.trim() === '')
        throw new Error('citation path must not be empty');
    const segments = [];
    for (const part of locator.split('.')) {
        const match = /^([A-Za-z0-9_$-]*)((?:\[\d+\])*)$/u.exec(part);
        if (match === null || (match[1] === '' && match[2] === '')) {
            throw new Error(`unparsable citation path segment ${JSON.stringify(part)} in ${JSON.stringify(locator)}`);
        }
        const indices = [...(match[2] ?? '').matchAll(/\[(\d+)\]/gu)].map((index) => Number(index[1]));
        segments.push({ key: match[1] === '' ? undefined : match[1], indices });
    }
    return segments;
}
/** Sentinel for a failed locator walk (distinguishable from an actual `undefined` value). */
const NOT_FOUND = Symbol('not-found');
/** Walk the document root along the parsed locator; returns {@link NOT_FOUND} when any step misses. */
function walkLocator(root, segments) {
    let current = root.kind === 'table' ? { columns: root.columns, rows: root.rows } : root.value;
    for (const segment of segments) {
        if (segment.key !== undefined) {
            if (typeof current !== 'object' || current === null || Array.isArray(current))
                return NOT_FOUND;
            if (!Object.prototype.hasOwnProperty.call(current, segment.key))
                return NOT_FOUND;
            current = current[segment.key];
        }
        for (const index of segment.indices) {
            if (!Array.isArray(current) || index >= current.length)
                return NOT_FOUND;
            current = current[index];
        }
    }
    return current;
}
/** Relative-tolerance numeric comparison (never raw `===` on floats). */
function numericClose(actual, cited, tolerance) {
    return Math.abs(actual - cited) <= tolerance * Math.max(Math.abs(actual), Math.abs(cited), Number.MIN_VALUE);
}
/** Display form of a located value for evidence notes (`undefined` when it cannot be rendered). */
function displayActual(located) {
    if (typeof located === 'string')
        return located;
    if (typeof located === 'number' || typeof located === 'boolean')
        return String(located);
    if (located === null)
        return 'null';
    const rendered = JSON.stringify(located);
    return typeof rendered === 'string' ? rendered : undefined;
}
/**
 * The frozen citation-checking semantics: locate each citation's `path` in the
 * dataset document, then compare. Numbers compare with relative `tolerance`
 * (falling back to `defaultTolerance`); strings compare exactly. A missing
 * location is `not-found`; an incomparable actual/cited type pair is
 * `unverifiable`.
 * @param root - the loaded dataset document.
 * @param citations - citations to check.
 * @param defaultTolerance - configured fallback relative tolerance.
 * @returns one result per citation, ids echoed.
 */
export function checkCitations(root, citations, defaultTolerance) {
    const results = [];
    for (const citation of citations) {
        let located;
        try {
            located = walkLocator(root, parseLocator(citation.path));
        }
        catch (error) {
            results.push({
                id: citation.id,
                status: 'not-found',
                note: `path ${JSON.stringify(citation.path)} is not a valid locator: ${error instanceof Error ? error.message : String(error)}`,
            });
            continue;
        }
        if (located === NOT_FOUND) {
            results.push({ id: citation.id, status: 'not-found', note: `nothing found at ${JSON.stringify(citation.path)}` });
            continue;
        }
        if (typeof citation.value === 'number') {
            const actualNumber = typeof located === 'number' ? located : parseNumeric(located);
            if (actualNumber === undefined) {
                const display = displayActual(located);
                results.push({
                    id: citation.id,
                    status: 'unverifiable',
                    ...(display !== undefined ? { actual: display } : {}),
                    note: `value at ${JSON.stringify(citation.path)} is not numeric and cannot be compared to ${citation.value}`,
                });
                continue;
            }
            const tolerance = citation.tolerance ?? defaultTolerance;
            if (numericClose(actualNumber, citation.value, tolerance)) {
                results.push({ id: citation.id, status: 'verified', actual: actualNumber, note: `within relative tolerance ${tolerance}` });
            }
            else {
                results.push({
                    id: citation.id,
                    status: 'mismatch',
                    actual: actualNumber,
                    note: `cited ${citation.value} differs from actual ${actualNumber} beyond relative tolerance ${tolerance}`,
                });
            }
            continue;
        }
        // Cited a string: exact comparison against a string actual only.
        if (typeof located === 'string') {
            if (located === citation.value) {
                results.push({ id: citation.id, status: 'verified', actual: located });
            }
            else {
                results.push({ id: citation.id, status: 'mismatch', actual: located, note: `cited ${JSON.stringify(citation.value)} != actual ${JSON.stringify(located)}` });
            }
            continue;
        }
        const display = displayActual(located);
        results.push({
            id: citation.id,
            status: 'unverifiable',
            ...(display !== undefined ? { actual: display } : {}),
            note: `value at ${JSON.stringify(citation.path)} is ${typeof located}, not comparable to cited string`,
        });
    }
    return { results };
}
//# sourceMappingURL=verify.js.map