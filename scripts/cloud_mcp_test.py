import json
import os
import subprocess
import sys
import glob

os.environ.setdefault('DISPLAY', ':99')

rec = subprocess.run(
    ['openscreen', 'record', '--display', '0', '--duration', '2',
     '--project', '/tmp/recorded.openscreen', '--json'],
    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=120, text=True)
print('record exit:', rec.returncode)

# Show project info
info = subprocess.run(['openscreen', 'info', '/tmp/recorded.openscreen', '--json'],
                      stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
print('info exit:', info.returncode)
print('INFO:', info.stdout[:4000])

# Search for project files
pf = []
for base in ('/tmp', '/home', '/root'):
    pf += glob.glob(base + '/**/*.openscreen', recursive=True)
print('project files:', pf)

# Print recorded project JSON keys
try:
    d = json.load(open('/tmp/recorded.openscreen'))
    print('top keys:', list(d.keys()))
    print('media:', d.get('media'))
    print('editor keys:', list(d.get('editor', {}).keys()))
    print('full project:')
    print(json.dumps(d, indent=2)[:8000])
except Exception as e:
    print('json load error:', e)
