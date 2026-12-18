const sharp = require('sharp');
const fs = require('node:fs');
const vm = require('node:vm');
const cast = vm.runInNewContext(
  ['model.js', 'cats.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n') + '\npeople.map(catPerson)',
);
async function sheet() {
  const items = [];
  for (const [i,p] of cast.entries()) {
    const left = 22 + (i%4)*396, top = 22 + Math.floor(i/4)*464;
    const art = await sharp(`art/cats/${p.id}.webp`).resize(380).png().toBuffer();
    const label = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="448">
      <defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${p.tint}"/><stop offset="1" stop-color="#fffef9"/></linearGradient></defs>
      <rect width="380" height="448" rx="22" fill="url(#g)"/>
      <g fill="#19344c" font-family="Microsoft YaHei">
        <text x="21" y="32" font-size="16" font-family="Arial" font-weight="bold" letter-spacing="2">${String(p.id).padStart(3,'0')} / ${p.code}</text>
        <text x="19" y="410" font-size="29" font-weight="bold">${p.name}</text>
        <text x="360" y="410" font-size="21" text-anchor="end">${p.breed}</text>
      </g></svg>`;
    items.push({input:Buffer.from(label),left,top},{input:art,left,top:top+6});
  }
  fs.mkdirSync('docs',{recursive:true});
  await sharp({create:{width:1612,height:1884,channels:3,background:'#f7f4ec'}})
    .composite(items).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile('docs/盘中有猫-16款.jpg');
}
sheet();
