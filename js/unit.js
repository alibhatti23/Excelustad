// Shared code for the tool units: header, theme, Basic/Advanced mode, knobs, VU meter, helpers.
(function () {
  const root = document.documentElement;
  const KEY = "es-theme";
  root.dataset.theme = store.get(KEY) === "dark" ? "dark" : "light";
  addEventListener("keydown", e => { if (e.key === "Tab") root.classList.add("kbdnav"); });
  addEventListener("mousedown", () => root.classList.remove("kbdnav"));

  const ico = {
    guide: '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.3-7.5-9.7A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.7C19.5 15.7 12 20 12 20z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-6.5 8 6.5M6 9.5V19h12V9.5"/></svg>'
  };
  window.UICO = ico;

  // header + footer
  window.unitChrome = function ({ name, unit, model, guide }) {
    const hdr = document.getElementById("hdr");
    const mode = store.get("es-mode-" + name) === "advanced" ? "advanced" : "basic";
    hdr.innerHTML = `
      <div class="hl">
        <div class="titlerow"><h1>${name}</h1>
          <div class="seg"><button class="key big" data-mode="basic">Basic</button><button class="key big" data-mode="advanced">Advanced</button></div></div>
        <div class="toolrow">
          <a class="key" href="${guide}">${ico.guide}Guide</a>
          <a class="key" href="../support.html">${ico.heart}Support</a>
          <button class="key" id="themeBtn"></button>
          <a class="key" href="../index.html">${ico.home}All tools</a>
        </div>
      </div>
      <div class="by">${unit} · model ${model}<br>by <b>${SITE.brand}</b></div>`;
    const setMode = m => {
      root.dataset.mode = m; store.set("es-mode-" + name, m);
      hdr.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === m));
      document.querySelectorAll("[data-adv]").forEach(el => (el.hidden = m !== "advanced"));
      document.dispatchEvent(new CustomEvent("modechange", { detail: m }));
    };
    hdr.querySelectorAll("[data-mode]").forEach(b => (b.onclick = () => setMode(b.dataset.mode)));
    const tb = document.getElementById("themeBtn");
    const drawTheme = () => (tb.innerHTML = root.dataset.theme === "dark" ? ico.sun + "Light" : ico.moon + "Dark");
    tb.onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; store.set(KEY, root.dataset.theme); drawTheme(); };
    drawTheme(); setMode(mode);
    const f = document.getElementById("foot");
    if (f) f.innerHTML = `<span>Everything is calculated in your browser. Nothing is uploaded or saved anywhere.</span>
      <a href="../support.html">Support ♥</a><a href="${SITE.website}" target="_blank" rel="noopener">© ${SITE.brand}</a>`;
  };

  // number helpers
  window.fmt = (n, d = 0) => (isFinite(n) ? Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
  window.clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // knob: drag up/down, mouse wheel, arrow keys, double-click to reset, or type in the value box
  window.Knob = function (host, o) {
    const steps = (o.max - o.min) / o.step;
    let v = o.value;
    host.className = "kn";
    host.innerHTML = `<span class="led">${o.label}</span>
      <div class="knob" tabindex="0" role="slider" aria-label="${o.label}" aria-valuemin="${o.min}" aria-valuemax="${o.max}">
        <svg class="ticks" viewBox="0 0 108 108">${Array.from({ length: 11 }, (_, i) => {
          const a = (-135 + i * 27) * Math.PI / 180, r1 = 50, r2 = i % 5 ? 46 : 43;
          return `<line x1="${54 + r1 * Math.sin(a)}" y1="${54 - r1 * Math.cos(a)}" x2="${54 + r2 * Math.sin(a)}" y2="${54 - r2 * Math.cos(a)}" stroke="currentColor" stroke-width="${i % 5 ? 1.4 : 2}" stroke-linecap="round" opacity=".55"/>`;
        }).join("")}</svg>
        <div class="cap"></div><div class="ptr"></div></div>
      <span class="name">${o.name || ""}</span>
      <input inputmode="decimal" aria-label="${o.label} value">`;
    const kn = host.querySelector(".knob"), ptr = host.querySelector(".ptr"), inp = host.querySelector("input");
    const snap = x => clamp(Math.round((x - o.min) / o.step) * o.step + o.min, o.min, o.max);
    const draw = () => {
      const t = (v - o.min) / (o.max - o.min);
      ptr.style.transform = `rotate(${-135 + t * 270}deg)`;
      if (document.activeElement !== inp) inp.value = o.fmt ? o.fmt(v) : v;
      kn.setAttribute("aria-valuenow", v);
    };
    const set = (x, fire = true) => { const n = snap(+x); if (isNaN(n)) return draw(); v = +n.toFixed(6); draw(); if (fire) o.onChange && o.onChange(v); };
    let y0, v0;
    kn.addEventListener("pointerdown", e => { kn.setPointerCapture(e.pointerId); y0 = e.clientY; v0 = v; kn.focus(); });
    kn.addEventListener("pointermove", e => {
      if (y0 === undefined) return;
      const fine = e.shiftKey ? 0.25 : 1;
      set(v0 + ((y0 - e.clientY) / 180) * (o.max - o.min) * fine);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => kn.addEventListener(ev, () => (y0 = undefined)));
    kn.addEventListener("wheel", e => { e.preventDefault(); set(v + (e.deltaY < 0 ? 1 : -1) * o.step * (steps > 200 ? Math.ceil(steps / 200) : 1)); }, { passive: false });
    kn.addEventListener("keydown", e => {
      const big = Math.max(1, Math.round(steps / 20));
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: big, PageDown: -big }[e.key];
      if (d) { e.preventDefault(); set(v + d * o.step); }
      if (e.key === "Home") set(o.min); if (e.key === "End") set(o.max);
    });
    kn.addEventListener("dblclick", () => set(o.def ?? o.value));
    inp.addEventListener("change", () => {
      const t = String(inp.value).replace(/[^\d.\-]/g, "");
      if (!/\d/.test(t)) return draw(); // empty or junk: keep the old value
      set(t);
    });
    inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
    inp.addEventListener("blur", draw);
    draw();
    return { get: () => v, set };
  };

  // VU meter: needle over an arc, optional coloured zones
  window.VU = function (host, o) {
    const W = 240, H = 130, cx = 120, cy = 122, R = 96, A = 50;
    const ang = x => (-A + ((clamp(x, o.min, o.max) - o.min) / (o.max - o.min)) * 2 * A) * Math.PI / 180;
    const pt = (x, r) => [cx + r * Math.sin(ang(x)), cy - r * Math.cos(ang(x))];
    const arc = (a, b, r) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`; };
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    s += `<path d="${arc(o.min, o.max, R)}" fill="none" stroke="#3a2a0f" stroke-width="1.4"/>`;
    (o.zones || []).forEach(([a, b, c]) => (s += `<path d="${arc(a, b, R + 5)}" fill="none" stroke="${c}" stroke-width="6"/>`));
    o.ticks.forEach(t => {
      const [x1, y1] = pt(t, R), [x2, y2] = pt(t, R - 9), [tx, ty] = pt(t, R + 15);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3a2a0f" stroke-width="1.6"/>`;
      s += `<text x="${tx}" y="${ty + 3}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" text-anchor="middle" fill="#3a2a0f">${o.tickLabel ? o.tickLabel(t) : t}</text>`;
    });
    s += `<text x="${cx}" y="${cy - 38}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#3a2a0f" letter-spacing="2">${o.title}</text>`;
    s += `<g class="needle" style="transform-origin:${cx}px ${cy}px"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R + 4}" stroke="#2a1a05" stroke-width="2"/></g>`;
    s += `<circle cx="${cx}" cy="${cy}" r="8" fill="#1d1408"/></svg>`;
    host.className = "vu"; host.innerHTML = s;
    const g = host.querySelector(".needle");
    return { set: x => (g.style.transform = `rotate(${(ang(x) * 180) / Math.PI}deg)`) };
  };

  // small helpers
  window.toast = msg => {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1500);
  };
  window.copyText = async (s, label = "Copied") => toast((await copyRaw(s)) ? label : "Copy blocked: select the text by hand");
  window.downloadCSV = (name, rows) => {
    // Text starting with = + - @ is saved as plain text, so a typed name can never run as a formula in Excel.
    const cell = c => {
      let t = c == null ? "" : String(c);
      if (typeof c !== "number" && /^[=+\-@\t\r]/.test(t)) t = "'" + t;
      return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    const csv = rows.map(r => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast("Saved " + name);
  };
  // amber selector with prev / next
  window.Selector = function (host, items, idx, onChange) {
    host.className = "selector";
    host.innerHTML = `<button class="key big sq" aria-label="Previous">◀</button><div class="disp"><b></b><span></span></div><button class="key big sq" aria-label="Next">▶</button>`;
    const [prev, , next] = host.children, b = host.querySelector("b"), sp = host.querySelector(".disp span");
    const draw = () => { b.textContent = items[idx].label; sp.textContent = String(idx + 1).padStart(2, "0") + "/" + String(items.length).padStart(2, "0"); };
    const go = d => { idx = (idx + d + items.length) % items.length; draw(); onChange(items[idx], idx); };
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    draw();
    return { set: i => { idx = i; draw(); }, get: () => items[idx] };
  };
})();
