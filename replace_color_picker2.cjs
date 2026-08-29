const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'components', 'editor', 'craft');

// This time we use [\s\S]*? to lazily match anything including newlines and >
const genericRegex = /<div className="flex(?: items-center)? gap-2">[\s\S]*?<input[\s\S]*?type="color"[\s\S]*?value=\{([^}]+)\}[\s\S]*?onChange=\{\(e\) => ([^}]+)\.target\.value\)}[\s\S]*?\/>[\s\S]*?<input[\s\S]*?type="text"[\s\S]*?\/>[\s\S]*?<\/div>/g;

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // We already added the import, so don't need to do it again if it exists
  
  content = content.replace(genericRegex, (match, valueContent, onChangeBody) => {
      let val = valueContent.split('||')[0].trim();
      let def = valueContent.split('||')[1] ? valueContent.split('||')[1].trim() : "'#000000'";
      return `<ColorPickerControl value={${val}} onChange={(val) => ${onChangeBody}val)} defaultHex={${def}} />`;
  });

  if (content !== originalContent) {
    // Make sure import exists
    if (!content.includes('ColorPickerControl')) {
        const importStatement = "import { ColorPickerControl } from '../settings/ColorPickerControl';\n";
        const lastImportIndex = content.lastIndexOf('import ');
        const endOfLastImport = content.indexOf('\n', lastImportIndex);
        content = content.slice(0, endOfLastImport + 1) + importStatement + content.slice(endOfLastImport + 1);
    }
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Processed', filePath);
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
