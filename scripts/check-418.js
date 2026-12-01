const fs = require('fs');
const content = fs.readFileSync('node_modules/next/dist/compiled/react-dom/cjs/react-dom-client.production.js', 'utf8');
const fnName = 'throwOnHydrationMismatch';
let idx = 0;
while (true) {
  const found = content.indexOf(fnName, idx);
  if (found === -1) break;
  console.log('Call to ' + fnName + ' at', found);
  console.log(content.slice(Math.max(0, found - 150), found + 150));
  idx = found + fnName.length;
}
