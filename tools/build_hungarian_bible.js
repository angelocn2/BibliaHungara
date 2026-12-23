const fs = require('fs');
const path = require('path');

const baseDir = path.resolve(__dirname, '..');
const htmlDir = path.join(baseDir, 'biblia hungara - html');
const acfCsvPath = process.env.ACF_CSV_PATH || path.join(baseDir, 'biblia_acf_completa.csv');
const outputDataDir = path.join(baseDir, 'app', 'src', 'main', 'assets', 'www', 'data');
const outputBooksDir = path.join(outputDataDir, 'books');

// Ensure output dirs exist
fs.mkdirSync(outputBooksDir, { recursive: true });

function decodeHungarian(str) {
  if (!str) return '';
  return str
    .replace(/&Aacute;/g, 'Á')
    .replace(/&aacute;/g, 'á')
    .replace(/&Eacute;/g, 'É')
    .replace(/&eacute;/g, 'é')
    .replace(/&Iacute;/g, 'Í')
    .replace(/&iacute;/g, 'í')
    .replace(/&Oacute;/g, 'Ó')
    .replace(/&oacute;/g, 'ó')
    .replace(/&Ouml;/g, 'Ö')
    .replace(/&ouml;/g, 'ö')
    .replace(/&Otilde;/g, 'Ő')
    .replace(/&otilde;/g, 'ő')
    .replace(/&Uacute;/g, 'Ú')
    .replace(/&uacute;/g, 'ú')
    .replace(/&Uuml;/g, 'Ü')
    .replace(/&uuml;/g, 'ü')
    .replace(/&Ucirc;/g, 'Ű')
    .replace(/&ucirc;/g, 'ű')
    .replace(/õ/g, 'ő')
    .replace(/Õ/g, 'Ő')
    .replace(/û/g, 'ű')
    .replace(/Û/g, 'Ű')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseCsvLine(line) {
  const parts = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      parts.push(current);
      current = '';
    } else {
      current += c;
    }
  }
  parts.push(current);
  return parts;
}

// 66 books master list
const bookList = [
  // Antigo Testamento (39)
  { folder: '1-moz', hu: '1 Mózes', pt: 'Gênesis', abbrev: 'gn', t: 'AT', acfName: 'Gênesis' },
  { folder: '2-moz', hu: '2 Mózes', pt: 'Êxodo', abbrev: 'ex', t: 'AT', acfName: 'Êxodo' },
  { folder: '3-moz', hu: '3 Mózes', pt: 'Levítico', abbrev: 'lv', t: 'AT', acfName: 'Levítico' },
  { folder: '4-moz', hu: '4 Mózes', pt: 'Números', abbrev: 'nm', t: 'AT', acfName: 'Números' },
  { folder: '5-moz', hu: '5 Mózes', pt: 'Deuteronômio', abbrev: 'dt', t: 'AT', acfName: 'Deuteronômio' },
  { folder: 'jozs', hu: 'Józsué', pt: 'Josué', abbrev: 'js', t: 'AT', acfName: 'Josué' },
  { folder: 'bir', hu: 'Bírák', pt: 'Juízes', abbrev: 'jz', t: 'AT', acfName: 'Juízes' },
  { folder: 'ruth', hu: 'Ruth', pt: 'Rute', abbrev: 'rt', t: 'AT', acfName: 'Rute' },
  { folder: '1-sam', hu: '1 Sámuel', pt: '1 Samuel', abbrev: '1sm', t: 'AT', acfName: '1 Samuel' },
  { folder: '2-sam', hu: '2 Sámuel', pt: '2 Samuel', abbrev: '2sm', t: 'AT', acfName: '2 Samuel' },
  { folder: '1-kir', hu: '1 Királyok', pt: '1 Reis', abbrev: '1rs', t: 'AT', acfName: '1 Reis' },
  { folder: '2-kir', hu: '2 Királyok', pt: '2 Reis', abbrev: '2rs', t: 'AT', acfName: '2 Reis' },
  { folder: '1-kron', hu: '1 Krónika', pt: '1 Crônicas', abbrev: '1cr', t: 'AT', acfName: '1 Crônicas' },
  { folder: '2-kron', hu: '2 Krónika', pt: '2 Crônicas', abbrev: '2cr', t: 'AT', acfName: '2 Crônicas' },
  { folder: 'ezsdr', hu: 'Ezsdrás', pt: 'Esdras', abbrev: 'ed', t: 'AT', acfName: 'Esdras' },
  { folder: 'nehem', hu: 'Nehémiás', pt: 'Neemias', abbrev: 'ne', t: 'AT', acfName: 'Neemias' },
  { folder: 'eszt', hu: 'Eszter', pt: 'Ester', abbrev: 'et', t: 'AT', acfName: 'Ester' },
  { folder: 'job', hu: 'Jób', pt: 'Jó', abbrev: 'jb', t: 'AT', acfName: 'Jó' },
  { folder: 'zsolt', hu: 'Zsoltárok', pt: 'Salmos', abbrev: 'sl', t: 'AT', acfName: 'Salmos' },
  { folder: 'peld', hu: 'Példabeszédek', pt: 'Provérbios', abbrev: 'pv', t: 'AT', acfName: 'Provérbios' },
  { folder: 'pred', hu: 'Prédikátor', pt: 'Eclesiastes', abbrev: 'ec', t: 'AT', acfName: 'Eclesiastes' },
  { folder: 'en', hu: 'Énekek Éneke', pt: 'Cantares', abbrev: 'ct', t: 'AT', acfName: 'Cantares' },
  { folder: 'esa', hu: 'Ésaiás', pt: 'Isaías', abbrev: 'is', t: 'AT', acfName: 'Isaías' },
  { folder: 'jer', hu: 'Jeremiás', pt: 'Jeremias', abbrev: 'jr', t: 'AT', acfName: 'Jeremias' },
  { folder: 'siral', hu: 'Jeremiás Siralmai', pt: 'Lamentações', abbrev: 'lm', t: 'AT', acfName: 'Lamentações' },
  { folder: 'ezek', hu: 'Ezékiel', pt: 'Ezequiel', abbrev: 'ez', t: 'AT', acfName: 'Ezequiel' },
  { folder: 'dan', hu: 'Dániel', pt: 'Daniel', abbrev: 'dn', t: 'AT', acfName: 'Daniel' },
  { folder: 'hos', hu: 'Hóseás', pt: 'Oseias', abbrev: 'os', t: 'AT', acfName: 'Oséias' },
  { folder: 'joel', hu: 'Jóel', pt: 'Joel', abbrev: 'jl', t: 'AT', acfName: 'Joel' },
  { folder: 'amos', hu: 'Ámós', pt: 'Amós', abbrev: 'am', t: 'AT', acfName: 'Amós' },
  { folder: 'abd', hu: 'Abdiás', pt: 'Obadias', abbrev: 'ob', t: 'AT', acfName: 'Obadias' },
  { folder: 'jon', hu: 'Jónás', pt: 'Jonas', abbrev: 'jn', t: 'AT', acfName: 'Jonas' },
  { folder: 'mik', hu: 'Mikeás', pt: 'Miqueias', abbrev: 'mq', t: 'AT', acfName: 'Miquéias' },
  { folder: 'nah', hu: 'Náhum', pt: 'Naum', abbrev: 'na', t: 'AT', acfName: 'Naum' },
  { folder: 'hab', hu: 'Habakuk', pt: 'Habacuque', abbrev: 'hc', t: 'AT', acfName: 'Habacuque' },
  { folder: 'sof', hu: 'Sofóniás', pt: 'Sofonias', abbrev: 'sf', t: 'AT', acfName: 'Sofonias' },
  { folder: 'agge', hu: 'Aggeus', pt: 'Ageu', abbrev: 'ag', t: 'AT', acfName: 'Ageu' },
  { folder: 'zak', hu: 'Zakariás', pt: 'Zacarias', abbrev: 'zc', t: 'AT', acfName: 'Zacarias' },
  { folder: 'malak', hu: 'Malakiás', pt: 'Malaquias', abbrev: 'ml', t: 'AT', acfName: 'Malaquias' },

  // Novo Testamento (27)
  { folder: 'mat', hu: 'Máté', pt: 'Mateus', abbrev: 'mt', t: 'NT', acfName: 'Mateus' },
  { folder: 'mark', hu: 'Márk', pt: 'Marcos', abbrev: 'mc', t: 'NT', acfName: 'Marcos' },
  { folder: 'luk', hu: 'Lukács', pt: 'Lucas', abbrev: 'lc', t: 'NT', acfName: 'Lucas' },
  { folder: 'jan', hu: 'János', pt: 'João', abbrev: 'jo', t: 'NT', acfName: 'João' },
  { folder: 'csel', hu: 'Apostolok Cselekedetei', pt: 'Atos', abbrev: 'at', t: 'NT', acfName: 'Atos' },
  { folder: 'rom', hu: 'Róma', pt: 'Romanos', abbrev: 'rm', t: 'NT', acfName: 'Romanos' },
  { folder: '1-kor', hu: '1 Korinthus', pt: '1 Coríntios', abbrev: '1co', t: 'NT', acfName: '1 Coríntios' },
  { folder: '2-kor', hu: '2 Korinthus', pt: '2 Coríntios', abbrev: '2co', t: 'NT', acfName: '2 Coríntios' },
  { folder: 'gal', hu: 'Galata', pt: 'Gálatas', abbrev: 'gl', t: 'NT', acfName: 'Gálatas' },
  { folder: 'efez', hu: 'Efézus', pt: 'Efésios', abbrev: 'ef', t: 'NT', acfName: 'Efésios' },
  { folder: 'fil', hu: 'Filippi', pt: 'Filipenses', abbrev: 'fp', t: 'NT', acfName: 'Filipenses' },
  { folder: 'kol', hu: 'Kolossé', pt: 'Colossenses', abbrev: 'cl', t: 'NT', acfName: 'Colossenses' },
  { folder: '1-thess', hu: '1 Thessalónika', pt: '1 Tessalonicenses', abbrev: '1ts', t: 'NT', acfName: '1 Tessalonicenses' },
  { folder: '2-thess', hu: '2 Thessalónika', pt: '2 Tessalonicenses', abbrev: '2ts', t: 'NT', acfName: '2 Tessalonicenses' },
  { folder: '1-tim', hu: '1 Timótheus', pt: '1 Timóteo', abbrev: '1tm', t: 'NT', acfName: '1 Timóteo' },
  { folder: '2-tim', hu: '2 Timótheus', pt: '2 Timóteo', abbrev: '2tm', t: 'NT', acfName: '2 Timóteo' },
  { folder: 'tit', hu: 'Titusz', pt: 'Tito', abbrev: 'tt', t: 'NT', acfName: 'Tito' },
  { folder: 'filem', hu: 'Filemon', pt: 'Filemom', abbrev: 'fm', t: 'NT', acfName: 'Filemom' },
  { folder: 'zsid', hu: 'Zsidók', pt: 'Hebreus', abbrev: 'hb', t: 'NT', acfName: 'Hebreus' },
  { folder: 'jak', hu: 'Jakab', pt: 'Tiago', abbrev: 'tg', t: 'NT', acfName: 'Tiago' },
  { folder: '1-pet', hu: '1 Péter', pt: '1 Pedro', abbrev: '1pe', t: 'NT', acfName: '1 Pedro' },
  { folder: '2-pet', hu: '2 Péter', pt: '2 Pedro', abbrev: '2pe', t: 'NT', acfName: '2 Pedro' },
  { folder: '1-jan', hu: '1 János', pt: '1 João', abbrev: '1jo', t: 'NT', acfName: '1 João' },
  { folder: '2-jan', hu: '2 János', pt: '2 João', abbrev: '2jo', t: 'NT', acfName: '2 João' },
  { folder: '3-jan', hu: '3 János', pt: '3 João', abbrev: '3jo', t: 'NT', acfName: '3 João' },
  { folder: 'jud', hu: 'Júdás', pt: 'Judas', abbrev: 'jd', t: 'NT', acfName: 'Judas' },
  { folder: 'jel', hu: 'Jelenések', pt: 'Apocalipse', abbrev: 'ap', t: 'NT', acfName: 'Apocalipse' }
];

const folderToBook = new Map();
for (let i = 0; i < bookList.length; i++) {
  const b = bookList[i];
  b.index = i + 1;
  folderToBook.set(b.folder, b);
}

// 1. Load Portuguese ACF Bible
console.log('Carregando Bíblia ACF em Português...');
const acfMap = new Map(); // "Livro_Cap_Ver" -> text
if (fs.existsSync(acfCsvPath)) {
  const lines = fs.readFileSync(acfCsvPath, 'utf8').split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const parts = parseCsvLine(lines[i]);
    if (parts.length >= 5) {
      const bName = parts[0].trim();
      const ch = parseInt(parts[1], 10);
      const v = parseInt(parts[2], 10);
      const txt = parts[4].trim();
      acfMap.set(`${bName}_${ch}_${v}`, txt);
    }
  }
  console.log(`Carregados ${acfMap.size} versículos da ACF.`);
} else {
  console.warn('Arquivo ACF não encontrado em:', acfCsvPath);
}

// Helper to parse note href
function parseNoteHref(href) {
  // e.g. "../../o/1-moz/chap002.html#para_4" or "chap002.html#para_4" or "../uj/mat/chap001.html#para_18"
  const clean = href.replace(/\\/g, '/');
  const m = clean.match(/(?:(?:o|uj)\/)?([a-z0-9\-]+)\/chap(\d+)\.html(?:#para_(\d+))?/i);
  if (m) {
    const fld = m[1].toLowerCase();
    const ch = parseInt(m[2], 10);
    const v = m[3] ? parseInt(m[3], 10) : 1;
    const targetBook = folderToBook.get(fld);
    if (targetBook) {
      return {
        bookId: targetBook.folder,
        bookPt: targetBook.pt,
        bookHu: targetBook.hu,
        ch,
        v
      };
    }
  }
  return null;
}

// 2. Process all books
console.log('\nProcessando os 66 livros da Bíblia Húngara...');
const catalog = {
  title: 'Szent Biblia · Bíblia Húngara (Vizsolyi Biblia)',
  translator: 'Károli Gáspár',
  year: 1590,
  language: 'hu-HU / pt-BR',
  totalBooks: 66,
  totalVerses: 0,
  totalNotes: 0,
  books: []
};

let grandTotalVerses = 0;
let grandTotalNotes = 0;

for (const b of bookList) {
  const sub = b.t === 'AT' ? 'o' : 'uj';
  const bookDir = path.join(htmlDir, sub, b.folder);
  if (!fs.existsSync(bookDir)) {
    console.error(`Pasta não encontrada para ${b.folder}`);
    continue;
  }

  const files = fs.readdirSync(bookDir)
    .filter(f => f.startsWith('chap') && f.endsWith('.html'))
    .sort((a, b) => {
      const numA = parseInt(a.replace(/\D/g, ''), 10);
      const numB = parseInt(b.replace(/\D/g, ''), 10);
      return numA - numB;
    });

  let bookTitleHu = '';
  let bookVersesCount = 0;
  let bookNotesCount = 0;
  const chaptersData = {};

  for (const f of files) {
    const chNum = parseInt(f.replace(/\D/g, ''), 10);
    const fPath = path.join(bookDir, f);
    const html = fs.readFileSync(fPath, 'utf8');

    // Extract book title if not already found
    if (!bookTitleHu) {
      const h1m = html.match(/<H1>([\s\S]*?)<\/H1>/i);
      if (h1m) {
        bookTitleHu = decodeHungarian(h1m[1]);
      }
    }

    const items = html.split(/<LI>/i);
    const chapterVerses = [];

    for (let i = 1; i < items.length; i++) {
      const item = items[i];
      const paraMatch = item.match(/<A\s+NAME="para_(\d+)">([\s\S]*?)<\/A>/i);
      if (!paraMatch) continue;

      const verseNum = parseInt(paraMatch[1], 10);
      const textHu = decodeHungarian(paraMatch[2]).replace(/\s+/g, ' ');

      // Lookup ACF Portuguese translation
      const textPt = acfMap.get(`${b.acfName}_${chNum}_${verseNum}`) || '';

      // Notes
      const afterVerse = item.substring(paraMatch.index + paraMatch[0].length);
      const linkRegex = /<A\s+HREF="([^"]+)">([\s\S]*?)<\/A>/gi;
      let match;
      const notes = [];

      while ((match = linkRegex.exec(afterVerse)) !== null) {
        const href = match[1];
        const refStr = decodeHungarian(match[2]).trim();
        if (refStr) {
          const parsedTarget = parseNoteHref(href);
          notes.push({
            ref: refStr,
            target: parsedTarget
          });
        }
      }

      bookVersesCount++;
      bookNotesCount += notes.length;

      chapterVerses.push({
        n: verseNum,
        t_hu: textHu,
        t_pt: textPt,
        notes: notes
      });
    }

    chaptersData[chNum] = chapterVerses;
  }

  grandTotalVerses += bookVersesCount;
  grandTotalNotes += bookNotesCount;

  const bookJson = {
    id: b.folder,
    index: b.index,
    name: b.pt,
    nameHu: b.hu,
    titleHu: bookTitleHu || b.hu,
    testament: b.t,
    totalChapters: files.length,
    versesCount: bookVersesCount,
    notesCount: bookNotesCount,
    chapters: chaptersData
  };

  fs.writeFileSync(
    path.join(outputBooksDir, `${b.folder}.json`),
    JSON.stringify(bookJson)
  );

  catalog.books.push({
    id: b.folder,
    index: b.index,
    name: b.pt,
    nameHu: b.hu,
    titleHu: bookTitleHu || b.hu,
    abbrev: b.abbrev,
    testament: b.t,
    totalChapters: files.length,
    versesCount: bookVersesCount,
    notesCount: bookNotesCount,
    file: `${b.folder}.json`
  });

  console.log(`✓ [${b.index}/66] ${b.pt} (${b.hu}) - ${files.length} caps, ${bookVersesCount} versos, ${bookNotesCount} notas`);
}

catalog.totalVerses = grandTotalVerses;
catalog.totalNotes = grandTotalNotes;

fs.writeFileSync(
  path.join(outputDataDir, 'catalog.json'),
  JSON.stringify(catalog, null, 2)
);

console.log('\n--- RESUMO DA COMPILAÇÃO ---');
console.log(`Total de Livros: ${catalog.totalBooks}`);
console.log(`Total de Versículos: ${grandTotalVerses}`);
console.log(`Total de Notas e Referências: ${grandTotalNotes}`);

// 3. Process names index
console.log('\nProcessando o Névmutató (Índice de Nomes Bíblicos)...');
const namesDir = path.join(htmlDir, 'names');
if (fs.existsSync(namesDir)) {
  const nameFiles = fs.readdirSync(namesDir).filter(f => f.endsWith('.html') && f !== 'index.html');
  const namesIndex = [];

  for (const nf of nameFiles) {
    const raw = fs.readFileSync(path.join(namesDir, nf), 'utf8');
    const h1m = raw.match(/<H1>([\s\S]*?)<\/H1>/i);
    const nameStr = h1m ? decodeHungarian(h1m[1]) : nf.replace('.html', '');
    
    // Parse references
    // <LI><A HREF="../o/1-moz/chap003.html">Title, X Fejezet</A><BR>Versek: <A HREF="...#para_Y">Y</A>, ...
    const liItems = raw.split(/<LI>/i);
    const refs = [];

    for (let i = 1; i < liItems.length; i++) {
      const item = liItems[i];
      const chapLinkMatch = item.match(/<A\s+HREF="([^"]+)">([\s\S]*?)<\/A>/i);
      if (!chapLinkMatch) continue;

      const href = chapLinkMatch[1];
      const chapHeader = decodeHungarian(chapLinkMatch[2]);
      const targetMatch = href.match(/(?:o|uj)\/([a-z0-9\-]+)\/chap(\d+)\.html/i);
      if (!targetMatch) continue;

      const fld = targetMatch[1].toLowerCase();
      const ch = parseInt(targetMatch[2], 10);
      const bObj = folderToBook.get(fld);
      if (!bObj) continue;

      // Extract verse numbers
      const verseMatches = [...item.matchAll(/<A\s+HREF="[^"]*#para_(\d+)">(\d+)<\/A>/gi)];
      const verses = verseMatches.map(m => parseInt(m[1], 10));

      refs.push({
        bookId: bObj.folder,
        bookPt: bObj.pt,
        bookHu: bObj.hu,
        ch,
        verses
      });
    }

    if (refs.length > 0) {
      namesIndex.push({
        name: nameStr,
        file: nf,
        occurrences: refs.reduce((sum, r) => sum + r.verses.length, 0),
        references: refs
      });
    }
  }

  // Sort alphabetically
  namesIndex.sort((a, b) => a.name.localeCompare(b.name, 'hu'));

  fs.writeFileSync(
    path.join(outputDataDir, 'names_index.json'),
    JSON.stringify(namesIndex)
  );

  console.log(`Compilados ${namesIndex.length} nomes bíblicos no Névmutató.`);
}

