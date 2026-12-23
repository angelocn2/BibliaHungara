const fs = require('fs');
const path = require('path');

// 66 books mapping: folder -> { hungarianName, portugueseName, abbrev, testament }
const bookMapping = [
  // Antigo Testamento (39)
  { folder: '1-moz', hu: '1 Mózes', pt: 'Gênesis', abbrev: 'gn', t: 'AT' },
  { folder: '2-moz', hu: '2 Mózes', pt: 'Êxodo', abbrev: 'ex', t: 'AT' },
  { folder: '3-moz', hu: '3 Mózes', pt: 'Levítico', abbrev: 'lv', t: 'AT' },
  { folder: '4-moz', hu: '4 Mózes', pt: 'Números', abbrev: 'nm', t: 'AT' },
  { folder: '5-moz', hu: '5 Mózes', pt: 'Deuteronômio', abbrev: 'dt', t: 'AT' },
  { folder: 'jozs', hu: 'Józsué', pt: 'Josué', abbrev: 'js', t: 'AT' },
  { folder: 'bir', hu: 'Bírák', pt: 'Juízes', abbrev: 'jz', t: 'AT' },
  { folder: 'ruth', hu: 'Ruth', pt: 'Rute', abbrev: 'rt', t: 'AT' },
  { folder: '1-sam', hu: '1 Sámuel', pt: '1 Samuel', abbrev: '1sm', t: 'AT' },
  { folder: '2-sam', hu: '2 Sámuel', pt: '2 Samuel', abbrev: '2sm', t: 'AT' },
  { folder: '1-kir', hu: '1 Királyok', pt: '1 Reis', abbrev: '1rs', t: 'AT' },
  { folder: '2-kir', hu: '2 Királyok', pt: '2 Reis', abbrev: '2rs', t: 'AT' },
  { folder: '1-kron', hu: '1 Krónika', pt: '1 Crônicas', abbrev: '1cr', t: 'AT' },
  { folder: '2-kron', hu: '2 Krónika', pt: '2 Crônicas', abbrev: '2cr', t: 'AT' },
  { folder: 'ezsdr', hu: 'Ezsdrás', pt: 'Esdras', abbrev: 'ed', t: 'AT' },
  { folder: 'nehem', hu: 'Nehémiás', pt: 'Neemias', abbrev: 'ne', t: 'AT' },
  { folder: 'eszt', hu: 'Eszter', pt: 'Ester', abbrev: 'et', t: 'AT' },
  { folder: 'job', hu: 'Jób', pt: 'Jó', abbrev: 'jb', t: 'AT' },
  { folder: 'zsolt', hu: 'Zsoltárok', pt: 'Salmos', abbrev: 'sl', t: 'AT' },
  { folder: 'peld', hu: 'Példabeszédek', pt: 'Provérbios', abbrev: 'pv', t: 'AT' },
  { folder: 'pred', hu: 'Prédikátor', pt: 'Eclesiastes', abbrev: 'ec', t: 'AT' },
  { folder: 'en', hu: 'Énekek Éneke', pt: 'Cantares', abbrev: 'ct', t: 'AT' },
  { folder: 'esa', hu: 'Ésaiás', pt: 'Isaías', abbrev: 'is', t: 'AT' },
  { folder: 'jer', hu: 'Jeremiás', pt: 'Jeremias', abbrev: 'jr', t: 'AT' },
  { folder: 'siral', hu: 'Jeremiás Siralmai', pt: 'Lamentações', abbrev: 'lm', t: 'AT' },
  { folder: 'ezek', hu: 'Ezékiel', pt: 'Ezequiel', abbrev: 'ez', t: 'AT' },
  { folder: 'dan', hu: 'Dániel', pt: 'Daniel', abbrev: 'dn', t: 'AT' },
  { folder: 'hos', hu: 'Hóseás', pt: 'Oseias', abbrev: 'os', t: 'AT' },
  { folder: 'joel', hu: 'Jóel', pt: 'Joel', abbrev: 'jl', t: 'AT' },
  { folder: 'amos', hu: 'Ámós', pt: 'Amós', abbrev: 'am', t: 'AT' },
  { folder: 'abd', hu: 'Abdiás', pt: 'Obadias', abbrev: 'ob', t: 'AT' },
  { folder: 'jon', hu: 'Jónás', pt: 'Jonas', abbrev: 'jn', t: 'AT' },
  { folder: 'mik', hu: 'Mikeás', pt: 'Miqueias', abbrev: 'mq', t: 'AT' },
  { folder: 'nah', hu: 'Náhum', pt: 'Naum', abbrev: 'na', t: 'AT' },
  { folder: 'hab', hu: 'Habakuk', pt: 'Habacuque', abbrev: 'hc', t: 'AT' },
  { folder: 'sof', hu: 'Sofóniás', pt: 'Sofonias', abbrev: 'sf', t: 'AT' },
  { folder: 'agge', hu: 'Aggeus', pt: 'Ageu', abbrev: 'ag', t: 'AT' },
  { folder: 'zak', hu: 'Zakariás', pt: 'Zacarias', abbrev: 'zc', t: 'AT' },
  { folder: 'malak', hu: 'Malakiás', pt: 'Malaquias', abbrev: 'ml', t: 'AT' },

  // Novo Testamento (27)
  { folder: 'mat', hu: 'Máté', pt: 'Mateus', abbrev: 'mt', t: 'NT' },
  { folder: 'mark', hu: 'Márk', pt: 'Marcos', abbrev: 'mc', t: 'NT' },
  { folder: 'luk', hu: 'Lukács', pt: 'Lucas', abbrev: 'lc', t: 'NT' },
  { folder: 'jan', hu: 'János', pt: 'João', abbrev: 'jo', t: 'NT' },
  { folder: 'csel', hu: 'Apostolok Cselekedetei', pt: 'Atos', abbrev: 'at', t: 'NT' },
  { folder: 'rom', hu: 'Róma', pt: 'Romanos', abbrev: 'rm', t: 'NT' },
  { folder: '1-kor', hu: '1 Korinthus', pt: '1 Coríntios', abbrev: '1co', t: 'NT' },
  { folder: '2-kor', hu: '2 Korinthus', pt: '2 Coríntios', abbrev: '2co', t: 'NT' },
  { folder: 'gal', hu: 'Galata', pt: 'Gálatas', abbrev: 'gl', t: 'NT' },
  { folder: 'efez', hu: 'Efézus', pt: 'Efésios', abbrev: 'ef', t: 'NT' },
  { folder: 'fil', hu: 'Filippi', pt: 'Filipenses', abbrev: 'fp', t: 'NT' },
  { folder: 'kol', hu: 'Kolossé', pt: 'Colossenses', abbrev: 'cl', t: 'NT' },
  { folder: '1-thess', hu: '1 Thessalónika', pt: '1 Tessalonicenses', abbrev: '1ts', t: 'NT' },
  { folder: '2-thess', hu: '2 Thessalónika', pt: '2 Tessalonicenses', abbrev: '2ts', t: 'NT' },
  { folder: '1-tim', hu: '1 Timótheus', pt: '1 Timóteo', abbrev: '1tm', t: 'NT' },
  { folder: '2-tim', hu: '2 Timótheus', pt: '2 Timóteo', abbrev: '2tm', t: 'NT' },
  { folder: 'tit', hu: 'Titusz', pt: 'Tito', abbrev: 'tt', t: 'NT' },
  { folder: 'filem', hu: 'Filemon', pt: 'Filemom', abbrev: 'fm', t: 'NT' },
  { folder: 'zsid', hu: 'Zsidók', pt: 'Hebreus', abbrev: 'hb', t: 'NT' },
  { folder: 'jak', hu: 'Jakab', pt: 'Tiago', abbrev: 'tg', t: 'NT' },
  { folder: '1-pet', hu: '1 Péter', pt: '1 Pedro', abbrev: '1pe', t: 'NT' },
  { folder: '2-pet', hu: '2 Péter', pt: '2 Pedro', abbrev: '2pe', t: 'NT' },
  { folder: '1-jan', hu: '1 János', pt: '1 João', abbrev: '1jo', t: 'NT' },
  { folder: '2-jan', hu: '2 János', pt: '2 João', abbrev: '2jo', t: 'NT' },
  { folder: '3-jan', hu: '3 János', pt: '3 João', abbrev: '3jo', t: 'NT' },
  { folder: 'jud', hu: 'Júdás', pt: 'Judas', abbrev: 'jd', t: 'NT' },
  { folder: 'jel', hu: 'Jelenések', pt: 'Apocalipse', abbrev: 'ap', t: 'NT' }
];

console.log('Total mapped books:', bookMapping.length);

// Verify all folders exist in biblia hungara - html
let missingCount = 0;
for (const b of bookMapping) {
  const sub = b.t === 'AT' ? 'o' : 'uj';
  const p = path.join('biblia hungara - html', sub, b.folder);
  if (!fs.existsSync(p)) {
    console.error(`Folder missing: ${p}`);
    missingCount++;
  } else {
    const chapters = fs.readdirSync(p).filter(f => f.startsWith('chap') && f.endsWith('.html'));
    // console.log(`${b.pt} (${b.hu}): ${chapters.length} chapters`);
  }
}
console.log('Verification done. Missing folders:', missingCount);

// Check ACF CSV books
const acfCsvPath = process.env.ACF_CSV_PATH || path.join(baseDir, 'biblia_acf_completa.csv');
if (fs.existsSync(acfCsvPath)) {
  const lines = fs.readFileSync(acfCsvPath, 'utf8').split(/\r?\n/);
  const acfBooks = new Set();
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const commaIdx = lines[i].indexOf(',');
    if (commaIdx !== -1) {
      acfBooks.add(lines[i].substring(0, commaIdx).replace(/^"|"$/g, ''));
    }
  }
  console.log('ACF Books count:', acfBooks.size);
  console.log('ACF Books:', [...acfBooks].join(', '));
  
  // Verify matching
  for (const b of bookMapping) {
    if (!acfBooks.has(b.pt)) {
      console.warn(`ACF mismatch: ${b.pt}`);
    }
  }
}
