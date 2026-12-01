/**
 * One animation frame for every overlay.
 *
 * The composer overlays used to measure synchronously inside their event
 * handlers: every scroll event (a trackpad gesture fires dozens per frame) ran a
 * read → write → read sequence, which is a forced synchronous layout each time.
 * That is what turned scrolling a long conversation into ~20 fps.
 *
 * All overlay listeners now only mark work as pending; the actual measuring and
 * writing happens once per animation frame, in registration order.
 *
 * @module dsh-prompt-history/client/frame
 */
type FrameTask = () => void;
/**
 * Run a callback at the end of every frame that ran queued work.
 * @param listener - the callback; it may not schedule more work.
 * @returns disposer removing it.
 */
export declare function onFrameEnd(listener: () => void): () => void;
/**
 * Queue overlay work for the next animation frame.
 *
 * Registering the same task twice in one frame runs it once; tasks run in
 * first-registration order.
 * @param task - measuring/writing work to run at most once this frame.
 */
export declare function scheduleFrame(task: FrameTask): void;
/**
 * Whether tasks are already queued for the coming frame.
 *
 * Lets a listener skip the cheap argument work when a frame is pending anyway.
 * @returns true while a frame is scheduled.
 */
export declare function framePending(): boolean;
export {};
//# sourceMappingURL=frame.d.ts.map