p='/opt/Openscreen/resources/app.asar'
b=open(p,'rb').read()
needle=b'annotationRegions'
pos=0
occ=[]
while True:
    i=b.find(needle,pos)
    if i==-1: break
    occ.append(i)
    pos=i+1
print('occurrences:',len(occ))
# print context around the loader occurrence near 7751333
for i in occ:
    if 7700000 < i < 7900000:
        s=max(0,i-500); e=min(len(b),i+1500)
        print('---',i)
        print(repr(b[s:e]))
