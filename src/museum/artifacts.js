import * as THREE from 'three';

const gold=new THREE.MeshStandardMaterial({color:0xb89a5f,metalness:.82,roughness:.27}), bright=new THREE.MeshStandardMaterial({color:0xe3c98d,metalness:.88,roughness:.2}), bronze=new THREE.MeshStandardMaterial({color:0x57452b,metalness:.78,roughness:.34}), dark=new THREE.MeshStandardMaterial({color:0x11120f,metalness:.65,roughness:.23}), ivory=new THREE.MeshStandardMaterial({color:0xd9d0bc,roughness:.4}), glass=new THREE.MeshPhysicalMaterial({color:0x9bc5cc,metalness:.06,roughness:.06,transmission:.8,transparent:true,opacity:.28,thickness:.7}), blue=new THREE.MeshStandardMaterial({color:0x17445d,metalness:.45,roughness:.22,emissive:0x092435,emissiveIntensity:.45}), crimson=new THREE.MeshStandardMaterial({color:0x721e27,metalness:.65,roughness:.29}), glow=new THREE.MeshBasicMaterial({color:0x83dcff});
const sph=new THREE.SphereGeometry(1,32,24), cyl=new THREE.CylinderGeometry(1,1,1,32), torus=new THREE.TorusGeometry(1,.06,8,64);
function mesh(g,m,p,rot){let o=new THREE.Mesh(g,m);if(p)o.position.set(...p);if(rot)o.rotation.set(...rot);o.castShadow=true;o.receiveShadow=true;return o}
function sphere(g,m,p,s){let o=mesh(sph,m,p);o.scale.set(...s);g.add(o);return o}
function box(g,m,p,s,rot){let o=mesh(new THREE.BoxGeometry(...s),m,p,rot);g.add(o);return o}
function tube(g,m,a,b,r=.025){if(Array.isArray(a[0])){const radius=typeof b==='number'?b:r;const curve=new THREE.CatmullRomCurve3(a.map(p=>new THREE.Vector3(...p)));const path=mesh(new THREE.TubeGeometry(curve,Math.max(18,a.length*8),radius,8,false),m);g.add(path);return path;}let v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=v2.clone().sub(v1),o=mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m,v1.clone().add(v2).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o}
function tor(g,m,p,r,t=.04,axis='z'){let o=mesh(new THREE.TorusGeometry(r,t,10,72),m,p);if(axis==='x')o.rotation.y=Math.PI/2;if(axis==='y')o.rotation.x=Math.PI/2;g.add(o);return o}
function clock(g){
 const caseMat=new THREE.MeshStandardMaterial({color:0x171612,metalness:.72,roughness:.24});
 const face=mesh(new THREE.CylinderGeometry(1.5,1.5,.18,64),caseMat,[0,2.4,0],[Math.PI/2,0,0]);g.add(face);
 for(let r of [1.58,1.48,1.36])tor(g,bright,[0,2.4,.1],r,.035);
 // The fixed dial is a single engraved texture; only four numerals detach as animated 3D pieces.
 const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');
 const grad=ctx.createRadialGradient(256,256,30,256,256,245);grad.addColorStop(0,'#d7cba9');grad.addColorStop(.78,'#b8aa89');grad.addColorStop(1,'#756747');ctx.fillStyle=grad;ctx.fillRect(0,0,512,512);
 ctx.strokeStyle='#705b37';ctx.lineWidth=2;ctx.beginPath();ctx.arc(256,256,235,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<60;i++){const a=i*Math.PI/30-Math.PI/2,r0=i%5===0?194:207,r1=224;ctx.lineWidth=i%5===0?3:1.5;ctx.beginPath();ctx.moveTo(256+Math.cos(a)*r0,256+Math.sin(a)*r0);ctx.lineTo(256+Math.cos(a)*r1,256+Math.sin(a)*r1);ctx.stroke()}
 const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'], falling=[2,5,8,11];
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='30px Georgia';ctx.fillStyle='#59482e';
 numerals.forEach((n,i)=>{if(falling.includes(i))return;let a=i*Math.PI/6-Math.PI/2;ctx.fillText(n,256+Math.cos(a)*160,256+Math.sin(a)*160)});
 ctx.beginPath();ctx.arc(256,256,24,0,Math.PI*2);ctx.stroke();const dialTex=new THREE.CanvasTexture(c);dialTex.colorSpace=THREE.SRGBColorSpace;
 const dialMat=new THREE.MeshStandardMaterial({map:dialTex,roughness:.63,metalness:.16});
 const dial=mesh(new THREE.CircleGeometry(1.31,64),dialMat,[0,2.4,.105]);g.add(dial);
 const fallingNumbers=[];numerals.forEach((n,i)=>{if(!falling.includes(i))return;let a=i*Math.PI/6-Math.PI/2,x=Math.cos(a)*1.05,y=2.4+Math.sin(a)*1.05;
  const nc=document.createElement('canvas');nc.width=128;nc.height=64;const nctx=nc.getContext('2d');nctx.fillStyle='#604d2d';nctx.font='38px Georgia';nctx.textAlign='center';nctx.textBaseline='middle';nctx.fillText(n,64,34);
  const tex=new THREE.CanvasTexture(nc);tex.colorSpace=THREE.SRGBColorSpace;const o=mesh(new THREE.PlaneGeometry(.42,.2),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),[x,y,.132]);o.userData.baseY=y;o.userData.dropIndex=i;g.add(o);fallingNumbers.push(o)});g.userData.fallingNumbers=fallingNumbers;
 const hands=new THREE.Group();hands.position.set(0,2.4,.18);g.add(hands);
 const hand1=box(hands,bright,[0,.36,0],[.065,.76,.04]),hand2=box(hands,bronze,[0,.48,.04],[.045,.98,.04]),hand3=box(hands,crimson,[0,.57,.075],[.018,1.14,.025]);
 hand1.position.y=.36;hand2.position.y=.49;hand3.position.y=.57;g.userData.hands=[hand1,hand2,hand3];sphere(g,bright,[0,2.4,.22],[.11,.11,.07]);
 tor(g,bronze,[0,2.4,-.18],1.65,.12);
 for(let i=0;i<8;i++){let a=i*Math.PI/4; sphere(g,bright,[Math.cos(a)*1.75,2.4+Math.sin(a)*1.75,-.11],[.09,.09,.08]);}
 // Exposed gear train: each wheel uses one instanced tooth mesh, not dozens of individual draw calls.
 const gearGroup=new THREE.Group();gearGroup.position.z=.19;g.add(gearGroup);
 [[-1.82,1.42,.28],[-1.98,2.18,.21],[1.82,1.48,.32],[1.96,2.34,.24],[-.86,3.67,.2],[.82,3.66,.23],[0,.92,.22]].forEach(([x,y,r],i)=>{
  const gear=new THREE.Group();gear.position.set(x,y,0);const metal=i%2?gold:bronze;
  gear.add(mesh(new THREE.TorusGeometry(r,r*.2,8,28),metal));
  const teeth=new THREE.InstancedMesh(new THREE.BoxGeometry(r*.28,r*.15,.075),bright,12),dummy=new THREE.Object3D();
  for(let k=0;k<12;k++){const a=k*Math.PI/6;dummy.position.set(Math.cos(a)*r,Math.sin(a)*r,0);dummy.rotation.z=a;dummy.updateMatrix();teeth.setMatrixAt(k,dummy.matrix)}gear.add(teeth);
  sphere(gear,bright,[0,0,.045],[r*.24,r*.24,.08]);gearGroup.add(gear);gear.userData.spin=(i%2?1:-1)*(.25+i*.08);
 });g.userData.gears=gearGroup.children;
 // Openwork shoulders, escapement, jewel bearings and a pendulum with a real hinge.
 for(let side of [-1,1]){tube(g,bright,[[side*1.5,3.55,-.1],[side*2.08,3.95,-.1],[side*2.15,2.2,-.1],[side*1.9,.85,-.1]],.045);sphere(g,glow,[side*1.86,2.95,.04],[.055,.055,.04]);}
 const escapement=new THREE.Group();escapement.position.set(0,1.08,.27);g.add(escapement);tor(escapement,bright,[0,0,0],.28,.035);
 const escapeTeeth=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,.045,.05),bright,10),d=new THREE.Object3D();for(let k=0;k<10;k++){let a=k*Math.PI/5;d.position.set(Math.cos(a)*.3,Math.sin(a)*.3,0);d.rotation.z=a;d.updateMatrix();escapeTeeth.setMatrixAt(k,d.matrix)}escapement.add(escapeTeeth);g.userData.escapement=escapement;
 const innerGear=new THREE.Group();innerGear.position.set(0,1.52,.21);g.add(innerGear);tor(innerGear,bronze,[0,0,0],.43,.045);
 const innerTeeth=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,.055,.055),bright,14),id=new THREE.Object3D();for(let k=0;k<14;k++){let a=k*Math.PI/7;id.position.set(Math.cos(a)*.43,Math.sin(a)*.43,0);id.rotation.z=a;id.updateMatrix();innerTeeth.setMatrixAt(k,id.matrix)}innerGear.add(innerTeeth);g.userData.innerGear=innerGear;
 const pendulum=new THREE.Group();pendulum.position.set(0,1.16,-.15);g.add(pendulum);tube(pendulum,gold,[0,0,0],[0,-.81,-.1],.05);tor(pendulum,bright,[0,-.96,-.1],.25,.055);sphere(pendulum,bronze,[0,-.96,-.12],[.24,.24,.15]);g.userData.pendulum=pendulum;
}
function ocean(g){
 sphere(g,glass,[0,2.1,0],[1.55,1.55,1.55]);
 const water=new THREE.Group();water.position.set(0,2.1,0);g.add(water);
 const globe=mesh(new THREE.SphereGeometry(1.42,48,32,0,Math.PI*2,Math.PI*.43,Math.PI*.5),blue);water.add(globe);
 // A live tessellated water sheet ripples across the near hemisphere.
 const nx=34,ny=12,positions=[],uv=[],indices=[];
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
  const u=x/nx,v=y/ny;positions.push((u-.5)*1.8,-.42+v*.84,0);uv.push(u,v);
 }
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let a=y*(nx+1)+x,b=a+1,c=a+nx+1,d=c+1;indices.push(a,c,b,b,c,d)}
 const waveGeo=new THREE.BufferGeometry();waveGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));waveGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));waveGeo.setIndex(indices);
 const waveMat=new THREE.MeshPhysicalMaterial({color:0x36c4d8,metalness:.35,roughness:.17,transparent:true,opacity:.7,side:THREE.DoubleSide,emissive:0x063a4b,emissiveIntensity:.65});
 const waves=new THREE.Mesh(waveGeo,waveMat);waves.position.z=1.12;waves.userData.base=positions.slice();water.add(waves);g.userData.waves=waves;
 // Islands and a little archipelago move independently inside the captured sphere.
 for(let i=0;i<11;i++){
  const a=i*2.4,r=.35+(i%4)*.19;let island=mesh(new THREE.DodecahedronGeometry(.12+(i%3)*.055,1),i%3===0?gold:ivory,[Math.cos(a)*r,.25+Math.sin(a*2)*.43,Math.sin(a)*r]);
  island.scale.y=.35;island.rotation.set(a,.4*i,.3*i);island.userData.island=i;water.add(island);
  if(i%3===0){let spire=mesh(new THREE.ConeGeometry(.07,.22,5),gold,[Math.cos(a)*r,.43+Math.sin(a*2)*.43,Math.sin(a)*r]);island.add(spire);spire.position.set(0,.7,0)}
 }
 const clouds=[];for(let i=0;i<5;i++){
  let c=new THREE.Group();c.position.set(Math.sin(i*2)*.66,.68-i*.24,Math.cos(i*2)*.54);water.add(c);
  for(let j=0;j<3;j++)sphere(c,ivory,[j*.13-.13,Math.sin(j)*.035,0],[.19,.075,.12]);c.userData.phase=i*1.2;clouds.push(c)
 }
 // Storm cloud and a branching lightning bolt are dormant until the museum label is activated.
 const stormCloud=new THREE.Group();stormCloud.position.set(.35,.55,.56);water.add(stormCloud);
 for(let i=0;i<7;i++)sphere(stormCloud,dark,[(i-3)*.11,Math.sin(i)*.055,0],[.17,.11,.13]);
 const boltMat=new THREE.MeshBasicMaterial({color:0xa7f3ff});const bolt=mesh(new THREE.ConeGeometry(.045,.55,5),boltMat,[.36,.02,.72],[0,0,.18]);
 const branch=mesh(new THREE.ConeGeometry(.026,.31,5),boltMat,[.47,-.12,.72],[0,0,-.72]);stormCloud.add(bolt,branch);
 stormCloud.visible=false;bolt.visible=false;branch.visible=false;g.userData.storm=stormCloud;g.userData.lightning=[bolt,branch];g.userData.clouds=clouds;
 for(let i=0;i<7;i++){let fish=sphere(water,glow,[Math.cos(i)*.9,-.45+Math.sin(i*1.8)*.25,Math.sin(i)*.8],[.07,.035,.12]);fish.userData.orbit=i;}
 let relic=tor(water,bright,[.18,-1.14,.12],.105,.025);relic.rotation.x=Math.PI/2;let relicStem=box(water,bright,[.18,-1.32,.12],[.045,.32,.045]);relic.visible=false;relicStem.visible=false;g.userData.relic=[relic,relicStem];g.userData.water=water;
 tor(g,bright,[0,2.1,0],1.67,.035);tor(g,bright,[0,2.1,0],1.72,.018,'x');let base=mesh(new THREE.CylinderGeometry(.7,.95,.26,48),bronze,[0,.42,0]);g.add(base);
}
function staircase(g){let group=new THREE.Group();g.add(group);for(let i=0;i<30;i++){let level=i;let angle=i*.47;let radius=1.5+(i%4)*.18;let step=box(group,i%5===0?gold:ivory,[Math.cos(angle)*radius, .1+i*.17,Math.sin(angle)*radius],[1.0,.13,.48],[0,-angle,0]);if(i%6===0){step.scale.set(1.4,1.35,.72);}}for(let j=0;j<4;j++){let bridge=box(group,ivory,[0,1+j*1.15,0],[3.1,.12,.55],[0,j*.75,0]);}let pillar=mesh(new THREE.CylinderGeometry(.2,.42,5,12),bronze,[0,2,0]);group.add(pillar);g.userData.stairs=group;}
function heart(g){const core=new THREE.Group();core.position.y=2.15;g.add(core);sphere(core,crimson,[-.37,.25,0],[.45,.51,.35]);sphere(core,crimson,[.37,.25,0],[.45,.51,.35]);let tip=mesh(new THREE.ConeGeometry(.56,.95,5),crimson,[0,-.47,0],[0,0,Math.PI]);core.add(tip);tor(core,gold,[0,.25,0],.94,.07);tor(core,bright,[0,.25,.1],.74,.025,'x');for(let i=0;i<10;i++){let a=i*Math.PI*2/10;let x=Math.cos(a)*.76,y=.25+Math.sin(a)*.72;tube(core,bright,[x,y,-.1],[x*.74,y*.73,.15],.035);}for(let i=0;i<6;i++){let y=-.5+i*.21;tube(core,i%2?crimson:bright,[-.13,y,.24],[.12,y+.1,.25],.025);}let pump=mesh(new THREE.SphereGeometry(.24,24,16),bright,[0,.2,.29]);core.add(pump);g.userData.heart=core;
 const gears=[];for(let i=0;i<5;i++){let gear=new THREE.Group();gear.position.set(Math.cos(i*1.25)*.66,-.05+Math.sin(i*1.25)*.55,.39);core.add(gear);let radius=.14+(i%2)*.06;tor(gear,i%2?gold:bright,[0,0,0],radius,.025);const teeth=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.035,.035),bright,8),dummy=new THREE.Object3D();for(let k=0;k<8;k++){let a=k*Math.PI/4;dummy.position.set(Math.cos(a)*radius,Math.sin(a)*radius,0);dummy.rotation.z=a;dummy.updateMatrix();teeth.setMatrixAt(k,dummy.matrix)}gear.add(teeth);sphere(gear,gold,[0,0,.02],[.045,.045,.035]);gear.userData.speed=(i%2?1:-1)*(.35+i*.13);gears.push(gear)}g.userData.heartGears=gears;
 const light=new THREE.PointLight(0xff344b,2.2,4,2);light.position.set(0,.2,.7);core.add(light);g.userData.heartLight=light;
 for(let i=0;i<4;i++){let ring=tor(g,bronze,[0,2.1,0],1.3+i*.18,.025);ring.rotation.set(i*.4,.3,0);}}
function makeIllustration(kind){
 const c=document.createElement('canvas');c.width=360;c.height=500;const x=c.getContext('2d');
 x.fillStyle='#e7dec7';x.fillRect(0,0,360,500);x.strokeStyle='#b49b6b';x.lineWidth=3;x.strokeRect(18,18,324,464);
 x.strokeStyle='#7a6a4d';x.lineWidth=2;
 if(kind===0){x.beginPath();x.arc(180,206,83,0,Math.PI*2);x.stroke();x.beginPath();x.arc(180,206,63,0,Math.PI*2);x.stroke();x.moveTo(180,110);x.lineTo(180,205);x.lineTo(229,233);x.stroke();for(let i=0;i<12;i++){let a=i*Math.PI/6;x.beginPath();x.moveTo(180+Math.cos(a)*70,206+Math.sin(a)*70);x.lineTo(180+Math.cos(a)*77,206+Math.sin(a)*77);x.stroke()}}
 else{x.beginPath();x.moveTo(42,354);for(let i=0;i<7;i++)x.lineTo(40+i*46,280-Math.sin(i*1.8)*80);x.stroke();for(let i=0;i<8;i++){x.beginPath();x.arc(48+i*39,120+(i%3)*13,3,0,Math.PI*2);x.fillStyle='#90784d';x.fill()}x.beginPath();x.moveTo(40,390);x.lineTo(320,390);x.stroke()}
 x.fillStyle='#685d49';x.font='15px Georgia';x.textAlign='center';x.fillText(kind===0?'A MAP OF WHAT WAS':'A STORY NOT YET WRITTEN',180,450);
 return new THREE.CanvasTexture(c);
}
function book(g){
 const book=new THREE.Group();book.position.set(0,2.15,0);g.add(book);
 box(book,bronze,[0,0,0],[1.92,1.48,.18]);
 const paperMats=[0,1].map(i=>new THREE.MeshStandardMaterial({map:makeIllustration(i),roughness:.86,side:THREE.DoubleSide}));
 const leaves=[];
 for(let side of [-1,1]){
  const leaf=new THREE.Group();leaf.position.set(0,0,.13);book.add(leaf);
  const page=mesh(new THREE.PlaneGeometry(.84,1.34),paperMats[side===-1?0:1],[side*.44,0,0]);leaf.add(page);
  const edge=box(leaf,ivory,[side*.44,0,-.035],[.84,1.34,.04]);
  leaf.userData.side=side;leaves.push(leaf);
 }
 const spine=box(book,gold,[0,0,.12],[.18,1.46,.25]);
 const coverPivot=new THREE.Group();coverPivot.position.set(-.94,0,.24);book.add(coverPivot);
 const cover=box(coverPivot,crimson,[.94,0,0],[1.9,1.5,.13]);
 const emboss=tor(coverPivot,bright,[.94,.03,.073],.29,.025);emboss.position.z=.08;
 for(let i=0;i<4;i++)box(coverPivot,bright,[.94,-.52+i*.34,.08],[1.42,.018,.025]);
 g.userData.book=book;g.userData.cover=coverPivot;g.userData.pages=leaves;g.userData.illustrations=paperMats;
 const floaters=[];
 for(let i=0;i<44;i++){
  const a=i*2.399,r=1.7+((i*19)%100)/100*2.15;
  const page=mesh(new THREE.PlaneGeometry(.17+(i%3)*.025,.23+(i%4)*.018),i%7===0?gold:ivory,[Math.cos(a)*r,2+Math.sin(i*1.7)*1.55,Math.sin(a)*1.55],[Math.sin(i)*.8,i*.37,Math.cos(i)*.32]);
  page.userData.basePosition=page.position.clone();page.userData.float=i;g.add(page);floaters.push(page);
 }
 g.userData.floaters=floaters;
}
function makePlanetMap(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const u=x/c.width*Math.PI*2,v=y/c.height*Math.PI-Math.PI/2;
  const n=Math.sin(2.8*u+Math.sin(3*v))*Math.cos(3.7*v)+.42*Math.sin(7*u+2*v)*Math.cos(6*v)+.22*Math.cos(11*u-4*v);
  const land=n>.37;const k=(y*c.width+x)*4;
  const shade=land?Math.max(0,Math.min(1,(n-.37)*1.2)):0;
  img.data[k]=land?35+shade*40:14+Math.sin(v)*7;img.data[k+1]=land?70+shade*75:45+Math.sin(v)*14;img.data[k+2]=land?59+shade*30:91+Math.sin(v)*28;img.data[k+3]=255;
 }
 ctx.putImageData(img,0,0);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function makeCloudMap(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
 for(let i=0;i<180;i++){const px=(i*67)%512,py=(i*43)%256;x.strokeStyle=`rgba(220,236,255,${.04+(i%5)*.025})`;x.lineWidth=2+(i%7);x.beginPath();x.ellipse(px,py,10+(i%11)*4,2+(i%4)*2,Math.sin(i)*.3,0,Math.PI*1.5);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function planet(g){
 const surfaceMat=new THREE.MeshStandardMaterial({map:makePlanetMap(),metalness:.16,roughness:.72,emissive:0x07101b,emissiveIntensity:.2});
 const planet=sphere(g,surfaceMat,[0,2.2,0],[1.13,1.13,1.13]);
 const cloudMat=new THREE.MeshStandardMaterial({map:makeCloudMap(),transparent:true,opacity:.7,depthWrite:false,roughness:.8});
 const clouds=mesh(new THREE.SphereGeometry(1.17,40,28),cloudMat,[0,2.2,0]);g.userData.clouds=clouds;
 // Mountains and night-side settlements cling to the globe as genuine geometry.
 const terrain=new THREE.Group();terrain.position.set(0,2.2,0);g.add(terrain);
 for(let i=0;i<22;i++){
  const a=i*2.399,lat=-.95+(i%8)*.25,normal=new THREE.Vector3(Math.cos(lat)*Math.cos(a),Math.sin(lat),Math.cos(lat)*Math.sin(a));
  const height=.06+(i%5)*.028,mountain=mesh(new THREE.ConeGeometry(.075+(i%4)*.02,height,5),i%4===0?bright:gold,normal.clone().multiplyScalar(1.11).toArray());
  mountain.position.add(new THREE.Vector3(0,0,0));mountain.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);terrain.add(mountain);
 }
 const cityGeo=new THREE.SphereGeometry(.018,6,5),cityMat=new THREE.MeshBasicMaterial({color:0xffdf9b});const cities=new THREE.InstancedMesh(cityGeo,cityMat,72),dummy=new THREE.Object3D();
 for(let i=0;i<72;i++){const a=i*2.399,lat=-1.25+(i%13)*.19,r=1.139;dummy.position.set(r*Math.cos(lat)*Math.cos(a),r*Math.sin(lat),r*Math.cos(lat)*Math.sin(a));dummy.updateMatrix();cities.setMatrixAt(i,dummy.matrix)}terrain.add(cities);
 for(let i=0;i<4;i++){let ring=tor(g,i===1?bright:bronze,[0,2.2,0],1.5+i*.18,.018,i%2?'x':'z');ring.rotation.set(.6+i*.43,.3+i*.7,.2);ring.userData.orbitSpeed=.02+i*.008;}
 const orbits=[];for(let i=0;i<3;i++){let orbit=new THREE.Group();orbit.position.set(0,2.2,0);g.add(orbit);let moon=sphere(orbit,i===1?bright:ivory,[1.8+i*.32,0,0],[.12+i*.02,.12+i*.02,.12+i*.02]);orbit.rotation.set(i*.5,0,i*.8);orbits.push(orbit)}
 g.userData.planet=planet;g.userData.terrain=terrain;g.userData.orbits=orbits;g.userData.transformed=false;
}
function mirror(g){let frame=new THREE.Group();frame.position.set(0,2.15,0);g.add(frame);box(frame,bronze,[0,0,0],[1.78,2.82,.2]);
 const screenMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});let screen=mesh(new THREE.PlaneGeometry(1.48,2.5),screenMat,[0,.03,.115]);screen.renderOrder=3;frame.add(screen);g.userData.mirrorScreen=screen;
 // Four intersecting bevels make the glass read as a deep, freestanding instrument.
 for(let z of [-.1,.18]){let r=mesh(new THREE.TorusGeometry(.87,.072,12,4),bright,[0,0,z]);r.scale.set(1,1.62,1);frame.add(r);}
 for(let i=0;i<4;i++){let jewel=sphere(frame,i%2?glow:gold,[(i%2?-.82:.82),-.97+Math.floor(i/2)*1.94,.2],[.065,.065,.04]);}
 const uprights=[];for(let side of [-1,1])uprights.push(box(frame,bright,[side*.79,0,.16],[.055,2.65,.1]));
 let foot=mesh(new THREE.CylinderGeometry(.7,.95,.22,6),bronze,[0,-1.58,0]);frame.add(foot);
 const reflectionHalo=tor(frame,glow,[0,0,-.12],1.12,.012);reflectionHalo.scale.y=1.68;reflectionHalo.material.transparent=true;reflectionHalo.material.opacity=.45;g.userData.reflectionHalo=reflectionHalo;g.userData.mirror=frame;}
function origin(g){const core=new THREE.Group();core.position.y=2.3;g.add(core);sphere(core,dark,[0,0,0],[.77,.77,.77]);
 const knot=mesh(new THREE.TorusKnotGeometry(.79,.022,160,9,2,3),bright,[0,0,.08]);knot.rotation.set(.5,.3,.2);knot.userData.spin=.12;core.add(knot);
 const crystal=mesh(new THREE.IcosahedronGeometry(.43,1),new THREE.MeshPhysicalMaterial({color:0x111216,metalness:.9,roughness:.12,transmission:.12,clearcoat:1}),[0,0,0]);core.add(crystal);
 for(let i=0;i<5;i++){let r=tor(core,i%2?bright:gold,[0,0,0],1.15+i*.17,.035,i%3===0?'x':'z');r.rotation.set(i*.67,.45+i*.38,i*.31);r.userData.spin=.15+i*.07;}
 for(let i=0;i<12;i++){let a=i*2.399,r=1.65+(i%3)*.2;let shard=mesh(new THREE.OctahedronGeometry(.17+(i%4)*.035),i%3===0?glow:i%2?bright:bronze,[Math.cos(a)*r,Math.sin(a*1.4)*1.2,Math.sin(a)*r]);shard.rotation.set(a,a*.7,0);shard.userData.orbit=i;}
 for(let i=0;i<4;i++){let loop=tor(core,bronze,[0,0,0],1.8+i*.2,.012);loop.rotation.set(i*.6,Math.PI/2+i*.34,i*.22);loop.userData.spin=.11+i*.035;}
 const echoes=new THREE.Group();core.add(echoes);echoes.visible=false;const colors=[0xb89a5f,0x55c9e0,0xd8c7a2,0x963a39,0xc3a86b,0x6571d3,0x9ecad2,0xe4bd62];
 for(let i=0;i<8;i++){let a=i*Math.PI/4,shard=mesh(new THREE.OctahedronGeometry(.32,0),new THREE.MeshStandardMaterial({color:colors[i],metalness:.76,roughness:.22,emissive:colors[i],emissiveIntensity:.22,transparent:true,opacity:.82}),[Math.cos(a)*2.35,Math.sin(a*2)*.72,Math.sin(a)*2.35]);shard.rotation.set(a,.7*i,a*.5);shard.userData.roomEcho=i;echoes.add(shard);}
 g.userData.echoes=echoes;g.userData.core=core;const pulse=new THREE.PointLight(0xe3bb70,.8,7,2);pulse.position.set(0,2.3,1);g.add(pulse);g.userData.originLight=pulse;}
const builders=[clock,ocean,staircase,heart,book,planet,mirror,origin];
export function createArtifact(index){let root=new THREE.Group();root.userData.artifact=true;root.userData.index=index;builders[index](root);return root}
export function animateArtifact(root,t,dt,selected=false){let i=root.userData.index;if(i===0){let direction=root.userData.reversed?-1:1;root.userData.hands?.forEach((h,n)=>h.rotation.z+=dt*direction*(n===0?.05:n===1?-.12:.4));root.userData.pendulum.rotation.z=Math.sin(t*direction*1.4)*.18;root.userData.gears?.forEach(g=>g.rotation.z+=dt*direction*(g.userData.spin||.2));root.userData.escapement.rotation.z=Math.sin(t*direction*2.4)*.34;root.userData.innerGear.rotation.z=t*direction*.22;root.userData.fallingNumbers?.forEach((o,k)=>{let phase=(t*.11+k*.29)%1;if(root.userData.reversed)phase=1-phase;o.position.y=o.userData.baseY-phase*1.35;o.material.opacity=Math.max(0,1-phase*1.5);});}
 if(i===1){root.userData.water.rotation.y=t*.11;if(root.userData.storm){root.userData.storm.rotation.z=Math.sin(t*1.8)*.16;root.userData.lightning?.forEach((o,k)=>{o.visible=root.userData.storm.visible&&Math.sin(t*7+k*2.2)>.76});}if(root.userData.waves){let attr=root.userData.waves.geometry.attributes.position,base=root.userData.waves.userData.base;for(let n=0;n<attr.count;n++){let x=base[n*3],y=base[n*3+1];attr.array[n*3+1]=y+Math.sin(x*8+t*2.4+y*5)*.035+Math.sin(x*15-t*1.6)*.016;}attr.needsUpdate=true;root.userData.waves.geometry.computeVertexNormals()}root.userData.clouds?.forEach((o,k)=>{o.position.x=Math.sin(t*.22+o.userData.phase)*.7;o.rotation.y=t*.035*(k%2?1:-1)});root.userData.water.children.filter(o=>o.userData.orbit!==undefined).forEach((o,k)=>{o.position.x=Math.cos(t*.7+k)*.95;o.position.z=Math.sin(t*.7+k)*.95;});root.userData.water.children.filter(o=>o.userData.island!==undefined).forEach((o,k)=>{o.position.y=.25+Math.sin(t*.55+k)*.04;});}
 if(i===2&&root.userData.stairs)root.userData.stairs.rotation.y=Math.sin(t*.18)*.13+(root.userData.turned?Math.PI/2:0);
 if(i===3&&root.userData.heart){let pulse=Math.max(0,Math.sin(t*(root.userData.pulse ? 4.2 : 2.3))),beat=1+Math.pow(pulse,8)*(root.userData.pulse ? .13 : .08);root.userData.heart.scale.set(beat,beat,beat);root.userData.heartGears?.forEach(o=>o.rotation.z+=dt*o.userData.speed);if(root.userData.heartLight)root.userData.heartLight.intensity=1+Math.pow(pulse,8)*8;}
 if(i===4){root.userData.book.rotation.y=Math.sin(t*.3)*.06;let target=root.userData.open?-1.72:0;root.userData.cover.rotation.y+=(target-root.userData.cover.rotation.y)*.055;root.userData.pages?.forEach((o,k)=>{o.rotation.y=root.userData.open?Math.sin(t*.8+k*.9)*.06:0});root.userData.floaters?.forEach((o,k)=>{o.position.y=o.userData.basePosition.y+Math.sin(t*.7+k*.8)*.12;o.rotation.z+=dt*.12;o.rotation.y+=dt*.035;});}
 if(i===5){root.userData.planet.rotation.y=t*.12;root.userData.terrain.rotation.y=t*.12;root.userData.clouds.rotation.y=-t*.16;root.userData.orbits?.forEach((o,k)=>o.rotation.y=t*(.18+k*.06));root.children.filter(o=>o.userData.orbitSpeed).forEach(o=>o.rotation.y+=dt*o.userData.orbitSpeed);}
 if(i===6&&root.userData.mirror){root.userData.mirror.rotation.y=Math.sin(t*.25)*.1+(root.userData.reveal?Math.PI*.07:0);root.userData.reflectionHalo.rotation.z=t*(root.userData.reveal ? .2 : .055);root.userData.reflectionHalo.material.opacity=root.userData.reveal ? .95 : .45;}
 if(i===7){root.userData.core.rotation.y=t*.15;root.userData.core.rotation.x=Math.sin(t*.2)*.12;let awaken=root.userData.awaken?1+Math.sin(t*2.7)*.045:1;root.userData.core.scale.setScalar(awaken);root.userData.core.children.filter(o=>o.userData.spin).forEach(o=>{o.rotation.z+=dt*o.userData.spin*(root.userData.awaken?3:1);o.rotation.y+=dt*o.userData.spin*.5;});root.userData.echoes.rotation.y=t*(root.userData.awaken ? .18 : .04);root.userData.originLight.intensity=root.userData.awaken?4+Math.sin(t*3)*2:.8;}
 root.rotation.y+=((root.userData.userRotation||0)-root.rotation.y)*.018;
}
export function activateArtifact(root){let i=root.userData.index;if(i===1&&root.userData.storm){root.userData.storm.visible=!root.userData.storm.visible;root.userData.lightning?.forEach(o=>o.visible=false);root.userData.relic?.forEach(o=>o.visible=root.userData.storm.visible);return root.userData.storm.visible?'The storm gathers. Something glints beneath the water.':'The miniature ocean has fallen quiet.'}if(i===2){root.userData.turned=!root.userData.turned;return 'The staircase has changed its orientation.'}if(i===3){root.userData.pulse=!root.userData.pulse;return root.userData.pulse?'A second heartbeat answers from within.':'The inner chambers return to their slower rhythm.'}if(i===4){root.userData.open=!root.userData.open;return root.userData.open?'The cover swings open. The ink begins to move.':'The unwritten pages settle into silence.'}if(i===5){root.userData.transformed=!root.userData.transformed;root.userData.planet.material.color.set(root.userData.transformed?0xb7a3da:0xffffff);root.userData.planet.material.emissive.set(root.userData.transformed?0x382767:0x07101b);root.userData.clouds.material.opacity=root.userData.transformed ? .9 : .7;return 'The planet has entered another dream.'}if(i===6){root.userData.reveal=!root.userData.reveal;return root.userData.reveal?'The mirror drifts toward the other world. A figure turns to face you.':'The far corridor recedes beyond the glass.'}if(i===7){root.userData.awaken=!root.userData.awaken;root.userData.echoes.visible=root.userData.awaken;return root.userData.awaken?'The origin recognizes you. The lost rooms return as orbiting fragments.':'The impossible geometry falls back into a patient orbit.'}if(i===0){root.userData.reversed=!root.userData.reversed;return root.userData.reversed?'The escapement releases. For one breath, time moves backward.':'The clock resumes its impossible remembering.'}return 'A hidden current moves beneath the surface.'}
export function resetArtifactState(root){const i=root.userData.index;root.userData.reversed=false;root.userData.turned=false;root.userData.pulse=false;root.userData.open=false;root.userData.transformed=false;root.userData.reveal=false;root.userData.awaken=false;root.userData.userRotation=0;root.rotation.set(0,0,0);root.rotation.x=0;root.rotation.y=0;root.scale.setScalar(1);if(i===1){root.userData.storm.visible=false;root.userData.lightning.forEach(o=>o.visible=false);root.userData.relic.forEach(o=>o.visible=false)}if(i===4)root.userData.cover.rotation.y=0;if(i===5){root.userData.planet.material.color.set(0xffffff);root.userData.planet.material.emissive.set(0x07101b);root.userData.clouds.material.opacity=.7}if(i===6){root.userData.mirror.rotation.set(0,0,0)}if(i===7){root.userData.echoes.visible=false;root.userData.core.scale.setScalar(1)}}
