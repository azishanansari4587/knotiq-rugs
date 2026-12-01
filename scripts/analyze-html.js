const fs = require('fs');
const html = fs.readFileSync('.next/server/app/en.html', 'utf8');

const match = html.match(/<script>self\.__next_f\.push\(\[1,"1:\\"\$Sreact\.fragment\\"[\s\S]*?<\/script>/);
if (match) {
  console.log('Script length:', (match[0].length / 1024).toFixed(1), 'KB');
  console.log('First 500 chars:');
  console.log(match[0].slice(0, 500));
}
