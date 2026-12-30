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

# find openscreen files
pf = []
for base in ('/tmp', '/home', '/root'):
    pf += glob.glob(base + '/**/*.openscreen', recursive=True)
print('project files:', pf)

# MCP listProjects
init = {"jsonrpc": "2.0", "id": 1, "method": "initialize",
       "params": {"protocolVersion": "2024-11-05", "capabilities": {},
                  "clientInfo": {"name": "test", "version": "1.0"}}}
listp = {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
         "params": {"name": "listProjects", "arguments": {}}}
with open('/tmp/reqs_lp.jsonl', 'w') as f:
    f.write(json.dumps(init)+'\n')
    f.write(json.dumps(listp)+'\n')
with open('/tmp/reqs_lp.jsonl', 'rb') as stdin, open('/tmp/mcp_lp.out', 'w') as stdout:
    proc = subprocess.run(['openscreen', 'mcp'], stdin=stdin, stdout=stdout,
                         stderr=subprocess.STDOUT, timeout=60)
print('mcp exit:', proc.returncode)
for line in open('/tmp/mcp_lp.out'):
    try:
        o = json.loads(line)
    except Exception:
        continue
    if o.get('id') == 2:
        print('listProjects result:', json.dumps(o)[:4000])
