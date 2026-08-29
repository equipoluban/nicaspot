const fs = require('fs');

const content = fs.readFileSync('user_templates.txt', 'utf8');

const parts = content.split(/<!--\s*Template:\s*(.*?)\s*-->/i);

const templates = [];

// parts[0] is the text before the first template (user prompt)
for (let i = 1; i < parts.length; i += 2) {
    const name = parts[i].trim();
    let html = parts[i+1].trim();
    
    // Remove any trailing text after the last </html> if any
    const htmlEndMatch = html.match(/(<\/html>)/i);
    if (htmlEndMatch) {
        html = html.substring(0, htmlEndMatch.index + 7);
    }

    templates.push({ name, html });
}

console.log(`Extracted ${templates.length} templates.`);
fs.writeFileSync('backend_node/extracted_templates.json', JSON.stringify(templates, null, 2));
