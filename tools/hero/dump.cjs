const fsx=require("fs");
const source=fsx.readFileSync('src/scripts/sculpture.js','utf8').split('// Runtime')[0];
const {vs,fs,dimensions,mesh}=new Function(source+";return {vs,fs,dimensions,mesh}")();
fsx.writeFileSync(process.env.RENDER_DIR+'/vert',vs);fsx.writeFileSync(process.env.RENDER_DIR+'/frag',fs);
dimensions.forEach(([h,b],i)=>{const {vertices,indices}=mesh(h,b);fsx.writeFileSync(process.env.RENDER_DIR+'/v'+i,Buffer.from(new Float32Array(vertices).buffer));fsx.writeFileSync(process.env.RENDER_DIR+'/i'+i,Buffer.from(new Uint16Array(indices).buffer))});
