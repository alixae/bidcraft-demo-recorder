p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
needle=b'trimRegions'
pos=0
occ=[]
while True:
    i=b.find(needle,pos)
    if i==-1: break
    occ.append(i)
    pos=i+1
print('occurrences:',len(occ))
for i in occ:
    s=max(0,i-120); e=min(len(b),i+260)
    print('---',i)
    print(repr(b[s:e]))
