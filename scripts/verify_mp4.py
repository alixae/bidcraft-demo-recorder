import json,subprocess,sys
out=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate','-show_entries','format=duration','-of','json','/tmp/demo.mp4'])
d=json.loads(out)
s=d['streams'][0]
print('width',s['width'])
print('height',s['height'])
print('fps',s['r_frame_rate'])
print('duration',d['format']['duration'])
assert s['width']==1920 and s['height']==1080
assert s['r_frame_rate'] in ('30/1','30000/1001')
