p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
needle=b'annotationRegions'
i=b.find(needle)
while i!=-1:
    print('INDEX',i)
    print(repr(b[max(0,i-300):i+500]))
    print('---')
    i=b.find(needle,i+1)
    if i>10000000: break
