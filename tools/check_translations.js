const fs = require('fs');
const path = require('path');

const booksDir = 'app/src/main/assets/www/data/books';
let totalVerses = 0;
let missingPt = 0;
const missingList = [];

for (const f of fs.readdirSync(booksDir)) {
  const data = JSON.parse(fs.readFileSync(path.join(booksDir, f), 'utf8'));
  for (const [ch, verses] of Object.entries(data.chapters)) {
    for (const v of verses) {
      totalVerses++;
      if (!v.t_pt || v.t_pt.trim() === '') {
        missingPt++;
        if (missingList.length < 20) {
          missingList.push(`${data.name} ${ch}:${v.n}`);
        }
      }
    }
  }
}

console.log(`Total verses: ${totalVerses}`);
console.log(`Missing Portuguese (t_pt): ${missingPt}`);
if (missingList.length > 0) {
  console.log('Samples missing:', missingList.join(', '));
}

