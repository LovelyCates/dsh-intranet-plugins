/**
 * Pure, dependency-free core for dsh-plugin-bilingual-readme (Bilingual README Check).
 * Reads only metadata from session events; never prompts, tool bodies or file contents.
 */
const SECRET_RE = /((?:token|key|secret|password|authorization|bearer)[^\s:=]{0,24}[:=]\s*)[^\s&]+/gi;
const QUERY_RE = /([?&](?:token|key|secret|password|auth)=)[^&#\s]+/gi;
/** Strip credential-looking substrings before anything is printed. */
export function redact(value) {
    const text = value instanceof Error ? value.stack || value.message : String(value);
    return text.replace(SECRET_RE, '$1[redacted]').replace(QUERY_RE, '$1[redacted]');
}
export function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
export function analyze(events) {
    const list = Array.isArray(events) ? events : [];
    const originals = new Map();
    const translated = new Set();
    for (const e of list) {
        if (!isRecord(e) || !isRecord(e.data) || typeof e.data.path !== 'string') continue;
        const originalPath = e.data.path;
        const normalized = originalPath.replaceAll('\\', '/');
        const slash = normalized.lastIndexOf('/');
        const directory = normalized.slice(0, slash + 1);
        const name = normalized.slice(slash + 1);
        if (/^README\.md$/i.test(name)) originals.set(directory, originalPath);
        if (/^README[._-]zh(?:[-_](?:CN|Hans))?\.md$/i.test(name)) translated.add(directory);
    }
    const all = [...originals.values()];
    const missingZh = [...originals].filter(([directory]) => !translated.has(directory)).map(([, file]) => file);
    return { sampledEvents: list.length, readmes: all, count: all.length, missingZh, missingCount: missingZh.length };
}
export function formatReport(a, opts = {}) {
    if (opts.json)
        return JSON.stringify(a, null, 2);
    const head = '[readme-zh] ' + a.missingCount + '/' + a.count + ' README(s) lack a Chinese variant';
    if (a.readmes.length === 0)
        return head + '\n  no README file events observed';
    return [head, ...a.missingZh.slice(0, 12).map(p => '  · ' + redact(p) + '  → add README.zh.md')].join('\n');
}
