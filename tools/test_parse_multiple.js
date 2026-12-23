const fs = require('fs');
const path = require('path');

function decodeHungarianHtml(str) {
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
    .replace(/<[^>]+>/g, '') // strip remaining tags
    .trim();
}

function parseChapterHtml(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  // Match verses. In the HTML, each verse is inside <OL> ... <LI><A NAME="para_X">text</A><BR> [optional notes]
  const items = html.split(/<LI>/i);
  const verses = [];

  for (let i = 1; i < items.length; i++) {
    const item = items[i];
    const paraMatch = item.match(/<A\s+NAME="para_(\d+)">([\s\S]*?)<\/A>/i);
    if (!paraMatch) continue;

    const verseNum = parseInt(paraMatch[1], 10);
    const verseText = decodeHungarianHtml(paraMatch[2]).replace(/\s+/g, ' ');

    // Extract notes
    const afterVerse = item.substring(paraMatch.index + paraMatch[0].length);
    const linkRegex = /<A\s+HREF="([^"]+)">([\s\S]*?)<\/A>/gi;
    let match;
    const notes = [];
    while ((match = linkRegex.exec(afterVerse)) !== null) {
      const href = match[1];
      const refText = decodeHungarianHtml(match[2]).trim();
      if (refText) {
        notes.push({
          href,
          ref: refText
        });
      }
    }

    verses.push({
      n: verseNum,
      text: verseText,
      notes
    });
  }
  return verses;
}

// Test on several books:
const testBooks = [
  { sub: 'o', f: '1-moz', ch: 1 },
  { sub: 'o', f: 'zsolt', ch: 23 },
  { sub: 'o', f: 'esa', ch: 53 },
  { sub: 'uj', f: 'mat', ch: 1 },
  { sub: 'uj', f: 'jan', ch: 3 },
  { sub: 'uj', f: 'rom', ch: 8 },
  { sub: 'uj', f: 'jel', ch: 22 }
];

for (const t of testBooks) {
  const chStr = String(t.ch).padStart(3, '0');
  const filePath = path.join('biblia hungara - html', t.sub, t.f, `chap${chStr}.html`);
  const verses = parseChapterHtml(filePath);
  const totalNotes = verses.reduce((sum, v) => sum + v.notes.length, 0);
  console.log(`${t.sub}/${t.f} ch ${t.ch}: ${verses.length} verses, ${totalNotes} notes. First verse: "${verses[0]?.text.slice(0, 40)}..."`);
}

