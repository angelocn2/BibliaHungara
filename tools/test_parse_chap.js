const fs = require('fs');
const path = require('path');

function decodeHungarianHtml(str) {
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
    .replace(/&nbsp;/g, ' ');
}

const file = path.join('biblia hungara - html', 'o', '1-moz', 'chap001.html');
const html = fs.readFileSync(file, 'utf8');

// Parse <LI><A NAME="para_X">verse text</A><BR>
// optional notes: <A HREF="...">ref text</A>, ...
const items = html.split(/<LI>/i);
console.log('Total split items:', items.length - 1);

for (let i = 1; i <= Math.min(3, items.length - 1); i++) {
  const item = items[i];
  const verseMatch = item.match(/<A NAME="para_(\d+)">([\s\S]*?)<\/A>/i);
  if (verseMatch) {
    const verseNum = parseInt(verseMatch[1], 10);
    const verseText = decodeHungarianHtml(verseMatch[2].trim().replace(/\s+/g, ' '));
    console.log(`\n--- Versículo ${verseNum} ---`);
    console.log('Texto:', verseText);

    // Extract notes / cross-references
    const notesPart = item.substring(verseMatch[0].length);
    const linkRegex = /<A HREF="([^"]+)">([\s\S]*?)<\/A>/gi;
    let match;
    const notes = [];
    while ((match = linkRegex.exec(notesPart)) !== null) {
      notes.push({
        href: match[1],
        ref: decodeHungarianHtml(match[2].trim())
      });
    }
    console.log('Notas/Referências cruzadas:', notes);
  }
}

