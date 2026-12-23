const fs = require('fs');
const path = require('path');

const baseDir = path.resolve('.');
const htmlDir = path.join(baseDir, 'biblia hungara - html');

let textNotesFound = 0;
const textNotesSamples = [];

function checkFolder(sub) {
  const p = path.join(htmlDir, sub);
  const books = fs.readdirSync(p);
  for (const b of books) {
    const bPath = path.join(p, b);
    if (!fs.statSync(bPath).isDirectory()) continue;
    const files = fs.readdirSync(bPath).filter(f => f.startsWith('chap') && f.endsWith('.html'));
    for (const f of files) {
      const html = fs.readFileSync(path.join(bPath, f), 'utf8');
      const items = html.split(/<LI>/i);
      for (let i = 1; i < items.length; i++) {
        const item = items[i];
        // Strip out the verse itself
        const paraMatch = item.match(/<A\s+NAME="para_\d+">([\s\S]*?)<\/A>/i);
        if (!paraMatch) continue;
        const afterVerse = item.substring(paraMatch.index + paraMatch[0].length);
        // Remove all <A HREF="...">...</A> tags
        const stripped = afterVerse.replace(/<A\s+HREF="[^"]+">[\s\S]*?<\/A>/gi, '')
                                   .replace(/<BR\s*\/?>/gi, '')
                                   .replace(/,/g, '')
                                   .replace(/\s+/g, ' ')
                                   .trim();
        if (stripped.length > 5) {
          textNotesFound++;
          if (textNotesSamples.length < 20) {
            textNotesSamples.push({ book: b, file: f, extraText: stripped });
          }
        }
      }
    }
  }
}

checkFolder('o');
checkFolder('uj');

console.log('Text notes found (non-link text under verses):', textNotesFound);
console.log('Samples:', textNotesSamples);

