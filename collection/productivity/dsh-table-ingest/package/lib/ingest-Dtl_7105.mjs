import { inflateRawSync } from "node:zlib";
//#region src/ingest/zip.ts
/**
* Minimal ZIP reader for docx/xlsx packages.
*
* Copied in spirit from dsh-nsfc-form-check/src/parse.ts (`readZipEntries`), kept
* zero-dependency: stored + deflate only, via node:zlib. A document is not an
* archive, so anything else fails loudly instead of yielding half a document.
*
* A package is untrusted input. Even a perfectly valid deflate stream can expand
* to gigabytes, and a crafted central directory can point anywhere; every read is
* therefore bounded by an entry-count, per-entry and cumulative output budget.
*/
const EOCD = 101010256;
const CENTRAL = 33639248;
const LOCAL = 67324752;
const MAX_NAME_BYTES = 4096;
var ZipError = class extends Error {};
const DEFAULT_LIMITS = {
	maxEntries: 256,
	maxEntryUncompressedBytes: 8388608,
	maxTotalUncompressedBytes: 33554432,
	maxCompressedEntryBytes: 8388608
};
function positiveLimit(value, fallback, label) {
	if (value === void 0) return fallback;
	if (!Number.isSafeInteger(value) || value <= 0) throw new ZipError(`ZIP 预算 ${label} 必须为正整数`);
	return value;
}
function resolveLimits(limits) {
	return {
		maxEntries: positiveLimit(limits.maxEntries, DEFAULT_LIMITS.maxEntries, "maxEntries"),
		maxEntryUncompressedBytes: positiveLimit(limits.maxEntryUncompressedBytes, DEFAULT_LIMITS.maxEntryUncompressedBytes, "maxEntryUncompressedBytes"),
		maxTotalUncompressedBytes: positiveLimit(limits.maxTotalUncompressedBytes, DEFAULT_LIMITS.maxTotalUncompressedBytes, "maxTotalUncompressedBytes"),
		maxCompressedEntryBytes: positiveLimit(limits.maxCompressedEntryBytes, DEFAULT_LIMITS.maxCompressedEntryBytes, "maxCompressedEntryBytes")
	};
}
function findEocd(buf) {
	const earliest = Math.max(0, buf.length - 66e3);
	for (let off = buf.length - 22; off >= earliest; off--) if (buf.readUInt32LE(off) === EOCD) return off;
	return -1;
}
function readZipEntries(buf, limits = {}) {
	const budget = resolveLimits(limits);
	const eocd = findEocd(buf);
	if (eocd < 0) throw new ZipError("不是有效的 ZIP 包（未找到中央目录）");
	const total = buf.readUInt16LE(eocd + 10);
	if (total > budget.maxEntries) throw new ZipError(`ZIP 条目数 ${total} 超过上限 ${budget.maxEntries}`);
	let off = buf.readUInt32LE(eocd + 16);
	if (off === 4294967295 || total === 65535) throw new ZipError("ZIP64 不受支持");
	const out = [];
	let totalBytes = 0;
	for (let i = 0; i < total; i++) {
		if (off + 46 > buf.length) throw new ZipError("ZIP 中央目录被截断");
		if (buf.readUInt32LE(off) !== CENTRAL) throw new ZipError("ZIP 中央目录项签名不符");
		const flags = buf.readUInt16LE(off + 8);
		const method = buf.readUInt16LE(off + 10);
		const compSize = buf.readUInt32LE(off + 20);
		const nameLen = buf.readUInt16LE(off + 28);
		const extraLen = buf.readUInt16LE(off + 30);
		const commentLen = buf.readUInt16LE(off + 32);
		const localOff = buf.readUInt32LE(off + 42);
		if (nameLen > MAX_NAME_BYTES) throw new ZipError(`ZIP 条目名超过 ${MAX_NAME_BYTES} 字节：${nameLen}`);
		if (off + 46 + nameLen + extraLen + commentLen > buf.length) throw new ZipError("ZIP 中央目录项被截断");
		const name = buf.toString("utf8", off + 46, off + 46 + nameLen);
		off += 46 + nameLen + extraLen + commentLen;
		if (flags & 1) throw new ZipError(`ZIP 条目已加密：${name}`);
		if (name.endsWith("/")) {
			out.push({
				name,
				bytes: Buffer.alloc(0),
				directory: true
			});
			continue;
		}
		if (compSize > budget.maxCompressedEntryBytes) throw new ZipError(`ZIP 条目压缩大小 ${compSize} 超过上限 ${budget.maxCompressedEntryBytes}：${name}`);
		if (localOff + 30 > buf.length) throw new ZipError(`ZIP 本地头越界：${name}`);
		if (buf.readUInt32LE(localOff) !== LOCAL) throw new ZipError(`ZIP 本地头签名不符：${name}`);
		const lName = buf.readUInt16LE(localOff + 26);
		const lExtra = buf.readUInt16LE(localOff + 28);
		if (localOff + 30 + lName + lExtra + compSize > buf.length) throw new ZipError(`ZIP 条目数据被截断：${name}`);
		const start = localOff + 30 + lName + lExtra;
		const raw = buf.subarray(start, start + compSize);
		let bytes;
		if (method === 0) bytes = Buffer.from(raw);
		else if (method === 8) {
			const remaining = budget.maxTotalUncompressedBytes - totalBytes;
			if (remaining <= 0) throw new ZipError(`ZIP 累计解压超过上限 ${budget.maxTotalUncompressedBytes} 字节：${name}`);
			const maxOutput = Math.min(budget.maxEntryUncompressedBytes, remaining) + 1;
			try {
				bytes = inflateRawSync(raw, { maxOutputLength: maxOutput });
			} catch {
				throw new ZipError(`ZIP 条目解压超过预算或数据损坏：${name}`);
			}
		} else throw new ZipError(`ZIP 压缩方法 ${method} 不受支持：${name}`);
		if (bytes.length > budget.maxEntryUncompressedBytes) throw new ZipError(`ZIP 单条解压大小 ${bytes.length} 超过上限 ${budget.maxEntryUncompressedBytes}：${name}`);
		totalBytes += bytes.length;
		if (totalBytes > budget.maxTotalUncompressedBytes) throw new ZipError(`ZIP 累计解压大小 ${totalBytes} 超过上限 ${budget.maxTotalUncompressedBytes}：${name}`);
		out.push({
			name,
			bytes,
			directory: false
		});
	}
	return out;
}
function zipMap(buf, limits = {}) {
	const map = /* @__PURE__ */ new Map();
	for (const entry of readZipEntries(buf, limits)) if (!entry.directory) map.set(entry.name, entry.bytes);
	return map;
}
//#endregion
//#region src/ingest/xml.ts
var XmlError = class extends Error {};
const TAG = /<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[A-Za-z_][\w.:-]*\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
const ATTR = /([A-Za-z_][\w.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
function decodeEntities(text) {
	if (text.indexOf("&") < 0) return text;
	return text.replace(/&#x([0-9a-fA-F]+);/g, (_m, h) => safeCodePoint(Number.parseInt(h, 16), _m)).replace(/&#(\d+);/g, (_m, d) => safeCodePoint(Number.parseInt(d, 10), _m)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}
function safeCodePoint(code, fallback) {
	if (!Number.isFinite(code) || code < 0 || code > 1114111) return fallback;
	try {
		return String.fromCodePoint(code);
	} catch {
		return fallback;
	}
}
function splitName(qualified) {
	const colon = qualified.indexOf(":");
	return colon < 0 ? {
		prefix: "",
		name: qualified
	} : {
		prefix: qualified.slice(0, colon),
		name: qualified.slice(colon + 1)
	};
}
/** Parse a whole XML document and return the root element. */
/**
* The element currently receiving children.
*
* The stack is seeded with the synthetic root, so this never returns undefined
* in practice; the accessor makes that invariant explicit instead of sprinkling
* non-null assertions through the hot loop.
*
* @param stack - the open-element stack, never empty.
* @returns the top element.
*/
function topOf(stack) {
	const top = stack[stack.length - 1];
	if (top === void 0) throw new XmlError("内部错误：元素栈为空");
	return top;
}
function parseXml(xml) {
	const text = stripNonElements(xml);
	const root = {
		kind: "element",
		name: "#root",
		prefix: "",
		attrs: {},
		children: []
	};
	const stack = [root];
	let cursor = 0;
	TAG.lastIndex = 0;
	for (let match = TAG.exec(text); match !== null; match = TAG.exec(text)) {
		const [raw, closing, qualified = "", attrText = "", selfClosing] = match;
		if (match.index > cursor) {
			const chunk = text.slice(cursor, match.index);
			if (chunk !== "") topOf(stack).children.push({
				kind: "text",
				text: decodeEntities(chunk)
			});
		}
		cursor = match.index + raw.length;
		const { prefix, name } = splitName(qualified);
		if (closing === "/") {
			const at = stack.map((node) => node.name).lastIndexOf(name);
			if (at > 0) stack.length = at;
			continue;
		}
		const attrs = {};
		ATTR.lastIndex = 0;
		for (let a = ATTR.exec(attrText); a !== null; a = ATTR.exec(attrText)) attrs[splitName(a[1] ?? "").name] = decodeEntities(a[2] ?? a[3] ?? "");
		const element = {
			kind: "element",
			name,
			prefix,
			attrs,
			children: []
		};
		topOf(stack).children.push(element);
		if (selfClosing !== "/") stack.push(element);
	}
	const body = root.children.find((node) => node.kind === "element");
	if (body === void 0) throw new XmlError("XML 没有根元素");
	return body;
}
/**
* Remove comments, processing instructions, CDATA markers and the doctype, and
* turn CDATA payloads into ordinary text.
*/
function stripNonElements(xml) {
	return xml.replace(/<!--[\s\S]*?-->/g, "").replace(/<\?[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[^>[]*(?:\[[\s\S]*?])?\s*>/gi, "").replace(/<!\[CDATA\[([\s\S]*?)]]>/g, (_m, inner) => inner.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
}
/** Direct element children with the given local name. */
function childrenNamed(element, name) {
	return element.children.filter((node) => node.kind === "element" && node.name === name);
}
/** The first direct element child with the given local name. */
function childNamed(element, name) {
	return childrenNamed(element, name)[0];
}
/** Concatenated text of all descendant text nodes, in document order. */
function textContent(element) {
	let out = "";
	const walk = (node) => {
		if (node.kind === "text") out += node.text;
		else for (const child of node.children) walk(child);
	};
	walk(element);
	return out;
}
/** Depth-first search for elements with the given local name. */
function findAll(element, name, into = []) {
	for (const node of element.children) {
		if (node.kind !== "element") continue;
		if (node.name === name) into.push(node);
		findAll(node, name, into);
	}
	return into;
}
//#endregion
//#region src/ingest/xlsx.ts
/**
* Minimal xlsx / xlsm reader.
*
* Scope: read the first visible worksheet (or a named/indexed one) into a grid of
* strings, resolving the four things that make a naive reader silently wrong:
*
*  1. A shared string cell carries an *index* in `<v>`, not the string.
*  2. An inline string keeps its text in `<is>`, so reading `<v>` yields `''`.
*  3. A date is a number plus three levels of indirection: `c@style` → `cellXfs`
*     → `numFmtId`; ids ≥ 164 live in `<numFmts>`.
*  4. Sheet order comes from `workbook.xml` plus `_rels`, so `sheet1.xml` is not
*     necessarily the first sheet.
*
* Formula cells contribute their cached `<v>`; nothing is recalculated, because a
* rule that says "the total must equal the sum of the rows" has to see the number
* the user's file actually contains.
*/
/** Raised when a workbook cannot be read at all. */
var XlsxError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "XlsxError";
	}
};
/**
* Split a spreadsheet cell reference into zero-based row and column indices.
*
* @param reference - e.g. `B7`.
* @returns `{ row: 6, col: 1 }`; both are 0 when the reference is unparseable.
*/
function cellRef(reference) {
	const match = /^([A-Z]+)(\d+)$/u.exec(reference.trim().toUpperCase());
	if (match === null) return {
		row: 0,
		col: 0
	};
	const letters = match[1] ?? "";
	const digits = match[2] ?? "0";
	let col = 0;
	for (const character of letters) col = col * 26 + (character.charCodeAt(0) - 64);
	return {
		row: Number.parseInt(digits, 10) - 1,
		col: col - 1
	};
}
/** Text of every `<t>` under a node, concatenating rich-text runs. */
function textOf(node) {
	return findAll(node, "t").map((t) => t.children.map((child) => child.kind === "text" ? child.text : "").join("")).join("");
}
/** The shared string table, in index order. */
function readSharedStrings(entries) {
	const raw = entries.get("xl/sharedStrings.xml");
	if (raw === void 0) return [];
	return childrenNamed(parseXml(raw.toString("utf8")), "si").map((si) => textOf(si));
}
/** Map from style index to number-format id, plus the custom format codes. */
function readStyles(entries) {
	const raw = entries.get("xl/styles.xml");
	if (raw === void 0) return {
		styleFormats: [],
		customFormats: /* @__PURE__ */ new Map()
	};
	const root = parseXml(raw.toString("utf8"));
	const customFormats = /* @__PURE__ */ new Map();
	for (const format of findAll(root, "numFmt")) {
		const id = Number.parseInt(format.attrs.numFmtId ?? "", 10);
		if (Number.isFinite(id)) customFormats.set(id, format.attrs.formatCode ?? "");
	}
	const cellXfs = childrenNamed(root, "cellXfs")[0];
	return {
		styleFormats: cellXfs === void 0 ? [] : childrenNamed(cellXfs, "xf").map((xf) => Number.parseInt(xf.attrs.numFmtId ?? "0", 10)),
		customFormats
	};
}
/** Built-in number-format ids that mean "this number is a date". */
const DATE_FORMAT_IDS = /* @__PURE__ */ new Set([
	14,
	15,
	16,
	17,
	22,
	27,
	30,
	36,
	45,
	46,
	47,
	50,
	57
]);
/**
* Whether a number format renders a date.
*
* Quoted literals must be removed first: a unit suffix such as `0"月"` contains
* `月`, not a date token, and treating it as a date turns `12` into 1900-01-12.
*
* @param code - the format code, e.g. `yyyy-mm-dd`.
* @returns true when the format carries a date or time token.
*/
function isDateFormat(code) {
	const stripped = code.replace(/"[^"]*"/gu, "").replace(/\[[^\]]*\]/gu, "");
	return /[ymdhs]/iu.test(stripped) && !/^[#0.,%\s]*$/u.test(stripped);
}
/**
* Convert an Excel serial number to an ISO date.
*
* @param serial - days since the workbook epoch.
* @param date1904 - whether the workbook uses the 1904 date system.
* @returns `YYYY-MM-DD`, or `''` when the serial is not a usable date.
*/
function serialToDate(serial, date1904) {
	const epoch = date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30);
	if (!Number.isFinite(serial) || serial <= 0) return "";
	const ms = epoch + Math.round(serial * 864e5);
	const date = new Date(ms);
	if (Number.isNaN(date.getTime())) return "";
	return date.toISOString().slice(0, 10);
}
/** Resolve the sheet list and their relationship targets. */
function readSheetList(entries) {
	const workbookRaw = entries.get("xl/workbook.xml");
	if (workbookRaw === void 0) throw new XlsxError("xlsx 包中缺少 xl/workbook.xml，可能不是 Excel 文件");
	const workbook = parseXml(workbookRaw.toString("utf8"));
	const bookPr = findAll(workbook, "workbookPr")[0];
	const date1904 = (bookPr?.attrs.date1904 ?? "0") === "1" || bookPr?.attrs.date1904 === "true";
	const relsRaw = entries.get("xl/_rels/workbook.xml.rels");
	const targets = /* @__PURE__ */ new Map();
	if (relsRaw !== void 0) for (const rel of childrenNamed(parseXml(relsRaw.toString("utf8")), "Relationship")) {
		const id = rel.attrs.Id ?? "";
		const target = rel.attrs.Target ?? "";
		if (id !== "" && target !== "") targets.set(id, target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//u, "")}`);
	}
	const sheets = [];
	for (const sheet of findAll(workbook, "sheet")) {
		const id = sheet.attrs["r:id"] ?? sheet.attrs.id ?? "";
		const part = targets.get(id);
		if (part === void 0) continue;
		const state = sheet.attrs.state ?? "visible";
		sheets.push({
			name: sheet.attrs.name ?? "",
			part,
			hidden: state !== "visible"
		});
	}
	if (sheets.length === 0) throw new XlsxError("xlsx 中没有任何工作表");
	return {
		sheets,
		date1904
	};
}
/**
* Read one worksheet into a grid of strings.
*
* @param root - the parsed `<worksheet>` element.
* @param shared - the shared string table.
* @param styles - style index to number-format id, plus custom codes.
* @param date1904 - workbook epoch.
* @param warnings - collector for recoverable oddities.
* @returns the grid, with rows padded to the widest row.
*/
function readSheetGrid(root, shared, styles, date1904, warnings) {
	const sheetData = childrenNamed(root, "sheetData")[0];
	if (sheetData === void 0) return [];
	const grid = [];
	let expectedRow = 0;
	for (const rowNode of childrenNamed(sheetData, "row")) {
		const declared = Number.parseInt(rowNode.attrs.r ?? "", 10);
		const rowIndex = Number.isFinite(declared) ? declared - 1 : expectedRow;
		expectedRow = rowIndex + 1;
		while (grid.length < rowIndex) grid.push([]);
		const cells = [];
		for (const cell of childrenNamed(rowNode, "c")) {
			const reference = cell.attrs.r ?? "";
			const position = reference === "" ? {
				row: rowIndex,
				col: cells.length
			} : cellRef(reference);
			while (cells.length < position.col) cells.push("");
			const type = cell.attrs.t ?? "n";
			const rawValue = childrenNamed(cell, "v")[0]?.children.map((child) => child.kind === "text" ? child.text : "").join("") ?? "";
			let text = "";
			if (type === "s") {
				const index = Number.parseInt(rawValue, 10);
				text = Number.isFinite(index) ? shared[index] ?? "" : "";
				if (text === "" && rawValue !== "") warnings.push(`共享字符串索引 ${rawValue} 越界（${reference}）`);
			} else if (type === "inlineStr") {
				const inline = childrenNamed(cell, "is")[0];
				text = inline === void 0 ? "" : textOf(inline);
			} else if (type === "str") text = rawValue;
			else if (type === "b") text = rawValue === "1" ? "TRUE" : "FALSE";
			else if (type === "e") {
				text = "";
				warnings.push(`单元格 ${reference} 是错误值 ${rawValue}，已按空处理`);
			} else {
				const styleIndex = Number.parseInt(cell.attrs.s ?? "", 10);
				const formatId = Number.isFinite(styleIndex) ? styles.styleFormats[styleIndex] : void 0;
				const customCode = formatId === void 0 ? void 0 : styles.customFormats.get(formatId);
				if ((formatId !== void 0 && DATE_FORMAT_IDS.has(formatId) || customCode !== void 0 && isDateFormat(customCode)) && rawValue !== "") {
					const serial = Number.parseFloat(rawValue);
					const asDate = serialToDate(serial, date1904);
					text = serial > 0 && asDate !== "" ? asDate : "";
				} else text = rawValue;
			}
			cells[position.col] = text;
			while (cells.length > position.col + 1 && cells[cells.length - 1] === "") cells.pop();
		}
		grid[rowIndex] = cells;
	}
	const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
	for (const row of grid) while (row.length < width) row.push("");
	return grid;
}
/**
* Read a workbook into per-sheet grids.
*
* @param buffer - the `.xlsx` / `.xlsm` bytes.
* @returns every sheet, in workbook order.
* @throws XlsxError when the file is not a readable workbook.
*/
function readWorkbook(buffer) {
	let entries;
	try {
		entries = zipMap(buffer);
	} catch (error) {
		throw new XlsxError(`xlsx 不是有效的 ZIP 包：${error instanceof Error ? error.message : String(error)}`);
	}
	const warnings = [];
	const { sheets, date1904 } = readSheetList(entries);
	const shared = readSharedStrings(entries);
	const styles = readStyles(entries);
	const out = [];
	for (const sheet of sheets) {
		const raw = entries.get(sheet.part);
		if (raw === void 0) {
			warnings.push(`工作表「${sheet.name}」的部件 ${sheet.part} 不存在，已跳过`);
			continue;
		}
		const sheetWarnings = [];
		const grid = readSheetGrid(parseXml(raw.toString("utf8")), shared, styles, date1904, sheetWarnings);
		out.push({
			name: sheet.name,
			part: sheet.part,
			grid,
			hidden: sheet.hidden,
			warnings: sheetWarnings
		});
	}
	if (out.filter((sheet) => !sheet.hidden).length === 0) throw new XlsxError("xlsx 中所有工作表都是隐藏的");
	return {
		sheets: out,
		date1904,
		warnings
	};
}
//#endregion
//#region src/ingest/csv.ts
/** Raised when the bytes cannot be decoded as text. */
var DelimitedError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "DelimitedError";
	}
};
/**
* Decode bytes, falling back to GB18030 when the file is not valid UTF-8.
*
* @param buffer - raw file bytes.
* @returns the text and the encoding used.
*/
function decodeText(buffer) {
	if (buffer.length >= 3 && buffer[0] === 239 && buffer[1] === 187 && buffer[2] === 191) return {
		text: buffer.subarray(3).toString("utf8"),
		encoding: "utf-8"
	};
	const asUtf8 = buffer.toString("utf8");
	if (!asUtf8.includes("�")) return {
		text: asUtf8,
		encoding: "utf-8"
	};
	try {
		return {
			text: new TextDecoder("gb18030").decode(buffer),
			encoding: "gb18030"
		};
	} catch {
		throw new DelimitedError("文件既不是 UTF-8 也不是 GB18030，无法确定编码");
	}
}
/**
* Guess the delimiter from the first non-empty line.
*
* @param text - the decoded file.
* @returns the delimiter with the highest count on the first line.
*/
function sniffDelimiter(text) {
	const firstLine = text.split(/\r?\n/u).find((line) => line.trim() !== "") ?? "";
	const candidates = [
		",",
		"	",
		";",
		"|"
	];
	let best = ",";
	let bestCount = 0;
	for (const candidate of candidates) {
		const count = firstLine.split(candidate).length - 1;
		if (count > bestCount) {
			best = candidate;
			bestCount = count;
		}
	}
	return best;
}
/**
* Parse delimited text into a grid, honouring RFC 4180 quoting.
*
* @param text - the decoded file.
* @param delimiter - field separator.
* @returns rows of fields, padded to equal width.
*/
function parseDelimited(text, delimiter) {
	const rows = [];
	let row = [];
	let field = "";
	let quoted = false;
	for (let index = 0; index < text.length; index++) {
		const character = text[index] ?? "";
		if (quoted) {
			if (character === "\"") {
				if (text[index + 1] === "\"") {
					field += "\"";
					index++;
				} else quoted = false;
			} else field += character;
			continue;
		}
		if (character === "\"" && field === "") {
			quoted = true;
			continue;
		}
		if (character === delimiter) {
			row.push(field);
			field = "";
			continue;
		}
		if (character === "\r") continue;
		if (character === "\n") {
			row.push(field);
			rows.push(row);
			row = [];
			field = "";
			continue;
		}
		field += character;
	}
	if (field !== "" || row.length > 0) {
		row.push(field);
		rows.push(row);
	}
	while (rows.length > 0 && (rows[rows.length - 1] ?? []).every((cell) => cell.trim() === "")) rows.pop();
	const width = rows.reduce((max, current) => Math.max(max, current.length), 0);
	for (const current of rows) while (current.length < width) current.push("");
	return rows;
}
/**
* Read a `.csv` / `.tsv` file into a grid.
*
* @param buffer - raw bytes.
* @param filename - used only to prefer the tab delimiter for `.tsv`.
* @returns the grid plus what was inferred.
*/
function readDelimited(buffer, filename) {
	const { text, encoding } = decodeText(buffer);
	const warnings = [];
	const byExtension = filename.toLowerCase().endsWith(".tsv") ? "	" : void 0;
	const delimiter = byExtension ?? sniffDelimiter(text);
	if (byExtension !== void 0 && text.includes(",")) warnings.push(".tsv 扩展名按制表符切分；文件中同时出现逗号，若切分不对请另存为 .csv");
	const grid = parseDelimited(text, delimiter);
	if (grid.length === 0) throw new DelimitedError("文件为空或没有任何数据行");
	if (encoding !== "utf-8") warnings.push(`文件不是 UTF-8，已按 ${encoding} 解码`);
	const widths = new Set(grid.map((row) => row.length));
	if (widths.size > 1) warnings.push(`各行列数不一致（${[...widths].join("/")}），已按最宽行补齐`);
	return {
		grid,
		delimiter,
		encoding,
		warnings
	};
}
//#endregion
//#region src/ingest/docx.ts
/**
* Extract the tables of a `.docx` from `word/document.xml`.
*
* This is the part `dsh-nsfc-form-check` never had: that package reads
* `word/document.xml` only to flatten paragraphs into text, so every table becomes a
* stream of lines with the cell boundaries gone. Here the table structure is kept.
*
* The XML shapes that matter, all under the `w` namespace:
*
*   w:tbl            a table
*     w:tblPr        table properties (width, borders, style)
*     w:tblGrid      the column grid, one w:gridCol per column (often no w attribute!)
*     w:tr           a row
*       w:trPr       row properties; may carry w:tblHeader (repeat as header row)
*       w:tc         a cell
*         w:tcPr     cell properties: w:gridSpan, w:vMerge, w:shd, w:vAlign
*         w:p        paragraph(s) inside the cell
*           w:r      run
*             w:t    text
*         w:tbl      a nested table
*
* Two things are easy to get wrong and both change the header:
*
*  - `w:gridSpan w:val="2"` makes the cell occupy two grid columns. A header row that
*    uses gridSpan has *fewer* `w:tc` than the table has columns, so a naive row
*    reader produces a header with fewer names than data columns.
*  - `w:vMerge` marks vertical merge. `<w:vMerge/>` (no value) means "continue the
*    cell above"; `<w:vMerge w:val="restart"/>` starts a merge. A continuation cell
*    is usually empty in the XML — drop it and the 序号 of that row vanishes.
*/
/** Read the body element of a docx package's main part. */
function readDocumentPart(entries) {
	const xml = entries.get("word/document.xml");
	if (xml === void 0) throw new Error("docx 包中缺少 word/document.xml，可能不是 Word 文档");
	const root = parseXml(xml.toString("utf8"));
	if (root.name !== "document") throw new Error(`word/document.xml 根元素是 ${root.name}，不是 document`);
	const body = childNamed(root, "body");
	if (body === void 0) throw new Error("word/document.xml 缺少 w:body");
	return body;
}
/** True when the element is a revision artefact whose text is not part of the document. */
function isDeletedContext(element) {
	return element.name === "del" || element.name === "moveFrom" || element.name === "delText";
}
/** Text of one `w:p`, with run boundaries, tabs and breaks honoured. */
function paragraphText(paragraph) {
	let out = "";
	const walk = (node) => {
		if (isDeletedContext(node)) return;
		if (node.name === "instrText") return;
		if (node.name === "txbxContent") return;
		if (node.name === "t") {
			out += textContent(node);
			return;
		}
		if (node.name === "tab") {
			out += "	";
			return;
		}
		if (node.name === "br" || node.name === "cr") {
			out += "\n";
			return;
		}
		for (const child of node.children) if (child.kind === "element") walk(child);
	};
	walk(paragraph);
	return out;
}
function collapseCellText(text) {
	return text.replace(/\r/g, "").split("\n").map((line) => line.replace(/[ \t\u00a0\u3000]+/g, " ").trim()).filter((line) => line !== "").join("\n");
}
/** Every run in the paragraph that carries text, and whether each is bold. */
function runBoldFlags(paragraph) {
	const flags = [];
	for (const run of findAll(paragraph, "r")) {
		if (childrenNamed(run, "t").map(textContent).join("").trim() === "") continue;
		const rPr = childNamed(run, "rPr");
		const bold = rPr !== void 0 && childNamed(rPr, "b") !== void 0;
		const boldOff = rPr !== void 0 && childNamed(rPr, "b")?.attrs["val"] === "0";
		flags.push(bold && !boldOff);
	}
	return flags;
}
function readCell(cell, row) {
	const tcPr = childNamed(cell, "tcPr");
	const spanRaw = tcPr === void 0 ? void 0 : childNamed(tcPr, "gridSpan")?.attrs["val"];
	const colSpan = spanRaw === void 0 ? 1 : Math.max(1, Number.parseInt(spanRaw, 10) || 1);
	let vMerge = null;
	if (tcPr !== void 0) {
		const merge = childNamed(tcPr, "vMerge");
		if (merge !== void 0) vMerge = merge.attrs["val"] === "restart" ? "restart" : "continue";
	}
	const fill = tcPr === void 0 ? void 0 : childNamed(tcPr, "shd")?.attrs["fill"];
	const shaded = fill !== void 0 && fill !== "" && fill.toLowerCase() !== "auto" && fill.toLowerCase() !== "ffffff";
	const paragraphs = [];
	let nestedTableCount = 0;
	const boldFlags = [];
	for (const node of cell.children) {
		if (node.kind !== "element") continue;
		if (node.name === "p") {
			const text = collapseCellText(paragraphText(node));
			if (text !== "") paragraphs.push(text);
			boldFlags.push(...runBoldFlags(node));
		} else if (node.name === "tbl") nestedTableCount += 1;
	}
	let text = paragraphs.join("\n");
	if (nestedTableCount > 0) text = text === "" ? "〔嵌套表〕" : `${text}\n〔嵌套表〕`;
	const bold = boldFlags.length > 0 && boldFlags.every(Boolean);
	return {
		row,
		gridCol: 0,
		colSpan,
		vMerge,
		text,
		paragraphs,
		shaded,
		bold,
		nestedTableCount,
		inherited: false
	};
}
function readRow(tr, rowIndex) {
	const trPr = childNamed(tr, "trPr");
	const repeatHeader = trPr !== void 0 && childNamed(trPr, "tblHeader") !== void 0;
	return {
		cells: childrenNamed(tr, "tc").map((tc) => readCell(tc, rowIndex)),
		repeatHeader
	};
}
/**
* Lay the cells of one table on its grid.
*
* The grid width comes from `w:tblGrid` when present, and is widened when a row
* actually reaches further right (Word tolerates cells past the declared grid).
*/
function layOutTable(tbl) {
	const warnings = [];
	const grid = childNamed(tbl, "tblGrid");
	const declared = grid === void 0 ? 0 : childrenNamed(grid, "gridCol").length;
	const raw = childrenNamed(tbl, "tr");
	const rows = [];
	let cols = declared;
	for (const [index, tr] of raw.entries()) {
		const { cells, repeatHeader } = readRow(tr, index);
		const gridRow = [];
		let cursor = 0;
		let ragged = false;
		for (const cell of cells) {
			if (cell.gridCol === 0 && cursor > 0) cell.gridCol = cursor;
			while (gridRow.length < cursor) gridRow.push("");
			gridRow[cursor] = cell.text;
			for (let k = 1; k < cell.colSpan; k++) gridRow[cursor + k] = "";
			cursor += cell.colSpan;
			if (cell.vMerge !== null) cell.inherited = cell.text === "";
		}
		if (declared > 0 && gridRow.length !== declared) ragged = true;
		cols = Math.max(cols, gridRow.length);
		const only = cells[0];
		const titleRow = cells.length === 1 && only !== void 0 && only.colSpan >= Math.max(cols, declared, 2);
		rows.push({
			index,
			cells,
			grid: gridRow,
			repeatHeader,
			titleRow
		});
		if (ragged) warnings.push(`第 ${index + 1} 行的单元格跨度为 ${gridRow.length}，与表格声明的 ${declared} 列不符`);
	}
	for (const row of rows) while (row.grid.length < cols) row.grid.push("");
	for (let r = 1; r < rows.length; r++) {
		const current = rows[r];
		const above = rows[r - 1];
		if (current === void 0 || above === void 0) continue;
		for (const cell of current.cells) {
			if (cell.vMerge !== "continue") continue;
			const inherited = above.grid[cell.gridCol] ?? "";
			if (inherited === "") continue;
			if (cell.text === "") {
				cell.text = inherited;
				cell.inherited = true;
				for (let k = 0; k < cell.colSpan; k++) current.grid[cell.gridCol + k] = k === 0 ? inherited : "";
			}
		}
	}
	return {
		rows,
		cols,
		warnings
	};
}
function plainText(paragraph) {
	return collapseCellText(paragraphText(paragraph)).replace(/\n/g, " ");
}
/** Nearest preceding paragraphs, skipping the empty ones Word leaves around tables. */
function contextBefore(blocks, at, want = 2) {
	const out = [];
	for (let i = at - 1; i >= 0 && out.length < want; i--) {
		const block = blocks[i];
		if (block === void 0 || block.name !== "p") break;
		const text = plainText(block);
		if (text !== "") out.unshift(text);
	}
	return out;
}
function contextAfter(blocks, at, want = 2) {
	const out = [];
	for (let i = at + 1; i < blocks.length && out.length < want; i++) {
		const block = blocks[i];
		if (block === void 0 || block.name !== "p") break;
		const text = plainText(block);
		if (text !== "") out.push(text);
	}
	return out;
}
function extractNested(tbl, depth, parentId) {
	const out = [];
	const rows = childrenNamed(tbl, "tr");
	for (const [r, tr] of rows.entries()) for (const [c, tc] of childrenNamed(tr, "tc").entries()) for (const inner of childrenNamed(tc, "tbl")) {
		const table = extractTable(inner, depth + 1);
		table.id = `${parentId}.${out.length + 1}`;
		table.nested = extractNested(inner, depth, table.id);
		out.push({
			parentRow: r,
			parentCol: c,
			table
		});
	}
	return out;
}
/** Extract one `w:tbl` element. */
function extractTable(tbl, depth = 0) {
	const { rows, cols, warnings } = layOutTable(tbl);
	return {
		index: 0,
		id: "0",
		depth,
		rows,
		cols,
		before: [],
		after: [],
		nested: [],
		warnings: cols === 0 ? [...warnings, "表格没有任何行"] : warnings
	};
}
/**
* Extract every top-level table in the document, in reading order.
*
* Top-level means "a direct child of `w:body`": tables inside table cells, headers,
* footers and text boxes are not top-level and would otherwise be counted twice.
*/
function extractDocumentTables(body) {
	const blocks = body.children.filter((node) => node.kind === "element");
	const out = [];
	for (const [i, block] of blocks.entries()) {
		if (block.name !== "tbl") continue;
		const table = extractTable(block, 0);
		table.index = out.length;
		table.id = String(out.length);
		table.nested = extractNested(block, 0, table.id);
		table.before = contextBefore(blocks, i);
		table.after = contextAfter(blocks, i);
		out.push(table);
		if (table.nested.length > 0) table.warnings.push(`该表含 ${table.nested.length} 张嵌套表（父格已标为〔嵌套表〕）`);
	}
	return out;
}
/** Flatten a nested table chain for reporting. */
function flattenNested(table, into = []) {
	for (const item of table.nested) {
		into.push(item.table);
		flattenNested(item.table, into);
	}
	return into;
}
/** Rows whose cell spans do not add up to the table's grid width. */
function raggedRows(table) {
	return table.rows.filter((row) => {
		if (row.cells.length === 0) return false;
		return row.cells.reduce((sum, cell) => sum + cell.colSpan, 0) !== table.cols;
	}).map((row) => row.index);
}
//#endregion
//#region src/ingest/table-json.ts
/**
* Turn extracted docx tables into the table JSON the engine eats.
*
* `parseTable` (checkers/_shared/src/table.ts) accepts JSON text of the shape
*
*     { "header": { ... }, "rows": [ { "列名": "值", ... } ] }
*
* so the ingest layer's job is to produce exactly that, plus enough diagnostics for
* the user to confirm the extraction before any rule runs.
*
* Everything here is a heuristic, and each one is named and counted so the design
* discussion has real numbers instead of a vibe.
*/
/** Header vocabulary. Presence of these words is itself evidence of a header row. */
const HEADER_LEXICON = [
	"序号",
	"编号",
	"项目",
	"名称",
	"内容",
	"单位",
	"数量",
	"金额",
	"单价",
	"合价",
	"合计",
	"日期",
	"时间",
	"备注",
	"说明",
	"标准",
	"分值",
	"得分",
	"评分",
	"评分标准",
	"结果",
	"类别",
	"类型",
	"规格",
	"型号",
	"部位",
	"工序",
	"责任人",
	"负责人",
	"签字",
	"状态",
	"检查项",
	"检查内容",
	"问题",
	"整改",
	"依据",
	"条款",
	"页码",
	"数量",
	"比例",
	"占比",
	"no",
	"no.",
	"item",
	"name",
	"date",
	"amount",
	"qty",
	"unit",
	"price",
	"remark"
];
/** Rows that look like a caption or an explanatory note rather than a header. */
const CAPTION_PATTERNS = [
	/^表\s*[0-9一二三四五六七八九十]+/,
	/^(附表|续表|表|表一|表二)/,
	/^(注|说明|备注)[：:]/,
	/^(单位|金额单位)[：:]/,
	/^\d+(\.\d+)*\s/
];
const NUMERIC_CELL = /^[-+]?[\d,]+(\.\d+)?%?$/;
/** Looser: a cell that is mostly digits and separators, e.g. "0 / 10 / 0" or "28 / 3". */
const NUMERIC_ISH = /^[\d\s.,/:;%+\-()（）]+$/;
function numericish(cell) {
	const text = cell.trim();
	return text !== "" && /\d/.test(text) && NUMERIC_ISH.test(text);
}
const PROSE_END = /[。；;]$/;
function normaliseName(value) {
	return value.toLowerCase().replace(/[\s\u3000_-]/g, "");
}
function isBlank(text) {
	return text.trim() === "";
}
function nonEmpty(row) {
	return row.grid.filter((cell) => !isBlank(cell));
}
function cellLength(cell) {
	return [...cell.replace(/\s/g, "")].length;
}
function rowShaded(row) {
	const cells = row.cells.filter((cell) => !isBlank(cell.text));
	return cells.length > 0 && cells.every((cell) => cell.shaded);
}
function rowBold(row) {
	const cells = row.cells.filter((cell) => !isBlank(cell.text));
	return cells.length > 0 && cells.every((cell) => cell.bold);
}
function isCaptionText(text) {
	return CAPTION_PATTERNS.some((pattern) => pattern.test(text.trim()));
}
/** True when the row looks like data: it carries a number or a long sentence. */
function looksLikeData(row) {
	const cells = nonEmpty(row);
	if (cells.length === 0) return false;
	const numeric = cells.filter((cell) => NUMERIC_CELL.test(cell.trim())).length;
	const long = cells.filter((cell) => cellLength(cell) > 30).length;
	return numeric > 0 || long > 0;
}
/**
* Score one row as a header candidate.
*
* The weights are ordered by how much the signal is worth in practice: Word's own
* repeat-header flag beats styling, styling beats text shape, text shape beats
* position. A negative score disqualifies the row outright.
*/
function scoreHeaderRow(table, index) {
	const row = table.rows[index];
	const reasons = [];
	if (row === void 0) return {
		score: -1e3,
		reasons: ["行不存在"]
	};
	if (row.titleRow) return {
		score: -1e3,
		reasons: ["整行合并为标题行"]
	};
	const cells = nonEmpty(row);
	if (cells.length < 2) return {
		score: -1e3,
		reasons: ["有效单元格少于 2 个"]
	};
	let score = 0;
	const push = (points, why) => {
		score += points;
		reasons.push(`${points > 0 ? "+" : ""}${points} ${why}`);
	};
	if (row.repeatHeader) push(40, "w:tblHeader（Word 标记为重复标题行）");
	if (rowShaded(row)) push(25, "整行有底纹");
	if (rowBold(row)) push(15, "整行加粗");
	if (cells.every((cell) => cellLength(cell) <= 20)) push(10, "每格文字不超过 20 字");
	if (!cells.some((cell) => NUMERIC_CELL.test(cell.trim()))) push(10, "没有纯数字单元格");
	if (cells.length === row.grid.filter((cell) => cell !== "").length) push(5, "没有空格");
	const lexiconHits = cells.filter((cell) => HEADER_LEXICON.some((word) => normaliseName(cell).includes(normaliseName(word)))).length;
	if (lexiconHits > 0) push(Math.min(15 * lexiconHits, 45), `${lexiconHits} 个单元格命中表头词表`);
	const below = table.rows[index + 1];
	if (below !== void 0 && looksLikeData(below)) push(20, "下一行像数据行");
	if (below !== void 0 && nonEmpty(below).length >= cells.length) push(5, "下一行单元格数不少于本行");
	if (cells.some((cell) => PROSE_END.test(cell))) push(-30, "单元格以句号/分号结尾，像正文");
	if (cells.some((cell) => cellLength(cell) > 40)) push(-25, "单元格超过 40 字，像正文");
	if (cells.filter((cell) => isCaptionText(cell)).length >= Math.ceil(cells.length / 2)) push(-60, "整行像题注或说明");
	if (isKeyValueGrid(table, index)) {
		reasons.push("与下方数据行在同一列都出现数字，判定为无表头的键值表");
		return {
			score: Math.min(score, 20),
			reasons
		};
	}
	return {
		score,
		reasons
	};
}
/** True when this row's numeric columns stay numeric in every row below. */
function isKeyValueGrid(table, index) {
	const head = table.rows[index];
	const below = table.rows.slice(index + 1).filter((row) => nonEmpty(row).length > 0);
	if (head === void 0 || below.length < 2) return false;
	for (let col = 0; col < head.grid.length; col++) {
		if (!numericish(head.grid[col] ?? "")) continue;
		const kept = below.filter((row) => (row.grid[col] ?? "").trim() !== "");
		if (kept.length < below.length) continue;
		if (kept.every((row) => numericish(row.grid[col] ?? ""))) return true;
	}
	return false;
}
/** Pick the header row(s) of one table. */
function detectHeader(table, hint) {
	const forced = hint.headerRow;
	if (typeof forced === "number") return {
		index: forced,
		rows: hint.headerRows === 2 && forced + 1 < table.rows.length ? 2 : 1,
		score: 1e3,
		synthetic: false,
		reasons: ["用户指定表头行"]
	};
	let best = null;
	const limit = Math.min(6, table.rows.length);
	for (let index = 0; index < limit; index++) {
		const { score, reasons } = scoreHeaderRow(table, index);
		if (best === null || score > best.score) best = {
			index,
			rows: 1,
			score,
			synthetic: false,
			reasons
		};
	}
	const twoLevel = best !== null && hint.headerRows === 2 && best.index + 1 < table.rows.length;
	if (best !== null && best.score >= 40) {
		if (twoLevel) {
			const child = table.rows[best.index + 1];
			if (child !== void 0 && nonEmpty(child).length >= 2 && !looksLikeData(child)) {
				best.rows = 2;
				best.reasons.push("下一行没有数字且不少于 2 格，按两级表头合并");
			}
		}
		return best;
	}
	const firstData = table.rows.findIndex((row) => !row.titleRow && nonEmpty(row).length > 0);
	return {
		index: firstData < 0 ? 0 : firstData,
		rows: 0,
		score: best?.score ?? -1e3,
		synthetic: true,
		reasons: [`最高分 ${best?.score ?? -1e3} 未达 40 分阈值，按无表头处理`]
	};
}
/** Join the two levels of a two-level header cell. */
function joinHeader(parent, child) {
	const a = parent.trim().replace(/\n/g, " ");
	const b = child.trim().replace(/\n/g, " ");
	if (a === "" && b === "") return "";
	if (a === "" || a === b) return b === "" ? a : b;
	if (b === "") return a;
	return `${a}/${b}`;
}
function headerNames(table, choice, cols) {
	const names = [];
	const parentRow = table.rows[choice.index];
	const childRow = choice.rows === 2 ? table.rows[choice.index + 1] : void 0;
	for (let col = 0; col < cols; col++) {
		const parent = parentRow?.grid[col] ?? "";
		const child = childRow?.grid[col] ?? "";
		names.push(choice.rows === 2 ? joinHeader(parent, child) : parent.trim().replace(/\n/g, " "));
	}
	return names;
}
/** Label of the spanning cell above column `col`, when there is one. */
function parentLabel(table, choice, col) {
	for (let index = choice.index - 1; index >= 0; index--) {
		const row = table.rows[index];
		if (row === void 0) break;
		for (const cell of row.cells) if (cell.gridCol <= col && col < cell.gridCol + cell.colSpan && cell.colSpan > 1 && cell.text.trim() !== "") return cell.text.trim().replace(/\n/g, " ");
	}
	return "";
}
/** Make duplicate and empty names unique and non-empty. */
function settleNames(raw, synthetic, warnings, labelOf) {
	const counts = /* @__PURE__ */ new Map();
	for (const name of raw) counts.set(name.trim(), (counts.get(name.trim()) ?? 0) + 1);
	const resolved = raw.map((name, index) => {
		const base = name.trim();
		if (base === "" || (counts.get(base) ?? 0) < 2 || labelOf === void 0) return name;
		const parent = labelOf(index);
		if (parent === "" || parent === base) return name;
		warnings.push(`表头「${base}」重复，第 ${index + 1} 列改用上级表头「${parent}/${base}」`);
		return `${parent}/${base}`;
	});
	const seen = /* @__PURE__ */ new Map();
	return resolved.map((name, index) => {
		let base = name.trim();
		if (base === "") {
			base = synthetic ? `列${index + 1}` : `未命名列${index + 1}`;
			warnings.push(`第 ${index + 1} 列表头为空，暂命名为「${base}」`);
		}
		const count = seen.get(base) ?? 0;
		seen.set(base, count + 1);
		if (count === 0) return base;
		const unique = `${base}(${count + 1})`;
		warnings.push(`表头「${base}」重复，第 ${index + 1} 列改名为「${unique}」`);
		return unique;
	});
}
/** Drop grid columns that are empty in every row — the phantom half of a merge. */
function dropPhantomColumns(gridRows, columns, warnings) {
	const width = columns.length;
	const keep = [];
	for (let col = 0; col < width; col++) if (gridRows.some((row) => !isBlank(row[col] ?? ""))) keep.push(col);
	if (keep.length === width) return {
		gridRows,
		columns
	};
	const dropped = width - keep.length;
	if (dropped > 0) warnings.push(`有 ${dropped} 个网格列在所有行中都为空（合并单元格的占位列），已删除`);
	return {
		gridRows: gridRows.map((row) => keep.map((col) => row[col] ?? "")),
		columns: keep.map((col) => columns[col] ?? "")
	};
}
function isBlankRow(row) {
	return row.grid.every((cell) => isBlank(cell));
}
/**
* Build the table JSON for one docx table.
*
* @param table - extracted table.
* @param hint - caller's hints.
* @param target - description of the source for the report.
*/
function tableToJson(table, hint, target) {
	const warnings = [...table.warnings];
	const choice = detectHeader(table, hint);
	const cols = table.cols;
	const names = settleNames(headerNames(table, choice, cols), choice.synthetic || hint.syntheticHeader !== false, warnings, (col) => parentLabel(table, choice, col));
	const firstData = choice.index + choice.rows;
	const dataRows = [];
	const sections = [];
	for (let index = firstData; index < table.rows.length; index++) {
		const row = table.rows[index];
		if (row === void 0) continue;
		if (isBlankRow(row)) {
			warnings.push(`第 ${index + 1} 行整行为空，已跳过`);
			continue;
		}
		if (row.titleRow) {
			const name = row.grid.find((cell) => !isBlank(cell)) ?? "";
			sections.push({
				beforeRow: dataRows.length + 1,
				name
			});
			warnings.push(`第 ${index + 1} 行是整行合并的分组行「${name}」，已跳过（未作为数据行）`);
			continue;
		}
		dataRows.push(row);
	}
	const merged = table.rows.flatMap((row) => row.cells.filter((cell) => cell.inherited && cell.text !== "")).length;
	if (merged > 0) warnings.push(`${merged} 个单元格为空，已从上方合并单元格补值`);
	const uneven = raggedRows(table);
	const ragged = uneven.length > 0;
	if (ragged) warnings.push(`第 ${uneven.map((index) => index + 1).join("、")} 行的单元格跨度与表宽 ${table.cols} 列不一致，该行之后的列可能整体错位；需人工确认或指定列修复方式`);
	const dropped = dropPhantomColumns(dataRows.map((row) => row.grid.map((cell) => cell.trim())), [...names], warnings);
	const rows = dropped.gridRows.map((values) => {
		const record = {};
		dropped.columns.forEach((name, index) => {
			record[name] = values[index] ?? "";
		});
		return record;
	});
	return {
		target,
		tableIndex: table.index,
		headerRows: choice.rows === 0 ? [] : Array.from({ length: choice.rows }, (_v, i) => choice.index + i + 1),
		columns: dropped.columns,
		header: {},
		rows,
		warnings,
		mergedCells: merged,
		sections,
		ragged
	};
}
function tableCaption(table) {
	const before = table.before[table.before.length - 1] ?? "";
	if (before !== "") return before;
	return table.after[0] ?? "";
}
/**
* Score a table as "the one the caller wants".
*
* Alias hits dominate: when the plugin expects 评分标准/分值, the table whose header
* literally contains those words is the table, regardless of position or size.
*/
function scoreTable(table, hint, choice, parentTable) {
	const reasons = [];
	let score = 0;
	const push = (points, why) => {
		score += points;
		reasons.push(`${points > 0 ? "+" : ""}${points} ${why}`);
	};
	const headerRow = table.rows[choice.index];
	const headerCells = headerRow === void 0 ? [] : nonEmpty(headerRow);
	const headerKeys = new Set(headerCells.map(normaliseName));
	const aliases = hint.expectedColumns ?? [];
	let aliasHits = 0;
	for (const alias of aliases) {
		const wanted = normaliseName(alias);
		if ([...headerKeys].some((key) => key === wanted || key.includes(wanted) || wanted.includes(key))) aliasHits += 1;
	}
	if (aliasHits > 0) push(120 * aliasHits, `表头命中 ${aliasHits} 个期望列名`);
	else if (aliases.length > 0) push(-40, "表头未命中任何期望列名");
	const dataRows = Math.max(0, table.rows.length - choice.index - choice.rows);
	if (dataRows === 0) return {
		detail: {
			score: -1e3,
			reasons: ["没有数据行"]
		},
		aliasHits
	};
	push(Math.min(dataRows, 30), `${dataRows} 个数据行`);
	push(Math.min(table.cols, 8) * 2, `${table.cols} 列`);
	if (choice.synthetic) push(-25, "未识别出表头");
	if (table.rows.filter((row) => row.cells.length <= 1).length / Math.max(table.rows.length, 1) > .5) push(-80, "多数行只有 1 个单元格，像排版用表格");
	if (dataRows <= 1 && table.cols <= 2) push(-50, "过小，像排版占位表");
	if (parentTable !== void 0) push(-15, `位于第 ${parentTable + 1} 张表的单元格内`);
	const caption = tableCaption(table);
	const keywords = hint.captionKeywords ?? [];
	if (caption !== "" && keywords.some((word) => caption.includes(word))) push(40, `上方文字命中标题关键词「${caption.slice(0, 20)}」`);
	const joined = [...table.rows.slice(0, 3).flatMap((row) => row.grid), caption].join(" ");
	if (/目录|\.{5,}/.test(joined)) push(-60, "内容像目录");
	return {
		detail: {
			score,
			reasons
		},
		aliasHits
	};
}
/** Rank every table in the document, nested tables included. */
function rankTables(tables, hint, options = {}) {
	const entries = tables.map((table) => ({ table }));
	for (const item of options.nested ?? []) entries.push({
		table: item.table,
		parentTable: item.parentTable
	});
	return entries.map(({ table, parentTable }) => {
		const choice = detectHeader(table, hint);
		const { detail, aliasHits } = scoreTable(table, hint, choice, parentTable);
		return {
			tableId: table.id,
			tableIndex: table.index,
			score: detail.score,
			rows: table.rows.length,
			cols: table.cols,
			headerRow: choice.synthetic ? null : choice.index + 1,
			caption: tableCaption(table).slice(0, 40),
			reasons: detail.reasons,
			aliasHits,
			...parentTable === void 0 ? {} : { parentTable },
			...options.mergedInto?.has(table.index) ? { mergedFrom: options.mergedInto.get(table.index) } : {}
		};
	}).sort((a, b) => b.score - a.score);
}
/** Markdown preview, so the user can confirm the extraction before rules run. */
function renderPreview(table, limit = 5) {
	const head = `| ${table.columns.map(escapeCell).join(" | ")} |`;
	const rule = `| ${table.columns.map(() => "---").join(" | ")} |`;
	const body = table.rows.slice(0, limit).map((row) => `| ${table.columns.map((name) => escapeCell(row[name] ?? "")).join(" | ")} |`);
	const more = table.rows.length > limit ? `\n\n… 另有 ${table.rows.length - limit} 行未显示` : "";
	return [
		head,
		rule,
		...body
	].join("\n") + more;
}
function escapeCell(text) {
	return text.replace(/\|/g, "\\|").replace(/\n/g, "⏎");
}
/** Confidence for the confirmation UI. */
function confidenceOf(choice, candidate, ragged = false) {
	if (choice.synthetic || ragged) return "low";
	if (candidate === void 0) return "low";
	if (candidate.aliasHits > 0 && choice.score >= 60) return "high";
	if (candidate.aliasHits > 0 || choice.score >= 60) return "medium";
	return "low";
}
//#endregion
//#region src/ingest/ingest.ts
/**
* `ingestToTable` — turn a real file into the table JSON `parseTable` accepts.
*
* Contract:
*
*     ingestToTable(buffer, '监理日志.docx', { expectedColumns: [...] })
*       -> { ok, table, candidates, preview, confidence, warnings }
*
* The caller (a plugin, or the GUI's confirm step) decides what to do with a low
* confidence result. The ingest layer never pretends: when it did not find a table it
* says so and returns the candidates it did see.
*/
var IngestError = class extends Error {
	code;
	candidates;
	constructor(code, message, candidates = []) {
		super(message);
		this.name = "IngestError";
		this.code = code;
		this.candidates = candidates;
	}
};
function headerSignature(table, hint) {
	const choice = detectHeader(table, hint);
	if (choice.synthetic) return null;
	const row = table.rows[choice.index];
	if (row === void 0) return null;
	return row.grid.map((cell) => cell.trim());
}
/**
* Join a table with the next table when the next one repeats the same header.
*
* Word splits a long table across a page break only in display; the file keeps two
* `w:tbl` elements and repeats the header row in the second (that is exactly what
* `w:tblHeader` means). Read as separate tables, page 2 looks like a table with one
* data row; joined, it is the table the user meant. Real example: the 评分表 in
* `tender-multi-table.docx`.
*/
function mergeAdjacentTables(tables, hint) {
	if (hint.mergeAdjacent === false) return {
		tables,
		mergedInto: /* @__PURE__ */ new Map(),
		warnings: []
	};
	const out = [];
	const mergedInto = /* @__PURE__ */ new Map();
	const warnings = [];
	for (const table of tables) {
		const previous = out[out.length - 1];
		if (previous !== void 0 && canMerge(previous, table, hint)) {
			const choice = detectHeader(table, hint);
			const tail = table.rows.slice(choice.index + choice.rows);
			const merged = [...mergedInto.get(previous.index) ?? []];
			merged.push(table.index);
			mergedInto.set(previous.index, merged);
			out[out.length - 1] = {
				...previous,
				rows: [...previous.rows, ...tail],
				after: table.after,
				warnings: [...previous.warnings, `与第 ${table.index + 1} 张表表头相同，已按跨页续表合并`]
			};
			warnings.push(`第 ${table.index + 1} 张表与上一张表表头相同，已合并为一张`);
			continue;
		}
		out.push(table);
	}
	return {
		tables: out,
		mergedInto,
		warnings
	};
}
function canMerge(previous, next, hint) {
	if (previous.cols !== next.cols) return false;
	if (next.before.length > 0) return false;
	const a = headerSignature(previous, hint);
	const b = headerSignature(next, hint);
	if (a === null || b === null) return false;
	if (a.length !== b.length) return false;
	return a.every((cell, index) => cell === b[index]);
}
/** Read a `.docx` into table JSON. */
function ingestDocx(source, filename, hint = {}) {
	let entries;
	try {
		entries = new Map(readZipEntries(source).map((entry) => [entry.name, entry.bytes]));
	} catch (error) {
		if (error instanceof ZipError) throw new IngestError("not-a-package", `docx 读取失败：${error.message}`);
		throw error;
	}
	let body;
	try {
		body = readDocumentPart(entries);
	} catch (error) {
		throw new IngestError("no-document-part", error instanceof Error ? error.message : String(error));
	}
	const rawTables = extractDocumentTables(body);
	const paragraphs = collectParagraphs(body);
	if (rawTables.length === 0) return {
		...textFallbackOrError(paragraphs, filename, hint, []),
		allTables: [],
		paragraphs,
		nestedTables: []
	};
	const { tables, mergedInto, warnings: mergeWarnings } = mergeAdjacentTables(rawTables, hint);
	const ranked = rankTables(tables, hint, {
		nested: tables.flatMap((table) => flattenNested(table).map((inner) => ({
			parentTable: table.index,
			table: inner
		}))).map((item) => ({
			parentTable: item.parentTable,
			table: item.table
		})),
		mergedInto
	});
	const allTables = rankTables(rawTables, hint, { mergedInto });
	let chosen;
	if (typeof hint.tableIndex === "number") {
		chosen = tables.find((table) => table.index === hint.tableIndex);
		if (chosen === void 0) throw new IngestError("bad-hint", `指定了第 ${hint.tableIndex + 1} 张表，但文档只有 ${tables.length} 张表`, ranked);
	} else {
		const best = ranked[0];
		const runnerUp = ranked[1];
		if (hint.ambiguous !== "first" && best !== void 0 && runnerUp !== void 0 && best.aliasHits === 0 && best.tableId !== runnerUp.tableId && best.score - runnerUp.score < 20) return {
			ok: false,
			table: void 0,
			candidates: ranked,
			header: null,
			preview: "",
			confidence: "low",
			warnings: [],
			error: `文档中有 ${ranked.length} 张表，前两名分差 ${best.score - runnerUp.score} 分且都没有命中期望列名，无法自动判定主表；请用 tableIndex 指定其中一张（候选：${ranked.map((c) => `#${c.tableId} ${c.cols}列`).join("、")}）`,
			allTables,
			paragraphs,
			nestedTables: ranked.filter((c) => c.parentTable !== void 0)
		};
		if (best === void 0 || best.score <= 0) return {
			...textFallbackOrError(paragraphs, filename, hint, ranked),
			allTables,
			paragraphs,
			nestedTables: ranked.filter((c) => c.parentTable !== void 0)
		};
		if (best.parentTable !== void 0) {
			const parent = tables.find((table) => table.index === best.parentTable);
			chosen = parent === void 0 ? void 0 : flattenNested(parent).find((t) => t.id === best.tableId);
		} else chosen = tables.find((table) => table.id === best.tableId);
	}
	if (chosen === void 0) return {
		...textFallbackOrError(paragraphs, filename, hint, ranked),
		allTables,
		paragraphs,
		nestedTables: ranked.filter((c) => c.parentTable !== void 0)
	};
	const choice = detectHeader(chosen, hint);
	const table = tableToJson(chosen, hint, filename);
	table.warnings.push(...mergeWarnings);
	const candidate = ranked.find((entry) => entry.tableId === chosen?.id);
	const preview = renderPreview(table, hint.previewRows ?? 5);
	if (table.rows.length === 0) throw new IngestError("no-data-rows", `第 ${chosen.index + 1} 张表识别出 ${table.columns.length} 列，但没有数据行`, ranked);
	return {
		ok: true,
		table,
		candidates: ranked,
		header: choice,
		preview,
		confidence: confidenceOf(choice, candidate, table.ragged),
		warnings: table.warnings,
		allTables,
		paragraphs,
		nestedTables: ranked.filter((entry) => entry.parentTable !== void 0)
	};
}
function collectParagraphs(body) {
	const out = [];
	const walk = (node) => {
		if (node.kind !== "element") return;
		if (node.name === "p") {
			const text = node.children.filter((child) => child.kind === "element").map((child) => child.name === "r" ? collectRunText(child) : "").join("").replace(/[ \t\u00a0\u3000]+/g, " ").trim();
			if (text !== "") out.push(text);
			return;
		}
		if (node.name === "tbl") return;
		for (const child of node.children) walk(child);
	};
	for (const child of body.children) walk(child);
	return out;
}
function collectRunText(run) {
	let out = "";
	for (const child of run.children) if (child.kind === "text") out += child.text;
	else if (child.name === "t") out += child.children.map((c) => c.kind === "text" ? c.text : "").join("");
	return out;
}
function textFallbackOrError(paragraphs, filename, hint, candidates) {
	if (hint.fallback !== "text") return {
		ok: false,
		candidates,
		header: null,
		preview: "",
		confidence: "low",
		warnings: [],
		error: candidates.length === 0 ? `${filename} 中没有找到表格（w:tbl）` : `${filename} 中找到 ${candidates.length} 张表，但没有任何一张看起来是数据表；最高分 ${candidates[0]?.score}`
	};
	return {
		ok: true,
		table: {
			target: filename,
			tableIndex: -1,
			headerRows: [],
			columns: ["正文"],
			header: {},
			rows: paragraphs.map((line) => ({ 正文: line })),
			warnings: ["没有找到表格，已降级为「整篇文本一行一列」；表格规则无法在这种材料上执行"],
			mergedCells: 0,
			sections: [],
			ragged: false
		},
		candidates,
		header: null,
		preview: paragraphs.slice(0, 5).map((line) => `| ${line} |`).join("\n"),
		confidence: "low",
		warnings: ["降级为纯文本模式"]
	};
}
/**
* Wrap a plain grid as the table shape the docx pipeline already understands.
*
* A spreadsheet or a CSV has no merged cells and no run formatting, so every cell
* is one column wide, unshaded and not bold. Going through the same shape means
* table ranking, header detection, JSON conversion and preview rendering are
* shared rather than duplicated — and any later improvement to those applies to
* all three formats at once.
*
* @param source - caption plus grid.
* @param index - position in the candidate list.
* @returns a table with no repeated header rows and no nested tables.
*/
function gridToTable(source, index) {
	const cols = source.grid.reduce((max, row) => Math.max(max, row.length), 0);
	const rows = source.grid.map((row, rowIndex) => {
		const padded = [...row];
		while (padded.length < cols) padded.push("");
		const cells = padded.map((text, col) => ({
			row: rowIndex,
			gridCol: col,
			colSpan: 1,
			vMerge: null,
			text,
			paragraphs: text === "" ? [] : [text],
			shaded: false,
			bold: false,
			nestedTableCount: 0,
			inherited: false
		}));
		const filled = cells.filter((cell) => cell.text !== "");
		return {
			index: rowIndex,
			cells,
			grid: padded,
			repeatHeader: false,
			titleRow: cols > 1 && filled.length === 1 && filled[0]?.gridCol === 0
		};
	});
	return {
		index,
		id: String(index),
		depth: 0,
		rows,
		cols,
		before: source.caption === "" ? [] : [source.caption],
		after: [],
		nested: [],
		warnings: []
	};
}
/** Turn a workbook into one grid source per visible sheet. */
function xlsxSources(source, filename, hint) {
	const sources = readWorkbook(source).sheets.filter((sheet) => !sheet.hidden).map((sheet) => ({
		caption: sheet.name,
		grid: sheet.grid
	}));
	if (sources.length === 0) throw new IngestError("no-table", filename + " 中没有可见的工作表");
	if (typeof hint.tableIndex === "number" && hint.tableIndex >= sources.length) throw new IngestError("bad-hint", "指定了第 " + (hint.tableIndex + 1) + " 张表，但 " + filename + " 只有 " + sources.length + " 张可见工作表");
	return sources;
}
/** Turn a delimited file into a single grid source. */
function csvSources(source, filename) {
	const { grid } = readDelimited(source, filename);
	return [{
		caption: "",
		grid
	}];
}
/**
* Run the shared selection and conversion pipeline over non-docx grids.
*
* @param sources - one per sheet or file.
* @param filename - for the emitted target and error messages.
* @param hint - caller overrides.
* @returns the same result shape the docx path produces.
*/
function ingestGrids(sources, filename, hint) {
	const tables = sources.map((source, index) => gridToTable(source, index));
	const ranked = rankTables(tables, hint);
	let chosen;
	if (typeof hint.tableIndex === "number") {
		chosen = tables.find((table) => table.index === hint.tableIndex);
		if (chosen === void 0) throw new IngestError("bad-hint", "指定了第 " + (hint.tableIndex + 1) + " 张表，但没有这张表", ranked);
	} else {
		const best = ranked[0];
		const runnerUp = ranked[1];
		if (hint.ambiguous !== "first" && best !== void 0 && runnerUp !== void 0 && best.aliasHits === 0 && best.tableId !== runnerUp.tableId && best.score - runnerUp.score < 20) return {
			ok: false,
			candidates: ranked,
			header: null,
			preview: "",
			confidence: "low",
			warnings: [],
			error: "有 " + ranked.length + " 张表，前两名分差 " + (best.score - runnerUp.score) + " 分且都没有命中期望列名，无法自动判定主表；请用 tableIndex 指定其中一张（候选：" + ranked.map((c) => "#" + c.tableId).join("、") + "）"
		};
		chosen = best === void 0 ? void 0 : tables.find((table) => table.id === best.tableId);
	}
	if (chosen === void 0) throw new IngestError("no-table", filename + " 中找不到可用的表");
	const choice = detectHeader(chosen, hint);
	const table = tableToJson(chosen, hint, filename);
	if (table.rows.length === 0) throw new IngestError("no-data-rows", "第 " + (chosen.index + 1) + " 张表识别出 " + table.columns.length + " 列，但没有数据行", ranked);
	const candidate = ranked.find((entry) => entry.tableId === chosen?.id);
	return {
		ok: true,
		table,
		candidates: ranked,
		header: choice,
		preview: renderPreview(table, hint.previewRows ?? 5),
		confidence: confidenceOf(choice, candidate, table.ragged),
		warnings: table.warnings
	};
}
function formatOf(filename) {
	const extension = (filename.split(".").pop() ?? "").toLowerCase();
	if (extension === "docx" || extension === "docm") return "docx";
	if (extension === "xlsx" || extension === "xlsm") return "xlsx";
	if (extension === "csv") return "csv";
	if (extension === "json") return "json";
	if (extension === "yaml" || extension === "yml") return "yaml";
	if (extension === "txt" || extension === "md") return "txt";
}
/**
* Read any supported file into table JSON.
*
* xlsx is deliberately not wired yet: the xlsx reader has its own specification and
* landing it here half-done would make the failure mode look like a doc layout
* problem. The dispatch is in place so the caller's code does not change when it lands.
*/
function ingestToTable(source, filename, hint = {}) {
	switch (formatOf(filename)) {
		case "docx": return ingestDocx(source, filename, hint);
		case "json":
		case "yaml":
		case "txt": return {
			ok: true,
			candidates: [],
			header: null,
			preview: "",
			confidence: "high",
			warnings: ["该格式已是 parseTable 可直接读取的文本，未经过 ingest 转换"]
		};
		case "xlsx": return ingestGrids(xlsxSources(source, filename, hint), filename, hint);
		case "csv": return ingestGrids(csvSources(source, filename), filename, hint);
		default: throw new IngestError("unsupported-format", `不支持的文件格式：${filename}`);
	}
}
//#endregion
export { parseDelimited as a, cellRef as c, serialToDate as d, decodeText as i, isDateFormat as l, ingestDocx as n, readDelimited as o, ingestToTable as r, sniffDelimiter as s, formatOf as t, readWorkbook as u };
