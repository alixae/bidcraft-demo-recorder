import json,sys,os

project_path=sys.argv[1]
timeline_path=sys.argv[2] if len(sys.argv)>2 else '/tmp/demo_timeline.json'
out_path=sys.argv[3] if len(sys.argv)>3 else project_path

with open(project_path) as f:
    project=json.load(f)

editor=project.setdefault('editor',{})
editor['autoZoomEnabled']=True
editor['exportQuality']='good'
editor['exportFormat']='mp4'
editor['padding']=0
editor['borderRadius']=0
editor['shadowIntensity']=0
editor['backgroundBlur']=0
editor['motionBlurAmount']=0
editor['depthOfField']=False

offset_ms=2000
if os.path.exists(timeline_path):
    timeline=json.load(open(timeline_path))
else:
    timeline=[]

duration_ms=project.get('media',{}).get('durationMs')
if not duration_ms:
    duration_ms=60000
trim=[]
if duration_ms > 4000:
    trim.append({'id':'trim-start','startMs':0,'endMs':min(1800,duration_ms//4)})
    trim.append({'id':'trim-end','startMs':max(0,duration_ms-1800),'endMs':duration_ms})
editor['trimRegions']=trim

annotations=[]
zooms=[]
for i,item in enumerate(timeline):
    start=max(0,item['startMs']+offset_ms)
    end=max(start+500,item['endMs']+offset_ms)
    annotations.append({
        'id':f'caption-{i+1}',
        'startMs':start,
        'endMs':end,
        'type':'text',
        'content':item['text'],
        'textContent':item['text'],
        'position':{'x':50,'y':88},
        'size':{'width':90,'height':12},
        'style':{
            'color':'#ffffff',
            'backgroundColor':'rgba(0,0,0,0.55)',
            'fontSize':40,
            'fontFamily':'Inter',
            'fontWeight':'bold',
            'fontStyle':'normal',
            'textDecoration':'none',
            'textAlign':'center',
            'textAnimation':'fade'
        },
        'zIndex':100+i
    })
    zooms.append({
        'id':f'zoom-{i+1}',
        'startMs':start+200,
        'endMs':end,
        'depth':3,
        'focus':{'cx':0.5,'cy':0.5},
        'focusMode':'auto'
    })
editor['annotationRegions']=annotations
editor['zoomRegions']=zooms

with open(out_path,'w') as f:
    json.dump(project,f,indent=2)
print('Edited project:',out_path)
print('Annotations:',len(annotations))
print('Zooms:',len(zooms))
print('Trims:',trim)
