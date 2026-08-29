import json
import re

log_path = r"c:\Users\carlo\.gemini\antigravity-ide\brain\7f28a40f-395a-4147-a0d1-b79eb8cbc382\.system_generated\logs\transcript_full.jsonl"
templates = []

with open(log_path, 'r', encoding='utf-8') as f:
    for line in f:
        data = json.loads(line)
        if data.get('type') == 'USER_INPUT':
            content = data.get('content', '')
            if '<!-- Template:' in content:
                # Find all template blocks
                matches = re.finditer(r'<!-- Template:(.*?)-->(.*?)(?=<!-- Template:|$)', content, re.DOTALL)
                for match in matches:
                    name = match.group(1).strip()
                    html = match.group(2).strip()
                    # clean up trailing tags if it grabbed more
                    if '<USER_REQUEST>' in html:
                        continue
                    if '</USER_REQUEST>' in html:
                        html = html.split('</USER_REQUEST>')[0].strip()
                    
                    templates.append({
                        'name': name,
                        'html': html
                    })

for idx, t in enumerate(templates):
    print(f"[{idx+1}] {t['name']}")
    
with open('extracted_templates.json', 'w', encoding='utf-8') as out:
    json.dump(templates, out, indent=2, ensure_ascii=False)
