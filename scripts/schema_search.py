p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
for needle in [b'fontColor', b'textColor', b'fontWeight', b'textAnimation']:
    pos=0; occ=[]
    while True:
        i=b.find(needle,pos)
        if i==-1: break
        occ.append(i); pos=i+1
    print('NEEDLE',needle,'COUNT',len(occ))
    if occ:
        i=occ[0]
        print(repr(b[max(0,i-200):i+300]))
