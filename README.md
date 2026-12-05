# ExcelUstad website

A static website (HTML + CSS + JavaScript) for the Excel Practice Tutorial. There is no server code and no build step.

## Pages
- `index.html`: home page (Learn, Tools, Follow, Support)
- `course.html`: every lesson, with search, a level filter, progress and Practise buttons
- `practice.html?l=01-1`: one lesson with a live sheet in the browser. Type the formula, the sheet checks it
- `cheatsheet.html`: searchable formula list with Copy buttons
- `shortcuts.html`: Windows / Mac shortcuts
- `support.html`: ways to support the course (share, follow, hire)
- `tools/emi.html`, `tools/gpa.html`, `tools/bmi.html`, `tools/weighted.html`: calculators (Basic/Advanced, Light/Dark)
- `tools/guide.html`: how the tools work

## Files
- `css/home.css`: home and content pages (dark theme)
- `css/unit.css`: the calculator "hardware" look (light and dark)
- `js/site.js`: brand name, byline, social links and icons. **Edit your details here.**
- `js/unit.js`: knobs, meter, selector, CSV download, Basic/Advanced and theme switch
- `js/data.js`: the course list (titles, levels, task counts)
- `js/lessons.js`: every lesson's data, tasks and answers for the practice sheet (generated from the workbooks)
- `js/engine.js`: the formula engine (100+ Excel functions, number/date formats, dynamic arrays)
- `js/lesson-sheet.js`, `js/practice.js`, `css/practice.css`: the practice page
- `favicon.svg`: the tab icon
- `404.html`: shown by Netlify, GitHub Pages and Cloudflare Pages for a wrong link (the local Python server does not use it)

After you change a CSS or JS file, raise the `?v=9` number in the page links so visitors' browsers load the new file.

## Change your details
Open `js/site.js` and edit `window.SITE`:
- `word1` and `word2`: the logo text ("EXCEL" "USTAD")
- `brand`, `byline`, `place`, `website`
- `links`: GitHub, LinkedIn, Instagram, Facebook, WhatsApp, Email

Every page reads from this file, so you only edit it once.

## Run it locally
```
python -m http.server 8765 --directory "D:/Developing/Excel Practice Website"
```
Then visit http://localhost:8765

## Put it online at excel.alibhatti.online (free, Vercel)
The DNS for alibhatti.online is at Hostinger, and www.alibhatti.online already runs on Vercel, so this site goes on the same Vercel account.

1. Open PowerShell in this folder and run `npx vercel --prod`.
   - First time: it asks you to log in (browser opens). Use the same account as alibhatti.online.
   - Answers: set up and deploy = **Y**, scope = your account, link to existing project = **N**, name = **excelustad**, directory = **./**, modify settings = **N**.
   - At the end it prints a link like `https://excelustad.vercel.app`. Open it and check the site.
2. Vercel dashboard → project **excelustad** → **Settings → Domains** → add `excel.alibhatti.online`.
   Vercel shows a **CNAME** record (name `excel`, value something like `xxxx.vercel-dns-017.com`).
3. Hostinger hPanel → **Domains → alibhatti.online → DNS / Nameservers → Manage DNS records** → add:
   Type **CNAME**, Name **excel**, Target = the value Vercel showed, TTL default. Save.
4. Wait 5–30 minutes. Vercel's Domains page turns green and adds HTTPS by itself.

To update the site later: change the files, raise the `?v=` number, run `npx vercel --prod` again.
