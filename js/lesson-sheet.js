// Builds the practice sheet for one lesson, at the same cells as the Excel workbook:
// headers in row 22 from column B, data from row 23, answer cells in column M (M23, M24, ...).
(function (root) {
  "use strict";
  const X = root.XL;
  const HEAD_ROW = 22, FIRST_ROW = 23, FIRST_COL = 2, ANSWER_COL = 13;
  const isDate = v => v && typeof v === "object" && "d" in v;

  function lessonSheet(L) {
    const s = new X.Sheet();
    L.headers.forEach((h, j) => s.set(HEAD_ROW, FIRST_COL + j, h, { literal: true }));
    L.data.forEach((row, i) => row.forEach((v, j) => {
      const cached = L.cached && L.cached[i] && L.cached[i][j];
      let fmt = L.fmts[String(j)] || (isDate(v) || isDate(cached) ? "dd-mmm-yyyy" : null);
      if (fmt && /%/.test(fmt) && typeof v === "number" && v >= 1 && !/%/.test(L.fmts[String(j)] || "")) fmt = null;
      s.set(FIRST_ROW + i, FIRST_COL + j, isDate(v) ? v.d : v, { fmt, literal: true });
    }));
    L.tasks.forEach((t, i) => {
      if (t.kind === "formula") s.set(FIRST_ROW + i, ANSWER_COL, null, { fmt: taskFmt(t), noSpill: true });
    });
    return s;
  }
  function taskFmt(t) { return t.fmt || (isDate(t.expect) ? "dd-mmm-yyyy" : null); }

  // Is the user's answer right? Same rule as the workbook: numbers to 4 decimals, text exactly.
  function grade(user, expect) {
    if (X.isErr(expect)) return { ok: false };
    if (user == null || user === "") return { ok: false, empty: true };
    if (X.isErr(user)) return { ok: false, msg: user.code };
    if (typeof expect === "number") {
      if (typeof user !== "number") return { ok: false, msg: "The answer should be a number." };
      return { ok: Math.abs(Math.round(user * 1e4) - Math.round(expect * 1e4)) <= 1 };
    }
    if (typeof expect === "string") {
      if (typeof user !== "string") return { ok: false, msg: "The answer should be text." };
      if (user === expect) return { ok: true };
      if (user.toLowerCase() === expect.toLowerCase()) return { ok: false, msg: "Almost! Check the capital and small letters." };
      if (user.trim() === expect.trim()) return { ok: false, msg: "Almost! There are extra spaces." };
      return { ok: false };
    }
    if (typeof expect === "boolean") {
      if (typeof user !== "boolean") return { ok: false, msg: "The answer should be TRUE or FALSE." };
      return { ok: user === expect };
    }
    return { ok: false };
  }
  // tasks where typing the plain answer is allowed (the question says so, or no formula is needed)
  const freeAnswer = t => /type the (number|name)/i.test(t.q) || !/[A-Z]\$?\d|[A-Z]\(/.test(t.sol || "");

  root.LessonSheet = { lessonSheet, grade, freeAnswer, taskFmt, HEAD_ROW, FIRST_ROW, FIRST_COL, ANSWER_COL };
})(typeof window !== "undefined" ? window : globalThis);
