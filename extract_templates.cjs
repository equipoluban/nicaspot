const fs = require('fs');

const logPath = 'c:\\Users\\carlo\\.gemini\\antigravity-ide\\brain\\7f28a40f-395a-4147-a0d1-b79eb8cbc382\\.system_generated\\logs\\transcript_full.jsonl';
const templates = [];

const content = fs.readFileSync(logPath, 'utf-8');
const lines = content.split('\n');

for (const line of lines) {
    if (!line.trim()) continue;
    try {
        const data = JSON.parse(line);
        if (data.type === 'USER_INPUT' && data.content) {
            const matches = [...data.content.matchAll(/<!-- Template:\s*(.*?)\s*-->([\s\S]*?)(?=<!-- Template:|$)/g)];
            for (const match of matches) {
                const name = match[1].trim();
                let html = match[2].trim();
                
                if (html.includes('<USER_REQUEST>')) continue;
                if (html.includes('</USER_REQUEST>')) {
                    html = html.split('</USER_REQUEST>')[0].trim();
                }
                
                // only add if it looks like html
                if (html.startsWith('<!DOCTYPE html>') || html.startsWith('<html')) {
                    templates.push({ name, html });
                }
            }
        }
    } catch (e) {
        // ignore parse errors
    }
}

// deduplicate
const uniqueTemplates = [];
const seenNames = new Set();
for (const t of templates) {
    if (!seenNames.has(t.name)) {
        seenNames.add(t.name);
        uniqueTemplates.push(t);
    }
}

uniqueTemplates.forEach((t, idx) => console.log(`[${idx+1}] ${t.name}`));

fs.writeFileSync('extracted_templates.json', JSON.stringify(uniqueTemplates, null, 2), 'utf-8');
console.log('Saved to extracted_templates.json');
