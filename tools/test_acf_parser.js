const fs = require('fs');

function parseCsvLine(line) {
  // Livro,Capitulo,Versiculo,Referencia,Texto
  // Text might be quoted with commas inside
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

const path = require('path');
const acfCsvPath = process.env.ACF_CSV_PATH || path.resolve(__dirname, '..', 'biblia_acf_completa.csv');
const lines = fs.readFileSync(acfCsvPath, 'utf8').split(/\r?\n/);
let parsedCount = 0;
for (let i = 1; i < lines.length; i++) {
  if (!lines[i].trim()) continue;
  const p = parseCsvLine(lines[i]);
  if (p.length < 5) {
    console.error(`Malformed line ${i}:`, lines[i]);
  } else {
    parsedCount++;
  }
}
console.log(`Successfully parsed ${parsedCount} verses out of ${lines.length - 1} lines.`);

