const fs = require('fs');
const path = require('path');

const baseDir = path.resolve('.');
const htmlDir = path.join(baseDir, 'biblia hungara - html');

let realTextNotes = [];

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
        const paraMatch = item.match(/<A\s+NAME="para_(\d+)">([\s\S]*?)<\/A>/i);
        if (!paraMatch) continue;
        const vNum = parseInt(paraMatch[1], 10);
        let afterVerse = item.substring(paraMatch.index + paraMatch[0].length);
        // Remove footer
        afterVerse = afterVerse.replace(/<\/OL>[\s\S]*$/i, '');
        // Remove all links
        const stripped = afterVerse.replace(/<A\s+HREF="[^"]+">[\s\S]*?<\/A>/gi, '')
                                   .replace(/<BR\s*\/?>/gi, '')
                                   .replace(/,/g, '')
                                   .replace(/\s+/g, ' ')
                                   .trim();
        if (stripped.length > 0) {
          realTextNotes.push({ book: b, file: f, v: vNum, text: stripped });
        }
      }
    }
  }
}

checkFolder('o');
checkFolder('uj');

console.log('Real non-link text under verses:', realTextNotes.length);
if (realTextNotes.length > 0) {
  console.log('Samples:', realTextNotes.slice(0, 10));
}

