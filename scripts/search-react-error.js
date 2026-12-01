const fs = require('fs');
const path = require('path');

function search(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) {
      if (!f.name.includes('.cache')) search(full);
    } else if (f.name.endsWith('.js')) {
      const c = fs.readFileSync(full, 'utf8');
      if (c.includes('react.dev/errors/418')) {
        console.log('Found in:', full);
        const idx = c.indexOf('react.dev/errors/418');
        console.log(c.slice(Math.max(0, idx - 100), idx + 100));
        return;
      }
    }
  }
}

search('node_modules/next');
