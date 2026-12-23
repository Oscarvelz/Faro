/*
 * ESTILOS LLANOS (23 dic 2026).
 *
 * El navegador guarda cada regla en un cajón según la clase de su última pieza, y a cada elemento solo le prueba las de sus
 * cajones. Una regla que termina en `:is(.a, .b)` no cabe en ninguno: se la prueba a TODOS los elementos de la página. Faro
 * tenía cientos, y cada elemento nuevo pasaba por unas 500 reglas ajenas: más de la mitad de lo que tardaba en abrir una página.
 *
 * Al construir, `tema :is(.a, .b)` se escribe `tema .a, tema .b`. Es la misma regla: mismos elementos y mismo peso. Las hojas
 * de la casa no cambian. Donde haya algo que aquí no se sepa pesar, la regla se deja como está.
 */

/** Parte `s` en los `sep` que estén fuera de paréntesis, corchetes, comillas y escapes. */
function splitTop(s, sep) {
  const out = [];
  let depth = 0, from = 0, quote = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") { i++; continue; }
    if (quote) { if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (!depth && c === sep) { out.push(s.slice(from, i)); from = i + 1; }
  }
  out.push(s.slice(from));
  return out;
}

/** Índice donde empieza la última pieza (lo que va tras el último combinador). */
function lastCompound(s) {
  let depth = 0, quote = "", at = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") { i++; continue; }
    if (quote) { if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (!depth && /[\s>+~]/.test(c)) at = i + 1;
  }
  return at;
}

function closeOf(s, open) {
  let depth = 0, quote = "";
  for (let i = open; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") { i++; continue; }
    if (quote) { if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if ((c === ")" || c === "]") && !--depth) return i;
  }
  return -1;
}

const NAME = /^(?:[\w-]|[^\x00-\x7f]|\\(?:[0-9a-f]{1,6}\s?|[^\n]))+/i;
const heavier = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
const maxOf = (list) => list.reduce((m, w) => (heavier(w, m) > 0 ? w : m), [0, 0, 0]);

/** El peso [ids, clases, etiquetas] de un selector, o null si trae algo que aquí no se sabe pesar. */
export function weigh(sel) {
  const w = [0, 0, 0];
  let s = sel.trim();
  while (s) {
    const c = s[0];
    if (/[\s>+~*]/.test(c)) { s = s.slice(1); continue; }
    if (c === "[") { const e = closeOf(s, 0); if (e < 0) return null; w[1]++; s = s.slice(e + 1); continue; }
    const pre = c === "#" || c === "." ? c : s.startsWith("::") ? "::" : c === ":" ? ":" : "";
    const name = NAME.exec(s.slice(pre.length))?.[0];
    if (!name) return null;
    s = s.slice(pre.length + name.length);
    let args = null;
    if (pre[0] === ":" && s[0] === "(") { const e = closeOf(s, 0); if (e < 0) return null; args = s.slice(1, e); s = s.slice(e + 1); }
    if (pre === "#") w[0]++;
    else if (pre === ".") w[1]++;
    else if (pre === "") w[2]++;
    else if (pre === "::") { if (args !== null) return null; w[2]++; }
    else if (args === null) w[/^(before|after|first-line|first-letter)$/i.test(name) ? 2 : 1]++;
    else if (/^where$/i.test(name)) { /* no pesa */ }
    else if (/^(is|not|has)$/i.test(name)) {
      const inner = splitTop(args, ",").map(weigh);
      if (inner.includes(null)) return null;
      const m = maxOf(inner);
      for (let i = 0; i < 3; i++) w[i] += m[i];
    } else if (/^(nth-(last-)?(child|of-type)|lang|dir)$/i.test(name) && !/\bof\b/.test(args)) w[1]++;
    else return null;
  }
  return w;
}

const LIMIT = 80;

/** Un selector → los equivalentes sin `:is()` de varias opciones en su última pieza. */
export function flatten(sel) {
  const at = lastCompound(sel);
  const head = sel.slice(0, at), tail = sel.slice(at);
  // Con una clase, un id o un atributo a la vista la regla ya tiene cajón.
  let bare = "";
  for (let i = 0; i < tail.length; i++) { if (tail[i] === "(") { const e = closeOf(tail, i); if (e < 0) return [sel]; i = e; } else bare += tail[i]; }
  if (/[.#[&]/.test(bare)) return [sel];
  const m = /^(\*|[\w-]*)((?:::?[\w-]+(?!\())*?):(is|where)\(/i.exec(tail);
  if (!m) return [sel];
  const open = m[0].length - 1, close = closeOf(tail, open);
  if (close < 0) return [sel];
  const options = splitTop(tail.slice(open + 1, close), ",").map((o) => o.trim());
  if (options.length < 2 || options.length > LIMIT || options.some((o) => !o || /::|&/.test(o) || /^[>+~]/.test(o))) return [sel];
  const before = tail.slice(0, m[0].length - m[3].length - 2), after = tail.slice(close + 1);
  const where = m[3].toLowerCase() === "where";
  const weights = options.map(weigh);
  if (weights.includes(null)) return [sel];
  const top = maxOf(weights);
  const out = [];
  for (let i = 0; i < options.length; i++) {
    const o = options[i], w = weights[i];
    let pad = "";
    if (!where && heavier(w, top)) {
      // La lista entera pesa lo que su opción más pesada: a las demás se les suma lo que falta con un :not() que siempre se
      // cumple. Si a una le sobra por un lado y le falta por otro, entra sin peso propio (:where) y recibe el de la lista.
      const spare = w.some((n, k) => n > top[k]);
      const own = spare ? [0, 0, 0] : w;
      pad = ":not(#_)".repeat(top[0] - own[0]) + ":not(._)".repeat(top[1] - own[1]) + ":not(_)".repeat(top[2] - own[2]);
      if (spare) { out.push(`${head}${before}:where(${o})${pad}${after}`); continue; }
    }
    const single = lastCompound(o) === 0;
    const plain = !where && single && (!before || !/^[\w*]/.test(o));
    out.push(plain && !/^[\w*]/.test(o) ? `${head}${before}${o}${pad}${after}` : plain ? `${head}${o}${before}${pad}${after}` : `${head}${before}:${m[3]}(${o})${pad}${after}`);
  }
  const all = out.flatMap((s) => flatten(s));
  return all.length > LIMIT ? [sel] : all;
}

/** Reescribe las reglas de una hoja ya compilada. Los @keyframes y demás bloques que no llevan selectores no se tocan. */
export function cssLlano(css) {
  let out = "", from = 0, i = 0;
  const stack = [];
  const raw = () => stack.includes("raw");
  while (i < css.length) {
    const c = css[i];
    if (c === "\\") { i += 2; continue; }
    if (c === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2); const end = e < 0 ? css.length : e + 2; if (!css.slice(from, i).trim()) { out += css.slice(from, end); from = end; } i = end; continue; }
    if (c === '"' || c === "'") { for (i++; i < css.length && css[i] !== c; i++) if (css[i] === "\\") i++; i++; continue; }
    if (c === "(") { const e = closeOf(css, i); i = e < 0 ? css.length : e + 1; continue; }
    if (c === ";") { out += css.slice(from, i + 1); from = ++i; continue; }
    if (c === "}") { stack.pop(); out += css.slice(from, i + 1); from = ++i; continue; }
    if (c === "{") {
      const prelude = css.slice(from, i);
      const name = /^\s*@([\w-]+)/.exec(prelude)?.[1]?.toLowerCase();
      if (name) stack.push(/^(media|supports|layer|container)$/.test(name) ? "at" : "raw");
      else {
        if (!raw() && /:(is|where)\(/i.test(prelude) && !prelude.includes("/*")) {
          const lead = /^\s*/.exec(prelude)[0], end = /\s*$/.exec(prelude)[0];
          out += lead + splitTop(prelude.trim(), ",").flatMap((s) => flatten(s.trim())).join(", ") + end;
          from = i;
        }
        stack.push("rule");
      }
      out += css.slice(from, i + 1); from = ++i; continue;
    }
    i++;
  }
  return out + css.slice(from);
}

/** Para vite: corre después de compilar cada hoja y antes de juntarlas, así el nombre del archivo sigue a su contenido. */
export default function cssLlanoPlugin() {
  return {
    name: "faro-css-llano",
    apply: "build",
    transform(code, id) {
      if (!/\.css(\?|$)/.test(id) || /^\s*(import|export)\b/.test(code)) return null;
      return { code: cssLlano(code), map: null };
    },
  };
}
