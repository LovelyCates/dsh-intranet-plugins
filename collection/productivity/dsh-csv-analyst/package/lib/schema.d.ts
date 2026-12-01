/** Typed model input and canonical matrix results, independent of header names. @module */
import type { InferArgs, InferValue } from '@deepseek-ai/dsh-tools';
/** Shared file inputs for both tools. */
export declare const fileParameters: {
    readonly path: {
        readonly type: "string";
        readonly required: true;
        readonly description: "CSV file path; relative paths use the session working directory.";
    };
    readonly delimiter: {
        readonly type: "string";
        readonly enum: readonly [",", "\t", ";", "|"];
        readonly description: "Field delimiter. Omit for comma; use \"\\t\" for TSV. No automatic guessing.";
    };
};
/** Inspection inputs. */
export declare const inspectParameters: {
    readonly sample_rows: {
        readonly type: "integer";
        readonly description: "Preview record count. Omit for the configured default.";
    };
    readonly path: {
        readonly type: "string";
        readonly required: true;
        readonly description: "CSV file path; relative paths use the session working directory.";
    };
    readonly delimiter: {
        readonly type: "string";
        readonly enum: readonly [",", "\t", ";", "|"];
        readonly description: "Field delimiter. Omit for comma; use \"\\t\" for TSV. No automatic guessing.";
    };
};
/** Declarative query inputs; no SQL, JavaScript, regular expressions, or formulas. */
export declare const queryParameters: {
    readonly select: {
        readonly type: "array";
        readonly items: {
            readonly type: "string";
        };
        readonly description: "Exact header names to return, in order. Omit for all columns. Cannot combine with metrics.";
    };
    readonly filters: {
        readonly type: "array";
        readonly description: "All conditions must match. Numeric conditions reject nonempty nonnumeric cells rather than silently dropping them.";
        readonly items: {
            readonly type: "object";
            readonly additionalProperties: false;
            readonly properties: {
                readonly column: {
                    readonly type: "string";
                    readonly required: true;
                };
                readonly op: {
                    readonly type: "string";
                    readonly required: true;
                    readonly enum: readonly ["eq", "ne", "contains", "gt", "gte", "lt", "lte", "empty", "not_empty"];
                };
                readonly mode: {
                    readonly type: "string";
                    readonly enum: readonly ["text", "decimal"];
                    readonly description: "Defaults to text. gt/gte/lt/lte require decimal. Text matching is case-sensitive and untrimmed.";
                };
                readonly value: {
                    readonly type: "string";
                    readonly description: "Required except for empty/not_empty. Decimals use a dot, no exponent, currency sign or thousands separators.";
                };
            };
        };
    };
    readonly group_by: {
        readonly type: "array";
        readonly items: {
            readonly type: "string";
        };
        readonly description: "Exact header names for grouping. Requires metrics. Empty cells form their own group.";
    };
    readonly metrics: {
        readonly type: "array";
        readonly description: "Aggregates over all matched records, before paging. Blank numeric cells are excluded; other invalid numbers fail. Empty sum is \"0\"; empty avg/min/max is null.";
        readonly items: {
            readonly type: "object";
            readonly additionalProperties: false;
            readonly properties: {
                readonly op: {
                    readonly type: "string";
                    readonly required: true;
                    readonly enum: readonly ["count", "sum", "avg", "min", "max"];
                };
                readonly column: {
                    readonly type: "string";
                    readonly description: "Required for sum/avg/min/max; omit for count, which counts records.";
                };
                readonly as: {
                    readonly type: "string";
                    readonly required: true;
                    readonly description: "Unique output column name; must not duplicate a group column.";
                };
            };
        };
    };
    readonly sort: {
        readonly type: "array";
        readonly description: "Sort output by exact output column names before paging. Nulls sort last in either direction; ties retain source order.";
        readonly items: {
            readonly type: "object";
            readonly additionalProperties: false;
            readonly properties: {
                readonly column: {
                    readonly type: "string";
                    readonly required: true;
                };
                readonly direction: {
                    readonly type: "string";
                    readonly enum: readonly ["asc", "desc"];
                    readonly description: "Defaults to asc.";
                };
                readonly mode: {
                    readonly type: "string";
                    readonly enum: readonly ["text", "decimal"];
                    readonly description: "Defaults to text. Use decimal for numerical order; blank and null cells sort last.";
                };
            };
        };
    };
    readonly offset: {
        readonly type: "integer";
        readonly description: "Zero-based output row offset. Defaults to 0. Each page rereads the source; compare sha256 across pages.";
    };
    readonly limit: {
        readonly type: "integer";
        readonly description: "Returned output row count. Omit for the configured default.";
    };
    readonly path: {
        readonly type: "string";
        readonly required: true;
        readonly description: "CSV file path; relative paths use the session working directory.";
    };
    readonly delimiter: {
        readonly type: "string";
        readonly enum: readonly [",", "\t", ";", "|"];
        readonly description: "Field delimiter. Omit for comma; use \"\\t\" for TSV. No automatic guessing.";
    };
};
/** Canonical inspection result, including quality counts across the complete file. */
export declare const inspectOutput: {
    readonly type: "object";
    readonly additionalProperties: false;
    readonly properties: {
        readonly columns: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "string";
            };
        };
        readonly quality: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "object";
                readonly additionalProperties: false;
                readonly properties: {
                    readonly column: {
                        readonly type: "string";
                        readonly required: true;
                    };
                    readonly blankCells: {
                        readonly type: "integer";
                        readonly required: true;
                    };
                    readonly decimalCells: {
                        readonly type: "integer";
                        readonly required: true;
                    };
                    readonly otherCells: {
                        readonly type: "integer";
                        readonly required: true;
                    };
                };
            };
        };
        readonly sample: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "array";
                readonly items: {
                    readonly type: "string";
                };
            };
        };
        readonly sampleTruncated: {
            readonly type: "boolean";
            readonly required: true;
        };
        readonly path: {
            readonly type: "string";
            readonly required: true;
        };
        readonly sha256: {
            readonly type: "string";
            readonly required: true;
        };
        readonly bytes: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly delimiter: {
            readonly type: "string";
            readonly required: true;
        };
        readonly totalRows: {
            readonly type: "integer";
            readonly required: true;
        };
    };
};
/** Canonical query result with complete counts and explicit paging. */
export declare const queryOutput: {
    readonly type: "object";
    readonly additionalProperties: false;
    readonly properties: {
        readonly columns: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "string";
            };
        };
        readonly rows: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "array";
                readonly items: {
                    readonly oneOf: readonly [{
                        readonly type: "string";
                    }, {
                        readonly type: "null";
                    }];
                };
            };
        };
        readonly contributingRows: {
            readonly type: "array";
            readonly required: true;
            readonly items: {
                readonly type: "array";
                readonly items: {
                    readonly type: "integer";
                };
            };
            readonly description: "For each returned aggregate row, the contributing count for each metric in requested order. Empty for a nonaggregate query.";
        };
        readonly matchedRows: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly resultRows: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly returnedRows: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly offset: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly truncated: {
            readonly type: "boolean";
            readonly required: true;
        };
        readonly averageDecimalPlaces: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly path: {
            readonly type: "string";
            readonly required: true;
        };
        readonly sha256: {
            readonly type: "string";
            readonly required: true;
        };
        readonly bytes: {
            readonly type: "integer";
            readonly required: true;
        };
        readonly delimiter: {
            readonly type: "string";
            readonly required: true;
        };
        readonly totalRows: {
            readonly type: "integer";
            readonly required: true;
        };
    };
};
/** Inspection input after tool schema validation. */
export type InspectArgs = InferArgs<typeof inspectParameters>;
/** Query input after tool schema validation. */
export type QueryArgs = InferArgs<typeof queryParameters>;
/** Inspection result available to Native and PTC callers. */
export type InspectResult = InferValue<typeof inspectOutput>;
/** Query result available to Native and PTC callers. */
export type QueryResult = InferValue<typeof queryOutput>;
