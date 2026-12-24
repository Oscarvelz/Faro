import { readFileSync, writeFileSync } from "node:fs";
export function leerCSV(path: string | URL): Record<string, string>[] {
  const t = readFileSync(path, "utf8"); const rows: string[][] = []; let row: string[] = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; } else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...b] = rows; return b.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
}
export function escribirCSV(path: string | URL, rows: Record<string, unknown>[]) {
  const h = Object.keys(rows[0]); const esc = (s: unknown) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  writeFileSync(path, h.join(",") + "\n" + rows.map((r) => h.map((k) => esc(r[k])).join(",")).join("\n") + "\n");
}
export function claveDe(json: string) { return JSON.parse(json, (_, x) => (typeof x === "string" && /^\/.*\/i$/s.test(x) ? new RegExp(x.slice(1, -2), "i") : x)); }
