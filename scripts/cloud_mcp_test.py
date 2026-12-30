import json
import os
import subprocess
import sys

os.environ.setdefault('DISPLAY', ':99')

init = {"jsonrpc": "2.0", "id": 1, "method": "initialize",
       "params": {"protocolVersion": "2024-11-05", "capabilities": {},
                  "clientInfo": {"name": "test", "version": "1.0"}}}
tools = {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}
with open('/tmp/reqs.jsonl', 'w') as f:
    f.write(json.dumps(init)+'\n')
    f.write(json.dumps(tools)+'\n')
with open('/tmp/reqs.jsonl', 'rb') as stdin, open('/tmp/mcp_tools.out', 'w') as stdout:
    proc = subprocess.run(['openscreen', 'mcp'], stdin=stdin, stdout=stdout,
                         stderr=subprocess.STDOUT, timeout=60)
print('exit:', proc.returncode)
for line in open('/tmp/mcp_tools.out'):
    try:
        o = json.loads(line)
    except Exception:
        continue
    if o.get('id') == 2:
        for t in o.get('result', {}).get('tools', []):
            if t['name'] in ('addAnnotation', 'addTrim', 'addZoom', 'setCaptionSettings', 'addSpeed'):
                print('TOOL:', t['name'])
                print(json.dumps(t.get('inputSchema'), indent=2))
