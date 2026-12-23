const fs = require('fs');

const missing = JSON.parse(fs.readFileSync('tools/missing_verses.json', 'utf8'));
console.log(`Analyzing ${missing.length} verses...`);

for (const m of missing) {
  console.log(`[${m.bookId}] ${m.book} ${m.ch}:${m.v} => "${m.t_hu}"`);
}

