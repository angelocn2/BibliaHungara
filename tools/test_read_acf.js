const fs = require('fs');

const path = require('path');
const acfCsvPath = process.env.ACF_CSV_PATH || path.resolve(__dirname, '..', 'biblia_acf_completa.csv');
const lines = fs.readFileSync(acfCsvPath, 'utf8').split(/\r?\n/);
console.log('Total lines:', lines.length);

// Header: Livro,Capitulo,Versiculo,Referencia,Texto
let sampleCount = 0;
for (let i = 1; i < 10; i++) {
  console.log(lines[i]);
}

