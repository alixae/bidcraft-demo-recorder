import json,subprocess,sys
raw=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate','-show_entries','format=duration','-of','json','/tmp/demo.mp4'])
d=json.loads(raw)
s=d['streams'][0]
print('RAW', raw.decode())
print('width',s['width'])
print('height',s['height'])
print('fps',s['r_frame_rate'])
print('duration',d['format']['duration'])
assert s['width']==1920 and s['height']==1080
assert '30' in s['r_frame_rate']
assert float(d['format']['duration']) > 0
