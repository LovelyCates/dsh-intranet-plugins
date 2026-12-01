/** Props of the composer entry slot, narrowed to what enhancement needs. */
export interface EnhanceActionProps {
    /** The live draft. */
    readonly draft: string;
    /** Composer phase (`idle`, `submitting`, `adjudicating`, …). */
    readonly phase: string;
    /** Host input actions (only `setDraft` is used). */
    readonly actions: {
        readonly setDraft?: (text: string) => void;
    };
    /** Session id, for keying the panel per conversation. */
    readonly sessionId?: string;
}
/**
 * The ✨ button and its compare panel.
 * @param props - draft, phase, input actions and session id.
 * @returns the button, plus a portal panel while open.
 */
export declare function EnhanceAction(props: EnhanceActionProps): JSX.Element | null;
//# sourceMappingURL=EnhanceAction.d.ts.map