/** The plugin-owned directory name under the DSH home. */
export declare const AGENTS_HOME_DIRECTORY = "dsh-agents";
/**
 * Resolve the DSH home directory: the environment override wins, the platform
 * home fallback follows.
 * @param env - process environment to read DSH_HOME from.
 * @param home - platform home directory fallback (test seam).
 * @returns the absolute DSH home path.
 */
export declare function resolveDshHome(env?: NodeJS.ProcessEnv, home?: string): string;
/**
 * The plugin-owned storage directory, resolved exactly the way the task board
 * resolves its own (`$DSH_HOME/<plugin-directory>`).
 * @param env - process environment to read DSH_HOME from.
 * @param home - platform home directory fallback (test seam).
 * @returns the absolute ledger directory.
 */
export declare function agentsHomeDirectory(env?: NodeJS.ProcessEnv, home?: string): string;
