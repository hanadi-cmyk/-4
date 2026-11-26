const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const pagesDir = path.join(rootDir, 'pages');

console.log('=== VERIFYING SITE INTEGRITY & LINKS ===');

const pages = fs.readdirSync(pagesDir).filter(f => f.endsWith('.html'));
console.log('Total HTML pages in pages/: ' + pages.length);

let errors = [];
let checkedLinks = 0;

// Check index.html links
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const indexLinks = indexHtml.match(/href="([^"#:]+\.html)"/g) || [];
indexLinks.forEach(m => {
  checkedLinks++;
  const target = m.replace('href="', '').replace('"', '');
  const fullTarget = path.join(rootDir, target);
  if (!fs.existsSync(fullTarget)) {
    errors.push(`Broken link in index.html: ${target}`);
  }
});

// Check internal links in pages
pages.forEach(page => {
  const content = fs.readFileSync(path.join(pagesDir, page), 'utf8');
  const links = content.match(/href="([^"#:]+\.html)"/g) || [];
  links.forEach(m => {
    checkedLinks++;
    const target = m.replace('href="', '').replace('"', '');
    const fullTarget = target.startsWith('../') 
      ? path.join(pagesDir, target)
      : path.join(pagesDir, target);
    if (!fs.existsSync(fullTarget)) {
      errors.push(`Broken link in pages/${page}: ${target}`);
    }
  });

  // Check script and css refs (skip redirect aliases)
  if (!content.includes('http-equiv="refresh"') && !content.includes('platform.js')) {
    errors.push(`Missing platform.js in pages/${page}`);
  }
});

console.log(`Checked ${checkedLinks} links across the site.`);

if (errors.length === 0) {
  console.log('SUCCESS: All links, files, and references verified with 0 errors!');
} else {
  console.error(`FOUND ${errors.length} ERRORS:`);
  errors.forEach(e => console.error('  - ' + e));
}
