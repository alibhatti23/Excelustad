// ExcelUstad formula engine: parses and calculates Excel formulas in the browser.
// Values: number | string | boolean | null (blank) | XErr | Arr (2-D) | Ref (cells) | Lambda.
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ value types
  class XErr { constructor(code) { this.code = code; } toString() { return this.code; } }
  const E = {
    DIV0: new XErr("#DIV/0!"), NA: new XErr("#N/A"), VALUE: new XErr("#VALUE!"), REF: new XErr("#REF!"),
    NAME: new XErr("#NAME?"), NUM: new XErr("#NUM!"), NULL: new XErr("#NULL!"), CALC: new XErr("#CALC!"),
    SPILL: new XErr("#SPILL!"), CIRC: new XErr("#CIRC!")
  };
  const ERR_BY_CODE = {}; Object.values(E).forEach(e => (ERR_BY_CODE[e.code] = e));
  class Arr { constructor(rows) { this.rows = rows; } get h() { return this.rows.length; } get w() { return this.rows[0] ? this.rows[0].length : 0; } }
  class Ref { constructor(sheet, r1, c1, r2, c2) { this.sheet = sheet; this.r1 = Math.min(r1, r2); this.c1 = Math.min(c1, c2); this.r2 = Math.max(r1, r2); this.c2 = Math.max(c1, c2); } get h() { return this.r2 - this.r1 + 1; } get w() { return this.c2 - this.c1 + 1; } }
  class Lambda { constructor(params, body, env) { this.params = params; this.body = body; this.env = env; } }
  const isErr = v => v instanceof XErr;
  const fail = e => { throw e; };

  // ------------------------------------------------------------------ addresses
  const colNum = s => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
  const colName = n => { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const addr = (r, c) => colName(c) + r;
  const parseAddr = a => { const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(a); return m ? { r: +m[2], c: colNum(m[1]) } : null; };

  // ------------------------------------------------------------------ tokenizer
  const ERR_RE = /^#(DIV\/0!|N\/A|VALUE!|REF!|NAME\?|NUM!|NULL!|CALC!|SPILL!)/i;
  function tokenize(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const ch = src[i], rest = src.slice(i);
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') {
        let s = ""; i++;
        for (;;) {
          if (i >= src.length) throw new SyntaxError("A text value is missing its closing \"");
          if (src[i] === '"') { if (src[i + 1] === '"') { s += '"'; i += 2; continue; } i++; break; }
          s += src[i++];
        }
        out.push({ t: "str", v: s }); continue;
      }
      let m;
      if ((m = ERR_RE.exec(rest))) { out.push({ t: "err", v: "#" + m[1].toUpperCase() }); i += m[0].length; continue; }
      if ((m = /^(\d+\.?\d*|\.\d+)(E[+-]?\d+)?/i.exec(rest))) {
        out.push({ t: "num", v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if ((m = /^(\$?[A-Za-z]{1,3}\$?\d+)(?![A-Za-z0-9_(.])/.exec(rest))) { out.push({ t: "ref", v: m[1] }); i += m[1].length; continue; }
      if ((m = /^(\$?[A-Za-z]{1,3}):(\$?[A-Za-z]{1,3})(?![A-Za-z0-9_(])/.exec(rest))) { out.push({ t: "col", a: m[1], b: m[2] }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_\\][A-Za-z0-9_.]*/.exec(rest))) {
        const w = m[0]; i += w.length;
        if (src[i] === "(") out.push({ t: "fn", v: w.toUpperCase().replace(/^_XLFN\./, "") });
        else if (/^(TRUE|FALSE)$/i.test(w)) out.push({ t: "bool", v: w.toUpperCase() === "TRUE" });
        else out.push({ t: "name", v: w.toUpperCase() });
        continue;
      }
      if ((m = /^(<=|>=|<>)/.exec(rest))) { out.push({ t: "op", v: m[1] }); i += 2; continue; }
      if ("+-*/^&=<>%(),:{};!".includes(ch)) { out.push({ t: "op", v: ch }); i++; continue; }
      throw new SyntaxError(`Excel does not understand "${ch}" here`);
    }
    return out;
  }

  // ------------------------------------------------------------------ parser (Pratt)
  const BIN = { "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1, "&": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 5 };
  function parse(src) {
    const toks = tokenize(src); let p = 0;
    const peek = () => toks[p], next = () => toks[p++];
    const isOp = (v) => toks[p] && toks[p].t === "op" && toks[p].v === v;
    const expect = (v) => { if (!isOp(v)) throw new SyntaxError(`Missing "${v}"`); p++; };
    function primary() {
      const t = next();
      if (!t) throw new SyntaxError("The formula ends too early");
      if (t.t === "num") return { t: "num", v: t.v };
      if (t.t === "str") return { t: "str", v: t.v };
      if (t.t === "bool") return { t: "bool", v: t.v };
      if (t.t === "err") return { t: "err", v: t.v };
      if (t.t === "col") return { t: "range", a: { t: "ref", ...refParts("$" + t.a.replace("$", "") + "1"), wholeCol: true }, b: { t: "ref", ...refParts("$" + t.b.replace("$", "") + "1048576"), wholeCol: true } };
      if (t.t === "ref") {
        const a = { t: "ref", ...refParts(t.v) };
        if (isOp(":")) { p++; const u = next(); if (!u || u.t !== "ref") throw new SyntaxError("A range needs two cells, like B23:B30"); return { t: "range", a, b: { t: "ref", ...refParts(u.v) } }; }
        return a;
      }
      if (t.t === "name") return { t: "name", v: t.v };
      if (t.t === "fn") {
        expect("("); const args = [];
        if (!isOp(")")) {
          for (;;) {
            if (isOp(",") || isOp(")")) args.push({ t: "missing" }); else args.push(expr(0));
            if (isOp(",")) { p++; continue; }
            break;
          }
        }
        expect(")");
        return { t: "fn", name: t.v, args };
      }
      if (t.t === "op" && t.v === "(") { const e = expr(0); expect(")"); return { t: "paren", e }; }
      if (t.t === "op" && t.v === "{") {
        const rows = [[]];
        for (;;) {
          let sign = 1; while (isOp("-") || isOp("+")) { if (next().v === "-") sign = -sign; }
          const u = next();
          if (!u) throw new SyntaxError("Missing }");
          if (u.t === "num") rows[rows.length - 1].push(sign * u.v); else if (u.t === "str" || u.t === "bool") rows[rows.length - 1].push(u.v);
          else throw new SyntaxError("An array constant can only hold numbers, text or TRUE/FALSE");
          if (isOp(",")) { p++; continue; } if (isOp(";")) { p++; rows.push([]); continue; }
          expect("}"); break;
        }
        return { t: "arr", rows };
      }
      if (t.t === "op" && (t.v === "-" || t.v === "+")) return { t: "un", op: t.v, e: expr(6) };
      throw new SyntaxError(`Unexpected "${t.v}"`);
    }
    function expr(minP) {
      let left = primary();
      for (;;) {
        const t = peek();
        if (!t) break;
        if (t.t === "op" && t.v === "%") { p++; left = { t: "pct", e: left }; continue; }
        if (t.t === "op" && t.v === "(" && (left.t === "paren" || left.t === "fn" || left.t === "name" || left.t === "call")) {
          p++; const args = []; if (!isOp(")")) { for (;;) { args.push(expr(0)); if (isOp(",")) { p++; continue; } break; } } expect(")");
          left = { t: "call", f: left, args }; continue;
        }
        if (t.t !== "op" || !(t.v in BIN)) break;
        const pr = BIN[t.v];
        if (pr < minP) break;
        p++;
        const right = expr(pr + 1); // Excel works left to right, even for ^
        left = { t: "bin", op: t.v, a: left, b: right };
      }
      return left;
    }
    if (!toks.length) throw new SyntaxError("The formula is empty");
    const ast = expr(0);
    if (p < toks.length) throw new SyntaxError(`Unexpected "${toks[p].v ?? toks[p].t}". Check the commas and brackets.`);
    return ast;
  }
  function refParts(s) { const m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/.exec(s); return { c: colNum(m[2]), r: +m[4], ac: !!m[1], ar: !!m[3] }; }

  // ------------------------------------------------------------------ coercion helpers
  const toArr = v => v instanceof Arr ? v : v instanceof Ref ? v.sheet.rangeArr(v) : new Arr([[v]]);
  function deref(v) {
    if (v instanceof Ref) { if (v.h === 1 && v.w === 1) return v.sheet.value(v.r1, v.c1); return v.sheet.rangeArr(v); }
    return v;
  }
  function scalar(v) { // a single value (1x1 arrays unwrap; bigger ones use the top-left value)
    v = deref(v);
    if (v instanceof Arr) v = v.rows[0][0];
    if (v instanceof Lambda) fail(E.CALC);
    return v;
  }
  function parseNumText(s) {
    let t = String(s).trim(); if (t === "") return null;
    let pct = false; if (t.endsWith("%")) { pct = true; t = t.slice(0, -1); }
    t = t.replace(/^(Rs\.?|\$)\s*/i, "");
    if (/^[+-]?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?(E[+-]?\d+)?$/i.test(t) && /\d/.test(t)) { const n = parseFloat(t.replace(/,/g, "")); return pct ? n / 100 : n; }
    const d = parseDateText(t); if (d != null) return d;
    return null;
  }
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  function parseDateText(t) {
    let m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) return serialOf(+m[1], +m[2], +m[3]);
    if ((m = /^(\d{1,2})[-\/ ]([A-Za-z]{3,9})[-\/ ](\d{2,4})$/.exec(t))) { const mo = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()); if (mo >= 0) return serialOf(fixYear(+m[3]), mo + 1, +m[1]); }
    if ((m = /^([A-Za-z]{3,9}) (\d{1,2}),? (\d{4})$/.exec(t))) { const mo = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()); if (mo >= 0) return serialOf(+m[3], mo + 1, +m[2]); }
    if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(t))) return serialOf(fixYear(+m[3]), +m[1], +m[2]); // m/d/yyyy like US Excel
    return null;
  }
  const fixYear = y => (y < 100 ? (y < 30 ? 2000 + y : 1900 + y) : y);
  function num(v) {
    v = scalar(v);
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (v == null) return 0;
    if (isErr(v)) fail(v);
    if (typeof v === "string") { const n = parseNumText(v); if (n == null) fail(E.VALUE); return n; }
    fail(E.VALUE);
  }
  function str(v) {
    v = scalar(v);
    if (v == null) return "";
    if (isErr(v)) fail(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "number") return generalNum(v);
    return String(v);
  }
  function bool(v) {
    v = scalar(v);
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    if (v == null) return false;
    if (isErr(v)) fail(v);
    if (typeof v === "string") { const u = v.toUpperCase(); if (u === "TRUE") return true; if (u === "FALSE") return false; }
    fail(E.VALUE);
  }
  const opt = (a, i, d) => (a[i] === undefined || a[i] === MISSING ? d : a[i]);
  const MISSING = Symbol("missing");
  function flat(v) { if (v instanceof Ref || v instanceof Arr) return toArr(v).rows.flat(); return [deref(v)]; }
  function nums(args, opts = {}) { // numbers for SUM / AVERAGE / MIN / MAX
    const out = [];
    for (const a of args) {
      if (a === MISSING) continue;
      if (a instanceof Ref || a instanceof Arr) {
        for (const x of toArr(a).rows.flat()) { if (isErr(x)) fail(x); if (typeof x === "number") out.push(x); else if (opts.boolsInRefs && typeof x === "boolean") out.push(x ? 1 : 0); }
      } else { const x = deref(a); if (isErr(x)) fail(x); if (x == null) continue; out.push(num(x)); }
    }
    return out;
  }

  // compare two scalars the Excel way: numbers < text < booleans; text ignores case
  const rank = v => (typeof v === "number" ? 0 : typeof v === "string" ? 1 : typeof v === "boolean" ? 2 : 0);
  function cmp(a, b) {
    if (a == null) a = typeof b === "string" ? "" : typeof b === "boolean" ? false : 0;
    if (b == null) b = typeof a === "string" ? "" : typeof a === "boolean" ? false : 0;
    const ra = rank(a), rb = rank(b); if (ra !== rb) return ra - rb;
    if (typeof a === "string") { const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
    if (typeof a === "boolean") return (a ? 1 : 0) - (b ? 1 : 0);
    const d = a - b; return Math.abs(d) < 1e-12 * Math.max(1, Math.abs(a), Math.abs(b)) ? 0 : d < 0 ? -1 : 1;
  }
  const wildRe = (pat) => new RegExp("^" + pat.replace(/~([*?~])|([*?])|([.+^${}()|[\]\\\/])/g, (m, lit, w, re) => lit ? "\\" + lit : w ? (w === "*" ? "[\\s\\S]*" : "[\\s\\S]") : "\\" + re) + "$", "i");
  function eqLookup(cell, v, wild) {
    if (typeof v === "string" && typeof cell === "string") return wild && /[*?~]/.test(v) ? wildRe(v).test(cell) : cell.toLowerCase() === v.toLowerCase();
    if (cell == null) return false;
    return rank(cell) === rank(v) && cmp(cell, v) === 0;
  }
  // criteria used by COUNTIF / SUMIF / ...IFS
  function criterion(c) {
    c = scalar(c);
    if (isErr(c)) return x => x === c;
    if (typeof c === "number" || typeof c === "boolean") return x => (typeof x === "string" ? parseNumText(x) === c : x === c || (typeof c === "number" && typeof x === "number" && cmp(x, c) === 0));
    let s = c == null ? "" : String(c), op = "=";
    const m = /^(<=|>=|<>|<|>|=)/.exec(s); if (m) { op = m[1]; s = s.slice(m[1].length); }
    const n = s === "" ? null : parseNumText(s);
    if (n != null) {
      return x => { if (typeof x !== "number") return op === "<>" ; const d = cmp(x, n); return op === "=" ? d === 0 : op === "<>" ? d !== 0 : op === "<" ? d < 0 : op === ">" ? d > 0 : op === "<=" ? d <= 0 : d >= 0; };
    }
    if (s === "") return op === "<>" ? x => x != null && x !== "" : x => x == null || x === "";
    if (op === "=" || op === "<>") { const re = wildRe(s); return x => { const ok = typeof x === "string" && re.test(x); return op === "=" ? ok : !ok; }; }
    return x => { if (typeof x !== "string") return false; const d = cmp(x, s); return op === "<" ? d < 0 : op === ">" ? d > 0 : op === "<=" ? d <= 0 : d >= 0; };
  }

  // ------------------------------------------------------------------ dates
  const DAY = 86400000, BASE = Date.UTC(1899, 11, 30);
  const serialOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - BASE) / DAY);
  const dateOf = s => new Date(BASE + Math.floor(s + 1e-9) * DAY);
  const ymd = s => { const d = dateOf(s); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
  const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const todaySerial = () => { const n = new Date(); return serialOf(n.getFullYear(), n.getMonth() + 1, n.getDate()); };

  // ------------------------------------------------------------------ number formatting
  function generalNum(n) {
    if (!isFinite(n)) return "#NUM!";
    if (Number.isInteger(n) && Math.abs(n) < 1e11) return String(n);
    const a = Math.abs(n);
    if (a !== 0 && (a >= 1e11 || a < 1e-9)) return n.toExponential(5).replace(/\.?0+e/, "E").replace("e", "E");
    const digits = Math.max(0, 10 - Math.max(1, Math.floor(Math.log10(a)) + 1));
    return String(+n.toFixed(digits));
  }
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function formatNumber(v, fmt) {
    if (fmt == null || fmt === "" || /^general$/i.test(fmt)) return generalNum(v);
    let secs = splitSections(fmt), sec = secs[0], neg = false;
    if (v < 0 && secs.length > 1) { sec = secs[1]; neg = true; } else if (v === 0 && secs.length > 2) sec = secs[2];
    const bare = sec.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, "");
    if (/[dyhs]|m/i.test(bare) && !/[0#?]/.test(bare)) return formatDate(v, sec);
    let n = neg ? Math.abs(v) : v;
    // literal parts and placeholders
    const lit = []; let core = "";
    for (let i = 0; i < sec.length; i++) {
      const ch = sec[i];
      if (ch === '"') { const j = sec.indexOf('"', i + 1); lit.push(sec.slice(i + 1, j < 0 ? undefined : j)); core += "\u0001"; i = j < 0 ? sec.length : j; continue; }
      if (ch === "\\") { lit.push(sec[i + 1] || ""); core += "\u0001"; i++; continue; }
      if (ch === "[") { const j = sec.indexOf("]", i); i = j < 0 ? sec.length : j; continue; }
      if (ch === "_" || ch === "*") { i++; continue; }
      core += ch;
    }
    if (core.includes("%")) n *= 100 * (core.match(/%/g).length);
    const m = /[0#?,.]+/.exec(core.replace(/\u0001/g, "\u0002"));
    let body = "";
    if (m) {
      const pat = m[0], dot = pat.indexOf(".");
      const ip = dot < 0 ? pat : pat.slice(0, dot), dp = dot < 0 ? "" : pat.slice(dot + 1).replace(/,/g, "");
      const grouping = /[0#?],[0#?]/.test(ip);
      const decs = dp.replace(/[^0#?]/g, "").length, minDec = (dp.match(/0/g) || []).length;
      let s = roundHalfUp(Math.abs(n), decs).toFixed(decs);
      let [i, d = ""] = s.split(".");
      if (decs > minDec) d = d.replace(new RegExp("0{1," + (decs - minDec) + "}$"), "");
      const minInt = (ip.match(/0/g) || []).length;
      if (i === "0" && minInt === 0) i = "";
      while (i.length < minInt) i = "0" + i;
      if (grouping) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      body = i + (d || (dp.includes("0") ? "" : "") ? "." + d : (dot >= 0 && /0/.test(dp) ? "." + d : ""));
      if (!d && dot >= 0 && !/0/.test(dp)) body = i + (pat.endsWith(".") ? "." : "");
      if (n < 0 && !neg) body = "-" + body;
      core = core.slice(0, m.index) + "\u0003" + core.slice(m.index + pat.length);
    } else if (n < 0 && !neg) core = "-" + core;
    let li = 0;
    return core.replace(/\u0001/g, () => lit[li++]).replace("\u0003", body);
  }
  function roundHalfUp(n, d) { const p = Math.pow(10, d); return Math.round(n * p * (1 + 2 * Number.EPSILON)) / p; }
  function splitSections(f) { const out = []; let cur = "", q = false; for (const ch of f) { if (ch === '"') q = !q; if (ch === ";" && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; }
  function formatDate(v, f) {
    const whole = Math.floor(v + 1e-9), frac = v - whole;
    const [y, mo, d] = ymd(whole), dow = dateOf(whole).getUTCDay();
    let secs = Math.round(frac * 86400); const hh = Math.floor(secs / 3600), mi = Math.floor((secs % 3600) / 60), ss = secs % 60;
    const ampm = /AM\/PM|A\/P/i.test(f);
    const toks = f.match(/"[^"]*"|\\.|yyyy|yy|mmmmm|mmmm|mmm|mm|m|dddd|ddd|dd|d|hh|h|ss|s|AM\/PM|A\/P|\[[^\]]*\]|./gi) || [];
    let out = "", lastH = false;
    toks.forEach((t, k) => {
      const lt = t.toLowerCase();
      if (t[0] === '"') return (out += t.slice(1, -1));
      if (t[0] === "\\") return (out += t[1]);
      if (t[0] === "[") return;
      if (lt === "yyyy") out += y; else if (lt === "yy") out += String(y).slice(-2);
      else if (lt === "mmmmm") out += MONTHN[mo - 1][0];
      else if (lt === "mmmm") out += MONTHN[mo - 1]; else if (lt === "mmm") out += MONTHN[mo - 1].slice(0, 3);
      else if (lt === "mm" || lt === "m") {
        const nextS = toks.slice(k + 1).find(x => /^[a-z]/i.test(x) && !/^"/.test(x));
        const isMin = lastH || (nextS && /^s/i.test(nextS));
        const val = isMin ? mi : mo; out += lt === "mm" ? String(val).padStart(2, "0") : val;
      }
      else if (lt === "dddd") out += DAYS[dow]; else if (lt === "ddd") out += DAYS[dow].slice(0, 3);
      else if (lt === "dd") out += String(d).padStart(2, "0"); else if (lt === "d") out += d;
      else if (lt === "hh" || lt === "h") { let H = ampm ? ((hh + 11) % 12) + 1 : hh; out += lt === "hh" ? String(H).padStart(2, "0") : H; lastH = true; return; }
      else if (lt === "ss") out += String(ss).padStart(2, "0"); else if (lt === "s") out += ss;
      else if (lt === "am/pm") out += hh < 12 ? "AM" : "PM"; else if (lt === "a/p") out += hh < 12 ? "A" : "P";
      else out += t;
      if (/^[a-z]/i.test(t)) lastH = false;
    });
    return out;
  }
  function display(v, fmt) {
    if (v instanceof Arr) v = v.rows[0][0];
    if (v == null) return "";
    if (isErr(v)) return v.code;
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "number") return formatNumber(v, fmt);
    if (v instanceof Lambda) return "#CALC!";
    return String(v);
  }

  // ------------------------------------------------------------------ element-wise maths
  function map2(a, b, f) {
    a = deref(a); b = deref(b);
    if (!(a instanceof Arr) && !(b instanceof Arr)) return safe(() => f(a, b));
    const A = toArr(a), B = toArr(b);
    const h = Math.max(A.h, B.h), w = Math.max(A.w, B.w);
    const pick = (X, i, j) => { const ii = X.h === 1 ? 0 : i, jj = X.w === 1 ? 0 : j; return ii < X.h && jj < X.w ? X.rows[ii][jj] : E.NA; };
    const rows = [];
    for (let i = 0; i < h; i++) { const r = []; for (let j = 0; j < w; j++) { const x = pick(A, i, j), y = pick(B, i, j); r.push(safe(() => f(x, y))); } rows.push(r); }
    return new Arr(rows);
  }
  function map1(a, f) {
    a = deref(a);
    if (!(a instanceof Arr)) return safe(() => f(a));
    return new Arr(a.rows.map(r => r.map(x => safe(() => f(x)))));
  }
  function safe(fn) { try { return fn(); } catch (e) { if (e instanceof XErr) return e; throw e; } }
  const finite = n => (isFinite(n) ? n : fail(E.NUM));
  const BINF = {
    "+": (a, b) => finite(num(a) + num(b)), "-": (a, b) => finite(num(a) - num(b)), "*": (a, b) => finite(num(a) * num(b)),
    "/": (a, b) => { const d = num(b), n = num(a); if (d === 0) fail(E.DIV0); return n / d; },
    "^": (a, b) => { const r = Math.pow(num(a), num(b)); if (!isFinite(r) || isNaN(r)) fail(E.NUM); return r; },
    "&": (a, b) => str(a) + str(b),
    "=": (a, b) => cmpE(a, b) === 0, "<>": (a, b) => cmpE(a, b) !== 0, "<": (a, b) => cmpE(a, b) < 0,
    ">": (a, b) => cmpE(a, b) > 0, "<=": (a, b) => cmpE(a, b) <= 0, ">=": (a, b) => cmpE(a, b) >= 0
  };
  const cmpE = (a, b) => { if (isErr(a)) fail(a); if (isErr(b)) fail(b); return cmp(a, b); };

  // ------------------------------------------------------------------ evaluator
  function evaluate(node, ctx) {
    switch (node.t) {
      case "num": case "str": case "bool": return node.v;
      case "err": return ERR_BY_CODE[node.v] || E.VALUE;
      case "missing": return MISSING;
      case "paren": return evaluate(node.e, ctx);
      case "ref": return new Ref(ctx.sheet, node.r, node.c, node.r, node.c);
      case "range": {
        const b = node.b, a = node.a;
        return new Ref(ctx.sheet, a.r, a.c, a.wholeCol ? Math.max(ctx.sheet.maxRow, 1) : b.r, b.c);
      }
      case "arr": return new Arr(node.rows.map(r => r.slice()));
      case "name": {
        for (let env = ctx.env; env; env = env.parent) if (Object.prototype.hasOwnProperty.call(env.vars, node.v)) return env.vars[node.v];
        return E.NAME;
      }
      case "un": { const v = evaluate(node.e, ctx); return node.op === "-" ? map1(v, x => -num(x)) : map1(v, x => (typeof x === "string" ? num(x) : x == null ? 0 : x)); }
      case "pct": return map1(evaluate(node.e, ctx), x => num(x) / 100);
      case "bin": {
        const a = evaluate(node.a, ctx), b = evaluate(node.b, ctx);
        return map2(a, b, (x, y) => { if (isErr(x)) fail(x); if (isErr(y)) fail(y); return BINF[node.op](x, y); });
      }
      case "call": {
        const f = deref(evaluate(node.f, ctx));
        if (!(f instanceof Lambda)) return isErr(f) ? f : E.VALUE;
        return callLambda(f, node.args.map(a => evaluate(a, ctx)), ctx);
      }
      case "fn": {
        const def = FN[node.name];
        if (!def) {
          // a LET name holding a LAMBDA can be called like a function
          for (let env = ctx.env; env; env = env.parent) if (env.vars[node.name] instanceof Lambda) return callLambda(env.vars[node.name], node.args.map(a => evaluate(a, ctx)), ctx);
          return E.NAME;
        }
        try {
          if (def.lazy) return def.f(node.args, ctx);
          const args = node.args.map(a => evaluate(a, ctx));
          if (def.min != null && args.length < def.min) return E.NA;
          return def.f(args, ctx);
        } catch (e) { if (e instanceof XErr) return e; throw e; }
      }
    }
    return E.VALUE;
  }
  function callLambda(l, args, ctx) {
    if (args.length !== l.params.length) return E.VALUE;
    const vars = {}; l.params.forEach((p, i) => (vars[p] = args[i]));
    return evaluate(l.body, { ...ctx, env: { vars, parent: l.env } });
  }

  // ------------------------------------------------------------------ functions
  const FN = {};
  const def = (names, f, o = {}) => names.split(" ").forEach(n => (FN[n] = { f, ...o }));
  const arrOut = rows => (rows.length === 1 && rows[0].length === 1 ? rows[0][0] : new Arr(rows));

  // maths and statistics
  def("SUM", a => nums(a).reduce((s, x) => s + x, 0));
  def("PRODUCT", a => nums(a).reduce((s, x) => s * x, 1));
  def("AVERAGE", a => { const n = nums(a); if (!n.length) fail(E.DIV0); return n.reduce((s, x) => s + x, 0) / n.length; });
  def("MIN", a => { const n = nums(a); return n.length ? Math.min(...n) : 0; });
  def("MAX", a => { const n = nums(a); return n.length ? Math.max(...n) : 0; });
  def("MEDIAN", a => { const n = nums(a).sort((x, y) => x - y); if (!n.length) fail(E.NUM); const m = n.length >> 1; return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2; });
  def("MODE MODE.SNGL", a => { const n = nums(a), c = new Map(); let best = null, bc = 1; n.forEach(x => { const k = (c.get(x) || 0) + 1; c.set(x, k); if (k > bc) { bc = k; best = x; } }); if (best == null) fail(E.NA); return best; });
  def("LARGE", a => { const n = nums([a[0]]).sort((x, y) => y - x), k = num(a[1]); if (k < 1 || k > n.length) fail(E.NUM); return n[Math.ceil(k) - 1]; }, { min: 2 });
  def("SMALL", a => { const n = nums([a[0]]).sort((x, y) => x - y), k = num(a[1]); if (k < 1 || k > n.length) fail(E.NUM); return n[Math.ceil(k) - 1]; }, { min: 2 });
  def("RANK RANK.EQ", a => { const x = num(a[0]), n = nums([a[1]]), asc = num(opt(a, 2, 0)) !== 0; if (!n.some(v => cmp(v, x) === 0)) fail(E.NA); return 1 + n.filter(v => (asc ? v < x : v > x)).length; }, { min: 2 });
  def("COUNT", a => { let c = 0; for (const x of a) { if (x === MISSING) continue; if (x instanceof Ref || x instanceof Arr) c += toArr(x).rows.flat().filter(v => typeof v === "number").length; else { const v = deref(x); if (typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && parseNumText(v) != null)) c++; } } return c; });
  def("COUNTA", a => { let c = 0; for (const x of a) { if (x === MISSING) continue; if (x instanceof Ref || x instanceof Arr) c += toArr(x).rows.flat().filter(v => v != null).length; else c++; } return c; });
  def("COUNTBLANK", a => flat(a[0]).filter(v => v == null || v === "").length, { min: 1 });
  def("ROUND", a => { const x = num(a[0]), d = Math.trunc(num(opt(a, 1, 0))); return Math.sign(x) * roundHalfUp(Math.abs(x), d); }, { min: 1 });
  def("ROUNDUP", a => { const x = num(a[0]), p = Math.pow(10, Math.trunc(num(opt(a, 1, 0)))); return Math.sign(x) * Math.ceil(+(Math.abs(x) * p).toPrecision(12)) / p; }, { min: 1 });
  def("ROUNDDOWN TRUNC", a => { const x = num(a[0]), p = Math.pow(10, Math.trunc(num(opt(a, 1, 0)))); return Math.sign(x) * Math.floor(+(Math.abs(x) * p).toPrecision(12)) / p; }, { min: 1 });
  def("INT", a => map1(a[0], x => Math.floor(num(x))), { min: 1 });
  def("ABS", a => map1(a[0], x => Math.abs(num(x))), { min: 1 });
  def("SQRT", a => map1(a[0], x => { const n = num(x); if (n < 0) fail(E.NUM); return Math.sqrt(n); }), { min: 1 });
  def("POWER", a => map2(a[0], a[1], (x, y) => BINF["^"](x, y)), { min: 2 });
  def("MOD", a => map2(a[0], a[1], (x, y) => { const n = num(x), d = num(y); if (d === 0) fail(E.DIV0); return n - d * Math.floor(n / d); }), { min: 2 });
  def("SIGN", a => Math.sign(num(a[0])), { min: 1 });
  def("PI", () => Math.PI);
  def("CEILING CEILING.MATH", a => { const x = num(a[0]), s = Math.abs(num(opt(a, 1, 1))) || 1; return Math.ceil(x / s - 1e-12) * s; }, { min: 1 });
  def("FLOOR FLOOR.MATH", a => { const x = num(a[0]), s = Math.abs(num(opt(a, 1, 1))) || 1; return Math.floor(x / s + 1e-12) * s; }, { min: 1 });
  def("MROUND", a => { const x = num(a[0]), m = num(a[1]); if (m === 0) return 0; return Math.sign(x) * roundHalfUp(Math.abs(x) / Math.abs(m), 0) * Math.abs(m); }, { min: 2 });
  def("RAND", () => Math.random());
  def("RANDBETWEEN", a => { const lo = Math.ceil(num(a[0])), hi = Math.floor(num(a[1])); return lo + Math.floor(Math.random() * (hi - lo + 1)); }, { min: 2 });
  def("SUMPRODUCT", a => {
    const arrs = a.map(x => toArr(deref(x) instanceof Arr || x instanceof Ref ? x : deref(x)));
    const h = arrs[0].h, w = arrs[0].w; if (arrs.some(x => x.h !== h || x.w !== w)) fail(E.VALUE);
    let s = 0;
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) { let p = 1; for (const X of arrs) { const v = X.rows[i][j]; if (isErr(v)) fail(v); p *= typeof v === "number" ? v : 0; } s += p; }
    return s;
  }, { min: 1 });
  def("SUBTOTAL", a => { const k = num(a[0]) % 100, f = { 1: "AVERAGE", 2: "COUNT", 3: "COUNTA", 4: "MAX", 5: "MIN", 6: "PRODUCT", 9: "SUM" }[k]; if (!f) fail(E.VALUE); return FN[f].f(a.slice(1)); }, { min: 2 });

  // conditional maths
  function ifsMask(pairs) { // [[range, crit], ...] -> list of matching indexes
    const first = toArr(pairs[0][0]), h = first.h, w = first.w, out = [];
    const tests = pairs.map(([r, c]) => { const A = toArr(r); if (A.h !== h || A.w !== w) fail(E.VALUE); return [A, criterion(c)]; });
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) if (tests.every(([A, t]) => t(A.rows[i][j]))) out.push([i, j]);
    return out;
  }
  const sameShape = (range, base) => { // SUMIF's sum_range starts at its top-left and takes the criteria range's size
    if (!(range instanceof Ref) || !(base instanceof Ref)) return toArr(range);
    return range.sheet.rangeArr(new Ref(range.sheet, range.r1, range.c1, range.r1 + base.h - 1, range.c1 + base.w - 1));
  };
  const perCrit = (crit, f) => { const c = deref(crit); return c instanceof Arr && (c.h > 1 || c.w > 1) ? new Arr(c.rows.map(r => r.map(x => safe(() => f(x))))) : f(crit); };
  def("COUNTIF", a => perCrit(a[1], c => ifsMask([[a[0], c]]).length), { min: 2 });
  def("COUNTIFS", a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]); return ifsMask(p).length; }, { min: 2 });
  def("SUMIF", a => perCrit(a[1], crit => { const S = a[2] !== undefined && a[2] !== MISSING ? sameShape(a[2], a[0]) : toArr(a[0]); return ifsMask([[a[0], crit]]).reduce((s, [i, j]) => { const v = S.rows[i] && S.rows[i][j]; if (isErr(v)) fail(v); return s + (typeof v === "number" ? v : 0); }, 0); }), { min: 2 });
  def("AVERAGEIF", a => { const S = a[2] !== undefined && a[2] !== MISSING ? sameShape(a[2], a[0]) : toArr(a[0]); const v = ifsMask([[a[0], a[1]]]).map(([i, j]) => S.rows[i][j]).filter(x => typeof x === "number"); if (!v.length) fail(E.DIV0); return v.reduce((s, x) => s + x, 0) / v.length; }, { min: 2 });
  const ifsAgg = (agg) => a => { const S = toArr(a[0]), p = []; for (let i = 1; i < a.length; i += 2) p.push([a[i], a[i + 1]]); const v = ifsMask(p).map(([i, j]) => S.rows[i][j]).filter(x => typeof x === "number"); return agg(v); };
  def("SUMIFS", ifsAgg(v => v.reduce((s, x) => s + x, 0)), { min: 3 });
  def("AVERAGEIFS", ifsAgg(v => { if (!v.length) fail(E.DIV0); return v.reduce((s, x) => s + x, 0) / v.length; }), { min: 3 });
  def("MAXIFS", ifsAgg(v => (v.length ? Math.max(...v) : 0)), { min: 3 });
  def("MINIFS", ifsAgg(v => (v.length ? Math.min(...v) : 0)), { min: 3 });

  // logic
  def("IF", (args, ctx) => {
    const c = deref(evaluate(args[0], ctx));
    const branch = (i, dflt) => (args[i] && args[i].t !== "missing" ? evaluate(args[i], ctx) : args[i] ? 0 : dflt);
    if (c instanceof Arr) { const T = branch(1, true), F = branch(2, false); return map2(map2(c, T, (x, t) => [x, t]), F, ([x, t], f) => { if (isErr(x)) fail(x); return bool(x) ? (t == null ? 0 : t) : (f == null ? 0 : f); }); }
    if (isErr(c)) return c;
    const v = bool(c) ? branch(1, true) : branch(2, false);
    return v instanceof Ref ? v : v;
  }, { lazy: true });
  def("IFS", (args, ctx) => { for (let i = 0; i + 1 < args.length; i += 2) { const c = scalar(evaluate(args[i], ctx)); if (isErr(c)) return c; if (bool(c)) return evaluate(args[i + 1], ctx); } return E.NA; }, { lazy: true });
  def("IFERROR", (args, ctx) => { const v = deref(evaluate(args[0], ctx)); if (v instanceof Arr) { const alt = evaluate(args[1], ctx); return map2(v, alt, (x, y) => (isErr(x) ? y : x)); } return isErr(v) ? evaluate(args[1], ctx) : v; }, { lazy: true });
  def("IFNA", (args, ctx) => { const v = deref(evaluate(args[0], ctx)); return v === E.NA ? evaluate(args[1], ctx) : v; }, { lazy: true });
  const logicVals = a => { const out = []; for (const x of a) { if (x === MISSING) continue; if (x instanceof Ref || x instanceof Arr) toArr(x).rows.flat().forEach(v => { if (isErr(v)) fail(v); if (typeof v === "boolean") out.push(v); else if (typeof v === "number") out.push(v !== 0); }); else out.push(bool(x)); } if (!out.length) fail(E.VALUE); return out; };
  def("AND", a => logicVals(a).every(Boolean));
  def("OR", a => logicVals(a).some(Boolean));
  def("XOR", a => logicVals(a).filter(Boolean).length % 2 === 1);
  def("NOT", a => map1(a[0], x => !bool(x)), { min: 1 });
  def("TRUE", () => true); def("FALSE", () => false);
  def("CHOOSE", (args, ctx) => { const i = Math.trunc(num(evaluate(args[0], ctx))); if (i < 1 || i >= args.length) return E.VALUE; return evaluate(args[i], ctx); }, { lazy: true });
  def("SWITCH", (args, ctx) => { const v = scalar(evaluate(args[0], ctx)); if (isErr(v)) return v; let i = 1; for (; i + 1 < args.length; i += 2) { const k = scalar(evaluate(args[i], ctx)); if (rank(k) === rank(v) && cmp(k, v) === 0) return evaluate(args[i + 1], ctx); } return i < args.length ? evaluate(args[i], ctx) : E.NA; }, { lazy: true });
  def("LET", (args, ctx) => {
    const env = { vars: {}, parent: ctx.env }, c2 = { ...ctx, env };
    for (let i = 0; i + 1 < args.length; i += 2) { if (args[i].t !== "name") return E.VALUE; env.vars[args[i].v] = evaluate(args[i + 1], c2); }
    return args.length % 2 ? evaluate(args[args.length - 1], c2) : E.VALUE;
  }, { lazy: true });
  def("LAMBDA", (args, ctx) => { const ps = args.slice(0, -1); if (ps.some(p => p.t !== "name")) return E.VALUE; return new Lambda(ps.map(p => p.v), args[args.length - 1], ctx.env); }, { lazy: true });

  // information
  def("ISBLANK", a => map1(a[0], x => x == null), { min: 1 });
  def("ISTEXT", a => map1(a[0], x => typeof x === "string"), { min: 1 });
  def("ISNONTEXT", a => map1(a[0], x => typeof x !== "string"), { min: 1 });
  def("ISNUMBER", a => map1(a[0], x => typeof x === "number"), { min: 1 });
  def("ISLOGICAL", a => map1(a[0], x => typeof x === "boolean"), { min: 1 });
  def("ISERROR", a => map1(a[0], x => isErr(x)), { min: 1 });
  def("ISERR", a => map1(a[0], x => isErr(x) && x !== E.NA), { min: 1 });
  def("ISNA", a => map1(a[0], x => x === E.NA), { min: 1 });
  def("ISEVEN", a => Math.trunc(num(a[0])) % 2 === 0, { min: 1 });
  def("ISODD", a => Math.abs(Math.trunc(num(a[0])) % 2) === 1, { min: 1 });
  def("NA", () => E.NA);
  def("ISFORMULA", a => { const r = a[0]; if (!(r instanceof Ref)) fail(E.VALUE); return r.sheet.isFormula(r.r1, r.c1); }, { min: 1 });
  def("FORMULATEXT", a => { const r = a[0]; if (!(r instanceof Ref)) fail(E.VALUE); const f = r.sheet.formulaText(r.r1, r.c1); return f == null ? E.NA : f; }, { min: 1 });
  def("ROW", (a, ctx) => (a[0] instanceof Ref ? a[0].r1 : ctx.row));
  def("COLUMN", (a, ctx) => (a[0] instanceof Ref ? a[0].c1 : ctx.col));
  def("ROWS", a => { const v = a[0] instanceof Ref ? a[0] : toArr(deref(a[0])); return v.h; }, { min: 1 });
  def("COLUMNS", a => { const v = a[0] instanceof Ref ? a[0] : toArr(deref(a[0])); return v.w; }, { min: 1 });
  def("N", a => { const v = scalar(a[0]); return typeof v === "number" ? v : v === true ? 1 : 0; }, { min: 1 });
  def("T", a => { const v = scalar(a[0]); return typeof v === "string" ? v : ""; }, { min: 1 });

  // text
  def("LEN", a => map1(a[0], x => str(x).length), { min: 1 });
  def("LEFT", a => map2(a[0], opt(a, 1, 1), (x, n) => { n = num(n); if (n < 0) fail(E.VALUE); return str(x).slice(0, n); }), { min: 1 });
  def("RIGHT", a => map2(a[0], opt(a, 1, 1), (x, n) => { n = num(n); if (n < 0) fail(E.VALUE); const s = str(x); return n ? s.slice(-n) : ""; }), { min: 1 });
  def("MID", a => { const s0 = a[1], n0 = a[2]; return map1(a[0], x => { const s = num(s0), n = num(n0); if (s < 1 || n < 0) fail(E.VALUE); return str(x).substr(s - 1, n); }); }, { min: 3 });
  def("UPPER", a => map1(a[0], x => str(x).toUpperCase()), { min: 1 });
  def("LOWER", a => map1(a[0], x => str(x).toLowerCase()), { min: 1 });
  def("PROPER", a => map1(a[0], x => str(x).toLowerCase().replace(/(^|[^A-Za-zÀ-ɏ])([a-zà-ɏ])/g, (m, p, c) => p + c.toUpperCase())), { min: 1 });
  def("TRIM", a => map1(a[0], x => str(x).replace(/ +/g, " ").trim()), { min: 1 });
  def("CLEAN", a => map1(a[0], x => str(x).replace(/[\x00-\x1F]/g, "")), { min: 1 });
  def("REPT", a => { const n = Math.trunc(num(a[1])); if (n < 0) fail(E.VALUE); return str(a[0]).repeat(n); }, { min: 2 });
  def("EXACT", a => map2(a[0], a[1], (x, y) => str(x) === str(y)), { min: 2 });
  def("CONCAT", a => a.filter(x => x !== MISSING).map(x => flat(x).map(v => { if (isErr(v)) fail(v); return str(v); }).join("")).join(""));
  def("CONCATENATE", a => a.map(x => str(x)).join(""));
  def("TEXTJOIN", a => { const d = str(a[0]), skip = bool(a[1]); const parts = []; a.slice(2).forEach(x => flat(x).forEach(v => { if (isErr(v)) fail(v); const s = str(v); if (!(skip && s === "")) parts.push(s); })); return parts.join(d); }, { min: 3 });
  def("FIND", a => map2(a[0], a[1], (f, w) => { const st = num(opt(a, 2, 1)), s = str(w), i = s.indexOf(str(f), st - 1); if (st < 1 || i < 0) fail(E.VALUE); return i + 1; }), { min: 2 });
  def("SEARCH", a => map2(a[0], a[1], (f, w) => {
    const st = num(opt(a, 2, 1)), s = str(w), pat = str(f);
    const re = new RegExp(pat.replace(/~([*?~])|([*?])|([.+^${}()|[\]\\\/])/g, (m, lit, wc, rx) => lit ? "\\" + lit : wc ? (wc === "*" ? "[\\s\\S]*?" : "[\\s\\S]") : "\\" + rx), "i");
    const m = re.exec(s.slice(st - 1)); if (st < 1 || !m) fail(E.VALUE); return m.index + st;
  }), { min: 2 });
  def("SUBSTITUTE", a => map1(a[0], x => {
    const s = str(x), o = str(a[1]), n = str(a[2]); if (!o) return s;
    if (a[3] === undefined || a[3] === MISSING) return s.split(o).join(n);
    const k = Math.trunc(num(a[3])); if (k < 1) fail(E.VALUE); let idx = -1;
    for (let i = 0; i < k; i++) { idx = s.indexOf(o, idx + 1); if (idx < 0) return s; }
    return s.slice(0, idx) + n + s.slice(idx + o.length);
  }), { min: 3 });
  def("REPLACE", a => { const s = str(a[0]), st = num(a[1]), n = num(a[2]); return s.slice(0, st - 1) + str(a[3]) + s.slice(st - 1 + n); }, { min: 4 });
  def("VALUE NUMBERVALUE", a => map1(a[0], x => { if (typeof x === "number") return x; const n = parseNumText(str(x)); if (n == null) fail(E.VALUE); return n; }), { min: 1 });
  def("TEXT", a => map2(a[0], a[1], (x, f) => { if (typeof x === "string" && parseNumText(x) == null) return x; return formatNumber(num(x), str(f)); }), { min: 2 });
  def("CHAR", a => String.fromCharCode(num(a[0])), { min: 1 });
  def("CODE", a => { const s = str(a[0]); if (!s) fail(E.VALUE); return s.charCodeAt(0); }, { min: 1 });
  def("UNICHAR", a => String.fromCodePoint(num(a[0])), { min: 1 });
  function nthDelim(s, d, inst, fromEnd) {
    if (inst === 0) fail(E.VALUE);
    if (d === "") return inst > 0 ? 0 : s.length;
    if (inst > 0) { let i = -1; for (let k = 0; k < inst; k++) { i = s.indexOf(d, i + 1 + (k ? d.length - 1 : 0)); if (i < 0) return -1; } return i; }
    let i = s.length + 1; for (let k = 0; k < -inst; k++) { i = s.lastIndexOf(d, i - 1 - (k ? 0 : 0) - (k ? 1 : 0)); if (i < 0) return -1; } return i;
  }
  def("TEXTBEFORE", a => map1(a[0], x => { const s = str(x), d = str(a[1]), inst = Math.trunc(num(opt(a, 2, 1))); const i = nthDelim(s, d, inst); if (i < 0) { const nf = opt(a, 5, undefined); if (nf !== undefined) return scalar(nf); fail(E.NA); } return s.slice(0, i); }), { min: 2 });
  def("TEXTAFTER", a => map1(a[0], x => { const s = str(x), d = str(a[1]), inst = Math.trunc(num(opt(a, 2, 1))); const i = nthDelim(s, d, inst); if (i < 0) { const nf = opt(a, 5, undefined); if (nf !== undefined) return scalar(nf); fail(E.NA); } return s.slice(i + d.length); }), { min: 2 });
  def("TEXTSPLIT", a => {
    const s = str(a[0]);
    const delims = v => (v === undefined || v === MISSING ? [] : flat(v).map(str).filter(Boolean));
    const cd = delims(a[1]), rd = delims(a[2]), skip = bool(opt(a, 3, false));
    const split = (t, ds) => { if (!ds.length) return [t]; const re = new RegExp(ds.map(d => d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")); let p = t.split(re); if (skip) p = p.filter(x => x !== ""); return p; };
    const rows = split(s, rd).map(r => split(r, cd));
    const w = Math.max(...rows.map(r => r.length));
    return arrOut(rows.map(r => { const x = r.slice(); while (x.length < w) x.push(opt(a, 5, undefined) === undefined ? E.NA : scalar(a[5])); return x; }));
  }, { min: 2 });

  // dates
  def("TODAY", () => todaySerial());
  def("NOW", () => { const n = new Date(); return todaySerial() + (n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds()) / 86400; });
  def("DATE", a => { const y = Math.trunc(num(a[0])), m = Math.trunc(num(a[1])), d = Math.trunc(num(a[2])); const s = serialOf(y < 1900 ? 1900 + y : y, m, d); if (s < 0) fail(E.NUM); return s; }, { min: 3 });
  def("YEAR", a => map1(a[0], x => ymd(num(x))[0]), { min: 1 });
  def("MONTH", a => map1(a[0], x => ymd(num(x))[1]), { min: 1 });
  def("DAY", a => map1(a[0], x => ymd(num(x))[2]), { min: 1 });
  def("HOUR", a => Math.floor(((num(a[0]) % 1) * 24) + 1e-9), { min: 1 });
  def("MINUTE", a => Math.floor(((num(a[0]) * 1440) % 60) + 1e-9), { min: 1 });
  def("SECOND", a => Math.round((num(a[0]) * 86400) % 60), { min: 1 });
  def("TIME", a => (num(a[0]) * 3600 + num(a[1]) * 60 + num(a[2])) / 86400 % 1, { min: 3 });
  def("DATEVALUE", a => { const n = parseDateText(str(a[0]).trim()); if (n == null) fail(E.VALUE); return n; }, { min: 1 });
  def("WEEKDAY", a => map1(a[0], x => { const d = dateOf(num(x)).getUTCDay(), t = num(opt(a, 1, 1)); if (t === 1) return d + 1; if (t === 2 || t === 11) return d === 0 ? 7 : d; if (t === 3) return (d + 6) % 7; fail(E.NUM); }), { min: 1 });
  def("WEEKNUM", a => { const s = Math.floor(num(a[0])), [y] = ymd(s), jan1 = serialOf(y, 1, 1), t = num(opt(a, 1, 1)); const off = t === 2 ? (dateOf(jan1).getUTCDay() + 6) % 7 : dateOf(jan1).getUTCDay(); return Math.floor((s - jan1 + off) / 7) + 1; }, { min: 1 });
  def("EDATE", a => { const [y, m, d] = ymd(num(a[0])), k = Math.trunc(num(a[1])); const t = new Date(Date.UTC(y, m - 1 + k, 1)); const yy = t.getUTCFullYear(), mm = t.getUTCMonth() + 1; return serialOf(yy, mm, Math.min(d, daysIn(yy, mm))); }, { min: 2 });
  def("EOMONTH", a => { const [y, m] = ymd(num(a[0])), k = Math.trunc(num(a[1])); return serialOf(y, m + k + 1, 0); }, { min: 2 });
  def("DAYS", a => Math.floor(num(a[0])) - Math.floor(num(a[1])), { min: 2 });
  def("DATEDIF", a => {
    const s = Math.floor(num(a[0])), e = Math.floor(num(a[1])), u = str(a[2]).toUpperCase(); if (s > e) fail(E.NUM);
    const [sy, sm, sd] = ymd(s), [ey, em, ed] = ymd(e);
    const months = (ey - sy) * 12 + (em - sm) - (ed < sd ? 1 : 0);
    if (u === "D") return e - s; if (u === "M") return months; if (u === "Y") return Math.floor(months / 12);
    if (u === "YM") return months % 12;
    if (u === "MD") { if (ed >= sd) return ed - sd; const pm = em === 1 ? 12 : em - 1, py = em === 1 ? ey - 1 : ey; return daysIn(py, pm) - sd + ed; }
    if (u === "YD") { let st = serialOf(ey, sm, sd); if (st > e) st = serialOf(ey - 1, sm, sd); return e - st; }
    fail(E.NUM);
  }, { min: 3 });
  const isWorkday = (s, hol) => { const d = dateOf(s).getUTCDay(); return d !== 0 && d !== 6 && !hol.has(s); };
  def("NETWORKDAYS", a => { let s = Math.floor(num(a[0])), e = Math.floor(num(a[1])), sign = 1; if (s > e) { [s, e] = [e, s]; sign = -1; } const hol = new Set(a[2] !== undefined && a[2] !== MISSING ? flat(a[2]).filter(x => typeof x === "number").map(Math.floor) : []); let c = 0; for (let d = s; d <= e; d++) if (isWorkday(d, hol)) c++; return sign * c; }, { min: 2 });
  def("WORKDAY", a => { let s = Math.floor(num(a[0])), n = Math.trunc(num(a[1])); const hol = new Set(a[2] !== undefined && a[2] !== MISSING ? flat(a[2]).filter(x => typeof x === "number").map(Math.floor) : []); const st = n < 0 ? -1 : 1; while (n !== 0) { s += st; if (isWorkday(s, hol)) n -= st; } return s; }, { min: 2 });
  def("YEARFRAC", a => Math.abs(num(a[1]) - num(a[0])) / 365, { min: 2 });

  // finance
  const pmtF = (r, n, pv, fv = 0, t = 0) => { if (n === 0) fail(E.NUM); if (r === 0) return -(pv + fv) / n; const f = Math.pow(1 + r, n); return -(r * (fv + pv * f)) / ((1 + r * t) * (f - 1)); };
  const fvF = (r, n, pmt, pv = 0, t = 0) => { if (r === 0) return -(pv + pmt * n); const f = Math.pow(1 + r, n); return -(pv * f + pmt * (1 + r * t) * (f - 1) / r); };
  const ipmtF = (r, per, n, pv, fv = 0, t = 0) => { if (per < 1 || per > n) fail(E.NUM); const p = pmtF(r, n, pv, fv, t); if (per === 1 && t === 1) return 0; let i = fvF(r, per - 1, p, pv, t) * r; if (t === 1) i /= 1 + r; return i; };
  def("PMT", a => pmtF(num(a[0]), num(a[1]), num(a[2]), num(opt(a, 3, 0)), num(opt(a, 4, 0))), { min: 3 });
  def("FV", a => fvF(num(a[0]), num(a[1]), num(a[2]), num(opt(a, 3, 0)), num(opt(a, 4, 0))), { min: 3 });
  def("PV", a => { const r = num(a[0]), n = num(a[1]), p = num(a[2]), fv = num(opt(a, 3, 0)), t = num(opt(a, 4, 0)); if (r === 0) return -(fv + p * n); const f = Math.pow(1 + r, n); return -(fv + p * (1 + r * t) * (f - 1) / r) / f; }, { min: 3 });
  def("IPMT", a => ipmtF(num(a[0]), num(a[1]), num(a[2]), num(a[3]), num(opt(a, 4, 0)), num(opt(a, 5, 0))), { min: 4 });
  def("PPMT", a => { const r = num(a[0]), per = num(a[1]), n = num(a[2]), pv = num(a[3]), fv = num(opt(a, 4, 0)), t = num(opt(a, 5, 0)); return pmtF(r, n, pv, fv, t) - ipmtF(r, per, n, pv, fv, t); }, { min: 4 });
  def("CUMIPMT", a => { const r = num(a[0]), n = num(a[1]), pv = num(a[2]), s = num(a[3]), e = num(a[4]), t = num(a[5]); if (s < 1 || e < s || e > n) fail(E.NUM); let sum = 0; for (let k = s; k <= e; k++) sum += ipmtF(r, k, n, pv, 0, t); return sum; }, { min: 6 });
  def("CUMPRINC", a => { const r = num(a[0]), n = num(a[1]), pv = num(a[2]), s = num(a[3]), e = num(a[4]), t = num(a[5]); let sum = 0; for (let k = s; k <= e; k++) sum += pmtF(r, n, pv, 0, t) - ipmtF(r, k, n, pv, 0, t); return sum; }, { min: 6 });
  def("NPER", a => { const r = num(a[0]), p = num(a[1]), pv = num(a[2]), fv = num(opt(a, 3, 0)), t = num(opt(a, 4, 0)); if (r === 0) return -(pv + fv) / p; return Math.log((p * (1 + r * t) - fv * r) / (p * (1 + r * t) + pv * r)) / Math.log(1 + r); }, { min: 3 });
  def("RATE", a => { const n = num(a[0]), p = num(a[1]), pv = num(a[2]), fv = num(opt(a, 3, 0)), t = num(opt(a, 4, 0)); let r = num(opt(a, 5, 0.1)); for (let i = 0; i < 100; i++) { const f = x => (x === 0 ? pv + p * n + fv : pv * Math.pow(1 + x, n) + p * (1 + x * t) * (Math.pow(1 + x, n) - 1) / x + fv); const y = f(r), d = (f(r + 1e-7) - y) / 1e-7; const r2 = r - y / d; if (!isFinite(r2)) fail(E.NUM); if (Math.abs(r2 - r) < 1e-10) return r2; r = r2; } fail(E.NUM); }, { min: 3 });
  def("NPV", a => { const r = num(a[0]); return nums(a.slice(1)).reduce((s, x, i) => s + x / Math.pow(1 + r, i + 1), 0); }, { min: 2 });

  // lookup
  const vec = v => { const A = toArr(v); return A.h === 1 ? A.rows[0] : A.rows.map(r => r[0]); };
  function findIdx(list, v, mode, wild = true) {
    if (mode === 0) return list.findIndex(x => eqLookup(x, v, wild));
    if (mode === 1) { let k = -1; for (let i = 0; i < list.length; i++) { const x = list[i]; if (x == null || isErr(x) || rank(x) !== rank(v)) continue; if (cmp(x, v) <= 0) k = i; else break; } return k; }
    let k = -1; for (let i = 0; i < list.length; i++) { const x = list[i]; if (x == null || rank(x) !== rank(v)) continue; if (cmp(x, v) >= 0) k = i; else break; } return k;
  }
  def("VLOOKUP", a => { const v = scalar(a[0]); if (isErr(v)) return v; const T = toArr(a[1]), c = Math.trunc(num(a[2])), approx = a[3] === undefined || a[3] === MISSING ? true : bool(a[3]); if (c < 1 || c > T.w) fail(E.REF); const i = findIdx(T.rows.map(r => r[0]), v, approx ? 1 : 0); if (i < 0) fail(E.NA); const out = T.rows[i][c - 1]; return out == null ? 0 : out; }, { min: 3 });
  def("HLOOKUP", a => { const v = scalar(a[0]); if (isErr(v)) return v; const T = toArr(a[1]), r = Math.trunc(num(a[2])), approx = a[3] === undefined || a[3] === MISSING ? true : bool(a[3]); if (r < 1 || r > T.h) fail(E.REF); const i = findIdx(T.rows[0], v, approx ? 1 : 0); if (i < 0) fail(E.NA); const out = T.rows[r - 1][i]; return out == null ? 0 : out; }, { min: 3 });
  def("MATCH", a => { const v = scalar(a[0]); if (isErr(v)) return v; const t = a[2] === undefined || a[2] === MISSING ? 1 : Math.sign(num(a[2])); const i = findIdx(vec(a[1]), v, t); if (i < 0) fail(E.NA); return i + 1; }, { min: 2 });
  def("XMATCH", a => { const v = scalar(a[0]), L = vec(a[1]), m = num(opt(a, 2, 0)), s = num(opt(a, 3, 1)); const i = xfind(L, v, m, s); if (i < 0) fail(E.NA); return i + 1; }, { min: 2 });
  function xfind(L, v, mode, search) {
    const order = search < 0 ? [...L.keys()].reverse() : [...L.keys()];
    for (const i of order) if (mode === 2 ? eqLookup(L[i], v, true) : eqLookup(L[i], v, false)) return i;
    if (mode === -1 || mode === 1) {
      let best = -1;
      for (const i of order) { const x = L[i]; if (x == null || rank(x) !== rank(v)) continue; const d = cmp(x, v); if (mode === -1 ? d < 0 : d > 0) { if (best < 0 || (mode === -1 ? cmp(x, L[best]) > 0 : cmp(x, L[best]) < 0)) best = i; } }
      return best;
    }
    return -1;
  }
  def("XLOOKUP", a => {
    const v = scalar(a[0]); if (isErr(v)) return v;
    const LA = toArr(a[1]), RA = toArr(a[2]), byRow = LA.h === 1 && LA.w > 1;
    const L = byRow ? LA.rows[0] : LA.rows.map(r => r[0]);
    const i = xfind(L, v, num(opt(a, 4, 0)), num(opt(a, 5, 1)));
    if (i < 0) { if (a[3] !== undefined && a[3] !== MISSING) return deref(a[3]); fail(E.NA); }
    if (byRow) return arrOut(RA.rows.map(r => [r[i] ?? 0]));
    const row = RA.rows[i]; if (!row) fail(E.REF);
    return arrOut([row.map(x => x ?? 0)]);
  }, { min: 3 });
  def("LOOKUP", a => {
    const v = scalar(a[0]); if (isErr(v)) return v;
    const L = vec(a[1]), R = a[2] !== undefined ? vec(a[2]) : L;
    let k = -1; L.forEach((x, i) => { if (x != null && !isErr(x) && rank(x) === rank(v) && cmp(x, v) <= 0) k = i; });
    if (k < 0) fail(E.NA); return R[k] ?? 0;
  }, { min: 2 });
  def("INDEX", a => {
    const src = a[0], r = Math.trunc(num(opt(a, 1, 0))), c = Math.trunc(num(opt(a, 2, 0)));
    const box = src instanceof Ref ? src : toArr(deref(src));
    let rr = r, cc = c;
    if (box.h === 1 && (a[2] === undefined || a[2] === MISSING)) { cc = r; rr = 1; }
    if (rr < 0 || cc < 0 || rr > box.h || cc > box.w) fail(E.REF);
    if (src instanceof Ref) {
      const r1 = rr ? src.r1 + rr - 1 : src.r1, r2 = rr ? r1 : src.r2, c1 = cc ? src.c1 + cc - 1 : src.c1, c2 = cc ? c1 : src.c2;
      return new Ref(src.sheet, r1, c1, r2, c2);
    }
    const rows = (rr ? [box.rows[rr - 1]] : box.rows).map(row => (cc ? [row[cc - 1]] : row));
    return arrOut(rows);
  }, { min: 2 });
  def("OFFSET", a => { const r = a[0]; if (!(r instanceof Ref)) fail(E.VALUE); const dr = num(a[1]), dc = num(a[2]), h = num(opt(a, 3, r.h)), w = num(opt(a, 4, r.w)); const r1 = r.r1 + dr, c1 = r.c1 + dc; if (r1 < 1 || c1 < 1 || h < 1 || w < 1) fail(E.REF); return new Ref(r.sheet, r1, c1, r1 + h - 1, c1 + w - 1); }, { min: 3 });
  def("TRANSPOSE", a => { const A = toArr(a[0]); return arrOut(A.rows[0].map((_, j) => A.rows.map(r => r[j]))); }, { min: 1 });

  // dynamic arrays
  const rowsOf = v => toArr(v).rows.map(r => r.map(x => x));
  def("SEQUENCE", a => { const h = Math.trunc(num(a[0])), w = Math.trunc(num(opt(a, 1, 1))), st = num(opt(a, 2, 1)), sp = num(opt(a, 3, 1)); if (h < 1 || w < 1) fail(E.CALC); const out = []; for (let i = 0; i < h; i++) { const r = []; for (let j = 0; j < w; j++) r.push(st + (i * w + j) * sp); out.push(r); } return arrOut(out); }, { min: 1 });
  def("RANDARRAY", a => { const h = Math.trunc(num(opt(a, 0, 1))), w = Math.trunc(num(opt(a, 1, 1))), lo = num(opt(a, 2, 0)), hi = num(opt(a, 3, 1)), whole = bool(opt(a, 4, false)); const out = []; for (let i = 0; i < h; i++) { const r = []; for (let j = 0; j < w; j++) r.push(whole ? lo + Math.floor(Math.random() * (hi - lo + 1)) : lo + Math.random() * (hi - lo)); out.push(r); } return arrOut(out); });
  const rowKey = r => r.map(x => (typeof x === "string" ? "s" + x.toLowerCase() : typeof x + String(x))).join("\u0001");
  def("UNIQUE", a => { let rows = rowsOf(a[0]); const byCol = bool(opt(a, 1, false)), once = bool(opt(a, 2, false)); if (byCol) rows = rows[0].map((_, j) => rows.map(r => r[j])); const cnt = new Map(); rows.forEach(r => cnt.set(rowKey(r), (cnt.get(rowKey(r)) || 0) + 1)); const seen = new Set(); let out = rows.filter(r => { const k = rowKey(r); if (seen.has(k)) return false; seen.add(k); return !once || cnt.get(k) === 1; }); if (!out.length) fail(E.CALC); out = out.map(r => r.map(x => x ?? 0)); if (byCol) out = out[0].map((_, j) => out.map(r => r[j])); return arrOut(out); }, { min: 1 });
  const sortCmp = (x, y) => { if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return cmp(x, y); };
  def("SORT", a => { const rows = rowsOf(a[0]), k = Math.trunc(num(opt(a, 1, 1))) - 1, o = num(opt(a, 2, 1)); if (k < 0 || k >= (rows[0] || []).length) fail(E.VALUE); return arrOut(rows.slice().sort((p, q) => sortCmp(p[k], q[k]) * (o < 0 ? -1 : 1)).map(r => r.map(x => x ?? 0))); }, { min: 1 });
  def("SORTBY", a => { const rows = rowsOf(a[0]); const keys = []; for (let i = 1; i < a.length; i += 2) keys.push([vec(a[i]), num(opt(a, i + 1, 1))]); if (keys.some(([k]) => k.length !== rows.length)) fail(E.VALUE); const idx = rows.map((_, i) => i); idx.sort((p, q) => { for (const [k, o] of keys) { const d = sortCmp(k[p], k[q]); if (d) return o < 0 ? -d : d; } return p - q; }); return arrOut(idx.map(i => rows[i].map(x => x ?? 0))); }, { min: 2 });
  def("FILTER", a => { const rows = rowsOf(a[0]), inc = vec(a[1]); if (inc.length !== rows.length) fail(E.VALUE); const out = rows.filter((_, i) => { const v = inc[i]; if (isErr(v)) fail(v); return bool(v); }); if (!out.length) { if (a[2] !== undefined && a[2] !== MISSING) return deref(a[2]); fail(E.CALC); } return arrOut(out.map(r => r.map(x => x ?? 0))); }, { min: 2 });
  def("VSTACK", a => { const parts = a.map(rowsOf), w = Math.max(...parts.map(p => p[0].length)); return arrOut(parts.flat().map(r => { const x = r.map(v => v ?? 0); while (x.length < w) x.push(E.NA); return x; })); }, { min: 1 });
  def("HSTACK", a => { const parts = a.map(rowsOf), h = Math.max(...parts.map(p => p.length)); const out = []; for (let i = 0; i < h; i++) out.push(parts.flatMap(p => (p[i] ? p[i].map(v => v ?? 0) : p[0].map(() => E.NA)))); return arrOut(out); }, { min: 1 });
  const pickIdx = (n, list) => list.map(k => { k = Math.trunc(num(k)); const i = k < 0 ? n + k : k - 1; if (k === 0 || i < 0 || i >= n) fail(E.VALUE); return i; });
  def("CHOOSEROWS", a => { const rows = rowsOf(a[0]); return arrOut(pickIdx(rows.length, a.slice(1).flatMap(flat)).map(i => rows[i].map(x => x ?? 0))); }, { min: 2 });
  def("CHOOSECOLS", a => { const rows = rowsOf(a[0]), idx = pickIdx(rows[0].length, a.slice(1).flatMap(flat)); return arrOut(rows.map(r => idx.map(i => r[i] ?? 0))); }, { min: 2 });
  const keepFlat = (vals, ig) => vals.filter(x => !((ig === 1 || ig === 3) && x == null) && !((ig === 2 || ig === 3) && isErr(x))).map(x => x ?? 0);
  def("TOCOL", a => { const rows = rowsOf(a[0]), ig = num(opt(a, 1, 0)), byCol = bool(opt(a, 2, false)); const vals = byCol ? rows[0].flatMap((_, j) => rows.map(r => r[j])) : rows.flat(); return arrOut(keepFlat(vals, ig).map(x => [x])); }, { min: 1 });
  def("TOROW", a => { const rows = rowsOf(a[0]), ig = num(opt(a, 1, 0)), byCol = bool(opt(a, 2, false)); const vals = byCol ? rows[0].flatMap((_, j) => rows.map(r => r[j])) : rows.flat(); return arrOut([keepFlat(vals, ig)]); }, { min: 1 });
  def("TAKE", a => { let rows = rowsOf(a[0]); const r = opt(a, 1, undefined), c = opt(a, 2, undefined); if (r !== undefined) { const n = Math.trunc(num(r)); rows = n >= 0 ? rows.slice(0, n) : rows.slice(n); } if (c !== undefined) { const n = Math.trunc(num(c)); rows = rows.map(x => (n >= 0 ? x.slice(0, n) : x.slice(n))); } if (!rows.length || !rows[0].length) fail(E.CALC); return arrOut(rows.map(x => x.map(v => v ?? 0))); }, { min: 2 });
  def("DROP", a => { let rows = rowsOf(a[0]); const r = opt(a, 1, undefined), c = opt(a, 2, undefined); if (r !== undefined) { const n = Math.trunc(num(r)); rows = n >= 0 ? rows.slice(n) : rows.slice(0, n); } if (c !== undefined) { const n = Math.trunc(num(c)); rows = rows.map(x => (n >= 0 ? x.slice(n) : x.slice(0, n))); } if (!rows.length || !rows[0].length) fail(E.CALC); return arrOut(rows.map(x => x.map(v => v ?? 0))); }, { min: 2 });
  def("BYROW", a => { const rows = rowsOf(a[0]), f = a[1]; if (!(f instanceof Lambda)) fail(E.VALUE); return arrOut(rows.map(r => [scalar(callLambda(f, [new Arr([r])], {}))])); }, { min: 2 });
  def("MAP", a => { const f = a[a.length - 1]; if (!(f instanceof Lambda)) fail(E.VALUE); const A = rowsOf(a[0]); return arrOut(A.map((r, i) => r.map((x, j) => scalar(callLambda(f, a.slice(0, -1).map(v => rowsOf(v)[i][j]), {}))))); }, { min: 2 });

  // ------------------------------------------------------------------ sheet
  const DATE_FN = /^(DATE|TODAY|NOW|EDATE|EOMONTH|WORKDAY|DATEVALUE)$/;
  class Sheet {
    constructor() { this.cells = new Map(); this.gen = 0; this.maxRow = 0; this.maxCol = 0; this.spill = new Map(); }
    key(r, c) { return r * 100000 + c; }
    cell(r, c) { return this.cells.get(this.key(r, c)); }
    set(r, c, input, opts = {}) {
      const k = this.key(r, c);
      const old = this.cells.get(k) || {};
      if (input == null || input === "") { if (old.fmt || opts.fmt) this.cells.set(k, { fmt: opts.fmt ?? old.fmt, noSpill: opts.noSpill ?? old.noSpill }); else this.cells.delete(k); this.dirty(); return; }
      const c0 = { raw: input, fmt: opts.fmt !== undefined ? opts.fmt : old.fmt, noSpill: opts.noSpill ?? old.noSpill };
      if (typeof input === "string" && input.startsWith("=") && input.length > 1) {
        try { c0.ast = parse(input.slice(1)); } catch (e) { c0.parseError = e.message; }
        if (c0.ast && c0.fmt == null && c0.ast.t === "fn" && DATE_FN.test(c0.ast.name)) c0.autoFmt = "dd-mmm-yyyy";
      } else if (typeof input === "string" && opts.literal) {
        c0.lit = input;
      } else if (typeof input === "string") {
        const n = /^[+-]?\d/.test(input.trim()) || /^[.\d]/.test(input.trim()) ? parseNumText(input) : null;
        const u = input.trim().toUpperCase();
        c0.lit = n != null ? n : u === "TRUE" ? true : u === "FALSE" ? false : ERR_BY_CODE[u] || input;
        if (n != null && /%$/.test(input.trim()) && c0.fmt == null) c0.autoFmt = "0%";
        if (n != null && parseDateText(input.trim()) != null && c0.fmt == null) c0.autoFmt = "dd-mmm-yyyy";
      } else c0.lit = input;
      this.cells.set(k, c0);
      this.maxRow = Math.max(this.maxRow, r); this.maxCol = Math.max(this.maxCol, c);
      this.dirty();
    }
    dirty() { this.gen++; this.spill.clear(); this.spilled = false; }
    raw(r, c) { const x = this.cell(r, c); return x ? x.raw : null; }
    fmt(r, c) { const x = this.cell(r, c); if (x && (x.fmt != null || x.autoFmt)) return x.fmt ?? x.autoFmt; const s = this.spill.get(this.key(r, c)); if (s) { const o = this.cell(s.r, s.c); return o && (o.fmt ?? o.autoFmt); } return null; }
    isFormula(r, c) { const x = this.cell(r, c); return !!(x && x.raw && typeof x.raw === "string" && x.raw.startsWith("=")); }
    formulaText(r, c) { return this.isFormula(r, c) ? this.cell(r, c).raw : null; }
    calc(r, c) { // full value of a formula cell (may be an array)
      const x = this.cell(r, c); if (!x || !x.ast && !x.parseError) return x ? x.lit ?? null : null;
      if (x.parseError) return E.NAME;
      if (x.gen === this.gen) return x.v;
      if (x.busy) return E.CIRC;
      x.busy = true;
      let v;
      try { v = evaluate(x.ast, { sheet: this, row: r, col: c, env: null }); }
      catch (e) { if (e instanceof XErr) v = e; else if (e instanceof RangeError) v = E.CIRC; else throw e; }
      finally { x.busy = false; }
      if (v === MISSING) v = 0;
      if (v instanceof Ref) v = v.h === 1 && v.w === 1 ? this.value(v.r1, v.c1) ?? 0 : this.rangeArr(v);
      if (v instanceof Lambda) v = E.CALC;
      if (v instanceof Arr) v = v.h === 1 && v.w === 1 ? v.rows[0][0] ?? 0 : new Arr(v.rows.map(rw => rw.map(z => z ?? 0)));
      if (v == null) v = 0;
      if (v instanceof Arr && !x.noSpill) {
        let clash = false;
        for (let i = 0; i < v.h && !clash; i++) for (let j = 0; j < v.w; j++) { if (!i && !j) continue; const k = this.key(r + i, c + j), o = this.cells.get(k); if ((o && o.raw != null) || (this.spill.has(k) && this.spill.get(k).owner !== this.key(r, c))) { clash = true; break; } }
        if (clash) v = E.SPILL;
        else for (let i = 0; i < v.h; i++) for (let j = 0; j < v.w; j++) if (i || j) this.spill.set(this.key(r + i, c + j), { owner: this.key(r, c), r, c, v: v.rows[i][j] });
      }
      x.v = v; x.gen = this.gen;
      return v;
    }
    value(r, c) { // the single value shown in a cell
      const x = this.cell(r, c);
      if (x && x.raw != null) { const v = this.calc(r, c); return v instanceof Arr ? v.rows[0][0] : v; }
      this.ensureSpills(r, c);
      const s = this.spill.get(this.key(r, c));
      return s ? s.v : null;
    }
    ensureSpills(r, c) { // formulas above / left may spill into this blank cell
      for (const [k, x] of this.cells) { if (!x.ast) continue; const rr = Math.floor(k / 100000), cc = k % 100000; if (rr <= r && cc <= c && x.gen !== this.gen && !x.busy) this.calc(rr, cc); }
    }
    rangeArr(ref) {
      const rows = [];
      for (let r = ref.r1; r <= ref.r2; r++) { const row = []; for (let c = ref.c1; c <= ref.c2; c++) row.push(this.value(r, c)); rows.push(row); }
      return new Arr(rows);
    }
    recalc() { this.dirty(); for (const [k, x] of this.cells) if (x.ast) this.calc(Math.floor(k / 100000), k % 100000); }
    evalFormula(src, r = 9999, c = 1) { // run a formula without storing it
      let ast; try { ast = parse(src.replace(/^=/, "")); } catch (e) { return E.NAME; }
      try { let v = evaluate(ast, { sheet: this, row: r, col: c, env: null }); v = deref(v); return v instanceof Arr ? v.rows[0][0] ?? 0 : v ?? 0; }
      catch (e) { if (e instanceof XErr) return e; throw e; }
    }
    show(r, c) { return display(this.value(r, c), this.fmt(r, c)); }
  }

  // move relative references when a formula is copied (Fill down / sort)
  function shiftFormula(f, dr, dc) {
    if (typeof f !== "string" || !f.startsWith("=")) return f;
    return f.replace(/("(?:[^"]|"")*")|(?<![A-Za-z0-9_.])(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_(])/g, (m, s, ac, col, ar, row) => {
      if (s) return s;
      const c = ac ? colNum(col) : colNum(col) + dc, r = ar ? +row : +row + dr;
      if (c < 1 || r < 1) return "#REF!";
      return ac + colName(c) + ar + r;
    });
  }
  // does the formula use at least one cell or function (not just a typed answer)?
  function formulaUses(src) {
    const out = { refs: false, fns: false };
    const walk = n => {
      if (!n || typeof n !== "object") return;
      if (n.t === "ref" || n.t === "range") out.refs = true;
      if (n.t === "fn" || n.t === "call") out.fns = true;
      ["e", "a", "b", "f"].forEach(k => n[k] && n[k].t && walk(n[k]));
      (n.args || []).forEach(walk);
    };
    try { walk(parse(src.replace(/^=/, ""))); } catch (e) { out.refs = out.fns = true; }
    return out;
  }
  function checkSyntax(src) { try { parse(src.replace(/^=/, "")); return null; } catch (e) { return e.message; } }

  root.XL = { parse, tokenize, Sheet, XErr, E, Arr, Ref, display, formatNumber, generalNum, serialOf, ymd, addr, colName, colNum, parseAddr, shiftFormula, formulaUses, checkSyntax, FN, cmp, isErr };
})(typeof window !== "undefined" ? window : globalThis);
