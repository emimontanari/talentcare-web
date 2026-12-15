/* Talentcare. Orthographic camera, machined shells and a fluted optical core. */
const vs = `#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in float arcval;
uniform vec3 camera;
uniform vec3 part;
out vec3 P;
out vec3 N;
out float arc;
void main(){
    vec3 right=normalize(cross(vec3(0,1,0),camera));
    vec3 up=cross(camera,right);
    P=pos;
    N=nor;
    arc=arcval;
    vec3 point=pos+vec3(0,part.y,0);
    float depth=dot(point,camera);
    gl_Position=vec4(dot(point,right)/3.12,dot(point,up)/3.12,-depth*0.15,1.);
}`;
const fs = `#version 300 es
precision highp float;
uniform vec3 camera;
uniform vec3 part;
in vec3 P;
in vec3 N;
in float arc;
out vec4 frag;
const float PI=3.14159265359;
float sq(float x){return x*x;}
float gauss(float x,float w){return exp(-sq(x/w));}
float gate(float l,float h,float x,float b){return smoothstep(l-b,l+b,x)*(1.-smoothstep(h-b,h+b,x));}
float hash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
}
float rounded(vec2 p, float r){
    vec2 d=abs(p)-vec2(2.-r);
    return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
float box(vec2 p, vec2 b){
    vec2 q=abs(p)-b;
    return length(max(q,0.))+min(max(q.x,q.y),0.);
}
float emblem(vec2 q){
    q.x+=q.y*.32;
    float d=box(q+vec2(.25,.39),vec2(.404,.158));
    d=min(d,box(q+vec2(-.443,.39),vec2(.208,.158)));
    d=min(d,box(q-vec2(0.,.21),vec2(.157,.359)));
    return d-.012;
}
float env(vec3 r,float a){
    float x=r.x+.32*a;
    float y=r.y;
    float l=.18+.22*y+.14*sin(7.*x-3.*y);
    l+=.68*gate(-.85,.24,x+.44*r.z,.13);
    l+=.45*gate(-.12,.26,y,.085);
    l+=.90*gate(.43,.84,y-.12*x,.07);
    l-=.55*gate(-.45,-.21,y+.08*x,.085);
    l+=.48*gauss(y+.65,.13);
    l+=.85*gauss(x-.85,.084);
    l+=.6*gauss(x+.88,.1);
    return clamp(l,.01,1.32);
}
vec3 shell(vec3 n,vec3 v,bool cap){
    vec3 r=reflect(-v,n);
    float dist=rounded(P.xz,.43);
    float u=P.y/part.z;
    float a=(P.x-P.z)*.32;
    float side=1.-smoothstep(.02,.99,n.y);
    float face=clamp(n.x,0.,1.);
    float x=P.x;
    float z=P.z;
    float top=.746+.183*smoothstep(-1.52,1.83,-x+z*.5)
            -.06*gauss(x+.52*z-1.7,.94)+.113*gauss(x+.65*z+.22,.94)+.04*(v.x-.5);
    float front=.62-.127*x+.025*u+.185*gauss(x+1.06,.63)-.11*gauss(x-.68,.72);
    float right=.38+.135*z+.045*u+.24*gauss(z+1.3,.84)-.095*gauss(z+.14,.98);
    float body=mix(front,right,face);
    float turn=sin(acos(clamp(n.x,0.,1.))*2.);
    float stripe=env(r,a);
    body+=turn*(.60*(stripe-.41)-.175);
    body+=.12*gauss(face-.38,.16)*turn;
    float val=mix(body,top,smoothstep(.065,.96,n.y));
    float bevel=pow(max(0.,1.-abs(2.*abs(n.y)-1.)),.44);
    val=mix(val,stripe,.72*bevel);
    val+=.24*gauss(abs(n.y)-.8,.21);
    val+=.28*gauss(abs(n.y)-.27,.12);
    val-=.075*gauss(dist+.095,.016)*max(n.y,0.);
    float grain=hash(gl_FragCoord.xy)-.5;
    float brush=hash(vec2(floor(48.*(x+z)),floor(1540.*(P.y+.002*x))))-.5;
    val+=.043*grain+brush*.027*side;
    vec3 col=val*vec3(.989,1.,1.025)+vec3(.006,.008,.013);
    if(cap){
        float logo=emblem(P.xz);
        float aa=max(.0025,fwidth(logo)*.58);
        float ink=1.-smoothstep(-aa,aa,logo);
        if(n.y>.995){
            float edge=emblem(P.xz+vec2(.005,.018));
            float fill=.135+.29*smoothstep(-.5,.5,-x+.1*z)+.017*grain;
            fill+=.16*gauss(x-.4*z+.18,.25);
            fill+=.37*gauss(logo+.012,.009);
            fill-=.36*smoothstep(-.01,.012,edge);
            col=mix(col,vec3(.97,.985,1.),(1.-smoothstep(-aa,aa,edge))*.96);
            col=mix(col,vec3(fill*.96,fill,fill*1.06),ink);
        }
        col+=vec3(-.037,.004,.112)*smoothstep(.40,.96,-u);
        if(n.z>.997){
            for(int i=0;i<3;i++){
                float d=length(vec2(x+1.39-float(i)*.104,P.y));
                col=mix(col,vec3(.86,.88,.94),gauss(d-.033,.007));
                col=mix(col,vec3(.028,.05,.125),1.-smoothstep(.022,.033,d));
                if(i==0) col+=vec3(.018,.28,.94)*gauss(d,.024);
            }
        }
    }else{
        float topMask=smoothstep(.01,.9,n.y);
        float d=rounded(P.xz+vec2(-.06,-.10),.45);
        float shade=smoothstep(-.83,.15,d);
        vec3 al=vec3(.056,.087,.23)*(.69+.56*shade);
        al=mix(al,vec3(.25,.39,1.03),gauss(d+.29,.17));
        al+=vec3(.12,.24,.19)*gauss(d+.18,.035);
        al+=vec3(.06,.072,.17)*gauss(d+.23,.19)*cos(55.*(x-z));
        al+=vec3(.42,.46,.27)*gauss(a+.72,.28)*smoothstep(-.97,.1,d);
        al+=vec3(.17,.19,.26)*gauss(a-.87,.47)*smoothstep(-1.7,.1,d);
        col=mix(col,mix(al,col,smoothstep(-.27,.045,d)*.97),topMask*.93);
        float seam=u+.54;
        float seamAA=max(.008,fwidth(seam)*.51);
        col=mix(col,vec3(.19,.215,.27),gate(-.035,.035,seam,seamAA)*.86);
        col+=gauss(seam+.066,.029)*.18;
        col+=vec3(.009,.046,.17)*smoothstep(.72,1.,u);
        if(n.x>.998){
            float h=mod(z+.021,.061)-.0305;
            float zone=gate(-1.41,1.41,z,.003);
            float slit=length(vec2(h,max(abs(P.y-.04)-.078,0.)));
            col=mix(col,vec3(.04,.049,.082),zone*(1.-smoothstep(.010,.022,slit)));
            col+=vec3(.16,.17,.17)*gauss(h+.022,.006)*zone*gate(-.047,.125,P.y,.005);
        }
    }
    return col;
}
vec3 glass(vec3 n,vec3 v){
    float u=P.y/part.z;
    float d=rounded(P.xz,.43);
    float a=(P.x-P.z)*.32;
    float s=arc;
    float side=1.-smoothstep(.0,.7,abs(n.y));
    float curve=1.-abs(n.x-n.z);
    vec3 r=reflect(-v,n);
    float fres=pow(1.-max(0.,dot(v,n)),3.);
    float lights=env(r,a);
    float dx=P.x, dz=P.z;
    float lit=.4+.4*cos(2.6*a-.33)+.35*gauss(a+.61,.24);
    float rib=2.*PI*s;
    float ripple=sin(rib-.36);
    float focus=pow(.5+.5*cos(rib+.63),7.);
    float shadow=pow(.5+.5*cos(rib-1.47),4.);
    float wave=fwidth(s);
    float attenuation=1.-smoothstep(.28,.68,wave);
    float w=.8+.2*sin(1.5*s+2.7*u);
    vec3 color=mix(vec3(.008,.04,.62),vec3(.012,.16,1.),lit*.77+.07*u);
    color+=vec3(.07,.135,.365)*curve;
    color+=vec3(.065,.175,.46)*gauss(a+.53,.23);
    color+=vec3(.02,.10,.33)*gauss(a-.91,.22);
    color-=vec3(.045,.099,.33)*gauss(a-.27,.22);
    color+=vec3(.012,.08,.11)*gauss(u+.39,.36);
    color+=vec3(.085,.19,.16)*gauss(u-.76,.135);
    color+=vec3(.015,.21,.43)*gauss(u+.73,.073);
    color+=vec3(.18,.38,.43)*gauss(u+.885,.045);
    color+=vec3(.22,.40,.81)*(lights*.39+.21)*curve;
    color+=vec3(.18,.24,.29)*gauss(u-.34,.37)*gauss(a+.72,.21);
    color+=vec3(.19,.32,.43)*gauss(u+.05,.7)*gauss(a-1.12,.14);
    color+=vec3(.03,.057,.058)*ripple*attenuation;
    color+=vec3(.175,.32,.52)*w*focus*attenuation;
    color-=vec3(.075,.16,.38)*shadow*attenuation;
    color+=vec3(.35,.52,.74)*pow(focus,2.)*attenuation*gauss(u+.58,.14);
    float edge=abs(n.y);
    vec3 rim=mix(vec3(.006,.026,.34),vec3(.34,.63,1.04),lights);
    rim+=vec3(.6,.62,.72)*gauss(edge-.63,.1);
    rim-=vec3(.08,.095,.21)*gauss(edge-.25,.12);
    rim+=vec3(.11,.28,.43)*gauss(edge-.94,.043);
    color=mix(rim,color,side);
    vec3 top=mix(vec3(.004,.015,.295),vec3(.008,.11,1.0),smoothstep(-1.05,-.08,d));
    top+=vec3(.025,.18,.40)*gauss(d+.35,.204);
    top+=vec3(.125,.24,.63)*gauss(d+.19,.024);
    top+=vec3(.64,.77,.90)*gauss(d+.106,.014);
    top+=vec3(.04,.098,.10)*gauss(d+.222,.25)*sin(57.*(dx-dz));
    top+=vec3(.12,.23,.33)*gauss(a+.68,.33)*smoothstep(-1.4,-.05,d);
    top+=vec3(.045,.155,.395)*gauss(a-.79,.38);
    color=mix(color,top,smoothstep(.93,1.,n.y));
    return color+vec3(.6,.75,.95)*fres*lights;
}
void main(){
    vec3 n=normalize(N);
    vec3 v=camera;
    vec3 col;
    if(part.x==1.) col=glass(n,v);
    else col=shell(n,v,part.x==2.);
    frag=vec4(col,1.);
}`;

function mesh(halfHeight, bevel){
    const vertices=[], indices=[], ring=[],radius=.43;
    const seg=28, slices=14, straight=2*(2-radius), corner=.5*Math.PI*radius;
    const positions=[[1,1],[-1,1],[-1,-1],[1,-1]];
    for(let k=0;k<4;k++){
        for(let j=0;j<=seg;j++){
            const phi=(k+j/seg)*Math.PI*.5;
            const nx=Math.cos(phi),nz=Math.sin(phi);
            const [cx,cz]=positions[k];
            ring.push([cx*(2-radius)+nx*radius,cz*(2-radius)+nz*radius,nx,nz,42*(k+j*corner/seg/(straight+corner))]);
        }
    }
    ring.push([...ring[0].slice(0,4),168]);
    const n=ring.length;
    function addRing(angle,y){
        const c=Math.cos(angle),s=Math.sin(angle),offset=vertices.length/7;
        for(let i=0;i<n;i++){
            const [x,z,nx,nz,m]=ring[i], rr=bevel*(1-c);
            vertices.push(x-nx*rr,y+bevel*s,z-nz*rr,c*nx,s,c*nz,m);
            if(offset && i<n-1){
                let a=offset+i, b=offset+(i+1)%n;
                indices.push(a-n,a,b,b,b-n,a-n);
            }
        }
    }
    for(let j=-slices;j<=0;j++) addRing(j*Math.PI/(2*slices),-halfHeight+bevel);
    for(let j=0;j<=slices;j++) addRing(j*Math.PI/(2*slices),halfHeight-bevel);
    const top=vertices.length/7-n;
    for(let i=1;i<n-1;i++) indices.push(top,top+i+1,top+i,0,i,i+1);
    return {vertices,indices};
}
const dimensions=[[.275,.077],[.38,.086],[.28,.08]];
// Runtime
(() => {
    const stage = document.querySelector('.object');
    let cached=false;
    let canvas = stage.querySelector('canvas');
    const scene = document.querySelector('.scene');
    const control = document.querySelector('.assemble');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
    let draw, active=false, running=false, time=0, angle=.66, tilt=.41, gap=1.51, close=false;
    let pointerX=0, pointerY=0, drag, moved=false, dragAngle=0, dragTilt=0;
    function init(){
        const program = gl.createProgram();
        for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
            const shader=gl.createShader(type);
            gl.shaderSource(shader,src);
            gl.compileShader(shader);
            if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
            gl.attachShader(program,shader);
        }
        gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        const cam=gl.getUniformLocation(program,'camera');
        const part=gl.getUniformLocation(program,'part');
        const pieces=dimensions.map(([h,b])=>{
            const {vertices,indices}=mesh(h,b);
            const vao=gl.createVertexArray();
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
            gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
            for(let i=0;i<3;i++){
                gl.enableVertexAttribArray(i);
                gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12);
            }
            return {vao,h,count:indices.length};
        });
        gl.enable(gl.DEPTH_TEST);
        return ()=>{
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.uniform3f(cam,Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
            for(let i=2;i>=0;i--){
                const {vao,h,count}=pieces[i];
                gl.bindVertexArray(vao);
                gl.uniform3f(part,i,(i-1)*gap,h);
                gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
            }
        };
    }
    // A pre-rendered turntable from the same GLSL model for browsers without WebGL.
    function fallback(){
        const surface=document.createElement('canvas');
        surface.setAttribute('aria-hidden','true');
        const ctx=surface.getContext('2d');
        if(!ctx){
            draw=null;
            stage.classList.remove('rendering');
            stage.setAttribute('aria-label','Unir o separar las capas');
            return;
        }
        canvas.replaceWith(surface);
        canvas=surface;
        cached=true;
        stage.classList.remove('rendering');
        const frames=new Map();
        let desired=0, current=null;
        function paint(img){
            if(!img?.naturalWidth)return;
            const w=canvas.width;
            const delta=gap*Math.cos(.41)/6.24*w;
            ctx.clearRect(0,0,w,w);
            for(let i=0;i<3;i++)ctx.drawImage(img,0,i*400,800,400,0,w*.25+(1-i)*delta,w,w*.5);
            stage.classList.add('rendering');
        }
        function load(index) {
            if(frames.has(index))return;
            const item=new Image();
            frames.set(index,item);
            item.onload=()=>{
                if(index===desired){current=item;paint(item)}
                if(frames.size>18){
                    const farthest=[...frames.keys()].sort((a,b)=>Math.abs(b-desired)-Math.abs(a-desired))[0];
                    frames.delete(farthest);
                }
            };
            item.src='media/spin/'+index+'.webp';
        }
        draw=()=>{
            const next=Math.max(-20,Math.min(20,Math.round((angle-.66)/.018)));
            if(next!==desired){
                desired=next;
                load(next);
                if(frames.get(next)?.naturalWidth)current=frames.get(next);
                if(next<20)load(next+1);
                if(next>-20)load(next-1);
            }
            paint(current);
        };
        size();
    }
    function start(){
        if(!gl){fallback();return;}
        try{draw=init();size();stage.classList.add('rendering');}
        catch(error){console.warn('Vista estática',error.message);fallback();}
    }
    function size(){
        if(!draw)return;
        let w=cached?800:Math.min(1480, Math.round(stage.clientWidth * Math.min(devicePixelRatio*1.35,2.5)));
        canvas.width=canvas.height=w;
        draw();
    }
    function animate(now){
        const a=reduced.matches ? 1 : (1-Math.exp(-Math.min(50,now-time)*.009));
        time=now;
        let ta=.66+dragAngle+pointerX*.145;
        let tt=Math.max(.24,Math.min(.515,.41+dragTilt+pointerY*.055));
        let tg=close?.685:1.51;
        if(cached)ta=Math.max(.3,Math.min(1.02,ta));
        angle+=(ta-angle)*a;
        tilt+=(tt-tilt)*a;
        gap+=(tg-gap)*a;
        if(draw)draw();
        running=active && (Math.abs(ta-angle)+Math.abs(tt-tilt)+Math.abs(tg-gap)>.00024);
        if(running)requestAnimationFrame(animate);
    }
    function request(){
        if(!active||running||!draw)return;
        running=true;
        time=performance.now()-16;
        requestAnimationFrame(animate);
    }
    function toggle(){
        close=!close;
        scene.classList.toggle('joined',close);
        control.querySelector('span').textContent=close?'Separar capas':'Unir capas';
        stage.setAttribute('aria-pressed',String(close));
        request();
    }
    window.addEventListener('pointermove',e=>{
        if(!active||!draw)return;
        if(drag){
            const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
            if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
            dragAngle=drag.a-dx*(cached?.0035:.009);
            if(cached)dragAngle=Math.max(-.35,Math.min(.35,dragAngle));
            dragTilt=Math.max(-.155,Math.min(.085,drag.t+dy*.002));
        }else if(!reduced.matches && e.pointerType==='mouse'){
            pointerX=e.clientX/innerWidth*2-1;
            pointerY=1-e.clientY/innerHeight*2;
        }
        request();
    },{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>{pointerX=pointerY=0;request()});
    stage.addEventListener('pointerdown',e=>{
        moved=false;
        if(!draw||e.button!==0)return;
        drag={x:e.clientX,y:e.clientY,a:dragAngle,t:dragTilt};
        stage.setPointerCapture(e.pointerId);
    });
    function release(){drag=null}
    stage.addEventListener('pointerup',release);
    stage.addEventListener('pointercancel',release);
    stage.addEventListener('lostpointercapture',release);
    stage.addEventListener('click',e=>{if(!moved||e.detail===0)toggle();moved=false;});
    stage.addEventListener('keydown',e=>{
        if(!draw)return;
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
            e.preventDefault();
            dragAngle+=e.key==='ArrowLeft'?.21:-.21;
            if(cached)dragAngle=Math.max(-.35,Math.min(.35,dragAngle));
            request();
        }
        if(e.key==='Home'){e.preventDefault();dragAngle=dragTilt=0;request();}
    });
    control.addEventListener('click',toggle);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;stage.classList.remove('rendering')});
    canvas.addEventListener('webglcontextrestored',start);
    start();
    new ResizeObserver(size).observe(stage);
    new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)request()}).observe(stage);
})();
