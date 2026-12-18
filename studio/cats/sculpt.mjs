// Cat studies. Dimensions in local studio units. +Z is the muzzle direction.
import * as T from 'three';
import {RoundedBoxGeometry as Round} from 'three/addons/geometries/RoundedBoxGeometry.js';
const V=(...v)=>new T.Vector3(...v);
const pi=Math.PI, TAU=pi*2;
const mix=(x,y,t)=>x+(y-x)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const signpow=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n);
const hues=new Map();
const col=h=>{
  if(Array.isArray(h))return h;
  if(!hues.has(h))hues.set(h,[h>>16,(h>>8)&255,h&255]);
  return hues.get(h);
};
const tint=(a,b,t)=>col(a).map((v,k)=>mix(v,col(b)[k],t));
let here,id,coat,body;
const dark=0x282630, snow=0xfff9ec, seal=0x543e3a, coffee=0x402d2c;
const ginger=0xf59946, stripe=0xc36221, vanilla=0xffe8bd, gray=0x8693a7;
const blue=0x253c53, mint=0x347d79, rose=0xe59085, sea=0x557a9e;
const gold=0xf7b13a, honey=0xffdd7a;
const kind={fur:'Fur',silk:'Satin',gloss:'Glass',glint:'Light',metal:'Brass',matte:'Matte'};
const both=cb=>[-1,1].forEach(cb);
const vec=v=>Array.isArray(v)?V(...v):v;
// Pose, coat, markings, muzzle/socks, iris, head angles, ear length.
const designs=[null,
 [0,0xdb965c,0x653a25,vanilla,0x8bd846,[.095,.37,.08],.64],
 [1,0xb4bac3,0x495366,snow,0xeaa536,[.23,-.21,-.23],.66],
 [4,0x77503e,0x39282b,0xffdfaf,0x91cc54,[.08,.08,.06],.88],
 [2,0xfff4e2,0xad9075,snow,0x52a3eb,[-.11,.19,.19],.53],
 [3,0x2c2935,0x16121e,0x483c48,0xffc539,[.025,.13,.04],.76],
 [2],[4,0xf5c56f,0xc77743,vanilla,0x519e74,[.18,-.32,-.165],.56],
 [1],[0,snow,0x424054,snow,0x65bcd4,[-.04,.18,-.135],.66],
 [1,snow,0xf5924b,snow,0x74be52,[.06,-.32,.135],.62],
 [4,0xc97a4f,0x823f2e,0xffdbb3,0xe9ab3d,[-.145,.12,-.036],.88],
 [2,0xefe3d7,0x786861,snow,0x368fef,[.145,-.14,-.11],.72],
 [3,0xffefd5,0xd88944,snow,0xe9843a,[.11,-.18,.19],.57],
 [0],[3],[2,0x494354,0x292535,snow,0x69d6be,[.012,.22,.21],.72]
];
function framing(n){
 const pose=designs[n][0];
 return [
  [.24,-.24,5.12,0,1.67],
  [.32,.232,5.09,.04,1.53],
  [.182,-.189,4.72,-.14,1.70],
  [.319,-.175,5.08,-.07,1.02],
  [.19,.16,5.06,0,1.68]
 ][pose];
}
function fur(c,x,y,z){
 const [,base,mark,cream]=coat;
 if(c===vanilla||c===seal||c===0xa4abb5)return cream;
 if(c===dark||c===stripe)return mark;
 if(c===base)return base;
 if(id===1 && Math.sin(x*18+y*9)*Math.cos(y*16-z*5)>.45)return mark;
 if(id===2 && Math.sin(x*14+y*5-z*8)>.6)return mark;
 if(id===9||id===10||id===13)return x+y>.4?mark:base;
 return base;
}
function group(name,at,rot,fn){
  const last=here,g=new T.Group();g.name=name;
  g.position.set(...at);g.rotation.set(...rot,'YXZ');last.add(g);here=g;
  fn();here=last;return g;
}
const mats={};
function add(geo,base,type='matte',at=[0,0,0]){
  const points=geo.attributes.position;
  const rgb=new Float32Array(points.count*3);
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
    const value=typeof base==='function'?base(x,y,z):base;
    const c=col(body && coat.length>1 && type==='fur'?fur(value,x,y,z):value);
    for(let k=0;k<3;k++)rgb[i*3+k]=(c[k]/255)**2.2;
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  if(!mats[type])mats[type]=new T.MeshStandardMaterial({name:kind[type],vertexColors:true,roughness:({glint:0,gloss:.115,fur:.96,silk:.3,metal:.295})[type]??.75,metalness:type==='metal'?.55:0,side:T.DoubleSide});
  const m=new T.Mesh(geo,mats[type]);m.position.set(...at);m.name=kind[type];m.userData.type=type;here.add(m);return m;
}
function ell(c,at,size,type='fur',az=0,segments=38){
  const [x,y,z]=typeof size==='number'?[size,size,size]:size;
  const mesh=add(new T.SphereGeometry(1,segments,Math.floor(segments*.68)).scale(x,y,z),c,type,at);
  mesh.rotation.z=az;return mesh;
}
function box(c,at,whd,r=.04,type='matte',ang=0){
  const mesh=add(new Round(...whd,4,r),c,type,at);mesh.rotation.z=ang;return mesh;
}
function ring(c,at,r,w,type='metal'){
  return add(new T.TorusGeometry(r,w,16,72),c,type,at);
}
function cylinder(c,at,r,h,type='metal'){
  const m=add(new T.CylinderGeometry(r,r,h,90),c,type,at);m.rotation.x=pi/2;return m;
}
// Variable-radius sweep with smooth terminals, for limbs, tapered whiskers and tails.
function sweep(c,coords,radii,type='fur',n=42,m=18){
  const curve=new T.CatmullRomCurve3(coords.map(vec)),frames=curve.computeFrenetFrames(n,false);
  const pos=[],faces=[],a=[];
  for(let i=0;i<=n;i++){
    const t=i/n,center=curve.getPointAt(t),s=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(s));
    const r=mix(radii[j],radii[j+1],s-j);
    for(let q=0;q<m;q++){
      const p=center.clone().addScaledVector(frames.normals[i],r*Math.cos(q*TAU/m)).addScaledVector(frames.binormals[i],r*Math.sin(q*TAU/m));
      pos.push(...p.toArray());a.push(t);
      const v=i*m+q,u=i*m+(q+1)%m;
      if(i<n)faces.push(v,u,v+m,u,u+m,v+m);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(faces);geo.computeVertexNormals();
  let idx=0;
  return add(geo,typeof c==='function'?((x,y,z)=>c(x,y,z,a[idx++])):c,type);
}
function line(c,pts,t=.018,type='matte'){return sweep(c,pts,[t*.46,t,t,t*.36],type,20,9)}
function warp(c,size,at,fn,segments=112,type='fur'){
  const g=new T.SphereGeometry(1,segments,Math.floor(segments*.7)),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
    const v=fn(pos.getX(i),pos.getY(i),pos.getZ(i));
    pos.setXYZ(i,...v.map((x,j)=>x*size[j]));
  }
  g.computeVertexNormals();
  return add(g,c,type,at);
}
function paw(color,at,{pad=false,rot=0,roll=0,s=1,beans=rose}={}){
  return group('Paw',at,[rot,0,roll],()=>{
    ell(color,[0,0,0],[.285,.227,.33]);
    for(const i of [-1,0,1]){
      ell(color,[.143*i,-.046,.209-.044*Math.abs(i)],[.128,.153,.147]);
    }
    if(pad){
      ell(beans,[0,-.217,-.023],[.13,.036,.105],'silk');
      both(k=>ell(beans,[k*.067,-.194,-.081],[.079,.042,.076],'silk'));
      for(const i of [-1,0,1])ell(beans,[i*.128,-.195,.155-.03*Math.abs(i)],[.047,.022,.056],'silk');
    }
  }).scale.setScalar(s);
}
const d2=(x,y)=>Math.sqrt(x*x+y*y);
function faceColor(i){
  return (x,y,z)=>{
    if(coat.length>1){
      const [,base,mark,cream]=coat,u=Math.abs(x);
      const bib=y<-.16-u*.43 || (id===12||id===16) && u<.38-.58*y;
      if(id===10||id===9||id===13){
        if(x<-.12 && d2((x+.85)/.78,(y-.53)/.95)<1)return id===10?dark:mark;
        if(x>.34+.23*Math.sin(y*4)&&y>-.05-.31*x)return id===9?gray:mark;
        return base;
      }
      if(bib&&id!==5)return cream;
      if(id===12)return tint(base,mark,smooth((y+.4)*2.7));
      if(id===4||id===5||id===16||id===11)return tint(base,mark,.3*smooth(y+.1));
      if(id===1&&u>.8&&Math.sin(x*17-y*7)*Math.cos(y*17-z*4)>.42)return mark;
      if((y>.35&&u<.026+.128*(y-.35))||(y>.47&&Math.abs(u-.19-y*.33)<.02+.12*(y-.46))||
        (u>.8&&Math.abs(y+.01-(u-.82)*.43)<.22*(u-.8))||(u>.9&&Math.abs(y+.18-(u-.92)*.4)<.22*(u-.9)))return mark;
      return base;
    }
    if(i===0){
      const left= d2((x+.78)/.84,(y-.48)/.83);
      return left<1 || (y>.38&&x>.48+.12*Math.sin(5*y)) || z<-.4&&y>.25 ? dark:snow;
    }
    if(i===1){
      let dist=d2(x/.94,(y+.17)/.76);
      dist-=.13*Math.cos(x*5-1.95*y)*Math.sin(3*y)+.12*smooth((y-.23)*2)*Math.abs(x);
      return tint(0x413134,0xffe4b9,smooth((dist-.37)/.94));
    }
    if(i===2){
      if(y<-.17-.38*Math.abs(x)+.11*Math.cos(x*5.3))return vanilla;
      const u=Math.abs(x);
      const stripes=(u<.027+.15*(y-.46)&&y>.38)||(Math.abs(u-.31-.245*y)<.025+.09*(y-.42)&&y>.49)
        ||(u>.81&&(Math.abs(y-.024-(u-.91)*.35)<(u-.81)*.22||Math.abs(y+.213-(u-.88)*.32)<(u-.81)*.17));
      return stripes?stripe:ginger;
    }
    return tint(gray,0xb9c5ce,smooth((-y-.17)*1.39)*.75);
  };
}
function ears(i,k){
  const c=coat.length===1?[dark,coffee,ginger,gray][i]:
    id===10&&k<0?dark:id===9&&k>0?gray:[4,5,7,11,16].includes(id)?coat[1]:coat[2];
  const angles=[k===1?-.19:.55,-k*.29,-k*.32,-k*.35];
  const h=coat[6]||[.706,.884,.668,.55][i];
  const w=[.46,.466,.464,.442][i];
  group('Ear',[k*.86,.653,-.04],[0,k*.404,angles[i]],()=>{
    const ear=(x,y,z)=>[x*(.98-.51*y),y,z*(1-y*.49)];
    warp(c,[w,h,.295],[0,0,0],ear,58);
    if(id===3) sweep(c,[[0,.52,0],[0,.83,0],[.05*k,1.07,0]],[.187,.093,.001]);
    warp(tint(c,0xffb5ad,.68),[w*.668,h*.703,.088],[0,.067,.161],ear,52);
    warp(tint(c,0xd78482,.76),[w*.53,h*.57,.063],[0,.048,.196],ear,44);
    for(let j=0;j<4;j++){
      const a=.184*j;
      sweep(i===1?0xcda484:tint(c,snow,.6),[[-.268*k,-.143+j*.033,.245],[-.098*k,.004+j*.025,.287],[(.093+a*.196)*k,.087+j*.07,.281]],[.066,.047,.001],'fur',18,10);
    }
  });
}
function eyes(i,k){
  const closed=[6,9,15].includes(id)||(id===13&&k===1)||(id===11&&k===-1);
  const x=k*(i===1?.476:.518), y=i===0?.035:-.008;
  const size=coat.length===1?[.313,.254,.239,.227][i]:[.26,.267,.245,.255,.293,.25,.24,.25,.23,.309,.256,.286,.26,.25,.25,.278][id-1];
  group('Eye',[x,y,.898],[0,k*.22,k*(i===1?.15:0)],()=>{
    if(closed){
      if(i===3)line(0x392f39,[[-.207,.013,.035],[0,-.051,.07],[.207,.013,.039]],.034);
      else line(0x583124,[[-.211,-.042,.04],[0,.044,.071],[.211,-.045,.04]],.045);
      return;
    }
    const iris=coat[4]?[coat[4],tint(coat[4],snow,.58)]:[[0x739738,0xffed83],[0x116bb6,0x79f7ff]][i];
    const eyeH=size*(i===1?.989:1.075);
    const shiftX=i===0?.053-k*.016:-k*.019, shiftY=i===0?-.062:-.014;
    const topLeft=tint(0x11131e,0x86bdd2,.37);
    function pigment(x,y,z){
      const xx=x/size,yy=y/eyeH;
      const dist=d2(xx,yy);
      if(dist>.948)return 0x292230;
      const radius=d2((xx-shiftX/size)/(i===0?.62:.70),(yy-shiftY/eyeH)/(i===0?.705:.791));
      const wave=.5+.5*Math.sin(77*Math.atan2(yy,xx));
      let color=radius<1?0x131422:tint(iris[0],iris[1],clamp(.35-yy*.77+.08*wave));
      color=tint(color,topLeft,smooth((yy-.15)*1.5)*.88);
      return color;
    }
    ell(0x34272b,[0,0,-.022],[size+.026,eyeH+.024,.154],'matte');
    ell(pigment,[0,0,0],[size,eyeH,.179],'gloss',0,112);
    const s=size/.32;
    ell(0xfffdf5,[-size*.26,eyeH*.34,.168],[.059*s,.065*s,.023],'glint');
    ell(0xf1feff,[-size*.51,eyeH*.019,.157],.022*s,'glint');
    ell(0xfbf4db,[size*.37,-eyeH*.36,.159],.017*s,'glint');
  });
}
function makeHead(i){
  const at=[[.46,2.20,.56],[-.27,2.17,.14],[.004,2.242,.113],[.075,1.37,.36]][i];
  const angle=coat[5]||[[.216,.252,-.174],[.104,-.11,.192],[-.065,-.129,-.039],[.12,-.16,-.025]][i];
  group('Head',at,angle,()=>{
    both(s=>ears(i,s));
    const cheek=i===3?.19:.102;
    warp(faceColor(i),[1.284,1.035,1.002],[0,0,0],(x,y,z)=>{
      const gain=1+cheek*Math.exp(-((y+.39)**2)/.092);
      return [signpow(x,.945)*gain,signpow(y,.942),signpow(z,.985)];
    },192);
    both(k=>eyes(i,k));
    const snout=coat[3]||[snow,0x926954,0xffefcf,0xb7c3d0][i];
    const mouth=[0x53292a,0x39212a,0x6d3324,0x423743][i];
    const mouthY=i===0?-.433:-.452;
    if([6,9,10,11,13,14].includes(id)){
      ell(mouth,[0,mouthY-.018,.962],[i===0?.116:.163,i===0?.161:.126,.064],'matte');
      ell(0xf88d8b,[0,mouthY-.079,1.006],[i===0?.078:.125,.063,.034],'silk');
    }
    both(s=>ell(snout,[s*.134,-.288,.948],[.224,.158,.13]));
    if(id!==14&&id!==10){
      for(const k of [-1,1])line(mouth,[[0,-.272,1.079],[k*.016,-.346,1.071],[k*.117,-.384,1.057],[k*.217,-.331,1.062]],.019);
    }
    warp(id===8?0x302233:id===15?0x544353:0xe5827d,[.111,.074,.053],[0,-.208,1.089],
      (x,y,z)=>[x*(.99+y*.6),y,z],34,'silk');
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const y=-.339-.074*j;
        sweep([3,5,8,12,15,16].includes(id)?0xffeed9:0x846d59,[[s*.434,y+.056,.955],[s*.99,y+.133,.919],[s*(1.57-.059*j),y+.259-.122*j,.786]],[.006,.007,.002],'silk',21,6);
      }
      const browY=i===0?.52:.392;
      if([8,14].includes(id))line(i===0&&s===1?0x282630:0xe6c698,[[s*.367,browY+.021,.812],[s*.469,browY+.078,.765],[s*.633,browY+.083,.666]],.027,'fur');
    }
    if(id===3||id===2){
      both(k=>ring(id===3?gold:blue,[k*.502,0,1.077],.366,.026));
      line(gold,[[-.142,0,1.08],[0,.053,1.09],[.142,0,1.08]],.029);
    }
    if(id===10){
      group('Sprout',[0,.981,.02],[0,0,-.11],()=>{
        for(const k of [-1,0,1])ell(k===0?0x57aa48:0x8acf48,[.195*k,.232,.002],[.106,k===0?.433:.33,.074],'silk',-.62*k);
      });
    }
  });
}
function bell(x,y,z,w){
  group('Bell',[x,y,z],[0,0,.1],()=>{
    ring(gold,[0,.201,0],.078,.024);
    ell(0xffbb40,[0,0,0],.17,'metal');
    ring(0xffda73,[0,-.006,0],.165,.021).rotation.x=pi/2;
    ell(coffee,[0,-.079,.15],.038,'matte');
    box(coffee,[0,-.112,.129], [.018,.077,.02],.003);
  }).scale.setScalar(w);
}
const sp=(c,at,w,h,d,a)=>ell(c,at,[w,h,d],'fur',a);
function cow(){
  const spotted=(x,y,z)=>d2(x+.25,y-.25)<.42||y>.53||d2(x-.61,y-.13)<.275?dark:snow;
  sp(spotted,[-.584,1.47,-.304],.968,.743,.756,-.02).rotation.y=-.25;
  sp(snow,[.137,1.34,.117],.618,.744,.649,.14);
  sp(spotted,[-1.071,1.157,-.428],.50,.691,.566,.18);
  for(const k of [-1,1]){
    const x=-.987+k*.318,z=-.521-k*.26;
    sweep(snow,[[x,1.31,z],[x-.097,.65,z-.03],[x-.247,.254,z+.135]],[.277,.203,.138]);
    paw(snow,[x-.208,.196,z+.154],{s:.91});
  }
  sweep(dark,[[-1.18,1.51,-.42],[-1.646,1.887,-.608],[-1.795,2.586,-.755],[-1.56,3.04,-.704],[-1.532,3.22,-.734]],[.18,.22,.237,.218,.169,.01]);
  for(let j=0;j<8;j++){
    const t=1.842+j*.144;
    const x=-1.744+((t-2.43)**2)*.489;
    sweep(dark,[[x,t,-.718],[x-.157,t+.089,-.685],[x-.297,t+.182,-.717]],[.166,.127,0]);
  }
  sweep(snow,[[-.225,1.4,.257],[.082,1.164,.82],[.36,1.036,1.069]],[.246,.204,.179]);
  paw(snow,[.444,1.017,1.193],{rot:-.856,roll:.21,s:.96,pad:true});
  sweep(snow,[[.28,1.42,.111],[.955,.963,.404],[1.318,.768,.681]],[.23,.188,.155]);
  paw(snow,[1.423,.76,.792],{rot:-.31,s:.94});
  ell(0xc43f31,[.204,1.485,.524],[.774,.143,.615],'silk',-.13);
  bell(-.048,1.28,1.029,.85);
}
function siamese(){
  const base=0xffe7be;
  sp((x,y,z)=>tint(base,seal,smooth((-z+.4*x)*.88)),[.291,1.21,-.294],.792,1.138,.739,.214);
  sp((x,y,z)=>tint(base,seal,smooth((x-z)*.784)),[.832,.664,-.345],.647,.627,.767,-.03);
  sp(0xfff0d4,[.058,1.187,.031],.681,.858,.806,.13);
  paw(seal,[.997,.212,.149],{s:.919});
  const color=(x,y,z,t)=>tint(base,seal,smooth((t-.42)*2.26));
  sweep(color,[[.506,1.507,.212],[.556,.786,.546],[.55,.28,.784]],[.271,.227,.187]);
  paw(seal,[.537,.222,.839],{});
  sweep(color,[[-.33,1.4,.223],[-.56,.764,.609],[-.905,.493,1.084]],[.27,.242,.183]);
  paw(seal,[-1.017,.454,1.17],{s:1.04,roll:.12});
  sweep(seal,[[.982,.6,-.821],[1.633,.408,-.275],[1.722,.279,.499],[1.468,.24,1.194],[.969,.234,1.311]],[.16,.171,.177,.188,.184,.176,.16]);
  ell(seal,[.969,.234,1.311],.16);
  ell(0x3a88a8,[.037,1.464,.182],[.72,.156,.697],'silk',.057);
  bell(.157,1.225,.891,.82);
}
function tabby(){
  sp((x,y,z)=>Math.abs(x)<.86&&z>.22?vanilla:ginger,[0,1.132,-.125],1.045,1.165,.971,0);
  const bands=(x,y,z,t)=>Math.sin(t*32)>.57?stripe:ginger;
  sweep(bands,[[-.678,.59,-.674],[-1.29,.292,-.547],[-1.743,.243,.06],[-1.732,.215,.671],[-1.433,.233,.858]],[.172,.242,.225,.217,.183,.018]);
  both(s=>{
    sp(ginger,[s*.762,.636,.116],.498,.554,.594,-s*.46);
    paw(vanilla,[s*.856,.394,.812],{pad:true,s:1.31,roll:s*.19,rot:-1.42,beans:0xf28c77});
    sweep(bands,[[s*.855,1.335,.282],[s*1.041,1.146,.74],[s*.62,.992,1.042]],[.28,.246,.226]);
    paw(vanilla,[s*.539,.995,1.20],{s:1.023,rot:.23,roll:-s*.32});
  });
}
function british(){
  const bands=(x,y,z,t)=>tint(gray,0x5d677d,smooth((Math.sin(t*37)-.3)*1.4));
  sp(gray,[.445,.848,-.57],1.27,.815,1.104,-.018);
  sp(gray,[1.215,.72,-.663],.633,.647,.954,0);
  sweep(bands,[[1.362,.784,-1.06],[1.81,.48,-.72],[1.985,.369,.077],[1.62,.379,.801],[1.023,.413,1.09],[.749,.389,1.093]],[.214,.247,.24,.257,.247,.236,.217,.186]);
  ell(gray,[.749,.389,1.093],.186);
  paw(0xa4abb5,[-.454,.332,.962],{s:.844});
  paw(0xa4abb5,[.083,.334,.983],{s:.884});
}
function graph(x,y,z,w,h,n){
  const data=[.13,.29,.21,.37,.62,.41,.53,.495,.76,.88,.68,.91,1];
  for(let j=0;j<n;j++){
    const c=data[j+1]>data[j]?0xec5d45:mint;
    const xc=x+w*j/n,yc=y+(data[j]+data[j+1])*h*.5;
    const dh=Math.max(.044,h*Math.abs(data[j]-data[j+1]));
    box(c,[xc,yc,z],[w/n*.63,dh,.006],.002);
    box(c,[xc,yc,z],[.012,dh+.145,.0062],.001);
  }
}
function phone(){
  group('Phone',id===10?[-.85,.087,1.307]:[.903,.087,1.179],[-1.52,-.037,-.29],()=>{
    box(blue,[0,0,0],[1.123,1.704,.141],.07,'silk');
    box(0x142438,[0,0,.066],[1.044,1.637,.049],.024,'gloss');
    box(0x273852,[0,.012,.092],[.946,1.41,.009],.004);
    graph(-.383,-.39,.108,.846,.794,8);
    box(snow,[0,-.619,.107],[.36,.027,.012]);
    box(0x141a27,[0,.652,.108],[.246,.081,.022]);
  });
}
function report(brit){
  group('Report',brit?[.24,.084,.126]:[-.53,.109,1.242],[-pi/2,0,brit?.043:-.32],()=>{
    const w=brit?3.20:2.109,h=brit?3.13:1.62;
    box(brit?0xb3b5ae:0x28797f,[0,0,0],[w,h,.115],.052);
    for(let j=0;j<3;j++)box(snow,[0,.009,.07+.015*j],[w-.074,h-.079,.027],.01,'matte',.012*j);
    box(blue,[-w*.198,h*.34,.125],[w*.441,.109,.01]);
    for(let k=0;k<4;k++)box(0x9caaad,[-w*.211,h*(.161-.14*k),.125],[w*.394,.026,.01]);
    if(brit)graph(-1.39,-1.452,.126,1.464,.373,10);
    else graph(.018,-h*.316,.125,w*.411,.47*h,8);
    if(!brit){
      for(let k=0;k<3;k++)box([0xfe8b6a,0xffc942,0xa8d3d1][k],[-w/2+.01,.25-k*.29,.122],[.294,.196,.009],.003,'matte',.012);
    }
  });
}
function cup(){
  group('Cup',[-1.81,0,1.29],[0,-.2,0],()=>{
    add(new T.CylinderGeometry(.349,.266,.453,68),0xc0dda7,'silk',[0,.258,0]);
    ring(0x91ba91,[0,.481,0],.338,.023,'silk').rotation.x=pi/2;
    cylinder(0x855235,[0,.487,0],.311,.007,'silk').rotation.x=0;
    ring(0xb7d89b,[.331,.274,0],.133,.048,'silk');
    ell(0xb9cf9a,[0,.038,0],[.326,.044,.326],'silk');
  });
}
function coin(){
  group('Coin',[.016,.845,.998],[.02,-.101,-.148],()=>{
    cylinder(gold,[0,0,0],.662,.185);
    for(const s of [-1,1]){
      ring(honey,[0,0,s*.089],.603,.048);
      ring(0xd58a21,[0,0,s*.091],.526,.013);
    }
    for(let j=0;j<40;j++){
      const t=j*TAU/40;
      box(honey,[.662*Math.cos(t),.662*Math.sin(t),0],[.012,.043,.133],.006,'metal',t);
    }
    for(let j=0;j<3;j++){
      const h=.266+j*.15;
      box(honey,[(j-1)*.187,-.26+h/2,.126],[.118,h,.103],.028,'metal');
    }
    line(0xeba533,[[-.289,-.327,.134],[0,-.329,.134],[.289,-.327,.134]],.016,'metal');
  });
}
function upright(){
  sp(coat[1],[0,1.1,-.25],.93,1.16,.827,0);
  sp(coat[3],[0,1.1,.19],.68,.895,.59,0);
  both(s=>{
    sp(coat[1],[s*.74,.592,-.287],.461,.59,.652,-.28*s);
    sweep(coat[1],[[s*.5,1.46,.18],[s*.426,.811,.545],[s*.375,.26,.684]],[.283,.242,.203]);
    paw(coat[3],[s*.385,.228,.78]);
  });
  const s=id===11?-1:1;
  sweep(coat[1],[[s*.62,.45,-.81],[s*1.36,.29,-.48],[s*1.69,.464,.14],[s*1.613,.944,.383]],[.236,.268,.223,.178]);
  ell(coat[1],[s*1.613,.944,.383],.179);
  ell(id===11?0xd04c39:mint,[0,1.38,0],[.821,.193,.835],'silk');
  bell(0,1.19,.839,.91);
}
function props(){
  switch(id){
    case 1:
      group('Clock',[.73,.451,1.52],[-.224,.1,-.21],()=>{
        cylinder(0xc34534,[0,0,0],.446,.211,'silk');
        cylinder(snow,[0,0,.111],.377,.027,'matte');
        ring(honey,[0,0,.13],.373,.018);
        both(k=>ell(0xe25c43,[k*.314,.364,0],[.178,.095,.122],'silk',-.57*k));
        line(blue,[[0,.281,.14],[0,0,.145],[.188,.091,.14]],.035);
        ell(gold,[0,0,.164],.039,'metal');
      });break;
    case 2:
      report(false);
      group('Pencil',[-.694,.277,1.513],[0,-.235,.024],()=>{
        box(gold,[0,0,0],[1.494,.121,.128],.043);
        box(rose,[-.755,0,0],[.145,.123,.13],.031);
        sweep(vanilla,[[.74,0,0],[.871,0,0],[.952,0,0]],[.069,.037,.003],'matte');
        ell(blue,[.943,0,0],.026,'matte');
      });break;
    case 3:
      group('Books',[-1.23,0,.69],[0,-.29,0],()=>{
        [mint,0xcb633b,blue].forEach((c,j)=>group('Annual',[0,.146+j*.294,0],[0,j*.156,0],()=>{
          box(c,[0,0,0],[1.269,.292,.936],.052);
          box(snow,[.062,0,0],[1.195,.18,.925],.016);
          box(gold,[-.542,0,.468],[.074,.206,.014]);
          box(j===2?0xe65d45:gold,[.22,.062,.526],[.172,.028,.24]);
        }));
      });break;
    case 4:
      group('Globe',[0,.827,1.011],[.09,-.14,-.26],()=>{
        ell(0x3d96b9,[0,0,0],.641,'silk');
        ring(gold,[0,0,0],.686,.036);
        for(let k=0;k<4;k++)ring(0xa4e0ef,[0,0,0],.641,.009,'silk').rotation.y=k*pi/4;
        for(const y of [-.35,0,.35])ring(0xa4e0ef,[0,y,0],Math.sqrt(.641**2-y*y),.009,'silk').rotation.x=pi/2;
        for(const [x,y,r] of [[-.28,.278,.203],[-.21,.097,.11],[-.105,-.113,.173],[-.079,-.297,.095],[.25,.22,.178],[.352,.06,.125],[.298,-.239,.097]]){
          ell(0x88c979,[x,y,Math.sqrt(.641**2-x*x-y*y)-.049],[r,r*.886,.105],'matte');
        }
      });break;
    case 5:
      group('Mouse',[-1.426,.183,1.11],[0,-.467,0],()=>{
        ell(0xbbc6cc,[0,0,0],[.317,.211,.188]);
        both(s=>ell(rose,[-.106,.146,.1*s],.085));
        ell(dark,[-.209,.021,.139],.043,'gloss');
        ell(rose,[-.301,-.04,0],.051);
        sweep(rose,[[.26,0,0],[.507,-.135,0],[.726,-.104,.14]],[.027,.022,.009],'silk');
      });break;
    case 6:coin();break;
    case 7:
      group('Pot',[-1.159,.305,.972],[0,0,0],()=>{
        add(new T.CylinderGeometry(.396,.277,.592,44),0xd7734b,'matte');
        ring(0xffaf68,[0,.27,0],.375,.064,'matte').rotation.x=pi/2;
        ell(coffee,[0,.292,0],[.363,.058,.36],'matte');
        group('Leaves',[0,.305,0],[0,0,0],()=>{
          line(mint,[[0,0,0],[-.054,.25,0],[.023,.677,0]],.046);
          for(let j=0;j<3;j++)ell([0x489e63,0x7cbd48,0xaace47][j],[j===1?.166:-.183,.314+j*.193,0],[.285,.14,.107],'silk',j===1?.522:-.56);
        });
      });break;
    case 8:report(false);break;
    case 9:
      group('Board',[0,.063,.021],[0,-.157,.018],()=>{
        ell(0x239cad,[0,0,0],[2.263,.147,1.045],'silk');
        ell(0xffce61,[0,.051,0],[2.201,.13,.84],'silk');
        ell(snow,[0,.081,0],[2.181,.107,.415],'silk');
      });break;
    case 10:phone();break;
    case 11:
      group('Flag',[1.323,.041,.622],[0,.246,-.08],()=>{
        ell(gold,[0,.054,0],[.265,.093,.24],'metal');
        box(honey,[0,1.246,0],[.079,2.492,.079],.038,'metal');
        ell(gold,[0,2.526,0],.091,'metal');
        box(0xe34640,[.406,2.035,0],[.777,.664,.094],.039,'silk');
        line(snow,[[.132,1.889,.058],[.282,2.062,.058],[.436,1.96,.058],[.666,2.211,.058]],.049);
      });break;
    case 12:
      group('Gem',[0,.826,1.054],[.196,-.04,0],()=>{
        add(new T.CylinderGeometry(.391,.669,.305,8,1,true),0xb6ecff,'gloss',[0,.282,0]);
        add(new T.CylinderGeometry(.669,.02,.723,8),0x60bdfe,'gloss',[0,-.229,0]);
        cylinder(0xc3f4ff,[0,.435,0],.389,.012,'gloss').rotation.x=0;
        for(let j=0;j<8;j++){
          const a=j*pi/4;
          line(snow,[[0,-.58,0],[.669*Math.sin(a),.133,.669*Math.cos(a)],[.39*Math.sin(a),.441,.39*Math.cos(a)]],.016,'silk');
        }
      });break;
    case 13:
      group('Fish',[-1.368,.303,1.192],[0,.09,-.115],()=>{
        ell(0x43a8b8,[0,0,0],[.483,.291,.192]);
        both(k=>ell(mint,[-.467,k*.099,0],[.206,.103,.086],'fur',-k*.68));
        ell(snow,[.268,.06,.154],.083);
        ell(blue,[.268,.06,.207],.05,'gloss');
        for(let j=0;j<3;j++)ell(0xb2ebd8,[-.228+j*.14,.068,.168],[.037,.118,.025],'fur',-.339);
      });break;
    case 14:phone();break;
    case 15:report(true);cup();break;
    case 16:
      group('Star',[0,.822,1.097],[0,0,.108],()=>{
        const shape=new T.Shape();
        for(let k=0;k<10;k++){
          const a=k*pi/5,r=k%2?.398:.707;
          shape[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
        }
        shape.closePath();
        add(new T.ExtrudeGeometry(shape,{depth:.107,bevelThickness:.071,bevelSize:.06,bevelSegments:6}),gold,'metal');
        both(k=>ell(coffee,[k*.149,.027,.183],[.037,.055,.027],'gloss'));
        line(coffee,[[-.07,-.045,.188],[0,-.087,.188],[.07,-.045,.188]],.02);
      });
  }
}
function create(n){
  id=n;coat=designs[n];
  const pose=coat[0];
  here=new T.Group();here.name='Cat'+id;
  group('Feline',[0,id===9?.13:[5,13].includes(id)?-.102:0,0],[0,0,0],()=>{
    body=true;
    [cow,siamese,tabby,british,upright][pose]();
    if(id===10)here.children.find(o=>o.name==='Paw' && o.position.x<0).position.y=.405;
    body=false;
    makeHead(pose===4?2:pose);
  });
  props();
  here.traverse(obj=>{if(obj.isMesh)obj.castShadow=obj.receiveShadow=true});
  here.updateMatrixWorld(true);return here;
}
export default {create,framing};
