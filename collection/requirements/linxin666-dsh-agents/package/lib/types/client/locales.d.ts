/**
 * Copy of the agents sub-plugin: a zh-first dictionary with an English
 * companion, registered into the shell's locale service and read through one
 * tiny lookup so plain-DOM callers (the sidebar row label) follow the active
 * language without a reload.
 *
 * The dictionaries stay dependency-free on purpose: the browser bundle may
 * not value-import an SDK package, and the registration below is the only
 * place that touches `ctx.locale`.
 */
/** Locale namespace this plugin registers its dictionaries under. */
export declare const AGENTS_LOCALE_NAMESPACE = "dsh-agents";
/** zh dictionary (key-set source of truth). */
export declare const zh: {
    'entry.label': string;
    'agents.title': string;
    'agents.subtitle': string;
    'agents.refresh': string;
    'agents.loading': string;
    'agents.retry': string;
    'error.title': string;
    'error.notMounted': string;
    'error.unauthorized': string;
    'error.forbidden': string;
    'error.rejected': string;
    'error.unknownPreset': string;
    'error.noWorkspace': string;
    'error.timeout': string;
    'error.unreachable': string;
    'error.unexpected': string;
    'error.unknown': string;
    'error.squadMissing': string;
    'error.leadCreateFailed': string;
    'error.leadPrepareFailed': string;
    'error.ledgerUnavailable': string;
    'list.new': string;
    'list.empty': string;
    'list.emptyHint': string;
    'list.memberCount': string;
    'list.open': string;
    'list.noDescription': string;
    'detail.back': string;
    'detail.members': string;
    'detail.addMember': string;
    'detail.editTeam': string;
    'detail.deleteTeam': string;
    'detail.deleteTeamConfirm': string;
    'detail.cancel': string;
    'detail.workspace': string;
    'detail.noWorkspace': string;
    'detail.membersEmpty': string;
    'detail.membersEmptyHint': string;
    'squad.runTitle': string;
    'squad.goalLabel': string;
    'squad.goalPlaceholder': string;
    'squad.leadPresetLabel': string;
    'squad.leadPresetInherit': string;
    'squad.run': string;
    'squad.running': string;
    'squad.runStarted': string;
    'squad.liveTitle': string;
    'squad.liveNoRun': string;
    'squad.liveNoRunHint': string;
    'squad.livePending': string;
    'squad.liveUnavailable': string;
    'squad.lead': string;
    'squad.teammate': string;
    'squad.status.running': string;
    'squad.status.idle': string;
    'squad.mode.oneShot': string;
    'squad.mode.continuable': string;
    'squad.mode.external': string;
    'squad.mode.unknown': string;
    'squad.historyTitle': string;
    'squad.historyEmpty': string;
    'squad.kind.squad': string;
    'squad.kind.member': string;
    'squad.memberGone': string;
    'squad.goalLine': string;
    'member.preset': string;
    'member.permission': string;
    'member.model': string;
    'member.inherit': string;
    'member.run': string;
    'member.runAgain': string;
    'member.running': string;
    'member.openSession': string;
    'member.openSessionUnavailable': string;
    'member.edit': string;
    'member.delete': string;
    'member.deleteConfirm': string;
    'member.cancel': string;
    'member.status.running': string;
    'member.status.settled': string;
    'member.status.failed': string;
    'member.runStarted': string;
    'permission.read-only': string;
    'permission.workspace-write': string;
    'permission.danger-full-access': string;
    'form.teamTitle': string;
    'form.memberTitle': string;
    'form.name': string;
    'form.namePlaceholder': string;
    'form.description': string;
    'form.descriptionPlaceholder': string;
    'form.workspace': string;
    'form.preset': string;
    'form.presetPlaceholder': string;
    'form.permission': string;
    'form.permissionInherit': string;
    'form.model': string;
    'form.modelUnlisted': string;
    'form.reasoningEffort': string;
    'form.effortInherit': string;
    'form.effortNoLevels': string;
    'form.effortUnlisted': string;
    'form.brief': string;
    'form.briefPlaceholder': string;
    'form.save': string;
    'form.create': string;
    'form.cancel': string;
    'form.nameRequired': string;
    'form.leadPreset': string;
    'form.leadPresetPlaceholder': string;
    'form.basics': string;
    'form.basicsHint': string;
    'form.nameHint': string;
    'form.runtime': string;
    'form.runtimeHint': string;
    'form.generate': string;
    'form.generating': string;
    'form.descriptionHint': string;
    'form.descriptionTemplate': string;
    'form.workspaceInherit': string;
    'form.workspaceUnlisted': string;
    'form.workspaceHint': string;
    'form.leadPresetHint': string;
    'form.leadPresetHintTyped': string;
    'form.preview': string;
    'form.previewName': string;
    'form.previewWorkspace': string;
    'form.previewLead': string;
    'error.describeUnavailable': string;
    'error.describeFailed': string;
    'settings.title': string;
    'settings.description': string;
    'settings.enabledNote': string;
    'settings.announceToAgent': string;
    'settings.announceToAgentHint': string;
    'settings.on': string;
    'settings.off': string;
    'settings.inherit': string;
    'settings.overridden': string;
    'settings.reset': string;
    'settings.invalidValue': string;
    'settings.notExposed': string;
    'settings.readOnly': string;
    'settings.expand': string;
    'settings.collapse': string;
    'settings.saveFailed': string;
};
/** The dictionary key union. */
export type AgentsKey = keyof typeof zh;
/** en dictionary (full mirror of the zh key set). */
export declare const en: Record<AgentsKey, string>;
/** Active dictionary, picked by the document language at call time. */
export declare function dictionary(): Record<AgentsKey, string>;
/** Wire the SDK translate seat; pass undefined to restore the document-language pick. */
export declare function setRuntimeTranslate(seat: ((key: AgentsKey, params?: Record<string, string>) => string) | undefined): void;
/** Translate a key with optional {name} template params. */
export declare function t(key: AgentsKey, params?: Record<string, string>): string;
/** The slice of the locale service this registration needs. */
export interface LocaleRegistrar {
    register(namespace: string, dictionaries: {
        zh: Record<AgentsKey, string>;
        en: Record<AgentsKey, string>;
    }): () => void;
    bind(namespace: string): (key: AgentsKey, params?: Record<string, string>) => string;
}
/**
 * Register both dictionaries and wire the runtime translate seat.
 * A deployment without the locale service keeps the document-language
 * fallback instead of failing the plugin's apply.
 * @param ctx - client context (service: locale, optional).
 * @returns disposer restoring the fallback.
 */
export declare function registerAgentLocales(ctx: {
    locale?: LocaleRegistrar;
}): () => void;
