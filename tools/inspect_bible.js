const fs = require('fs');
const path = require('path');

const baseDir = path.resolve('.');
const htmlDir = path.join(baseDir, 'biblia hungara - html');
const otDir = path.join(htmlDir, 'o');
const ntDir = path.join(htmlDir, 'uj');

const otBooks = fs.readdirSync(otDir).filter(f => fs.statSync(path.join(otDir, f)).isDirectory());
const ntBooks = fs.readdirSync(ntDir).filter(f => fs.statSync(path.join(ntDir, f)).isDirectory());

console.log('OT Book count:', otBooks.length);
console.log('OT Books:', otBooks.join(', '));
console.log('NT Book count:', ntBooks.length);
console.log('NT Books:', ntBooks.join(', '));

// Inspect sample chapter 1-moz/chap001.html
const samplePath = path.join(otDir, '1-moz', 'chap001.html');
const content = fs.readFileSync(samplePath, 'utf8');
console.log('Sample file size:', content.length);
console.log('First 500 chars:');
console.log(content.slice(0, 500));

