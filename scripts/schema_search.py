p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
needle=b'tCe ='
i=b.find(needle)
print('INDEX',i)
print(repr(b[i:i+1200]))
