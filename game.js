import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f3dcc4');
scene.fog = new THREE.Fog('#f3dcc4', 16, 38);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.querySelector('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight('#fff0d8', '#758963', 2.25));
const sun = new THREE.DirectionalLight('#ffe0b0', 3.0);
sun.position.set(-3, 8, 4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -7; sun.shadow.camera.right = 7; sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -7;
scene.add(sun);

// Vintage workshop diorama, scaled to 6 x 11 x 5 metres.
const ROOM_WIDTH=6, ROOM_LENGTH=11, ROOM_HEIGHT=5, EAVE_HEIGHT=3.55;
const concreteMat=new THREE.MeshStandardMaterial({color:'#77766f',roughness:.96});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(ROOM_WIDTH,ROOM_LENGTH),concreteMat); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const wallMat=new THREE.MeshStandardMaterial({color:'#b9b1a1',roughness:1}), timber=new THREE.MeshStandardMaterial({color:'#533b2d',roughness:.9}), timberLight=new THREE.MeshStandardMaterial({color:'#75553d',roughness:.9}), timberDark=new THREE.MeshStandardMaterial({color:'#3b2c24',roughness:.95}), iron=new THREE.MeshStandardMaterial({color:'#4a4b49',metalness:.4,roughness:.7}), metal=new THREE.MeshStandardMaterial({color:'#8c8e88',metalness:.5,roughness:.55}), rust=new THREE.MeshStandardMaterial({color:'#a65d3e',roughness:.88}), blue=new THREE.MeshStandardMaterial({color:'#178ca6',metalness:.2,roughness:.42}), blueDark=new THREE.MeshStandardMaterial({color:'#0e5669',roughness:.5}), glass=new THREE.MeshStandardMaterial({color:'#97aaa6',emissive:'#80928e',emissiveIntensity:.15,roughness:.25}), rubber=new THREE.MeshStandardMaterial({color:'#262726',roughness:.95}), lampMat=new THREE.MeshStandardMaterial({color:'#e7c27c',emissive:'#f0b96f',emissiveIntensity:.8});
function box(w,h,d,x,y,z,mat,rz=0,rx=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function cyl(r,h,x,y,z,mat,axis='y'){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),mat);m.position.set(x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function seg(x1,y1,x2,y2,z,mat,t=.13){const dx=x2-x1,dy=y2-y1;return box(Math.hypot(dx,dy),t,t,(x1+x2)/2,(y1+y2)/2,z,mat,Math.atan2(dy,dx));}
// Plaster walls and gable ends.
box(ROOM_WIDTH,EAVE_HEIGHT,.16,0,EAVE_HEIGHT/2,-ROOM_LENGTH/2,wallMat);box(ROOM_WIDTH,EAVE_HEIGHT,.16,0,EAVE_HEIGHT/2,ROOM_LENGTH/2,wallMat);
box(.16,EAVE_HEIGHT,ROOM_LENGTH,-3,EAVE_HEIGHT/2,0,wallMat);box(.16,EAVE_HEIGHT,ROOM_LENGTH,3,EAVE_HEIGHT/2,0,wallMat);
function gable(z){const sh=new THREE.Shape();sh.moveTo(-3,EAVE_HEIGHT);sh.lineTo(0,5);sh.lineTo(3,EAVE_HEIGHT);sh.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:'#aaa08f',roughness:1,side:THREE.DoubleSide}));m.position.z=z;m.castShadow=true;m.receiveShadow=true;scene.add(m);}gable(-5.42);gable(5.32);
// Timber wall framing.
for(const z of [-5.28,-3.15,-1.02,1.11,3.24,5.28]){box(.18,EAVE_HEIGHT,.18,-2.88,EAVE_HEIGHT/2,z,timber);box(.18,EAVE_HEIGHT,.18,2.88,EAVE_HEIGHT/2,z,timber);}
for(const x of [-2.86,2.86])for(const y of [.38,2.06,3.42])box(.16,.18,10.8,x,y,0,timberLight);
// Old multi-pane rear windows.
const frame=new THREE.MeshStandardMaterial({color:'#49372b',roughness:.85});
for(const x of [-2,2]){box(1.18,1.15,.035,x,2.2,5.39,glass);for(const y of [1.59,2.81])box(1.3,.10,.10,x,y,5.31,frame);for(const dx of [-.6,.6])box(.10,1.25,.10,x+dx,2.2,5.31,frame);box(.07,1.12,.10,x,2.2,5.29,frame);box(1.18,.07,.10,x,2.2,5.29,frame);}
// Gable trusses and board roof, matching the user's 3ds Max silhouette.
const roofA=Math.atan2(ROOM_HEIGHT-EAVE_HEIGHT,3),slope=Math.hypot(3,ROOM_HEIGHT-EAVE_HEIGHT),roofMats=['#514034','#5b4737','#614b39'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.94}));
for(let i=0,x=-2.85;x<=2.86;i++,x+=.34){const a=x<0?roofA:-roofA,y=5-Math.abs(x)*Math.tan(roofA)+.1;box(.35,.045,11.18,x,y,0,roofMats[i%3],a);}
box(.2,.2,11.2,0,4.98,0,timber);for(const x of [-3,3])box(.18,.18,11.2,x,EAVE_HEIGHT,0,timber);for(const x of [-1.5,1.5])box(.13,.13,11.15,x,4.3,0,timberLight,x<0?roofA:-roofA);
for(const z of [-5.1,-2.55,0,2.55,5.1]){box(slope,.17,.17,-1.5,4.3,z,timberLight,roofA);box(slope,.17,.17,1.5,4.3,z,timberLight,-roofA);box(6,.15,.15,0,EAVE_HEIGHT,z,timber);box(.15,1.36,.15,0,4.3,z,timber);seg(-1.55,3.61,0,4.88,z,timber,.12);seg(1.55,3.61,0,4.88,z,timber,.12);}
// Shop stains and painted floor markers.
const stainMat=new THREE.MeshBasicMaterial({color:'#403a34',transparent:true,opacity:.18,depthWrite:false});for(const [x,z,r] of [[-.9,-2.9,.52],[1.15,1.2,.42],[-1.4,3.3,.3]]){const s=new THREE.Mesh(new THREE.CircleGeometry(r,20),stainMat);s.rotation.x=-Math.PI/2;s.position.set(x,.018,z);scene.add(s);}
for(const x of [-1.08,1.08])box(.055,.02,.5,x,.025,-.9,new THREE.MeshStandardMaterial({color:'#b19a67'}));
// Worn turquoise roadster in the middle bay, with exposed engine.
const car=new THREE.Group();car.position.set(0,0,2.25);car.scale.z=5/4.27;scene.add(car);
function cb(w,h,d,x,y,z,mat,rz=0,rx=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;m.receiveShadow=true;car.add(m);return m;}
cb(1.82,.18,4.12,0,.48,0,rubber);cb(1.92,.4,4.05,0,.72,0,blue);cb(1.78,.34,1.12,0,.98,1.27,blue);cb(1.75,.32,.72,0,.94,-1.48,blue);cb(1.42,.1,1.45,0,.77,-.24,rubber);
for(const x of [-.48,.48]){cb(.42,.62,.42,x,1.02,-.55,new THREE.MeshStandardMaterial({color:'#303331'}));cb(.44,.16,.46,x,.87,-.88,iron);cb(.08,.56,1,x*1.78,.93,-.25,blueDark);}
cb(1.42,.045,.04,0,1.6,.18,iron,.18);cb(.05,.62,.05,-.72,1.31,.18,iron,.18);cb(.05,.62,.05,.72,1.31,.18,iron,.18);
cb(.72,.39,.88,0,1.21,1.2,metal);for(let i=0;i<4;i++){cb(.13,.28,.14,-.24+i*.16,1.44,1.18,iron);cyl(.045,.18,-.24+i*.16,1.61,1.18,rust);}
cb(.72,.32,.04,0,.77,2.06,iron);cb(2.15,.12,.18,0,.43,2.12,metal);for(const x of [-.67,.67])cb(.29,.22,.045,x,.99,2.1,lampMat);
for(const x of [-1,1])for(const z of [-1.38,1.35]){cyl(.37,.24,x,.43,z,rubber,'x');cyl(.19,.255,x,.43,z,metal,'x');cyl(.075,.27,x,.43,z,iron,'x');}
for(const x of [-.94,.94])for(const z of [-1.72,-.9,1,1.65])cb(.16,.16,.36,x,.78,z,rust);
// Right wall workbench, tool board, shelves and tins.
const woodTop=new THREE.MeshStandardMaterial({color:'#624832',roughness:.95});box(1.25,.16,3.25,2.35,.93,3.75,woodTop);for(const x of [1.88,2.82])for(const z of [2.32,5.18])box(.12,.88,.12,x,.48,z,timber);box(.92,.4,.7,2.4,.6,2.72,timberDark);
const peg=new THREE.MeshStandardMaterial({color:'#6e543f'});box(.07,1.15,2.45,2.96,2.08,3.75,peg);for(const z of [2.78,3.18,3.58,3.98,4.38,4.78]){box(.06,.32,.045,2.9,2.25,z,metal);box(.06,.21,.045,2.9,2.12,z+.1,iron);}
for(const y of [1.55,2.35])box(.42,.1,2.45,2.75,y,3.62,timberLight);for(const [x,y,z,mat] of [[2.68,1.78,2.95,rust],[2.8,1.78,3.37,metal],[2.68,2.58,3.75,blueDark],[2.8,2.58,4.12,timberDark],[2.68,1.78,4.08,woodTop]])cyl(.12,.26,x,y,z,mat);
// Tires and a small air compressor on the left wall.
for(const z of [-3.7,-2.95])for(let k=0;k<2;k++){cyl(.34,.2,-2.38,.22+k*.32,z,rubber);cyl(.14,.205,-2.38,.22+k*.32,z,iron);}
const compressor=new THREE.MeshStandardMaterial({color:'#56714f',metalness:.15,roughness:.72});cyl(.38,1.25,-1.88,.66,-1.35,compressor,'x');for(const x of [-2.24,-1.53])cyl(.10,.10,x,.14,-1.35,rubber,'z');box(.43,.32,.52,-1.85,1.04,-1.35,compressor);cyl(.13,.08,-1.85,1.24,-1.35,metal);
// Rear mezzanine: 3.70 x 3.50 m, platform at 3.70 m, flush against rear wall.
box(3.7,.18,3.5,0,3.7,3.75,timber);for(const x of [-1.72,1.72])for(const z of [2.15,5.43])box(.14,3.6,.14,x,1.8,z,timber);
for(const [x,z] of [[-1.25,2.75],[-.45,3.2],[1.12,4.7]]){box(.55,.42,.48,x,4.02,z,timberLight);box(.4,.22,.36,x,4.35,z,timberDark);}
for(const x of [-1.82,-1.02])box(.10,3.95,.12,x,1.96,4.73,timberLight,-.13);for(let i=0;i<10;i++)box(.92,.075,.10,-1.42,.30+i*.37,4.73-i*.14,timberLight,-.13);
// Hanging work lamps and a painted sign.
for(const [x,z] of [[-1.6,-.8],[1,2.5]]){box(.035,.5,.035,x,3.15,z,iron);cyl(.24,.1,x,2.88,z,lampMat);const light=new THREE.PointLight('#ffd69a',1,5,2);light.position.set(x,2.75,z);scene.add(light);}
const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#4b3026';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#d7b979';ctx.lineWidth=7;ctx.strokeRect(8,8,496,112);ctx.fillStyle='#e7d2a4';ctx.font='bold 42px Georgia';ctx.textAlign='center';ctx.fillText('OLD TOWN GARAGE',256,80);const signTexture=new THREE.CanvasTexture(canvas);signTexture.colorSpace=THREE.SRGBColorSpace;box(2.25,.65,.10,0,3.16,5.28,new THREE.MeshStandardMaterial({map:signTexture,roughness:.85}));

// A mechanic avatar, still 0.50 x 0.50 x 1.80 m.
const player = new THREE.Group(); scene.add(player);
const overallMat = new THREE.MeshStandardMaterial({color:'#526d7e',roughness:.78});
const shirtMat = new THREE.MeshStandardMaterial({color:'#d6c7a9',roughness:.85});
const bootMat = new THREE.MeshStandardMaterial({color:'#363331',roughness:.9});
const skinMat = new THREE.MeshStandardMaterial({color:'#f1c4a1',roughness:.78});
const strawMat = new THREE.MeshStandardMaterial({color:'#394c59',roughness:.85});
const trimMat = new THREE.MeshStandardMaterial({color:'#b78251',roughness:.8});
const torso = new THREE.Mesh(new THREE.BoxGeometry(.46,.68,.29),overallMat); torso.position.y=1.10; torso.castShadow=true; player.add(torso);
const bib = new THREE.Mesh(new THREE.BoxGeometry(.27,.29,.035),shirtMat); bib.position.set(0,1.29,.16); bib.castShadow=true; player.add(bib);
for (const x of [-.16,.16]) { const strap=new THREE.Mesh(new THREE.BoxGeometry(.055,.31,.045),shirtMat); strap.position.set(x,1.39,.16); strap.rotation.z=x*.65; player.add(strap); }
const pocket = new THREE.Mesh(new THREE.BoxGeometry(.13,.11,.02),trimMat); pocket.position.set(0,1.20,.185); player.add(pocket);
const head = new THREE.Mesh(new THREE.SphereGeometry(.16,20,16),skinMat); head.position.y=1.55; head.castShadow=true; player.add(head);
const hair = new THREE.Mesh(new THREE.SphereGeometry(.163,16,10,0,Math.PI*2,0,Math.PI*.48),bootMat); hair.position.y=1.55; player.add(hair);
const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.025,24),strawMat); hatBrim.position.y=1.70; hatBrim.castShadow=true; player.add(hatBrim);
const hatCrown = new THREE.Mesh(new THREE.SphereGeometry(.10,16,10,0,Math.PI*2,0,Math.PI/2),strawMat); hatCrown.position.y=1.70; hatCrown.castShadow=true; player.add(hatCrown);
const legs=[];
for(const x of [-.13,.13]) { const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.43,.18),overallMat); leg.position.set(x,.355,0); leg.castShadow=true; player.add(leg); legs.push(leg); const boot=new THREE.Mesh(new THREE.BoxGeometry(.19,.13,.25),bootMat); boot.position.set(x,.075,.035); boot.castShadow=true; player.add(boot); }
const arms=[];
for(const x of [-.29,.29]) { const arm=new THREE.Mesh(new THREE.BoxGeometry(.12,.48,.15),shirtMat); arm.position.set(x*.62,1.10,0); arm.castShadow=true; player.add(arm); arms.push(arm); }
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.38,24),new THREE.MeshBasicMaterial({color:'#52634b',transparent:true,opacity:.2,depthWrite:false})); shadow.rotation.x=-Math.PI/2; shadow.position.y=.012; player.add(shadow);
player.position.set(0,0,-.6)
const keys = new Set();
let yaw = Math.PI, pitch = -.20, locked = false, dragging = false, lastPointerX = 0, lastPointerY = 0, jumpVelocity = 0, grounded = true, stepTime = 0;
const start = document.querySelector('#start'), tip=document.querySelector('#tip');
const playButton=document.querySelector('#play');
playButton.addEventListener('click',()=>{ start.classList.add('hidden'); renderer.domElement.focus(); });
document.addEventListener('pointerlockchange',()=>{ locked=document.pointerLockElement===renderer.domElement; if(!start.classList.contains('hidden')) return; tip.classList.toggle('show',!locked); });
document.addEventListener('pointerdown',e=>{ if(!locked && e.target===renderer.domElement){ dragging=true; lastPointerX=e.clientX; lastPointerY=e.clientY; } });
document.addEventListener('pointerup',()=>dragging=false);
document.addEventListener('pointermove',e=>{ if(locked){ yaw -= e.movementX*.0025; pitch=Math.max(-.35,Math.min(.72,pitch+e.movementY*.0018)); } else if(dragging){ yaw -= (e.clientX-lastPointerX)*.005; pitch=Math.max(-.35,Math.min(.72,pitch+(e.clientY-lastPointerY)*.004)); lastPointerX=e.clientX; lastPointerY=e.clientY; } });
document.addEventListener('keydown',e=>{ keys.add(e.code); if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault(); if(e.code==='Space'&&grounded){jumpVelocity=5.6;grounded=false;} });
document.addEventListener('keyup',e=>keys.delete(e.code));

const clock = new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const move=new THREE.Vector3();
  if(keys.has('KeyW')||keys.has('ArrowUp'))move.add(forward);
  if(keys.has('KeyS')||keys.has('ArrowDown'))move.sub(forward);
  if(keys.has('KeyD')||keys.has('ArrowRight'))move.add(right);
  if(keys.has('KeyA')||keys.has('ArrowLeft'))move.sub(right);
  const moving=move.lengthSq()>0; if(moving)move.normalize();
  const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?4.5:2.8;
  player.position.addScaledVector(move,speed*dt);
  // Keep the 0.5 m body safely inside the 6 x 11 m room.
  player.position.x=THREE.MathUtils.clamp(player.position.x,-ROOM_WIDTH/2+.28,ROOM_WIDTH/2-.28);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-ROOM_LENGTH/2+.28,ROOM_LENGTH/2-.28);
  if(moving){ const target=Math.atan2(-move.x,-move.z); let diff=((target-player.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI; player.rotation.y+=diff*Math.min(1,dt*12); stepTime+=dt*speed*2.5; }
  for(let i=0;i<2;i++)legs[i].rotation.x=moving&&grounded?Math.sin(stepTime+i*Math.PI)*.55:THREE.MathUtils.damp(legs[i].rotation.x,0,12,dt);
  for(let i=0;i<2;i++)arms[i].rotation.x=moving&&grounded?Math.sin(stepTime+i*Math.PI+Math.PI)*.42:THREE.MathUtils.damp(arms[i].rotation.x,0,12,dt);
  jumpVelocity-=15*dt; player.position.y+=jumpVelocity*dt; if(player.position.y<=0){player.position.y=0;jumpVelocity=0;grounded=true;}
  const focus=player.position.clone().add(new THREE.Vector3(0,1.05,0));
  const distance=4.7, horizontal=distance*Math.cos(pitch), vertical=distance*Math.sin(pitch)+1.25;
  const desired=focus.clone().add(new THREE.Vector3(Math.sin(yaw)*horizontal,vertical,Math.cos(yaw)*horizontal));
  // Clamp both the target and smoothed camera to the room volume; follow the roof pitch near the side walls.
  const keepCameraInside=(p)=>{
    p.x=THREE.MathUtils.clamp(p.x,-ROOM_WIDTH/2+.32,ROOM_WIDTH/2-.32);
    p.z=THREE.MathUtils.clamp(p.z,-ROOM_LENGTH/2+.32,ROOM_LENGTH/2-.32);
    const ceiling=ROOM_HEIGHT-Math.abs(p.x)*Math.tan(roofA)-.24;
    p.y=THREE.MathUtils.clamp(p.y,.30,ceiling);
    return p;
  };
  keepCameraInside(desired);
  camera.position.lerp(desired,1-Math.exp(-7*dt));
  keepCameraInside(camera.position);
  camera.lookAt(focus);
  renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
