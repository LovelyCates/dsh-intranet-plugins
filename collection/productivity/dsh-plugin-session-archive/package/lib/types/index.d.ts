export declare const name = "dsh-plugin-session-archive";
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
    };
}
/** Cordis entry: `/session-export [md|json] [--max-kb=N]`. */
export declare function apply(ctx: CommandContext): void;
export {};
