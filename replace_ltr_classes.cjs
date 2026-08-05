const fs = require('fs');
const path = require('path');

const dir = './src';

const regexMap = [
  { pattern: /\bml-(\d+|auto|px|\[.*?\])\b/g, replacement: 'ms-$1' },
  { pattern: /\bmr-(\d+|auto|px|\[.*?\])\b/g, replacement: 'me-$1' },
  { pattern: /\bpl-(\d+|px|\[.*?\])\b/g, replacement: 'ps-$1' },
  { pattern: /\bpr-(\d+|px|\[.*?\])\b/g, replacement: 'pe-$1' },
  { pattern: /\btext-left\b/g, replacement: 'text-start' },
  { pattern: /\btext-right\b/g, replacement: 'text-end' },
  { pattern: /\bleft-(\d+|auto|full|px|1\/2|1\/3|2\/3|1\/4|2\/4|3\/4|\[.*?\])\b/g, replacement: 'start-$1' },
  { pattern: /\bright-(\d+|auto|full|px|1\/2|1\/3|2\/3|1\/4|2\/4|3\/4|\[.*?\])\b/g, replacement: 'end-$1' },
  { pattern: /\b-left-(\d+|auto|full|px|1\/2|1\/3|2\/3|1\/4|2\/4|3\/4|\[.*?\])\b/g, replacement: '-start-$1' },
  { pattern: /\b-right-(\d+|auto|full|px|1\/2|1\/3|2\/3|1\/4|2\/4|3\/4|\[.*?\])\b/g, replacement: '-end-$1' },
  { pattern: /\bborder-l(-\d+)?\b/g, replacement: 'border-s$1' },
  { pattern: /\bborder-r(-\d+)?\b/g, replacement: 'border-e$1' },
  { pattern: /\brounded-l(-[a-z]+)?\b/g, replacement: 'rounded-s$1' },
  { pattern: /\brounded-r(-[a-z]+)?\b/g, replacement: 'rounded-e$1' },
  // Handle space-x
  { 
    pattern: /\bspace-x-(\d+|px|\[.*?\])\b(?! rtl:space-x-reverse)/g, 
    replacement: 'space-x-$1 rtl:space-x-reverse' 
  },
  // Handle translate-x- positive
  { 
    pattern: /(?<!-)\btranslate-x-(\d+|full|px|1\/2|1\/3|2\/3|1\/4|2\/4|3\/4|\[.*?\])\b(?! rtl:-translate-x-)/g, 
    replacement: 'translate-x-$1 rtl:-translate-x-$1' 
  },
  // Handle translate-x- negative
  { 
    pattern: /\B-translate-x-(\d+|full|px|1\/2|1\/3|2\/3|1\/4|2\/4|3\/4|\[.*?\])\b(?! rtl:translate-x-)/g, 
    replacement: '-translate-x-$1 rtl:translate-x-$1' 
  }
];

function walk(dir) {
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      walk(file);
    } else if (file.endsWith('.vue')) {
      let content = fs.readFileSync(file, 'utf8');
      let changed = false;
      
      regexMap.forEach(rule => {
        const newContent = content.replace(rule.pattern, rule.replacement);
        if (newContent !== content) {
          content = newContent;
          changed = true;
        }
      });
      
      if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated:', file);
      }
    }
  });
}

walk(dir);
console.log('Done.');
