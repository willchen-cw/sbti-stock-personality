const T=require('three'),sharp=require('sharp');
// Match the WebGL build, including external NODE_PATH installs.
const bundle = require('esbuild').buildSync({
 entryPoints:[require.resolve('./sculpt.mjs')],bundle:true,platform:'node',format:'cjs',
 write:false,nodePaths:(process.env.NODE_PATH||'').split(require('path').delimiter)
});
const compiled={};
Function('module','require',bundle.outputFiles[0].text)(compiled,require);
const {create,framing}=compiled.exports.default;
require('fs').mkdirSync('art/cats',{recursive:true});
const {sin,cos,PI,sqrt,pow,min,max,floor,round,hypot}=Math;
const V=(...a)=>new T.Vector3(...a);
const dot=(x,y,z,v)=>x*v.x+y*v.y+z*v.z;
let seed=47;
function random(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
const flavors=['Fur','Satin','Glass','Light','Brass','Matte'];
function array(n){return new Float32Array(n)}
function unpack(root){
 const parts=[];
 root.traverse(x=>{
  if(!x.isMesh)return;
  const g=x.geometry.clone().applyMatrix4(x.matrixWorld);
  parts.push({verts:g.attributes.position.array,index:g.index?.array||Uint32Array.from({length:g.attributes.position.count},(_,i)=>i),
    col:g.attributes.color.array,norm:g.attributes.normal.array,m:flavors.indexOf(x.name),proj:array(g.attributes.position.array.length)});
 });
 return parts;
}
function camera(n,dir,size,x,y){
 const back=dir.clone().normalize(),right=V(0,1,0).cross(back).normalize(),up=back.clone().cross(right);
 const scale=n/size;
 return {back,right,up,scale,offX:n/2-x*scale,offY:n/2+y*scale,n};
}
function raster(parts,cam,z,gbuf){
 const {back,right,up,scale,offX,offY,n}=cam;
 for(const {verts:v,proj:p,index:idx,col,norm,m} of parts){
  for(let i=0;i<v.length;i+=3){
   p[i]=offX+scale*dot(v[i],v[i+1],v[i+2],right);
   p[i+1]=offY-scale*dot(v[i],v[i+1],v[i+2],up);
   p[i+2]=dot(v[i],v[i+1],v[i+2],back);
  }
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3;
   const x0=p[a],y0=p[a+1],bx=p[b]-x0,by=p[b+1]-y0,cx=p[c]-x0,cy=p[c+1]-y0;
   const det=bx*cy-by*cx;
   if(Math.abs(det)<1e-5)continue;
   const xl=max(0,Math.ceil(min(x0,p[b],p[c]))),xr=min(n-1,max(x0,p[b],p[c]));
   const yl=max(0,Math.ceil(min(y0,p[b+1],p[c+1]))),yr=min(n-1,max(y0,p[b+1],p[c+1]));
   for(let y=yl;y<=yr;y++)for(let x=xl;x<=xr;x++){
    const u=((x-x0)*cy-(y-y0)*cx)/det,v=((y-y0)*bx-(x-x0)*by)/det,r=1-u-v;
    if(u<0||v<0||r<0)continue;
    const j=y*n+x,d=r*p[a+2]+u*p[b+2]+v*p[c+2];
    if(d<=z[j])continue;
    z[j]=d;
    if(!gbuf)continue;
    gbuf.kind[j]=m;
    for(let l=0;l<3;l++){
      gbuf.N[l][j]=r*norm[a+l]+u*norm[b+l]+v*norm[c+l];
      gbuf.rgb[l][j]=pow(r*col[a+l]+u*col[b+l]+v*col[c+l],1/2.2);
    }
   }
  }
 }
}
function lighting(parts,cam,gbuf,samples){
 const {P,N,kind}=gbuf, count=kind.length;
 const size=samples>20?868:512,map=array(size*size);
 const light=array(count),illum=array(count),shadows=array(count);
 const key=V(-.61,.72,.55).normalize(),rim=V(.7,.83,-.53).normalize();
 let ground=0;
 for(let i=0;i<samples;i++){
  const angle=2.399963*(i+1),t=(i+.5)/samples,q=sqrt(1-t*t),d=V(q*sin(angle),t,q*cos(angle));
  const strength=.38+3.1*pow(max(0,d.dot(key)),5)+2.1*pow(max(0,d.dot(rim)),8);
  ground+=t*strength;
  const view=camera(size,d,7.35,0,1.57*q);
  map.fill(-999);
  raster(parts,view,map);
  const {back,right,up,scale,offX,offY}=view;
  for(let j=0;j<count;j++){
    const floorPixel=kind[j]===255;
    const x=P[0][j],y=P[1][j],z=P[2][j];
    if(floorPixel&&(z>3.9||z< -4))continue;
    const cosI=floorPixel?t:dot(N[0][j],N[1][j],N[2][j],d);
    if(cosI<=0)continue;
    const x2=round(offX+scale*dot(x,y,z,right)),y2=round(offY-scale*dot(x,y,z,up));
    if(x2<0||x2>=size||y2<0||y2>=size)continue;
    const h=map[y2*size+x2]-dot(x,y,z,back);
    if(floorPixel){
      if(h>0)shadows[j]+=cosI*strength/(1+.7*h*h);
    }else{
      illum[j]+=strength*cosI;
      const f=h*cosI>5/size?.08:1;
      light[j]+=f*strength*cosI;
    }
  }
 }
 for(let j=0;j<count;j++){
   if(kind[j]===255)shadows[j]/=ground;
   else {light[j]/=samples;illum[j]/=samples;}
 }
 return {light,illum,shadows};
}
async function render(i,n,samples,view){
 seed=i*47;
 const [elev,angle,width,shift,height]=framing(i);
 const yaw=view??angle;
 const root=create(i),parts=unpack(root);
 const count=n*n,triplet=()=>[array(count),array(count),array(count)];
 const depth=array(count).fill(-100),N=triplet(),rgb=triplet(),P=triplet(),kind=new Uint8Array(count).fill(255);
 const gb={N,rgb,P,kind};
 const cam=camera(n,V(-sin(yaw)*cos(elev),sin(elev),cos(yaw)*cos(elev)),view==null?width:5.45,view==null?shift:0,height);
 const {right,up,back,offX,offY,scale}=cam;
 raster(parts,cam,depth,gb);
 for(let j=0;j<count;j++){
  const x=(j%n-offX)/scale,y=(offY-floor(j/n))/scale;
  const z=kind[j]===255?-y*up.y/back.y:depth[j];
  for(const [k,key] of ['x','y','z'].entries())P[k][j]=right[key]*x+up[key]*y+back[key]*z;
 }
 const {light,illum,shadows}=lighting(parts,cam,gb,samples);
 const blurred=await sharp(Buffer.from(shadows.map(v=>v*255)),{raw:{width:n,height:n,channels:1}}).blur(n*.016).greyscale().raw().toBuffer();
 const buf=Buffer.alloc(count*3);
 const spec=V(-.34,.58,.70).normalize().add(back).normalize(),rim=V(.8,.88,-.6).normalize().add(back).normalize();
 const alpha=Buffer.alloc(count,255);
 for(let j=0;j<count;j++){
   const k=kind[j];
   if(k===255){
     alpha[j]=min(165,round(255*(shadows[j]*.36+blurred[j]/255*.53)));
     buf[j*3]=37;buf[j*3+1]=32;buf[j*3+2]=53;
     continue;
   }
   const x=N[0][j],y=N[1][j],z=N[2][j],v=max(0,dot(x,y,z,back));
   const fresnel=pow(1-v,2.85),high=dot(x,y,z,spec),edge=dot(x,y,z,rim);
   const occlusion=(light[j]+.12)/(illum[j]+.12);
   const glimmer=k===4?pow(max(0,high),18)*.38+pow(max(0,edge),23)*.53:k===2?pow(max(0,high),59)*.57:pow(max(0,high),16)*.039;
   const bounce=.27+.115*max(0,-y);
   const shade=sqrt((bounce+1.26*light[j])*occlusion)*(.69+.31*min(1,P[1][j]*5));
   const fuzz=k===0?pow(1-v,1.7)*(.056+.28*max(0,y)):fresnel*.22;
   const rimLight=fuzz+glimmer+pow(max(0,edge),12)*.21;
   const m=k===4?.14*(.5+.5*sin(9*y+2*x+z)):0;
   const baseShade=shade*(.99+m);
   for(let b=0;b<3;b++){
     let color=rgb[b][j]*baseShade*(1.029-b*.024);
     if(k===4)color*=b===2?.71:b===1?.92:1.06;
     if(k===2)color=rgb[b][j]*(.95+light[j]*.27);
     color+=rimLight*(1-.5*color)*(.99-b*.03)+(.021+.022*b)*(1.1-light[j]);
     buf[j*3+b]=k===3?250:min(255,max(0,round(255*(color<.9?color:.90+.1*(1-Math.exp((.90-color)*10))))));
   }
 }
 // Project hairs along the visible surface, extending slightly past the contour.
 const fibers=Buffer.from(buf);
 const Z=Float32Array.from(depth);
 for(let j=0;j<count;j++){
   if(kind[j]!==0)continue;
   const x=N[0][j],y=N[1][j],z=N[2][j];
   const xx=dot(x,y,z,right),yy=-dot(x,y,z,up);
   const q=1.02-max(0,dot(x,y,z,back));
   const len=(.016+.035*q)*scale*(.23+random());
   const angle=Math.atan2(yy+.51,xx)+(random()-.5)*1.49+.32*sin(j%n*.12+floor(j/n)*.027);
   const dx=cos(angle)*len,dy=sin(angle)*len,steps=Math.max(2,Math.ceil(len));
   const value=1+(random()+random()-1)*.24;
   const strength=.26+.46*random();
   for(let h=1;h<=steps;h++){
     const t=h/steps,idx=j+round(t*dx)+round(t*dy)*n;
     if(idx<0||idx>=count||Z[idx]>depth[j]+.035)continue;
     Z[idx]=max(depth[j]-.017,Z[idx]);
     const a=strength*(1-t*.61);
     const opacity=alpha[idx]/255*(1-a)+a;
     const mix=a/opacity;
     alpha[idx]=round(255*opacity);
     for(let b=0;b<3;b++)fibers[idx*3+b]=min(255,round(fibers[idx*3+b]*(1-mix)+mix*(buf[j*3+b]*value+3*t)));
   }
 }
 // Subtle paper grain and dithering
 for(let j=0;j<count;j++){
   const d=(random()+random()-1)*3;
   for(let k=0;k<3;k++)fibers[j*3+k]=max(0,min(255,round(fibers[j*3+k]+d)));
 }
 return sharp(fibers,{raw:{width:n,height:n,channels:3}}).joinChannel(alpha,{raw:{width:n,height:n,channels:1}});
}
(async()=>{
 const ids=process.argv.slice(2).filter(a=>/^\d+$/.test(a)).map(Number);
 for(const i of ids.length?ids:Array.from({length:16},(_,j)=>j+1)){
  if(process.argv.includes('--views')){
   for(const [name,angle] of [['front',0],['side',PI/2],['back',PI]]){
     const pic=await render(i,560,11,angle);
     await pic.webp({quality:84}).toFile(`art/cats/${i}-${name}.webp`);
   }
  }else{
   const draft=process.argv.includes('--draft');
   const pic=await render(i,draft?520:1536,draft?11:40);
   const image=await pic.png().toBuffer();
   await sharp(image).resize(draft?480:1024).webp({quality:93}).toFile(`art/cats/${i}.webp`);
  }
 }
})();
