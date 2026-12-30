p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
needle=b'zoomRegions'
i=b.find(needle)
while i!=-1:
    print('INDEX',i)
    print(repr(b[max(0,i-200):i+300]))
    print('---')
    i=b.find(needle,i+1)
    if i>2000000: break
