p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
for needle in [b'Array.isArray(O.annotationRegions)', b'annotationRegions:G', b'figureData', b'blurData']:
    pos=0; occ=[]
    while True:
        i=b.find(needle,pos)
        if i==-1: break
        occ.append(i); pos=i+1
    print('NEEDLE',needle,'COUNT',len(occ))
    for i in occ[:5]:
        s=max(0,i-400); e=min(len(b),i+900)
        chunk=b[s:e]
        # print only if contains startMs/endMs/id/type
        if b'startMs' in chunk or b'endMs' in chunk:
            print('---',i)
            print(repr(chunk))
