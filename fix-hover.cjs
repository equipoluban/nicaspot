const fs = require('fs');
const path = require('path');
const dir = './src/components/editor/craft';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx') && f !== 'Toolbox.jsx' && f !== 'SettingsPanel.jsx');

for (const file of files) {
  let content = fs.readFileSync(path.join(dir, file), 'utf8');
  let changed = false;

  // 1. Add useEditor import if missing
  if (!content.includes('useEditor') && content.includes('@craftjs/core')) {
    content = content.replace(/import\s+\{\s*useNode\s*\}\s+from\s+['"]@craftjs\/core['"];/, "import { useNode, useEditor } from '@craftjs/core';");
    changed = true;
  }

  // 2. Insert const { enabled } = useEditor(...) if missing
  if (!content.includes('const { enabled } = useEditor')) {
    const useNodeMatch = content.match(/const\s+\{\s*connectors[^}]+\}\s*=\s*useNode\([^)]+\);/);
    if (useNodeMatch) {
      const insertIdx = useNodeMatch.index + useNodeMatch[0].length;
      content = content.slice(0, insertIdx) + '\n  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));' + content.slice(insertIdx);
      changed = true;
    } else {
        const useNodeMatch2 = content.match(/const\s+\{\s*id[^}]+\}\s*=\s*useNode\([^)]+\);/);
        if (useNodeMatch2) {
            const insertIdx = useNodeMatch2.index + useNodeMatch2[0].length;
            content = content.slice(0, insertIdx) + '\n  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));' + content.slice(insertIdx);
            changed = true;
        }
    }
  }

  // 3. Replace hover strings
  const hoverRegex1 = /:\s*'hover:ring-1 hover:ring-primary\/50 hover:ring-inset'/g;
  if (hoverRegex1.test(content)) {
    content = content.replace(hoverRegex1, ": (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')");
    changed = true;
  }

  const hoverRegex2 = /:\s*'hover:ring-1 hover:ring-primary\/50'/g;
  if (hoverRegex2.test(content)) {
    content = content.replace(hoverRegex2, ": (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')");
    changed = true;
  }

  const hoverRegex3 = /:\s*'group-hover:ring-1 group-hover:ring-primary\/50 group-hover:ring-inset'/g;
  if (hoverRegex3.test(content)) {
    content = content.replace(hoverRegex3, ": (enabled ? 'group-hover:ring-1 group-hover:ring-primary/50 group-hover:ring-inset' : '')");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(path.join(dir, file), content, 'utf8');
    console.log('Fixed:', file);
  }
}
