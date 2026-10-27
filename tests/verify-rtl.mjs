async function verify() {
  const resAr = await fetch('http://localhost:3000/ar');
  const htmlAr = await resAr.text();
  console.log('/ar status:', resAr.status);
  console.log('has lang="ar":', htmlAr.includes('lang="ar"'));
  console.log('has dir="rtl":', htmlAr.includes('dir="rtl"'));
  console.log('has noto_sans_arabic on body:', htmlAr.includes('noto_sans_arabic'));

  const resEn = await fetch('http://localhost:3000/');
  const htmlEn = await resEn.text();
  console.log('/ (default en) status:', resEn.status);
  console.log('has lang="en":', htmlEn.includes('lang="en"'));
  console.log('has dir="ltr":', htmlEn.includes('dir="ltr"'));

  const resArRugs = await fetch('http://localhost:3000/ar/rugs');
  console.log('/ar/rugs status:', resArRugs.status);
}

verify().catch(console.error);
