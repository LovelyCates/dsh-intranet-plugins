/** One saved prompt template. */
export interface PromptTemplate {
    /** Stable identity, generated on creation (never reused). */
    readonly id: string;
    /** Short display name; the row's only always-visible line. */
    readonly name: string;
    /** The text written into the composer when the row is clicked. */
    readonly body: string;
}
/** Longest accepted template name. */
export declare const NAME_MAX = 40;
/** Longest accepted template body. */
export declare const BODY_MAX = 8000;
/** Most templates kept; the oldest is dropped past this. */
export declare const LIBRARY_CAP = 100;
/**
 * Write the starter templates once, on the first run of this build.
 *
 * Called from `apply()` after the translator is installed, so the seeds land in
 * the app's current language. Deleting them afterwards is permanent: `seeded`
 * is persisted alongside the list.
 */
export declare function ensureSeeded(): void;
/** Current templates snapshot (stable until the next mutation). */
export declare function getTemplates(): readonly PromptTemplate[];
/**
 * Subscribe to library mutations.
 * @param fn - called after every add/update/delete.
 * @returns the unsubscribe disposer.
 */
export declare function subscribeTemplates(fn: () => void): () => void;
/**
 * Create or update one template.
 *
 * `id === null` appends a new template; otherwise the entry with that id is
 * replaced in place, keeping its position in the list. Either way the caller's
 * strings are trimmed and length-capped before they are stored.
 *
 * @param id - the template to update, or null to create one.
 * @param name - the display name (falls back to the body's head when empty).
 * @param body - the text to insert.
 * @returns the stored template, or null when name and body are both empty.
 */
export declare function saveTemplate(id: string | null, name: string, body: string): PromptTemplate | null;
/**
 * Delete one template.
 * @param id - the template to drop; unknown ids are a no-op.
 */
export declare function removeTemplate(id: string): void;
//# sourceMappingURL=templateLibrary.d.ts.map