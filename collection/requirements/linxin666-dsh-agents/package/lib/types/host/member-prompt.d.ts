/**
 * Member-brief injection seam (M1 spike deliverable).
 *
 * The brief of a member must become part of THAT member session's system
 * prompt, never the first user message. This module owns the whole decision and
 * is split in two so the decision is testable without a host:
 *
 * - {@link memberBriefFor} is pure: it reads the identity the assemble context
 *   exposes and answers with the brief text, or '' for every other session.
 * - {@link registerMemberPromptSeam} is the one call into the host's
 *   system-prompt registry. See docs/member-prompt.md for the evidence that the
 *   registry hands a section's text provider the assembled agent identity.
 *
 * Why the section is empty for every non-member assembly: an empty section is
 * dropped from the rendered prompt, so a deployment that never runs a member
 * keeps a system prompt byte-identical to one without this plugin.
 *
 * @module @linxin666/dsh-agents/host/member-prompt
 */
import type { RunRecord, TeamDefinition } from '../protocol.ts';
/** Section name this plugin registers. Its own namespace, never a reserved one. */
export declare const MEMBER_PROMPT_SECTION_NAME = "dsh-agents:member-brief";
/** The identity a member-brief decision is made from. */
export interface AssembleIdentity {
    /** DSH session id the assembly belongs to, when the host identified one. */
    sessionId?: string;
}
/** The two ledger facts a brief lookup needs. */
export interface MemberPromptView {
    teams: readonly TeamDefinition[];
    runs: readonly RunRecord[];
}
/**
 * Read the session identity out of an assemble context.
 *
 * The host passes the assembling agent on the context (`AssembleContext.agent`,
 * declared by @deepseek-ai/dsh-agent), and the live Agent's identity is its
 * `id` — the same session id the run record stores. Both spellings are read so
 * a cohort that renames the field does not silently stop injecting; an absent or
 * non-string identity yields no identity, never a guess.
 * @param context - the assemble context handed to a section text provider.
 * @returns the identity, with `sessionId` present only when the host named one.
 */
export declare function assembleIdentity(context: unknown): AssembleIdentity;
/**
 * Resolve the system-prompt text a session's assembly should carry.
 *
 * The lookup is by assemble identity only: the session must appear as a run
 * of a member that still exists and still carries a brief. Anything else —
 * an ordinary user session, a member whose brief was cleared, a run whose
 * definition was deleted — is '' and contributes nothing to the prompt.
 * @param context - the assemble context handed to a section text provider.
 * @param view - the ledger snapshot to look definitions up in.
 * @returns the member brief, or '' when this assembly is not a member run.
 */
export declare function memberBriefFor(context: unknown, view: MemberPromptView): string;
/** The one host face this seam needs from `ctx.systemPrompt`. */
export interface MemberPromptRegistry {
    /**
     * Register one ordered section; the returned function disposes it.
     * @param section - name, order and the per-assembly text provider.
     */
    section(section: {
        name: string;
        order: number;
        text: (context: never) => string;
    }): () => void;
    /** The host's own placement for a named section, when it publishes one. */
    getSectionOrder?(name: 'DEPLOYMENT_PERSONA_PREFIX'): number;
}
/**
 * Register the member-brief section with the host system-prompt registry.
 *
 * The section sits immediately after the deployment/preset persona so the
 * member's own brief reads as the next voice, not as a stray paragraph at the
 * end of the prompt. It is registered once per plugin mount and disposed with
 * the plugin fiber.
 * @param registry - `ctx.systemPrompt`.
 * @param readView - reads the ledger snapshot AT ASSEMBLE TIME, so a definition
 *   edited between turns is the one the next turn sees.
 * @returns the exact disposer the registry returned.
 */
export declare function registerMemberPromptSeam(registry: MemberPromptRegistry, readView: () => MemberPromptView): () => void;
