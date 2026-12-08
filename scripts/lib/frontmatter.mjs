// Minimal YAML front matter parser for forja's own files (skills, agents, rules).
// Supports: scalars (plain, "double", 'single'), booleans, numbers, nested maps by
// indentation, block lists ("- item") and inline lists ("[a, b]"). Not a full YAML parser.

export function splitFrontmatter(text) {
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  if (!src.startsWith("---\n")) return { raw: null, body: src };
  const end = src.indexOf("\n---", 4);
  if (end === -1) return { raw: null, body: src };
  const after = src.indexOf("\n", end + 4);
  return { raw: src.slice(4, end), body: after === -1 ? "" : src.slice(after + 1) };
}

function parseScalar(value) {
  const v = value.trim();
  if (v === "") return null;
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    return v.slice(1, -1).replace(/\\(["\\nt])/g, (_, c) => ({ n: "\n", t: "\t" })[c] ?? c);
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) return v.slice(1, -1).replace(/''/g, "'");
  if (v.startsWith("[") && v.endsWith("]")) {
    const inner = v.slice(1, -1).trim();
    if (!inner) return [];
    return splitInline(inner).map(parseScalar);
  }
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function splitInline(s) {
  const out = [];
  let cur = "";
  let q = null;
  for (const ch of s) {
    if (q) {
      cur += ch;
      if (ch === q) q = null;
    } else if (ch === '"' || ch === "'") {
      q = ch;
      cur += ch;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

export function parseYamlBlock(raw) {
  const lines = raw.split("\n").filter((l) => l.trim() !== "" && !l.trim().startsWith("#"));
  const root = {};
  // stack of { indent, container, key? }
  const stack = [{ indent: -1, container: root }];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const indent = line.length - line.trimStart().length;
    const text = line.trim();
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1];
    if (text.startsWith("- ") || text === "-") {
      if (!Array.isArray(parent.container)) throw new Error(`list item without a list: "${text}"`);
      parent.container.push(parseScalar(text.slice(1)));
      continue;
    }
    const m = text.match(/^([A-Za-z0-9_$.-]+)\s*:(.*)$/);
    if (!m) throw new Error(`cannot parse line: "${text}"`);
    const [, key, rest] = m;
    if (Array.isArray(parent.container)) throw new Error(`key inside a list: "${text}"`);
    if (rest.trim() === "" || rest.trim() === "|" || rest.trim() === ">") {
      const next = lines[i + 1];
      const nextIndent = next ? next.length - next.trimStart().length : -1;
      if (rest.trim() === "|" || rest.trim() === ">") {
        const buf = [];
        while (i + 1 < lines.length && lines[i + 1].length - lines[i + 1].trimStart().length > indent) {
          buf.push(lines[++i].trim());
        }
        parent.container[key] = buf.join(rest.trim() === "|" ? "\n" : " ");
        continue;
      }
      if (next && nextIndent > indent) {
        const child = next.trim().startsWith("-") ? [] : {};
        parent.container[key] = child;
        stack.push({ indent, container: child });
      } else parent.container[key] = null;
      continue;
    }
    parent.container[key] = parseScalar(rest);
  }
  return root;
}

export function parseFrontmatter(text) {
  const { raw, body } = splitFrontmatter(text);
  if (raw === null) return { data: null, body, error: "missing front matter" };
  try {
    return { data: parseYamlBlock(raw), body, error: null };
  } catch (e) {
    return { data: null, body, error: e.message };
  }
}
