// Script to test URL redirects and canonical tags against localhost:3000
const http = require('http');

async function testFetch(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port: 3000,
        path,
        method: 'GET',
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        ...options,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

function extractCanonical(html) {
  const match = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) ||
                html.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["']/i);
  return match ? match[1] : null;
}

async function run() {
  console.log('=== 1. TESTING REDIRECTS (301/308) ===');
  const redirectTests = [
    '/category/rugs',
    '/category/all-rugs',
    '/categories/rugs',
    '/categories',
    '/carpet',
    '/carpets',
    '/collection',
    '/collection/heritage-luxury-carpet-collection',
  ];

  for (const p of redirectTests) {
    try {
      const res = await testFetch(p);
      console.log(`[REDIRECT] ${p} => Status: ${res.statusCode}, Location: ${res.headers.location}`);
    } catch (err) {
      console.error(`[ERROR] ${p} => ${err.message}`);
    }
  }

  console.log('\n=== 2. TESTING CANONICAL TAGS ===');
  const pageTests = [
    '/',
    '/rugs',
    '/collections',
    '/about',
    '/contact',
    '/faq',
    '/journey',
    '/company-profile',
    '/projects',
    '/shipping',
    '/catalogues',
    '/care-guide',
    '/artisans',
    '/showrooms',
    '/terms',
    '/privacy',
    '/category/hand-tufted-rugs',
    '/collections/heritage-luxury-carpet-collection',
  ];

  for (const p of pageTests) {
    try {
      const res = await testFetch(p);
      const canonical = extractCanonical(res.body);
      console.log(`[CANONICAL] ${p} => Status: ${res.statusCode}, Canonical: ${canonical}`);
    } catch (err) {
      console.error(`[ERROR] ${p} => ${err.message}`);
    }
  }
}

run();
