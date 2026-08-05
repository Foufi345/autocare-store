const fs = require('fs');
const path = require('path');

const dir = './src';
const ltrRegex = /\b(ml-\d+|mr-\d+|pl-\d+|pr-\d+|text-left|text-right|left-\d+|right-\d+|border-l(-\d+)?|border-r(-\d+)?|rounded-l(-[a-z]+)?|rounded-r(-[a-z]+)?|space-x-\d+|translate-x(-\d+|-[1-9]\/[1-9]|-\[.*?\])?)\b/g;

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.vue')) {
      const content = fs.readFileSync(file, 'utf8');
      let match;
      const fileHits = new Set();
      while ((match = ltrRegex.exec(content)) !== null) {
        fileHits.add(match[0]);
      }
      if (fileHits.size > 0) {
        results.push({ file, hits: Array.from(fileHits) });
      }
    }
  });
  return results;
}

const hits = walk(dir);
console.log(JSON.stringify(hits, null, 2));
