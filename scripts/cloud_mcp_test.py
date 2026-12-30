import json
import os
import subprocess
import sys

os.environ.setdefault('DISPLAY', ':99')

# Make a tiny source video.
subprocess.run(
    ['ffmpeg', '-y', '-f', 'lavfi', '-i', 'testsrc=duration=3:size=1280x720:rate=30',
     '-pix_fmt', 'yuv420p', '/tmp/test.mp4'],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)

init = {"jsonrpc": "2.0", "id": 1, "method": "initialize",
       "params": {"protocolVersion": "2024-11-05", "capabilities": {},
                  "clientInfo": {"name": "test", "version": "1.0"}}}
tools = {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}
create = {"jsonrpc": "2.0", "id": 3, "method": "tools/call",
          "params": {"name": "createProject",
                     "arguments": {"videoPath": "/tmp/test.mp4", "title": "Cloud Test"}}}

with open('/tmp/reqs1.jsonl', 'w') as f:
    for r in (init, tools, create):
        f.write(json.dumps(r) + '\n')

with open('/tmp/reqs1.jsonl', 'rb') as stdin, open('/tmp/mcp1.out', 'w') as stdout:
    proc = subprocess.run(['openscreen', 'mcp'], stdin=stdin, stdout=stdout,
                         stderr=subprocess.STDOUT, timeout=120)
print('mcp1 exit:', proc.returncode)

project_id = None
export_schema = None
for line in open('/tmp/mcp1.out'):
    try:
        o = json.loads(line)
    except Exception:
        continue
    if o.get('id') == 2:
        for t in o.get('result', {}).get('tools', []):
            if t['name'] == 'exportVideo':
                export_schema = t.get('inputSchema')
    if o.get('id') == 3:
        res = o.get('result', {})
        # Try common locations.
        for key in ('projectId', 'project_id', 'id'):
            if isinstance(res, dict) and key in res:
                project_id = res[key]
        # Also search nested content text.
        if project_id is None:
            txt = json.dumps(res)
            print('createProject raw result:', txt[:2000])

print('projectId:', project_id)
if export_schema:
    print('exportVideo schema:', json.dumps(export_schema, indent=2)[:4000])

if project_id is None:
    # Try to find any openscreen project file path.
    import glob
    print('project files:', glob.glob('/**/*.openscreen', recursive=True)[:10])
    sys.exit(0)

with open('/tmp/project_id.txt', 'w') as f:
    f.write(str(project_id))

# Attempt exportVideo with a few plausible argument sets.
for args in (
    {"projectId": project_id, "outputPath": "/tmp/export.mp4"},
    {"projectId": project_id, "outputPath": "/tmp/export.mp4", "format": "mp4"},
):
    export = {"jsonrpc": "2.0", "id": 4, "method": "tools/call",
              "params": {"name": "exportVideo", "arguments": args}}
    with open('/tmp/reqs2.jsonl', 'w') as f:
        f.write(json.dumps(init) + '\n')
        f.write(json.dumps(export) + '\n')
    with open('/tmp/reqs2.jsonl', 'rb') as stdin, open('/tmp/mcp2.out', 'w') as stdout:
        proc = subprocess.run(['openscreen', 'mcp'], stdin=stdin, stdout=stdout,
                             stderr=subprocess.STDOUT, timeout=180)
    print('export attempt', args, 'exit', proc.returncode)
    for line in open('/tmp/mcp2.out'):
        try:
            o = json.loads(line)
        except Exception:
            continue
        if o.get('id') == 4:
            print('export result:', json.dumps(o)[:3000])
    # stop after first non-error? We'll just try first.
    break

import glob
print('project files:', glob.glob('/**/*.openscreen', recursive=True)[:10])
print('export files:', glob.glob('/tmp/export.*'))
