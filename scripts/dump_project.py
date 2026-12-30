import json,sys
p=sys.argv[1]
d=json.load(open(p))
print('TOP KEYS:', list(d.keys()))
print('MEDIA:', json.dumps(d.get('media'), indent=2)[:4000])
print('EDITOR KEYS:', list(d.get('editor', {}).keys()))
print('EDITOR:', json.dumps(d.get('editor'), indent=2)[:8000])
