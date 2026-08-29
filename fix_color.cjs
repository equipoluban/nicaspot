const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'components', 'editor', 'craft');

// Regex to find ANY input type="color" and its associated label/wrapper if needed
// Actually, it's safer to just replace all type="color" inputs manually or use a very careful regex.

function fixFiles(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      fixFiles(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Fix the eval bug
      content = content.replace(/\beval\)/g, 'val)');
      
      // Look for any remaining <input type="color"...
      const regex = /<input[^>]*type="color"[^>]*value={([^}]+)}[^>]*onChange={\(e\) => ([^}]+)\.target\.value\)}[^>]*\/>/g;
      
      let modified = false;
      content = content.replace(regex, (match, valStr, onChangeStart) => {
          modified = true;
          let val = valStr.split('||')[0].trim();
          let def = valStr.split('||')[1] ? valStr.split('||')[1].trim() : "'#000000'";
          
          let cleanOnChange = onChangeStart;
          if (cleanOnChange.endsWith('e')) cleanOnChange = cleanOnChange.slice(0, -1);
          
          return `<ColorPickerControl value={${val}} onChange={(val) => ${cleanOnChange}val)} defaultHex={${def}} />`;
      });

      // Also we need to clean up adjacent text inputs if they existed, but since they don't match the regex they might be left behind!
      // Let's just remove any <input type="text" ... /> that are immediately after our ColorPickerControl
      const textInputRegex = /(<ColorPickerControl[^>]*\/>)[\s\S]*?<input[^>]*type="text"[^>]*className="[^"]*border[^"]*"[^>]*\/>/g;
      
      // Actually, wait. Some text inputs are legit (e.g. for URL or text content). Only those that share the exact same onChange should be removed.
      // Better way: do not auto-remove text inputs. I will manually clean up the few files remaining.

      fs.writeFileSync(fullPath, content, 'utf8');
    }
  }
}

fixFiles(directoryPath);
