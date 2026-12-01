/**
 * Card mark for the agents settings entry.
 *
 * The family's settings cards each lead their header with a small plugin mark
 * inside the shared 34px tile, so a plugin's card is told apart from its
 * siblings before the title is read. This one is the plugin's own identity
 * glyph from `icon.svg` — three linked member nodes — reduced from that
 * 512-unit grid onto the 18px tile: the leader sits above the two members it
 * links, and the three edges meet the node faces instead of stopping short of
 * them, so the parts read as one connected object at 18px rather than as
 * three loose dots. Every shape is painted with `currentColor`, so the mark
 * follows the header's ink color on hover and while the card is open, exactly
 * like the sibling cards' marks, and it stays out of the accessibility tree.
 */
import type { ReactElement } from 'react';
/**
 * Render the agents card mark.
 * @returns the 18x18 linked-node mark, in the current text color.
 */
export declare function SquadMark(): ReactElement;
