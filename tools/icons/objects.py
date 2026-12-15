import bpy, math,sys,os
from math import pi,sin,cos,radians as deg
from mathutils import Vector
from bpy import data as db, ops as op
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=int(args[1])
sc.cycles.max_bounces=8
sc.cycles.transmission_bounces=6
sc.cycles.transparent_max_bounces=6
sc.cycles.use_denoising=False
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=0.019
sc.cycles.sample_clamp_indirect=5
sc.render.resolution_x=sc.render.resolution_y=int(args[0])
sc.render.resolution_percentage=100
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.view_settings.exposure=-.05
w=sc.world=db.worlds.new('Studio');w.use_nodes=True
nt=w.node_tree
env=nt.nodes.new('ShaderNodeTexEnvironment')
env.image=db.images.load(os.path.join(bpy.utils.system_resource('DATAFILES'), 'studiolights', 'world', 'studio.exr'))
nt.links.new(env.outputs[0],nt.nodes.get('Background').inputs[0])
nt.nodes.get('Background').inputs[1].default_value=.48
def point(o,target=(0,0,0)):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
cam=db.objects.new('Camera',db.cameras.new('Lens'));sc.collection.objects.link(cam)
sc.camera=cam; cam.data.type='ORTHO';cam.location=(0,-12,0);point(cam)
def area(xyz,power,sz,ratio,tint):
    a=db.lights.new('Softbox','AREA');a.energy=power;a.shape='RECTANGLE';a.size=sz;a.size_y=sz*ratio;a.color=tint
    o=db.objects.new('Light',a);sc.collection.objects.link(o);o.location=xyz;point(o)
area((-3.5,-4.8,5.2),485,5.1,.65,(1,.986,.966))
area((3.9,-2.5,3.5),210,1.7,3,(.8,.9,1))
area((2.2,2.8,3.2),515,3,.2,(.868,.91,1))
area((-3.1,.5,-2.6),235,2.6,.17,(.58,.71,1))
area((1,-1,-5),85,3,.45,(.7,.77,.97))
def mat(n,c,metal=0,rough=.25,trans=0,coat=.25):
    m=db.materials.new(n);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*c,1)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Transmission Weight'].default_value=trans
    bs.inputs['Coat Weight'].default_value=coat
    bs.inputs['Coat Roughness'].default_value=.11
    bs.inputs['IOR'].default_value=1.48
    return m
silver=mat('Silver',(.73,.775,.855),.9,.217)
pearl=mat('Pearl',(.82,.87,.948),.38,.265)
blue=mat('Cobalt',(.009,.057,.95),.42,.19,.054,.45)
ink=mat('Carbon',(.018,.03,.064),.62,.24)
crystal=mat('Sapphire',(.002,.063,.94),.12,.118,.49,.52)
navy=mat('Royal blue',(.004,.021,.48),.43,.19)
ice=mat('Frosted',(.39,.65,.975),.27,.16,.32)
paper=mat('Opal',(.88,.93,1),.09,.255)
def empty(parent=None,rot=(0,0,0),at=(0,0,0)):
    e=db.objects.new('Part',None);sc.collection.objects.link(e);e.parent=parent;e.rotation_euler=tuple(map(deg,rot));e.location=at;return e
def finish(o,m,p,bv=0,smooth=True):
    o.data.materials.append(m)
    if smooth:
        for f in o.data.polygons:f.use_smooth=True
    if bv:
        b=o.modifiers.new('Edge','BEVEL');b.segments=6;b.width=bv;b.harden_normals=True;b.limit_method='ANGLE';b.angle_limit=deg(25)
        normal=o.modifiers.new('Face normals','WEIGHTED_NORMAL');normal.keep_sharp=True;normal.weight=40
    o.parent=p
    return o
def block(p,m,loc,sz,bevel=.04,rot=(0,0,0)):
    op.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.dimensions=sz;op.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=tuple(map(deg,rot))
    return finish(o,m,p,bevel)
def cyl(p,m,loc,r,d,bevel=.02,rot=(0,0,0),r1=None):
    op.mesh.primitive_cone_add(vertices=120,radius1=r if r1==None else r1,radius2=r,depth=d,location=loc,rotation=tuple(map(deg,rot)))
    return finish(bpy.context.object,m,p,bevel)
def globe(p,m,r,loc=(0,0,0)):
    op.mesh.primitive_uv_sphere_add(segments=112,ring_count=62,radius=r,location=loc)
    return finish(bpy.context.object,m,p)
def torus(p,m,loc,R,r,rot=(0,0,0)):
    op.mesh.primitive_torus_add(major_segments=160,minor_segments=24,major_radius=R,minor_radius=r,location=loc,rotation=tuple(map(deg,rot)))
    return finish(bpy.context.object,m,p)
def plate(p,m,loc,width,height,dep,corner,edge=.025):
    x,y,z=loc
    pts=[]
    for k,(cx,cz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(17):
            a=(k+j/16)*pi/2
            pts.append((x+(width*.5-corner)*cx+corner*cos(a),z+(height*.5-corner)*cz+corner*sin(a)))
    return extrude(p,m,pts,y,dep,edge)
def extrude(p,m,pts,y,d,bv):
    n=len(pts);verts=[(x,y+t*d*.5,z) for t in [-1,1] for x,z in pts]
    faces=[tuple(range(n)),tuple(reversed(range(n,n*2)))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,i+n,j+n,j))
    mesh=db.meshes.new('Extrusion');mesh.from_pydata(verts,[],faces);mesh.update()
    o=db.objects.new('Metal',mesh);sc.collection.objects.link(o)
    return finish(o,m,p,bv)
def link(p,m,offset,ang):
    # Rounded rectangular cross section swept along an oblong spine
    e=empty(p,(ang,0,0),(offset,0,0))
    a=.344; r=.455; w=.146; h=.13; b=.068
    points=[]
    for k,(cx,cy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(8):
            v=(k+j/7)*pi/2
            points.append(((w-b)*cx+b*cos(v),(h-b)*cy+b*sin(v)))
    verts=[];faces=[];N=len(points)
    for j in range(2):
        for i in range(81):
            t=(j-.5+i/80)*pi
            for dw,dy in points:verts.append(((1-2*j)*a+(r+dw)*cos(t),dy,(r+dw)*sin(t)))
    L=len(verts)
    for i in range(L//N):
        for j in range(N):
            x=i*N+j;y=i*N+(j+1)%N
            faces.append((x,y,(y+N)%L,(x+N)%L))
    mesh=db.meshes.new('Link');mesh.from_pydata(verts,[],faces);mesh.update()
    o=db.objects.new('Band',mesh);sc.collection.objects.link(o);finish(o,m,e)
for name in args[2:]:
    for o in list(sc.objects):
        if o.type in ['MESH','EMPTY','CURVE']: db.objects.remove(o,do_unlink=True)
    cam.data.ortho_scale=3.
    if name=='globe':
        p=empty(None,(16,-24,-11))
        globe(p,blue,1.17)
        for angle in [4,64,124]:
            torus(p,silver,(0,0,0),1.17,.067,(90,0,angle))
        for lat in [-.55,0,.55]:
            torus(p,pearl if lat==0 else silver,(0,0,1.17*sin(lat)),1.17*cos(lat),.061)
        cam.data.ortho_scale=2.95
    if name=='panel':
        p=empty(None,(16,-9,-26))
        plate(p,silver,(0,.035,0),2.72,2.25,.36,.36,.098)
        plate(p,pearl,(0,-.134,0),2.67,2.2,.085,.335,.036)
        plate(p,blue,(0,-.181,.795),2.54,.43,.095,.193,.035)
        for x in [-.995,-.79,-.585]: cyl(p,paper,(x,-.231,.795),.06,.035,.012,(90,0,0))
        for i,h in enumerate([.67,1.025,.84,1.33]):
            plate(p,blue,(i*.547-.825,-.25,-.848+h/2),.362,h,.205,.122,.06)
        cam.data.ortho_scale=3.17
    if name=='chain':
        p=empty(None,(0,-37,10))
        link(p,silver,-.604,45)
        link(p,blue,.604,-45)
        cam.data.ortho_scale=3.08
    if name=='code':
        p=empty(None,(17,10,24))
        plate(p,silver,(0,.07,0),2.66,2.22,.38,.42,.095)
        plate(p,blue,(0,-.144,0),2.6,2.16,.24,.403,.085)
        for side in [-1,1]:
            q=[(.42,.363),(.6,.536),(1.16,0),(.6,-.536),(.42,-.363),(.785,0.)]
            q=[(x*side,z) for x,z in q];q=q[::-1] if side==1 else q
            extrude(p,paper,q,-.29,.156,.048)
        block(p,pearl,(0,-.292,0),(.197,.164,1.4),.058,(0,16,0))
        cam.data.ortho_scale=3.19
    if name=='lamp':
        p=empty(None,(11,-1,-29))
        cyl(p,silver,(0,0,-1.06),.678,.119,.045)
        cyl(p,navy,(0,0,-.983),.625,.07,.023)
        cyl(p,silver,(0,0,-.077),.085,1.8,.016)
        cyl(p,blue,(0,0,.78),.29,.96,.1,r1=1.025)
        cyl(p,pearl,(0,0,1.264),.124,.041,.018)
        torus(p,pearl,(0,0,.305),.97,.024)
        cam.data.ortho_scale=2.86
    if name=='box':
        p=empty(None,(24,-4,-34))
        block(p,pearl,(0,0,-.019),(1.94,1.94,1.89),.103)
        block(p,silver,(0,0,.655),(1.957,1.957,.076),.03)
        block(p,blue,(0,0,0),(.429,1.978,1.915),.06)
        plate(p,paper,(-.537,-.977,-.454),.548,.381,.024,.034,.008)
        for x in range(9):block(p,ink,(-.735+x*.047,-.994,-.418),(.026 if x%2 else .011,.01,.176),.003)
        cam.data.ortho_scale=3.28
    if name=='calendar':
        p=empty(None,(13,-10,-22))
        plate(p,silver,(0,0,-.04),2.55,2.27,.34,.38,.096)
        plate(p,paper,(0,-.165,-.04),2.5,2.19,.115,.34,.052)
        plate(p,blue,(0,-.221,.694),2.49,.71,.129,.268,.049)
        for x in (-.689,.689):
            torus(p,silver,(x,-.04,1.052),.249,.085,(0,90,0))
        for row in range(2):
            for i in range(4):
                plate(p,blue if i==1 and row==0 else silver,((i-1.5)*.53,-.24,.001-.558*row),.357,.358,.082,.103,.031)
        cam.data.ortho_scale=3.1
    if name=='folder':
        p=empty(None,(14,-8,-25))
        plate(p,navy,(0,.25,-.128),2.64,1.92,.12,.19,.043)
        plate(p,navy,(-.742,.25,.76),1.16,.582,.113,.162,.045)
        plate(p,silver,(0,.11,.012),2.43,1.864,.126,.141,.045)
        for i in range(3):
            plate(p,paper,(0,-.02-i*.091,.175-i*.091),2.268,1.871,.075,.13,.024)
        e=empty(p,(-10,0,0),(0,-.37,-.272))
        plate(e,blue,(0,0,0),2.68,1.69,.16,.223,.064)
        for i in [0,1]:
            plate(e,pearl,(-.778-i*.104,-.083,.405-i*.217),.674-i*.208,.098,.052,.046,.018)
        cam.data.ortho_scale=3.13
    if name=='bell':
        p=empty(None,(17,7,2))
        cyl(p,silver,(0,0,-.78),1.285,.19,.087)
        cyl(p,navy,(0,0,-.65),1.168,.13,.05)
        cyl(p,ink,(0,0,-.454),1.019,.485,.04)
        o=globe(p,blue,1.109,(0,0,-.24));o.scale.z=.94
        # Keep the bell's dome above the polished plinth
        import bmesh
        bm=bmesh.new();bm.from_mesh(o.data)
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.001],context='VERTS')
        bm.to_mesh(o.data);bm.free()
        torus(p,silver,(0,0,-.25),1.078,.078)
        cyl(p,silver,(0,0,.869),.122,.295,.047)
        cyl(p,silver,(0,0,1.003),.337,.162,.077)
        cam.data.ortho_scale=2.89
    sc.render.filepath=os.path.join(os.getcwd(),name+'.png')
    op.render.render(write_still=True)
