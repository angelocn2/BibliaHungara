const fs = require('fs');
const path = require('path');

const sample = path.join('biblia hungara - html', 'names', 'A\'da\'m.html');
const content = fs.readFileSync(sample, 'utf8');
console.log(content.slice(0, 600));

