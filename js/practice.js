// ExcelUstad practice page: the lesson, a live sheet, and self-checking tasks.
(function () {
  "use strict";
  const X = window.XL, LS = window.LessonSheet;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ------------------------------------------------------------ which lesson
  const ALL = window.LESSONS.flatMap(b => b.lessons.map((l, i) => ({ ...l, book: b, num: i + 1, of: b.lessons.length })));
  const want = new URLSearchParams(location.search).get("l");
  let at = ALL.findIndex(l => l.id === want); if (at < 0) at = 0;
  const L = ALL[at];
  const { FIRST_ROW, FIRST_COL, HEAD_ROW, ANSWER_COL } = LS;
  const DATA_END = FIRST_ROW + L.data.length - 1;
  const DATA_COL_END = FIRST_COL + L.headers.length - 1;
  const ROW_END = DATA_END + 3, COL_END = Math.max(DATA_COL_END + 2, 6);

  // ------------------------------------------------------------ progress (saved on this device only)
  const KEY = "eu-progress";
  const loadAll = () => { try { return JSON.parse(store.get(KEY) || "{}"); } catch (e) { return {}; } };
  const prog = Object.assign({ best: [], ans: {}, shown: [] }, loadAll()[L.id] || {});
  const saveProg = () => { const all = loadAll(); all[L.id] = prog; store.set(KEY, JSON.stringify(all)); };

  // ------------------------------------------------------------ page text
  document.title = `${L.title.replace(/^\d+\.\s*/, "")} · Practice · ExcelUstad`;
  $("crumb").textContent = L.book.title.replace(/^\D+/, "");
  $("kick").textContent = `${L.book.title.replace(/^\S+\s/, "")} · Lesson ${L.num} of ${L.of} · ${L.level}`;
  $("title").textContent = L.title;
  const link = i => (i >= 0 && i < ALL.length ? `practice.html?l=${ALL[i].id}` : "course.html");
  $("prev").href = link(at - 1); if (at === 0) $("prev").classList.add("off");
  $("next").href = $("next2").href = link(at + 1);
  if (at === ALL.length - 1) { $("next").textContent = "Finish ✓"; $("next2").textContent = "Back to all lessons ✓"; }

  (function learn() {
    let h = `<div><h3>What is it?</h3><p>${esc(L.what)}</p><p class="urdu">Asaan alfaaz mein: ${esc(L.urdu)}</p>
      <h3 style="margin-top:14px">Syntax / where to find it</h3><code class="syn">${esc(L.syntax)}</code></div><div>`;
    if (L.args.length) h += `<h3>Arguments</h3><div class="args">${L.args.map(a => Array.isArray(a) ? `<b>${esc(a[0])}</b><span>${esc(a[1])}</span>` : `<span></span><span>${esc(a)}</span>`).join("")}</div>`;
    else if (L.steps.length) h += `<h3>Step by step</h3><ul>${L.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`;
    if (L.example) {
      const [desc, fx, res, fmt] = L.example;
      const shown = res && typeof res === "object" && "d" in res ? X.display(res.d, fmt || "dd-mmm-yyyy") : X.display(res, fmt);
      h += `<div class="example"><div>${esc(desc)}</div><div class="fx">${esc(fx)}</div><div>Result: <span class="exres">${esc(shown)}</span></div></div>`;
    }
    $("learnBody").innerHTML = h + "</div>";
    if (L.tips.length) $("tipsBox").innerHTML = `<h2 class="sechead">Tips &amp; common mistakes</h2><div class="box"><ul>${L.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
    if (prog.best.some(Boolean)) $("learn").open = false;
  })();

  // ------------------------------------------------------------ the sheet
  let sheet = LS.lessonSheet(L);
  Object.entries(prog.ans).forEach(([i, v]) => setAnswer(+i, v, false));
  let sel = { r: FIRST_ROW, c: FIRST_COL };
  let filter = null;
  const undo = [];
  const inGrid = (r, c) => r >= HEAD_ROW && r <= ROW_END && c >= 1 && c <= COL_END;

  function buildGrid() {
    let h = `<thead><tr><th class="corner"></th>`;
    for (let c = 1; c <= COL_END; c++) h += `<th data-col="${c}" style="width:${c === 1 ? 26 : c > DATA_COL_END ? 96 : 116}px">${X.colName(c)}</th>`;
    h += `</tr></thead><tbody>`;
    for (let r = HEAD_ROW; r <= ROW_END; r++) {
      h += `<tr data-row="${r}"${(r - FIRST_ROW) % 2 === 1 ? ' class="alt"' : ""}><th data-row="${r}">${r}</th>`;
      for (let c = 1; c <= COL_END; c++) h += `<td data-r="${r}" data-c="${c}"></td>`;
      h += `</tr>`;
    }
    $("grid").innerHTML = h + `</tbody>`;
  }
  const td = (r, c) => $("grid").querySelector(`td[data-r="${r}"][data-c="${c}"]`);

  function render() {
    for (let r = HEAD_ROW; r <= ROW_END; r++) for (let c = 1; c <= COL_END; c++) {
      const el = td(r, c), x = sheet.cell(r, c), v = sheet.value(r, c);
      el.textContent = X.display(v, sheet.fmt(r, c));
      el.className = "";
      if (r === HEAD_ROW && c >= FIRST_COL && c <= DATA_COL_END) el.classList.add("head");
      else if (typeof v === "number") el.classList.add("num");
      else if (typeof v === "boolean") el.classList.add("bool");
      else if (X.isErr(v)) el.classList.add("err");
      if (sheet.isFormula(r, c)) el.classList.add("fx");
      else if (!(x && x.raw != null) && v != null) el.classList.add("spill");
      el.title = el.textContent.length > 14 ? el.textContent : "";
    }
    $("grid").querySelectorAll("tr[data-row]").forEach(tr => {
      const r = +tr.dataset.row;
      tr.classList.toggle("hidden", !!filter && r >= FIRST_ROW && r <= DATA_END && !passes(r));
    });
    paintSel(); status();
  }
  function paintSel() {
    $("grid").querySelectorAll(".sel, th.on").forEach(e => e.classList.remove("sel", "on"));
    const el = td(sel.r, sel.c); if (el) el.classList.add("sel");
    $("grid").querySelector(`thead th[data-col="${sel.c}"]`)?.classList.add("on");
    $("grid").querySelector(`tbody th[data-row="${sel.r}"]`)?.classList.add("on");
    $("nameBox").textContent = X.addr(sel.r, sel.c);
    if (document.activeElement !== $("fbar")) $("fbar").value = barText(sel.r, sel.c);
  }
  function barText(r, c) {
    const x = sheet.cell(r, c); if (!x || x.raw == null) return "";
    if (typeof x.raw === "number" && /[dmy]/.test(sheet.fmt(r, c) || "")) return X.display(x.raw, "dd-mmm-yyyy");
    return String(x.raw);
  }
  function status() {
    const rows = [...Array(DATA_END - FIRST_ROW + 1).keys()].map(i => FIRST_ROW + i);
    const vis = rows.filter(r => !filter || passes(r)).length;
    $("sbarR").innerHTML = filter ? `Filter: <b>${esc(L.headers[filter.c - FIRST_COL] || X.colName(filter.c))} = ${esc(filter.label)}</b> · ${vis} of ${rows.length} rows shown` : `${rows.length} data rows`;
    $("filterTxt").textContent = filter ? "Clear filter" : "Filter";
  }
  function passes(r) { const v = sheet.value(r, filter.c); return X.display(v, sheet.fmt(r, filter.c)).toLowerCase() === filter.label.toLowerCase(); }

  // ------------------------------------------------------------ undo
  function snap() {
    const s = []; for (let r = HEAD_ROW; r <= ROW_END; r++) for (let c = 1; c <= COL_END; c++) { const x = sheet.cell(r, c); if (x && (x.raw != null || x.fmt != null)) s.push([r, c, x.raw, x.fmt]); }
    return { s, filter };
  }
  function pushUndo() { undo.push(snap()); if (undo.length > 60) undo.shift(); }
  function restore(st) {
    for (let r = HEAD_ROW; r <= ROW_END; r++) for (let c = 1; c <= COL_END; c++) if (sheet.cell(r, c)) sheet.set(r, c, null, { fmt: null });
    st.s.forEach(([r, c, raw, fmt]) => sheet.set(r, c, raw, { fmt, literal: typeof raw === "string" && !raw.startsWith("=") }));
    filter = st.filter;
  }

  // ------------------------------------------------------------ tasks
  const ERRS = {
    "#NAME?": "Excel does not know a name here. Check the function spelling, and put text in \"quotes\".",
    "#VALUE!": "Wrong kind of value: text was used where a number is needed (or the other way round).",
    "#N/A": "Not found. Check the lookup value and the range you search in.",
    "#DIV/0!": "You are dividing by zero or by an empty cell.",
    "#REF!": "The formula points to a cell or column that does not exist.",
    "#NUM!": "The numbers do not work for this function (for example a negative square root).",
    "#SPILL!": "The answer has many values but something is in the way.",
    "#CALC!": "The result is empty (nothing matched).",
    "#CIRC!": "The formula uses its own cell (a circular reference)."
  };
  const NEEDS_EXCEL = /Pivot|Power Query|Conditional|Advanced Filter|Record a macro|Name Manager|Developer/i;
  const cardsHost = $("tasks");
  const cards = L.tasks.map((t, i) => {
    const el = document.createElement("div"); el.className = "task";
    const row = FIRST_ROW + i;
    let body = `<div class="q"><span class="n">${i + 1}</span><span>${esc(t.q)}</span></div>`;
    if (t.kind === "formula") {
      body += `<div class="ans"><span class="cellname">${X.addr(row, ANSWER_COL)}</span><input spellcheck="false" autocomplete="off" placeholder="${LS.freeAnswer(t) ? "Type the answer or a formula" : "=type your formula"}" aria-label="Answer for task ${i + 1}"><button class="go" type="button">CHECK</button></div>
        <div class="res"><span class="val"></span><span class="st pend">Not tried</span></div><div class="msg"></div>`;
    } else if (t.kind === "check") {
      body += `<div class="how"><b>In Excel:</b> ${esc(t.how)}<br><b>Here:</b> use the buttons above the sheet, or type in the cells. The check turns green by itself.</div>
        <div class="res"><span class="val"></span><span class="st pend">Not done</span></div>`;
    } else {
      body += `<div class="how"><b>Steps:</b> ${esc(t.how)}</div>${NEEDS_EXCEL.test(t.q + t.how) ? `<span class="need">Needs Excel on a computer</span>` : ""}
        <div class="res"><button class="pbtn" type="button" data-done>Mark as done</button><span class="st pend">Not done</span></div>`;
    }
    body += `<div class="tools2"><button class="link" type="button" data-hint>Hint</button>${t.kind === "formula" ? `<button class="link" type="button" data-show>Show answer</button>` : ""}</div><div class="slot"></div>`;
    el.innerHTML = body;
    cardsHost.appendChild(el);
    const slot = el.querySelector(".slot");
    const toggle = (kind, html) => { const cur = slot.dataset.kind; slot.innerHTML = cur === kind ? "" : `<div class="reveal">${html}</div>`; slot.dataset.kind = cur === kind ? "" : kind; };
    el.querySelector("[data-hint]").onclick = () => toggle("hint", `💡 ${esc(t.hint)}`);
    const sh = el.querySelector("[data-show]");
    if (sh) sh.onclick = () => { toggle("show", `One answer: <code>${esc(t.sol)}</code>`); if (!prog.shown.includes(i)) { prog.shown.push(i); saveProg(); } };
    const inp = el.querySelector("input");
    if (inp) {
      inp.value = prog.ans[i] ?? "";
      const go = () => { setAnswer(i, inp.value.trim(), true); gradeAll(); };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } if (e.key === "Escape") { inp.value = prog.ans[i] ?? ""; inp.blur(); } });
      inp.addEventListener("input", () => { pick.anchor = null; markRefs(inp.value); });
      inp.addEventListener("focus", () => { activeInput = inp; markRefs(inp.value); setMode(); });
      inp.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== inp) { if (activeInput === inp) activeInput = null; markRefs(""); setMode(); } }, 0));
      el.querySelector(".go").onclick = go;
    }
    const done = el.querySelector("[data-done]");
    if (done) done.onclick = () => { prog.best[i] = !prog.best[i]; saveProg(); gradeAll(); };
    return el;
  });

  function setAnswer(i, value, save) {
    const t = L.tasks[i], r = FIRST_ROW + i;
    if (!t || t.kind !== "formula") return;
    sheet.set(r, ANSWER_COL, value === "" ? null : value, { fmt: LS.taskFmt(t), noSpill: true });
    if (save) { if (value === "") delete prog.ans[i]; else prog.ans[i] = value; saveProg(); }
  }

  function gradeAll() {
    let okCount = 0;
    L.tasks.forEach((t, i) => {
      const el = cards[i], st = el.querySelector(".st"), val = el.querySelector(".val"), msg = el.querySelector(".msg");
      let ok = false, state = "pend", label = "Not tried", m = "";
      const r = FIRST_ROW + i;
      if (t.kind === "formula") {
        const raw = sheet.raw(r, ANSWER_COL);
        if (raw != null && raw !== "") {
          const full = sheet.calc(r, ANSWER_COL), user = sheet.value(r, ANSWER_COL);
          const shown = X.display(user, sheet.fmt(r, ANSWER_COL));
          const extra = full instanceof X.Arr ? ` <span style="color:var(--muted)">(first of ${full.h * full.w} values)</span>` : "";
          val.innerHTML = `Result: <b>${esc(shown)}</b>${extra}`;
          const s = String(raw);
          const syntax = s.startsWith("=") ? X.checkSyntax(s) : null;
          if (syntax) { m = "⚠ " + syntax; state = "bad"; label = "Fix the formula"; }
          else if (!LS.freeAnswer(t) && !s.startsWith("=")) { m = "Start with = and use the cells, for example =SUM(G23:G34). Typing the answer is not enough."; state = "bad"; label = "Use a formula"; }
          else {
            const need = X.formulaUses(t.sol), got = s.startsWith("=") ? X.formulaUses(s) : { refs: false, fns: false };
            if (!LS.freeAnswer(t) && need.refs && !got.refs) { m = "Use cell references (like B23 or B23:B30) so the answer updates when the data changes."; state = "bad"; label = "Use the cells"; }
            else {
              let expect = sheet.evalFormula(t.sol, r, ANSWER_COL);
              const g = LS.grade(user, expect);
              ok = g.ok; state = ok ? "ok" : "bad"; label = ok ? "✔ Correct" : "✘ Try again";
              if (!ok) m = X.isErr(user) ? (ERRS[user.code] || "") : g.msg || "Not the right answer yet. Check the range and the condition.";
            }
          }
        } else { val.innerHTML = ""; }
      } else if (t.kind === "check") {
        ok = sheet.evalFormula(t.check) === true;
        state = ok ? "ok" : prog.best[i] ? "ok" : "pend";
        label = ok ? "✔ Done" : prog.best[i] ? "✔ Done before" : "Not done";
        if (!ok && prog.best[i]) ok = true;
      } else {
        ok = !!prog.best[i]; state = ok ? "ok" : "pend"; label = ok ? "✔ Done" : "Not done";
        const b = el.querySelector("[data-done]"); if (b) b.textContent = ok ? "Undo" : "Mark as done";
      }
      if (ok && !prog.best[i]) { prog.best[i] = true; saveProg(); }
      st.className = "st " + state; st.textContent = label;
      if (msg) msg.textContent = m;
      el.classList.toggle("ok", ok); el.classList.toggle("bad", state === "bad");
      if (ok || prog.best[i]) okCount++;
    });
    const n = L.tasks.length;
    $("progTxt").textContent = `${okCount}/${n} done`;
    $("progBar").style.width = (okCount / n) * 100 + "%";
  }

  // ------------------------------------------------------------ pointing at cells while typing a formula
  let activeInput = null;
  const pick = { anchor: null, start: 0, len: 0 };
  const isFormulaInput = el => el && el.value.trim().startsWith("=");
  function setMode() { $("sbarL").textContent = activeInput && isFormulaInput(activeInput) ? "Point: click or drag on the sheet to add cells" : activeInput ? "Enter: type, then press Enter" : "Ready"; }
  function markRefs(text) {
    $("grid").querySelectorAll("td.pick").forEach(e => e.classList.remove("pick"));
    if (!text.startsWith("=")) return;
    const re = /(?<![A-Za-z0-9_])\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?(?![A-Za-z0-9_(])/g; let m;
    const clean = text.replace(/"(?:[^"]|"")*"/g, s => " ".repeat(s.length));
    while ((m = re.exec(clean))) {
      const c1 = X.colNum(m[1]), r1 = +m[2], c2 = m[3] ? X.colNum(m[3]) : c1, r2 = m[4] ? +m[4] : r1;
      for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) { const e = inGrid(r, c) && td(r, c); if (e) e.classList.add("pick"); }
    }
  }
  function insertRef(inp, a, b) {
    const ref = a.r === b.r && a.c === b.c ? X.addr(a.r, a.c) : X.addr(Math.min(a.r, b.r), Math.min(a.c, b.c)) + ":" + X.addr(Math.max(a.r, b.r), Math.max(a.c, b.c));
    if (pick.anchor == null) { pick.start = inp.selectionStart ?? inp.value.length; const end = inp.selectionEnd ?? pick.start; inp.value = inp.value.slice(0, pick.start) + inp.value.slice(end); pick.len = 0; }
    inp.value = inp.value.slice(0, pick.start) + ref + inp.value.slice(pick.start + pick.len);
    pick.len = ref.length;
    const cur = pick.start + ref.length; inp.setSelectionRange(cur, cur);
    markRefs(inp.value);
  }
  let dragging = null;
  $("grid").addEventListener("pointerdown", e => {
    const cell = e.target.closest("td"); if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    if (activeInput && isFormulaInput(activeInput)) {
      e.preventDefault();
      pick.anchor = null; insertRef(activeInput, { r, c }, { r, c }); pick.anchor = { r, c };
      dragging = "pick"; return;
    }
    sel = { r, c }; paintSel(); dragging = null;
    $("gridwrap").focus({ preventScroll: true });
  });
  $("grid").addEventListener("pointerover", e => {
    if (dragging !== "pick" || !(e.buttons & 1)) return;
    const cell = e.target.closest("td"); if (!cell || !pick.anchor) return;
    insertRef(activeInput, pick.anchor, { r: +cell.dataset.r, c: +cell.dataset.c });
  });
  addEventListener("pointerup", () => { if (dragging === "pick") { dragging = null; pick.anchor = null; } });
  $("grid").addEventListener("dblclick", e => { const cell = e.target.closest("td"); if (!cell || activeInput) return; $("fbar").focus(); });

  // ------------------------------------------------------------ editing data through the formula bar
  const fbar = $("fbar");
  fbar.addEventListener("focus", () => { activeInput = fbar; pick.anchor = null; markRefs(fbar.value); setMode(); });
  fbar.addEventListener("input", () => { pick.anchor = null; markRefs(fbar.value); setMode(); });
  fbar.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== fbar) { if (activeInput === fbar) activeInput = null; markRefs(""); fbar.value = barText(sel.r, sel.c); setMode(); } }, 0));
  fbar.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); commitBar(); sel = { r: Math.min(ROW_END, sel.r + 1), c: sel.c }; fbar.blur(); render(); $("gridwrap").focus({ preventScroll: true }); }
    if (e.key === "Escape") { fbar.value = barText(sel.r, sel.c); fbar.blur(); $("gridwrap").focus({ preventScroll: true }); }
  });
  function commitBar() {
    const v = fbar.value.trim();
    if (v === barText(sel.r, sel.c)) return;
    if (v.startsWith("=")) { const err = X.checkSyntax(v); if (err) { toast("⚠ " + err); return; } }
    pushUndo(); sheet.set(sel.r, sel.c, v === "" ? null : v); afterChange();
  }
  function afterChange() { render(); gradeAll(); }

  $("gridwrap").tabIndex = 0;
  $("gridwrap").addEventListener("keydown", e => {
    if (e.target !== $("gridwrap")) return;
    const k = e.key, ctrl = e.ctrlKey || e.metaKey;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Enter: [1, 0], Tab: [0, 1] }[k];
    if (mv && !ctrl) { e.preventDefault(); sel = { r: Math.min(ROW_END, Math.max(HEAD_ROW, sel.r + mv[0])), c: Math.min(COL_END, Math.max(1, sel.c + mv[1])) }; paintSel(); td(sel.r, sel.c)?.scrollIntoView({ block: "nearest", inline: "nearest" }); return; }
    if (ctrl && k.toLowerCase() === "z") { e.preventDefault(); act.undo(); return; }
    if (ctrl && k.toLowerCase() === "d") { e.preventDefault(); act.filldown(); return; }
    if (ctrl && k.toLowerCase() === "e") { e.preventDefault(); act.flash(); return; }
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); if (sheet.raw(sel.r, sel.c) != null) { pushUndo(); sheet.set(sel.r, sel.c, null); afterChange(); } return; }
    if (k === "F2") { e.preventDefault(); fbar.focus(); return; }
    if (k.length === 1 && !ctrl && !e.altKey) { e.preventDefault(); fbar.value = k; fbar.focus(); fbar.setSelectionRange(1, 1); markRefs(fbar.value); setMode(); }
  });

  // ------------------------------------------------------------ ribbon actions
  const dataRows = () => { const out = []; for (let r = FIRST_ROW; r <= DATA_END; r++) out.push(r); return out; };
  const inTable = () => sel.r >= FIRST_ROW && sel.r <= DATA_END && sel.c >= FIRST_COL && sel.c <= COL_END;
  const rowRaw = r => { const a = []; for (let c = FIRST_COL; c <= COL_END; c++) { const x = sheet.cell(r, c); a.push(x ? [x.raw ?? null, x.fmt ?? null] : [null, null]); } return a; };
  function writeRow(r, cells, from) {
    cells.forEach(([raw, fmt], j) => sheet.set(r, FIRST_COL + j, raw == null ? null : X.shiftFormula(raw, r - from, 0), { fmt, literal: typeof raw === "string" && !raw.startsWith("=") }));
  }
  const act = {
    undo() { const st = undo.pop(); if (!st) return toast("Nothing to undo"); restore(st); afterChange(); },
    sort(dir) {
      if (!inTable()) return toast("First click a cell inside the table, in the column to sort by");
      filter = null; pushUndo();
      const rows = dataRows().map(r => ({ r, key: sheet.value(r, sel.c), cells: rowRaw(r) }));
      rows.sort((a, b) => { if (a.key == null && b.key == null) return 0; if (a.key == null) return 1; if (b.key == null) return -1; return X.cmp(a.key, b.key) * dir || a.r - b.r; });
      rows.forEach((x, i) => writeRow(FIRST_ROW + i, x.cells, x.r));
      afterChange(); toast(`Sorted by ${L.headers[sel.c - FIRST_COL] || X.colName(sel.c)}, ${dir > 0 ? "A→Z / smallest first" : "Z→A / largest first"}`);
    },
    sortAsc() { act.sort(1); }, sortDesc() { act.sort(-1); },
    filter() {
      if (filter) { filter = null; render(); return toast("Filter cleared: all rows are back"); }
      if (!inTable()) return toast("First click a cell with the value you want to see, for example North");
      filter = { c: sel.c, label: X.display(sheet.value(sel.r, sel.c), sheet.fmt(sel.r, sel.c)) };
      render(); toast(`Showing only ${filter.label}`);
    },
    dedupe() {
      filter = null;
      const rows = dataRows(), seen = new Set(), keep = [];
      rows.forEach(r => {
        const key = []; for (let c = FIRST_COL; c <= DATA_COL_END; c++) key.push(X.display(sheet.value(r, c), sheet.fmt(r, c)).toLowerCase());
        const k = key.join("\u0001"); if (key.every(v => v === "")) return;
        if (!seen.has(k)) { seen.add(k); keep.push({ r, cells: rowRaw(r) }); }
      });
      const removed = rows.filter(r => { for (let c = FIRST_COL; c <= DATA_COL_END; c++) if (sheet.raw(r, c) != null) return true; return false; }).length - keep.length;
      if (!removed) return toast("No duplicate rows found");
      pushUndo();
      keep.forEach((x, i) => writeRow(FIRST_ROW + i, x.cells, x.r));
      for (let r = FIRST_ROW + keep.length; r <= DATA_END; r++) for (let c = FIRST_COL; c <= COL_END; c++) sheet.set(r, c, null);
      afterChange(); toast(`${removed} duplicate rows found and removed; ${keep.length} unique rows remain.`);
    },
    textToColumns(d) {
      if (!inTable()) return toast("First click a cell in the column you want to split");
      filter = null; pushUndo(); let n = 0;
      dataRows().forEach(r => {
        const v = sheet.value(r, sel.c); if (typeof v !== "string" || !v.includes(d)) return;
        v.split(d).forEach((part, k) => sheet.set(r, sel.c + k, part.trim() === "" ? null : part.trim())); n++;
      });
      if (!n) { undo.pop(); return toast(`No cells in this column contain "${d === " " ? "space" : d}"`); }
      afterChange(); toast(`Split ${n} cells into columns`);
    },
    filldown() {
      const raw = sheet.raw(sel.r, sel.c);
      if (raw == null) return toast("Select a cell with a formula or value first, then Fill Down");
      if (sel.r >= DATA_END) return toast("Select a cell above the last row of the table");
      pushUndo();
      for (let r = sel.r + 1; r <= DATA_END; r++) sheet.set(r, sel.c, X.shiftFormula(raw, r - sel.r, 0), { fmt: sheet.cell(sel.r, sel.c).fmt });
      afterChange(); toast(`Filled down to ${X.addr(DATA_END, sel.c)}`);
    },
    flash() {
      if (!inTable()) return toast("Click a cell in the column you want to fill, after typing one example");
      const c = sel.c, rows = dataRows();
      const examples = rows.filter(r => { const x = sheet.raw(r, c); return x != null && !(typeof x === "string" && x.startsWith("=")); });
      if (!examples.length) return toast("Type one example first (for example Ali), then Flash Fill");
      let prog2 = null;
      for (let sc = FIRST_COL; sc <= DATA_COL_END && !prog2; sc++) {
        if (sc === c) continue;
        const p = learnPattern(String(sheet.value(examples[0], sc) ?? ""), String(sheet.value(examples[0], c)));
        if (p && examples.every(r => runPattern(p, String(sheet.value(r, sc) ?? "")) === String(sheet.value(r, c)))) prog2 = { p, sc };
      }
      if (!prog2) return toast("Flash Fill could not see a pattern. Try one more example.");
      pushUndo(); let n = 0;
      rows.forEach(r => { if (sheet.raw(r, c) != null) return; const out = runPattern(prog2.p, String(sheet.value(r, prog2.sc) ?? "")); if (out != null && out !== "") { sheet.set(r, c, out, { literal: true }); n++; } });
      afterChange(); toast(`Flash Fill changed ${n} cells`);
    },
    reset() {
      pushUndo(); filter = null;
      const answers = {}; L.tasks.forEach((t, i) => { const v = sheet.raw(FIRST_ROW + i, ANSWER_COL); if (v != null) answers[i] = v; });
      sheet = LS.lessonSheet(L); Object.entries(answers).forEach(([i, v]) => setAnswer(+i, v, false));
      afterChange(); toast("Practice data is back to the start");
    }
  };
  // Flash Fill: learn the example as words from the source cell (with their case) plus fixed text
  const words = s => s.split(/[^A-Za-z0-9À-ɏ]+/).filter(Boolean);
  const caseOf = (src, out) => out === src ? "keep" : out === src.toLowerCase() ? "lower" : out === src.toUpperCase() ? "upper" : out === src[0].toUpperCase() + src.slice(1).toLowerCase() ? "proper" : null;
  const applyCase = (w, k) => k === "lower" ? w.toLowerCase() : k === "upper" ? w.toUpperCase() : k === "proper" ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w;
  function learnPattern(src, ex) {
    const ws = words(src); if (!ws.length || !ex) return null;
    const parts = []; let p = 0;
    while (p < ex.length) {
      let best = null;
      ws.forEach((w, i) => { const seg = ex.substr(p, w.length); if (seg.toLowerCase() === w.toLowerCase() && (!best || w.length > best.len)) { const k = caseOf(w, seg); if (k) best = { i, k, len: w.length }; } });
      if (best) { parts.push({ w: best.i, k: best.k }); p += best.len; continue; }
      const last = parts[parts.length - 1];
      if (last && "lit" in last) last.lit += ex[p]; else parts.push({ lit: ex[p] });
      p++;
    }
    return parts.some(x => "w" in x) ? parts : null;
  }
  function runPattern(parts, src) { const ws = words(src); let out = ""; for (const x of parts) { if ("lit" in x) out += x.lit; else { if (ws[x.w] == null) return null; out += applyCase(ws[x.w], x.k); } } return out; }

  $("ribbon").addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b) act[b.dataset.act](); });
  $("t2c").addEventListener("change", e => { const d = e.target.value; e.target.value = ""; if (d) act.textToColumns(d); });

  // tiny toast
  function toast(msg) { let t = document.querySelector(".ptoast"); if (!t) { t = document.createElement("div"); t.className = "ptoast"; t.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:50;background:#111;color:#fff;padding:10px 16px;border-radius:10px;font:600 13px/1.4 'Open Sans',sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4);max-width:90vw;text-align:center;transition:opacity .2s"; document.body.appendChild(t); } t.textContent = msg; t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(() => (t.style.opacity = 0), 2600); }

  buildGrid(); render(); gradeAll(); setMode();
})();
