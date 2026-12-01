/**
 * Bundle-box discovery and parsing for the skill-bundle plugin.
 *
 * A "box" (bundle) is a directory whose root holds a `SKILL.md` (the root
 * skill) beside any number of sibling sub-directories, each containing its own
 * `SKILL.md` (a sub-skill). The root skill enters the model-facing catalog;
 * sub-skills are hidden from the catalog and only become visible when a
 * consumer calls `skill_browse` on their box.
 *
 * @module dsh-skill-bundle/box
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isSkillName } from '@deepseek-ai/dsh-skill';
import { parse as parseYaml } from 'yaml';
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
/** Parse the head frontmatter (YAML between `---` fences) out of a markdown file. */
export function parseSkillFile(raw) {
    const match = FRONTMATTER_RE.exec(raw);
    if (!match)
        return undefined;
    let data;
    try {
        data = (parseYaml(match[1]) ?? {});
    }
    catch {
        return undefined;
    }
    const name = typeof data.name === 'string' ? data.name : undefined;
    const description = typeof data.description === 'string' ? data.description : undefined;
    if (!name || !description)
        return undefined;
    // The skill registry validates every candidate name and throws outside the
    // provider-list try/catch, so one out-of-grammar name rejects the whole
    // session catalog. Drop it here and let the caller report it.
    if (!isSkillName(name))
        return undefined;
    const whenToUse = typeof data.whenToUse === 'string' ? data.whenToUse : undefined;
    return {
        name,
        description,
        ...(whenToUse !== undefined ? { whenToUse } : {}),
        content: raw.slice(match[0].length).trim(),
        metadata: data,
    };
}
/** Whether the directory holds a `SKILL.md`. */
async function readSkill(path) {
    try {
        const raw = await readFile(path, 'utf8');
        return parseSkillFile(raw);
    }
    catch {
        return undefined;
    }
}
/**
 * Discover boxes under `boxesDir`.
 * @param boxesDir - absolute root directory holding box (bundle) directories.
 * @param warn - sink for a box or sub-skill skipped as unusable; omitted means silent.
 * @returns each box with its root skill and sub-skills, both sorted by directory
 *   name; an absent/empty root yields [].
 */
export async function discoverBoxes(boxesDir, warn) {
    let entries;
    try {
        entries = await readdir(boxesDir, { withFileTypes: true });
    }
    catch {
        return [];
    }
    const boxes = [];
    const boxDirs = entries
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name)
        .sort();
    for (const dir of boxDirs) {
        const boxPath = join(boxesDir, dir);
        const root = await readSkill(join(boxPath, 'SKILL.md'));
        if (root === undefined) {
            warn?.(`skill-bundle: skipped box "${dir}": SKILL.md has no usable name/description`);
            continue;
        }
        // Same-level sub-skills: each immediate sub-directory with its own SKILL.md
        const subs = [];
        const subDirs = (await readdir(boxPath, { withFileTypes: true }).catch(() => []))
            .filter(entry => entry.isDirectory())
            .map(entry => entry.name)
            .sort();
        for (const subDir of subDirs) {
            const subPath = join(boxPath, subDir);
            const parsed = await readSkill(join(subPath, 'SKILL.md'));
            if (parsed !== undefined)
                subs.push({ ...parsed, dir: subDir, path: subPath });
            else
                warn?.(`skill-bundle: skipped sub-skill "${dir}/${subDir}": unusable SKILL.md`);
        }
        boxes.push({ dir, path: boxPath, root, subs });
    }
    return boxes;
}
