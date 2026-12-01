import type { AgentsPermission } from '../protocol.ts';
/** The three modes, in wire order. */
export declare const PERMISSION_MODES: readonly AgentsPermission[];
/**
 * The label of one mode, or the inherit label when the member pins none.
 * @param permission - the pinned mode, if any.
 */
export declare function permissionLabel(permission: AgentsPermission | undefined): string;
