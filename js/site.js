// ExcelUstad: one place for the brand, the handles, and shared page chrome.
window.SITE = {
  brand: "ExcelUstad", word1: "EXCEL", word2: "USTAD",
  byline: "made by Muhammad Ali Sajid",
  place: "Pakistan",
  website: "https://www.alibhatti.online/",
  links: [
    { id: "github", name: "GitHub", sub: "alibhatti23", url: "https://github.com/alibhatti23" },
    { id: "linkedin", name: "LinkedIn", sub: "connect on linkedin", url: "https://www.linkedin.com/in/muhammad-ali-sajid/" },
    { id: "instagram", name: "Instagram", sub: "@ali.bhatti_ig", url: "https://www.instagram.com/ali.bhatti_ig/" },
    { id: "facebook", name: "Facebook", sub: "message on facebook", url: "https://www.facebook.com/profile.php?id=61550979278364" },
    { id: "whatsapp", name: "WhatsApp", sub: "+92 312 3626704", url: "https://wa.me/923123626704" },
    { id: "email", name: "Email", sub: "contact@alibhatti.online", url: "mailto:contact@alibhatti.online" }
  ]
};

// Storage that never breaks a page (private mode or blocked storage just forgets the choice).
window.store = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
};
// Copy that also works on http:// and file:// pages, where navigator.clipboard is missing.
window.copyRaw = async s => {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(s); return true; } } catch (e) {}
  const t = document.createElement("textarea");
  t.value = s; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
  document.body.appendChild(t); t.select(); t.setSelectionRange(0, s.length);
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
  t.remove(); return ok;
};

window.ICONS = {
  github: '<svg viewBox="0 0 24 24"><path fill="#f4f6f8" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.3-.5-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#0A66C2"/><path fill="#fff" d="M7.2 10h2.2v7H7.2zM8.3 6.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zM10.9 10h2.1v1c.3-.6 1.1-1.2 2.2-1.2 2.3 0 2.7 1.5 2.7 3.5V17h-2.2v-3.3c0-.8 0-1.8-1.1-1.8s-1.3.9-1.3 1.8V17h-2.2z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#E1306C" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#E1306C" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="#E1306C"/></svg>',
  facebook: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="#1877F2"/><path d="M14.5 8.5h-1.3c-.5 0-.9.4-.9 1v1.5h2l-.3 2h-1.7V20h-2.3v-5H9v-2h1.3v-1.6c0-1.6 1-2.6 2.5-2.6h1.7z" fill="#fff"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24"><path fill="#25D366" d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5z"/><path fill="#fff" d="M9.1 7.4c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.7s1.6-.7 1.8-1.3c.2-.6.2-1.2.2-1.3l-.4-.3-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4z"/></svg>',
  email: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="#ffa83f" stroke-width="2"/><path d="M4 7l8 6 8-6" fill="none" stroke="#ffa83f" stroke-width="2" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 16 16" fill="none" stroke="#04222e" stroke-width="1.6" stroke-linejoin="round"><path d="M8 13.6C8 13.6 2 10.2 2 5.9 2 4 3.5 2.6 5.3 2.6 6.4 2.6 7.4 3.2 8 4.1 8.6 3.2 9.6 2.6 10.7 2.6 12.5 2.6 14 4 14 5.9 14 10.2 8 13.6 8 13.6Z"/></svg>',
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
};

(function () {
  const S = window.SITE, base = document.body.dataset.base || "";
  const wm = (cls) => `<a class="${cls}" href="${base}index.html">${S.word1}<span class="m">${S.word2}</span></a>`;
  document.querySelectorAll("[data-wordmark]").forEach(el => (el.outerHTML = wm(el.dataset.wordmark || "logo")));
  document.querySelectorAll("[data-links]").forEach(el => {
    const only = el.dataset.links ? el.dataset.links.split(",") : null;
    el.innerHTML = S.links.filter(l => !only || only.includes(l.id)).map(l =>
      `<a class="lnk" href="${l.url}" target="_blank" rel="noopener">${ICONS[l.id]}<span class="t">${l.name}<small>${l.sub}</small></span></a>`).join("");
  });
  document.querySelectorAll("[data-owner]").forEach(el => (el.textContent = S.byline));
  const nav = document.querySelector("[data-nav]");
  if (nav) {
    const on = nav.dataset.nav;
    nav.innerHTML = [["course.html", "Course", "course"], ["cheatsheet.html", "Formulas", "cheat"], ["shortcuts.html", "Shortcuts", "keys"], ["support.html", "Support", "support"]]
      .map(([h, t, k]) => `<a href="${base}${h}" class="${k === on ? "on" : ""}">${t}</a>`).join("");
  }
  const f = document.querySelector("footer[data-foot]");
  if (f) f.innerHTML = `© <a href="${S.website}" target="_blank" rel="noopener">${S.brand}</a> · ${S.place}`;

  // Like the reference site: a tool page always opens in its own tab, so work in a tool is never replaced.
  const isTool = p => /\/tools\/(?!guide)[\w-]+\.html$/.test(p);
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (isTool(location.pathname) || isTool(u.pathname)) { a.target = "_blank"; a.rel = "noopener"; }
  }, true);
})();
