p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
for needle in [b'focusMode', b'zoomRegions', b'cameraFullscreenRegions']:
    i=b.find(needle)
    print('NEEDLE',needle,'FIRST',i)
    if i!=-1:
        print(repr(b[max(0,i-500):i+500]))
        print('===')
