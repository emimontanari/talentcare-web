from fontTools.ttLib import TTFont as F
import os
p=os.path.join(os.environ['INTER_DIR'],'Inter_')
f=F(p+'400Regular.ttf')
b=F(p+'700Bold.ttf')
a=.42
mix=lambda i,j: round(i*(1-a)+j*a)
for name in f.getGlyphOrder():
    g,g2=f['glyf'][name],b['glyf'][name]
    if g.isComposite() and g2.isComposite():
        for c,c2 in zip(g.components,g2.components):
            if c.glyphName==c2.glyphName and hasattr(c,'x') and hasattr(c2,'x'):
                c.x,c.y=mix(c.x,c2.x),mix(c.y,c2.y)
    elif hasattr(g,'coordinates') and hasattr(g2,'coordinates') and len(g.coordinates)==len(g2.coordinates):
        for i in range(len(g.coordinates)):
            x,y=g.coordinates[i];X,Y=g2.coordinates[i]
            g.coordinates[i]=(mix(x,X),mix(y,Y))
    if name in b['hmtx'].metrics:
        f['hmtx'].metrics[name]=tuple(mix(t,w) for t,w in zip(f['hmtx'][name],b['hmtx'][name]))
for name in f['name'].names:
    if name.nameID in (1,3,4,6,16):
        name.string='TCDisplayMedium'.encode(name.getEncoding())
f['OS/2'].usWeightClass=525
f.save(os.path.join(os.environ['RENDER_DIR'],'medium.ttf'))
