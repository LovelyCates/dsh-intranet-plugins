/**
 * Host entry of the dsh-agents plugin: one ledger, the eight squad routes, the
 * member-brief section, the squad context that tells a Lead who exists, the
 * model-facing squad tools with their announcement, and the Team-mode switch that
 * turns the native Agent Teams runtime on for one squad Lead.
 *
 * The runtime is the Host's: `@deepseek-ai/dsh-agent-team` owns team state, the
 * task board and its tools, and `@deepseek-ai/dsh-subagent` owns members. This
 * file therefore adapts, never re-implements. Every rule it depends on lives
 * beside it — the ledger in host/ledger.ts, the definition/run seam in
 * host/run-gateway.ts, the launch order in host/service.ts, the squad-run gate
 * and Lead context in host/squad.ts, the fence and the wire in host/routes.ts and
 * protocol.ts, the tool surface in host/agent-tools.ts, and the injection
 * decision in host/member-prompt.ts (evidence in docs/member-prompt.md).
 *
 * @module @linxin666/dsh-agents
 */
import type { Context, Volatile } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { ToolDefinition } from '@deepseek-ai/dsh-tools';
import type { Workspace } from '@deepseek-ai/dsh-workspace/types';
import type { LlmRuntime } from '@deepseek-ai/dsh-llm';
import { agentsHomeDirectory } from './host/home.ts';
import { type CommandDispatcherFace, type WorkspaceRegistryFace } from './host/run-gateway.ts';
/** Services this row needs before it mounts. The workspace registry, command dispatcher, agent registry and Team service are resolved optionally: a deployment that lacks one still mounts, and the feature that needs the missing face degrades by name instead of failing the row. */
export declare const inject: string[];
/** Plugin row shape. */
export type ConfigInput = {
    /** Master switch: when off, no routes, no tools and no prompt section are registered. */
    enabled?: boolean;
    /**
     * Announce the squad tool surface to every agent through one system-prompt
     * section. Off by default, so an agent learns about the surface when the user
     * asks for it rather than from every prompt.
     */
    announceToAgent?: boolean;
};
/** One resolved config field: a live reference (a volatile field), or a plain value from a hand-built context. */
type ConfigField<T> = Volatile<T> | T;
/** Resolved plugin configuration. */
export interface Config {
    enabled?: ConfigField<boolean>;
    announceToAgent?: ConfigField<boolean>;
}
/**
 * Schema of the row; the loader validates a profile patch against it.
 *
 * `enabled` stays an ordinary field on purpose: this row's mount and its ledger
 * lifetime are one decision, so switching it off reloads the row instead of
 * leaving routes registered over a disabled plugin. `announceToAgent` is
 * volatile, which is what puts it on the settings page and lets a commit reach
 * the running fiber.
 */
export declare const Config: z<ConfigInput, Config>;
/** Schema default, re-read for hand-built test contexts. */
export declare const DEFAULT_ENABLED = true;
/** Schema default of the announcement switch, re-read for hand-built test contexts. */
export declare const DEFAULT_ANNOUNCE_TO_AGENT = false;
/** The directory the ledger and its owner lock live in. */
export { agentsHomeDirectory };
/** System-prompt context name that carries the squad roster and goal to a Lead. */
export declare const SQUAD_CONTEXT_NAME = "team:squad";
/**
 * Position of that context in the assembled prompt.
 *
 * Held here instead of read from the Host's central table: 0.2.2-rc.2 dropped the
 * Team identity entry the number used to name, and the official `context()`
 * rejects an undefined order. 125 sits between the subagent delegation context
 * (120) and HARNESS_SOURCE (200), where a Lead reads its roster before it plans.
 */
export declare const SQUAD_CONTEXT_ORDER = 125;
/** System-prompt section that announces the squad tool surface to every agent. */
export declare const AGENTS_TOOL_SECTION_NAME = "plugin:agents";
/** The system-prompt registry face the squad context needs. */
export interface SquadContextRegistry {
    /** Register one ordered dynamic context; the returned function disposes it. */
    context(context: {
        name: string;
        order: number;
        required?: boolean;
        text: (context: never) => string;
    }): () => void;
}
/**
 * Read the optional workspace registry. The Host serves it as a cordis service;
 * a capture-only test context or a stripped deployment simply has none.
 *
 * Read per call, like {@link resolveLlm}: the official registry's
 * `[Service.init]` is asynchronous and finishes after this row applies, so a
 * face captured at apply time is undefined for the life of the process.
 * @param ctx - the plugin context.
 * @returns the registry, or undefined when this deployment serves none yet.
 */
export declare function resolveWorkspaceRegistry(ctx: Context): WorkspaceRegistryFace | undefined;
/**
 * Read the optional command dispatcher, which is how a permission pin reaches a
 * session (the same path the task board's runner uses).
 */
export declare function resolveCommandDispatcher(ctx: Context): CommandDispatcherFace | undefined;
/**
 * Read the optional model service the description button calls.
 *
 * Resolved per call rather than once: a model provider that activates after
 * this row still answers, and a deployment that serves none keeps mounting with
 * the description route answering `describe-unavailable`.
 * @param ctx - the plugin context.
 * @returns the llm runtime, or undefined when this deployment serves none.
 */
export declare function resolveLlm(ctx: Context): LlmRuntime | undefined;
/**
 * Read the optional live-agent registry; a permission pin needs the session's
 * live Agent to dispatch `/permission`.
 */
export declare function resolveAgents(ctx: Context): {
    get(sessionId: string): Agent | undefined;
} | undefined;
/** The registry face the squad tools register into. */
interface AgentsToolRegistry {
    register(definition: ToolDefinition): () => void;
    /** Scoped lookup; present on the real registry, absent on a stub that only registers. */
    get?(name: string, scope?: unknown): unknown;
}
/**
 * Read the optional agent-tool registry. Like the workspace registry it is
 * resolved rather than injected: a runtime that serves no registry must still
 * mount the ledger, the routes and the briefs, losing only the tool surface.
 * @param ctx - the plugin context.
 * @returns the registry, or undefined when this deployment serves none.
 */
export declare function resolveToolRegistry(ctx: Context): AgentsToolRegistry | undefined;
/** The native Agent Teams face this row switches on for one squad Lead. */
export interface TeamModeFace {
    /** Whether this caller's tree already has Team mode on. */
    isEnabled(caller: Agent): boolean;
    /** Turn Team mode on for one root Session. */
    setEnabled(agent: Agent, enabled: boolean, signal?: AbortSignal): Promise<void>;
}
/**
 * Read the native Team service, if this deployment serves one.
 *
 * Resolved per use rather than injected: the official row mounts on its own
 * fiber and owns the service name, so an injected dependency would make this row
 * wait for it (or fail to mount where a deployment disables it). A deployment
 * without the service keeps the ledger, the routes, member runs and the roster
 * context, and loses only the automatic Team mode.
 * @param ctx - the plugin context.
 * @returns the two methods this row calls, or undefined when none is served.
 */
export declare function resolveTeamMode(ctx: Context): TeamModeFace | undefined;
/**
 * Register the `team:squad` context with the host system-prompt registry.
 *
 * A CONTEXT, not a section: a member preset that registers a `complete` section
 * restores itself as the only section, which drops every untagged section
 * (docs/member-prompt.md). Contexts are rendered beside the sections, so the
 * Lead's roster survives any preset composition. The position is held here
 * (see {@link SQUAD_CONTEXT_ORDER}): the host's central context table stopped
 * naming a Team context in 0.2.2-rc.2.
 * @param registry - `ctx.systemPrompt`.
 * @param readText - reads the squad roster and goal for one assembling session.
 * @returns the exact disposer the registry returned.
 */
export declare function registerSquadPromptContext(registry: SquadContextRegistry, readText: (sessionId: string | undefined) => string): () => void;
declare module '@deepseek-ai/cordis' {
    interface Events {
        /**
         * Volatile config values were committed into the running fiber without a
         * remount (cordis-plugin-loader); dispatched to the owning fiber only.
         * Spelled here because the Loader package is not a dependency of this
         * plugin, with the Loader's own shape so the two declarations merge when a
         * Host program carries both.
         * @param paths - changed config paths as key arrays; every value is committed before dispatch.
         * @mode emit
         */
        'loader/volatile-update'(paths: readonly (readonly string[])[]): void;
    }
}
/**
 * Activate the host half.
 * @param ctx - the plugin context (systemPrompt, typertGateway and webServer injected).
 * @param config - resolved row config.
 */
export declare function apply(ctx: Context, config?: Config): void;
/** Workspace registry type re-exported for the client half's own typings. */
export type { Workspace, WorkspaceRegistryFace };
