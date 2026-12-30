p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
needle=b'G=Array.isArray(O.annotationRegions)'
i=b.find(needle)
print('INDEX',i)
print(repr(b[i:i+5000]))
