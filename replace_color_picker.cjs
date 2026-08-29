const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'components', 'editor', 'craft');

// Regex to find the color input block
// It usually looks like:
/*
  <div className="flex items-center gap-2">
    <input 
      type="color" 
      value={backgroundColor || '#3b82f6'} 
      onChange={(e) => setProp(props => props.backgroundColor = e.target.value)} 
      className="h-8 w-8 rounded border p-0 cursor-pointer"
    />
    <input 
      type="text" 
      value={backgroundColor || ''} 
      ...
    />
  </div>
*/
const colorBlockRegex = /<div className="flex(?: items-center)? gap-2">\s*<input\s+type="color"\s+value=\{([^|]+?)\s*\|\|\s*'([^']+)'\}\s+onChange=\{\(e\)\s*=>\s*([^}]+)\.target\.value\)}\s+className="[^"]+"\s*\/>\s*<input\s+type="text"\s+value=\{[^}]+\}\s+onChange=\{[^}]+\}\s+className="[^"]+"\s*\/>\s*<\/div>/g;

// Fallback for cases with `setResponsiveProp`
const responsiveColorRegex = /<div className="flex(?: items-center)? gap-2">\s*<input\s+type="color"\s+value=\{([^|]+?)(?:\s*\|\|\s*'([^']+)')?\}\s+onChange=\{\(e\)\s*=>\s*([^}]+)\.target\.value\)}\s+className="[^"]+"\s*\/>\s*<input\s+type="text"\s+value=\{[^}]+\}\s+onChange=\{[^}]+\}\s+className="[^"]+"\s*\/>\s*<\/div>/g;


function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Add import if it has color inputs
  if (content.includes('type="color"')) {
    if (!content.includes('ColorPickerControl')) {
      const importStatement = "import { ColorPickerControl } from '../settings/ColorPickerControl';\n";
      // insert after last import
      const lastImportIndex = content.lastIndexOf('import ');
      const endOfLastImport = content.indexOf('\n', lastImportIndex);
      content = content.slice(0, endOfLastImport + 1) + importStatement + content.slice(endOfLastImport + 1);
      modified = true;
    }

    // A more generic regex to capture the whole flex container with type="color" inside
    const blocks = [];
    let match;
    const genericRegex = /<div[^>]*gap-2[^>]*>\s*<input[^>]*type="color"[^>]*value={([^}]+)}[^>]*onChange={\(e\)\s*=>\s*([^}]+)\.target\.value\)}[^>]*\/>\s*<input[^>]*type="text"[^>]*\/>\s*<\/div>/g;

    content = content.replace(genericRegex, (match, valueContent, onChangeBody) => {
        // valueContent might be `backgroundColor || '#ffffff'` or `currentColor`
        let val = valueContent.split('||')[0].trim();
        let def = valueContent.split('||')[1] ? valueContent.split('||')[1].trim() : "'#000000'";
        return `<ColorPickerControl value={${val}} onChange={(val) => ${onChangeBody}val)} defaultHex={${def}} />`;
    });

    // Write back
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
