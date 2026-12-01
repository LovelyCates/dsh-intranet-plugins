/**
 * Status glyphs of the agents page.
 *
 * The family draws its own vectors: one 16-unit viewBox, `fill="none"`,
 * `stroke="currentColor"`, `stroke-width="1.3"`, round caps and joins, exactly
 * the convention panel.tsx's sidebar glyph already uses. No icon dependency is
 * added and no emoji, letter or punctuation stands in for a glyph.
 *
 * Every status also renders its own text label beside the glyph, so a reader
 * who cannot see the colour or the shape still gets the state (L5).
 *
 * @module @linxin666/dsh-agents/client
 */
import type { ReactNode } from 'react';
import type { StatusTone } from './runs.ts';
/**
 * Render the glyph of one status tone.
 * @param props - the tone to draw.
 * @returns a decorative 12px vector, sized for an 11px status line.
 */
export declare function StatusGlyph({ tone }: {
    tone: StatusTone;
}): ReactNode;
