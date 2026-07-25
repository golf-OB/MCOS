import json
with open('dashboard/repo_data.json', 'r', encoding='utf-8') as f:
    d = json.load(f)
caps = d.get('capabilities', [])
print('capabilities count:', len(caps))
if caps:
    print('first cap id:', caps[0].get('id'))
