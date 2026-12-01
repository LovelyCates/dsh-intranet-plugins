/** Props of the template entry, mirroring the composer slot's share. */
export interface TemplatesActionProps {
    /** The live draft, read when a template is saved from it. */
    readonly draft: string;
    /** Composer phase; a sending composer cannot take an insertion. */
    readonly phase: string;
    /** The composer's public action face, narrowed inside `insertBody`. */
    readonly actions: unknown;
    /** Session id: the panel closes on a session switch. */
    readonly sessionId?: string;
}
/**
 * The 📋 button and its panel.
 * @param props - draft, phase, composer actions and session id.
 * @returns the button, plus a portal panel while open.
 */
export declare function TemplatesAction(props: TemplatesActionProps): JSX.Element | null;
//# sourceMappingURL=TemplatesAction.d.ts.map