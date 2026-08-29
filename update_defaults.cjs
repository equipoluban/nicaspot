const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'components', 'editor', 'craft');

const replacements = [
  { regex: /'#3b82f6'/gi, replacement: "'var(--primary)'" },
  { regex: /'#2563eb'/gi, replacement: "'var(--primary)'" },
  { regex: /'#10b981'/gi, replacement: "'var(--success)'" },
  { regex: /'#ef4444'/gi, replacement: "'var(--error)'" },
  { regex: /'#1f2937'/gi, replacement: "'var(--text)'" },
  { regex: /'#111827'/gi, replacement: "'var(--text)'" },
  { regex: /'#4b5563'/gi, replacement: "'var(--text-muted)'" },
  { regex: /'#6b7280'/gi, replacement: "'var(--text-muted)'" },
  { regex: /'#e5e7eb'/gi, replacement: "'var(--border)'" }
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  replacements.forEach(r => {
    if (r.regex.test(content)) {
      content = content.replace(r.regex, r.replacement);
      modified = true;
    }
  });

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Processed colors for', filePath);
  }
}

function traverseDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverseDir(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      processFile(fullPath);
    }
  }
}

traverseDir(directoryPath);
