const fs = require('fs');
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'localhost:3000';
const url = (host.startsWith('http') ? host : (host.startsWith('localhost') ? 'http://' : 'https://') + host).replace(/\/$/, '');
fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('src', 'dist', { recursive: true });
for (const f of ['index.html', 'robots.txt', 'sitemap.xml']) {
  fs.writeFileSync('dist/' + f, fs.readFileSync('dist/' + f, 'utf8').replaceAll('__SITE_URL__', url));
}
console.log('Built for ' + url);
