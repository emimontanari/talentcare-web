#include <cstdio>
#include <cstdlib>
#include <string>
#include <cmath>
#include <fstream>
using namespace std;
extern "C" {
void* eglGetDisplay(void*);int eglInitialize(void*,int*,int*);int eglChooseConfig(void*,int*,void**,int,int*);void* eglCreatePbufferSurface(void*,void*,int*);void* eglCreateContext(void*,void*,void*,int*);int eglMakeCurrent(void*,void*,void*,void*);
void glViewport(int,int,int,int); void glShaderSource(int,int,const char**,int*); void glCompileShader(int);void glAttachShader(int,int);void glGetShaderInfoLog(int,int,int*,char*);void glLinkProgram(int);void glGetProgramInfoLog(int,int,int*,char*);int glCreateProgram();int glCreateShader(int);void glUseProgram(int);
void glUniform3f(int,float,float,float);int glGetUniformLocation(int,const char*);
void glGenBuffers(int,unsigned*);void glBindBuffer(int,int);void glBufferData(int,long,void*,int);void glEnable(int);void glEnableVertexAttribArray(int);void glVertexAttribPointer(int,int,int,int,int,void*);void glDrawElements(int,int,int,void*);void glReadPixels(int,int,int,int,int,int,void*);void glClear(int);
}
string readFile(string file){ifstream f(file);return string((istreambuf_iterator<char>(f)),{});}
int main(int argc, char**argv){
int W=atoi(argv[1]),H=W;
auto d=eglGetDisplay(nullptr);if(!eglInitialize(d,0,0))return 1;
int flags[]={0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3033,1,0x3040,0x40,0x3038},pbuf[]={0x3057,W,0x3056,H,0x3038},ctx[]={0x3098,3,0x3038};
void* cfg;int num;eglChooseConfig(d,flags,&cfg,1,&num);if(!num)return 2;
void* s=eglCreatePbufferSurface(d,cfg,pbuf);void* c=eglCreateContext(d,cfg,0,ctx);if(!eglMakeCurrent(d,s,s,c))return 3;
glViewport(0,0,W,H);int program=glCreateProgram();
for(auto type:{0x8B31,0x8B30}){
 string data=readFile(type==0x8B31?"vert":"frag");const char* a=data.c_str();int sh=glCreateShader(type);glShaderSource(sh,1,&a,0);glCompileShader(sh);char msg[2048]={};glGetShaderInfoLog(sh,sizeof msg,0,msg);fprintf(stderr,"%s",msg);glAttachShader(program,sh);
}
glLinkProgram(program);char msg[2048]={};glGetProgramInfoLog(program,sizeof msg,0,msg);fprintf(stderr,"%s",msg);glUseProgram(program);glEnable(0xb71);glClear(0x4100);
float ang=atof(argv[2]),el=atof(argv[3]),gap=atof(argv[4]);
glUniform3f(glGetUniformLocation(program,"camera"),sin(ang)*cos(el),sin(el),cos(ang)*cos(el));
float hh[]={.275,.38,.28};
for(int i=0;i<3;i++){
 if(argc>5 && i!=atoi(argv[5]))continue;
 auto verts=readFile("v"+to_string(i)),inds=readFile("i"+to_string(i));unsigned bufs[2];glGenBuffers(2,bufs);
 glBindBuffer(0x8892,bufs[0]);glBufferData(0x8892,verts.size(),verts.data(),0x88e4);
 glBindBuffer(0x8893,bufs[1]);glBufferData(0x8893,inds.size(),inds.data(),0x88e4);
 for(long j=0;j<3;j++){glEnableVertexAttribArray(j);glVertexAttribPointer(j,j==2?1:3,0x1406,0,28,(void*)(j*12));}
 glUniform3f(glGetUniformLocation(program,"part"),i,(i-1)*gap,hh[i]);
 glDrawElements(4,inds.size()/2,0x1403,nullptr);
}
auto buf=new char[W*H*4];glReadPixels(0,0,W,H,0x1908,0x1401,buf);
for(int j=H-1;j>=0;j--)fwrite(buf+j*W*4,4,W,stdout);
}
