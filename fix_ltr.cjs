const fs = require('fs');
const path = require('path');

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

      // Wrap prices with span dir="ltr"
      // Looking for {{ ... }} DA
      const priceRegex = /(\{\{.*?\}\}\s*DA)/g;
      const newContent = content.replace(priceRegex, '<span dir="ltr">$1</span>');
      if (newContent !== content) {
        content = newContent;
        changed = true;
      }
      
      // Look for phone numbers +213 ...
      const phoneRegex = /(\+213\s\d{3}\s\d{3}\s\d{3})/g;
      const newContent2 = content.replace(phoneRegex, '<span dir="ltr">$1</span>');
      if (newContent2 !== content) {
        content = newContent2;
        changed = true;
      }

      if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Fixed LTR:', file);
      }
    }
  });
}

walk('./src');
console.log('LTR fix done.');
