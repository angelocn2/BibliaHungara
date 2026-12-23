const fs = require('fs');
const path = require('path');

const cat = JSON.parse(fs.readFileSync('app/src/main/assets/www/data/catalog.json', 'utf8'));
console.log('Catalog title:', cat.title);
console.log('Total books:', cat.totalBooks);
console.log('Total verses:', cat.totalVerses);
console.log('Total notes:', cat.totalNotes);

const mat = JSON.parse(fs.readFileSync('app/src/main/assets/www/data/books/mat.json', 'utf8'));
console.log('Matthew chapters:', Object.keys(mat.chapters).length);
console.log('Matthew v1:', JSON.stringify(mat.chapters['1'][0], null, 2));

const names = JSON.parse(fs.readFileSync('app/src/main/assets/www/data/names_index.json', 'utf8'));
console.log('Names count:', names.length);
console.log('Sample name:', JSON.stringify(names[0], null, 2));

