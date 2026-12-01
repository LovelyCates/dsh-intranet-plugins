export declare const name = "dsh-plugin-bilingual-readme";
/** The command registry is the only host service we activate. */
export declare const inject: string[];
interface CommandContext {
    commands: {
        register(command: {
            name: string;
            description: string;
            input?: {
                hint?: string;
            };
            handler: (args: {
                agent?: {
                    session?: {
                        events?: readonly unknown[];
                    };
                };
                rawInput?: string;
            }) => {
                kind: 'success';
                text: string;
            } | {
                kind: 'error';
                text: string;
            };
        }): () => void;
    };
    /** Cordis lifecycle scope; registers disposables so disable/reload leaves no duplicate command. */
    effect?: (body: () => Generator, label?: string) => void;
    logger?: {
        info?: (message: string) => void;
        warn?: (message: string) => void;
    };
}
/**
 * Cordis bundle entry. Registers /readme-zh, a read-only bilingual readme check view.
 */
export declare function apply(ctx: CommandContext, config?: unknown): void;
export {};
