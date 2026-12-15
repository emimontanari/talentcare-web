import os,subprocess as sp,concurrent.futures as cf
from PIL import Image
os.environ["EGL_PLATFORM"]="surfaceless"
def render(k):
    img=Image.new('RGBA',(800,1200))
    for i in [0,1,2]:
        r=sp.check_output(['./egl','1400',str(.66+k*.018),'.41','0',str(i)])
        im=Image.frombytes('RGBA',(1400,1400),r)
        im=im.crop((0,350,1400,1050)).resize((800,400), Image.Resampling.LANCZOS)
        img.paste(im,(0,i*400))
    img.save(os.path.join(os.environ['MEDIA_DIR'],'spin',f'{k}.webp'),quality=87,method=4)
with cf.ThreadPoolExecutor(3) as e:
    list(e.map(render,range(-20,21)))
