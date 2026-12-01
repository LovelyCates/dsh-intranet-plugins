import type { RunRecord } from '../protocol.ts';
/**
 * Visual tone of one status. The glyph and the tone class both read it, and
 * neither is the only carrier: every status also renders its own text label, so
 * colour is never the sole signal.
 */
export type StatusTone = 'pending' | 'active' | 'success' | 'error';
/** How many of a squad's runs the history lists. The Host keeps 200. */
export declare const RUN_HISTORY_LIMIT = 20;
/**
 * The newest run of one member, or undefined when it never ran.
 * @param runs - every run the Host published.
 * @param teamId - squad the member belongs to.
 * @param memberId - the member.
 */
export declare function latestRunFor(runs: readonly RunRecord[], teamId: string, memberId: string): RunRecord | undefined;
/**
 * Which kind one run is. M1 records carry no `kind`, and by construction every
 * one of them launched a member session.
 * @param run - the run record.
 */
export declare function runKindOf(run: RunRecord): 'squad' | 'member';
/**
 * Every run of one squad - squad runs and member runs together - newest first.
 * @param runs - every run the Host published.
 * @param teamId - the squad to list.
 * @param limit - how many rows to keep; the newest win.
 */
export declare function squadRunsOf(runs: readonly RunRecord[], teamId: string, limit?: number): RunRecord[];
/**
 * The newest whole-squad run of one squad; its session is the Lead the live
 * roster belongs to.
 * @param runs - every run the Host published.
 * @param teamId - the squad to look at.
 */
export declare function newestSquadRun(runs: readonly RunRecord[], teamId: string): RunRecord | undefined;
/** The localized state of one run. */
export declare function runStatusLabel(run: RunRecord): string;
/**
 * The tone of one run's status, for the glyph and the status colour slot.
 * @param run - the run record.
 */
export declare function runStatusTone(run: RunRecord): StatusTone;
/**
 * The machine-readable instant of one run, for a `<time dateTime>`: the stable
 * value a test can assert without depending on the reader's time zone.
 * @param run - the run record.
 */
export declare function runTimeIso(run: RunRecord): string;
/**
 * The reader's own date and time for one run. Falls back to the ISO instant for
 * a runtime that cannot format it, so a row never renders an empty cell.
 * @param run - the run record.
 */
export declare function runTimeLabel(run: RunRecord): string;
