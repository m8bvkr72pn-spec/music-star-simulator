// Собирает всю игру в один файл the-rise.html: node tools/build.js
const fs = require('fs'), p = require('path'), r = p.resolve(__dirname, '..'), rd = f => fs.readFileSync(p.join(r, f), 'utf8');
const html = rd('index.html').replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, f) => `<style>\n${rd(f)}</style>`).replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => { const s = rd(f); if (/<\/script/i.test(s)) throw new Error(f); return `<script>\n${s}</script>` });
fs.writeFileSync(p.join(r, 'the-rise.html'), html); console.log('the-rise.html', (html.length / 1024 | 0) + ' КБ');
