p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
for key in [b'trimRegions', b'zoomRegions', b'annotationRegions', b'speedRegions']:
    i=b.find(key)
    print(key, i)
    if i!=-1:
        s=max(0,i-300); e=min(len(b),i+800)
        print(repr(b[s:e]))
        print('---')
