const fs = require('fs');
const path = require('path');

const booksDir = 'app/src/main/assets/www/data/books';
const missing = [];

for (const f of fs.readdirSync(booksDir)) {
  const data = JSON.parse(fs.readFileSync(path.join(booksDir, f), 'utf8'));
  for (const [ch, verses] of Object.entries(data.chapters)) {
    for (const v of verses) {
      if (!v.t_pt || v.t_pt.trim() === '') {
        missing.push({
          book: data.name,
          bookId: data.id,
          ch: parseInt(ch, 10),
          v: v.n,
          t_hu: v.t_hu
        });
      }
    }
  }
}

console.log(`Total missing: ${missing.length}`);
fs.writeFileSync('tools/missing_verses.json', JSON.stringify(missing, null, 2));
for (let i = 0; i < Math.min(25, missing.length); i++) {
  console.log(`${missing[i].book} ${missing[i].ch}:${missing[i].v} -> ${missing[i].t_hu}`);
}

const summary = {};
for (const item of missing) {
  const k = `${item.book} cap ${item.ch}`;
  summary[k] = (summary[k] || 0) + 1;
}
console.log('Grouped missing by book/chap:');
console.log(summary);
