import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Show useful feedback instead of leaving the loading overlay spinning forever.
function showStartupError(message) {
  const loading = document.getElementById('loading-screen');
  if (!loading) return;
  loading.classList.remove('done');
  loading.innerHTML = `<div class="loader-mark">A<span>Q</span></div>
    <p class="startup-error">${message}</p>
    <p>Check your internet connection and use a local web server.</p>`;
}
window.addEventListener('error', (event) => {
  console.error('AquaWorld runtime error:', event.error || event.message);
  showStartupError('The 3D scene could not start. See the browser console for details.');
});
window.addEventListener('unhandledrejection', (event) => {
  console.error('AquaWorld module error:', event.reason);
  showStartupError('A required module could not load. Check your internet connection.');
});

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07506c, 0.018);
const camera = new THREE.PerspectiveCamera(48, container.clientWidth/container.clientHeight, 0.1, 180);
camera.position.set(0, 8, 25);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.prepend(renderer.domElement);

renderer.domElement.style.touchAction = 'none';
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = .045;
controls.enablePan = false;
controls.minDistance = 10; controls.maxDistance = 42;
controls.maxPolarAngle = Math.PI*.88; controls.target.set(0,2,0);

scene.add(new THREE.HemisphereLight(0x9deeff,0x06233a,2.0));
const keyLight = new THREE.DirectionalLight(0x8cecff,2.4); keyLight.position.set(-8,15,8); scene.add(keyLight);
const glow = new THREE.PointLight(0x20c6ed,45,42); glow.position.set(2,8,-5); scene.add(glow);

const water = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x063c58,roughness:.9,metalness:.05}));
water.rotation.x=-Math.PI/2; water.position.y=-4.4; scene.add(water);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x987d58,roughness:1}));
floor.rotation.x=-Math.PI/2; floor.position.y=-4.55; scene.add(floor);

// Sand ripples and scattered stones
for(let i=0;i<95;i++){const r=.12+Math.random()*.45;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),new THREE.MeshStandardMaterial({color:[0x7d806c,0xaaa080,0x536e70][i%3],roughness:1}));m.position.set((Math.random()-.5)*48,-4.25+Math.random()*.12,(Math.random()-.5)*32);m.scale.y=.35;scene.add(m);}

// Coral garden: branching coral made from tapered segments
const coralMats=[0xff796f,0xffb36b,0xc47ce5,0xf17cae,0xf2a85b].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.55}));
function branch(start,end,r,mat){const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),d=b.clone().sub(a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r,d.length(),7),mat);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());scene.add(mesh);}
for(let c=0;c<18;c++){const x=(Math.random()-.5)*38,z=(Math.random()-.5)*24;const h=1.2+Math.random()*2.1,mat=coralMats[c%coralMats.length];branch([x,-4.2,z],[x,-4.2+h,z],.28,mat);for(let b=0;b<4;b++){let side=(Math.random()-.5)*1.7,hh=h*(.45+Math.random()*.5);branch([x,-4.2+hh*.45,z],[x+side,-4.2+hh,z+(Math.random()-.5)*.8],.19,mat);branch([x+side,-4.2+hh,z+(Math.random()-.5)*.8],[x+side*1.25,-4.2+hh+.45,z],.12,mat);}}
const plantMat=new THREE.MeshStandardMaterial({color:0x2b9c78,roughness:.7});
for(let i=0;i<28;i++){const x=(Math.random()-.5)*42,z=(Math.random()-.5)*25;for(let j=0;j<3;j++){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,-4.3,z),new THREE.Vector3(x+(Math.random()-.5),-2.7,z),new THREE.Vector3(x+(Math.random()-.5)*2,-1.4+Math.random(),z)]);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.055,5,false),plantMat);scene.add(mesh);mesh.userData.sway=Math.random()*6;}}

// Fish models with animated tails
const fishGroups=[];
const fishColors=[0xff8b42,0x48d4db,0xffd45c,0xf08ab6,0x8aa7ff,0xf5f0df];
function makeFish(color,scale=1){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color,roughness:.32,metalness:.08});const body=new THREE.Mesh(new THREE.SphereGeometry(.55,18,14),mat);body.scale.set(1.35,.72,.65);g.add(body);const tail=new THREE.Mesh(new THREE.ConeGeometry(.38,.72,3),mat);tail.rotation.z=-Math.PI/2;tail.position.x=-.9;g.add(tail);const fin=new THREE.Mesh(new THREE.ConeGeometry(.25,.48,3),mat);fin.rotation.z=Math.PI;fin.position.set(-.05,.48,0);g.add(fin);const eyeMat=new THREE.MeshStandardMaterial({color:0x071b28});for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.065,8,8),eyeMat);eye.position.set(.48,.12,s*.29);g.add(eye);}g.scale.setScalar(scale);g.userData.tail=tail;return g;}
for(let i=0;i<17;i++){const s=.55+Math.random()*.7;const f=makeFish(fishColors[i%fishColors.length],s);f.position.set((Math.random()-.5)*30,-.2+Math.random()*7,(Math.random()-.5)*18);scene.add(f);fishGroups.push({mesh:f,origin:f.position.clone(),speed:.35+Math.random()*.45,phase:Math.random()*6.28,range:3+Math.random()*5});}

// A few larger elegant fish
for(let i=0;i<3;i++){const f=makeFish([0x58c8c5,0xf1a45c,0x9a9be8][i],1.45);f.position.set(-8+i*8,3+i*.7,-7);scene.add(f);fishGroups.push({mesh:f,origin:f.position.clone(),speed:.25+i*.08,phase:i*2,range:5});}


// Additional marine life: a larger reef-shark and a small school of bright fish.
const shark = makeFish(0x829ba8, 2.05);
shark.position.set(-13, 2.2, -10);
scene.add(shark);
fishGroups.push({mesh:shark,origin:shark.position.clone(),speed:.19,phase:1.4,range:4.8});
for(let i=0;i<5;i++){
  const f=makeFish([0xf5a45b,0x56d5d0,0xf2d16c,0x9cafff,0xf28ca9][i],.48);
  f.position.set(-5+i*1.5,1.4+(i%2)*.55,-3-i*.4);
  scene.add(f);
  fishGroups.push({mesh:f,origin:f.position.clone(),speed:.52+i*.035,phase:i*1.1,range:2.2});
}
// A procedural sea turtle with a domed shell and four flippers.
const turtle = new THREE.Group();
const shellMat = new THREE.MeshStandardMaterial({color:0x477b59,roughness:.8});
const shell = new THREE.Mesh(new THREE.SphereGeometry(.78,18,14),shellMat);
shell.scale.set(1.12,.48,.88); turtle.add(shell);
const shellTop = new THREE.Mesh(new THREE.SphereGeometry(.68,16,12),new THREE.MeshStandardMaterial({color:0x9b8a4e,roughness:.75}));
shellTop.scale.set(1.05,.48,.82); shellTop.position.y=.12; turtle.add(shellTop);
const turtleSkin = new THREE.MeshStandardMaterial({color:0x6cae83,roughness:.7});
const head = new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),turtleSkin); head.position.set(.98,.02,0); head.scale.set(1.25,.8,.8); turtle.add(head);
for(const side of [-1,1]) for(const front of [-1,1]){
  const flipper = new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),turtleSkin);
  flipper.scale.set(.9,.18,1.45); flipper.position.set(front*.48,-.12,side*.78);
  flipper.rotation.y=front*side*.28; turtle.add(flipper);
}
turtle.position.set(11,1.1,-5); turtle.scale.setScalar(1.25); scene.add(turtle);

// Natural swimming AI state. Each fish gets an independent roaming target and velocity.
const worldBounds = { x: 21, yMin: -3.1, yMax: 9.2, z: 14.5 };
fishGroups.forEach((fish, index) => {
  fish.velocity = new THREE.Vector3(
    (Math.random() - 0.5) * 0.35,
    (Math.random() - 0.5) * 0.12,
    (Math.random() - 0.5) * 0.25
  );
  fish.target = fish.mesh.position.clone();
  fish.wanderTimer = Math.random() * 2;
  fish.aiSpeed = 0.75 + Math.random() * 0.55;
  fish.turnRate = 1.7 + Math.random() * 0.8;
  fish.manual = false;
  fish.id = index;
});
const _aiDesired = new THREE.Vector3();
const _aiSteer = new THREE.Vector3();
const _aiAway = new THREE.Vector3();
const _aiForward = new THREE.Vector3(1, 0, 0);
function chooseFishTarget(fish) {
  const p = fish.mesh.position;
  // Prefer a nearby roaming destination, but keep every fish inside the reef volume.
  fish.target.set(
    THREE.MathUtils.clamp(fish.origin.x + (Math.random() - 0.5) * fish.range * 3.2, -worldBounds.x, worldBounds.x),
    THREE.MathUtils.clamp(fish.origin.y + (Math.random() - 0.5) * 5.5, worldBounds.yMin, worldBounds.yMax),
    THREE.MathUtils.clamp(fish.origin.z + (Math.random() - 0.5) * 10, -worldBounds.z, worldBounds.z)
  );
  // Occasionally let a fish continue in its current heading for a more natural glide.
  if (Math.random() < 0.22 && fish.velocity.lengthSq() > 0.01) {
    fish.target.copy(p).addScaledVector(fish.velocity, 3 + Math.random() * 3);
    fish.target.x = THREE.MathUtils.clamp(fish.target.x, -worldBounds.x, worldBounds.x);
    fish.target.y = THREE.MathUtils.clamp(fish.target.y, worldBounds.yMin, worldBounds.yMax);
    fish.target.z = THREE.MathUtils.clamp(fish.target.z, -worldBounds.z, worldBounds.z);
  }
}
function updateFishAI(dt) {
  for (let i = 0; i < fishGroups.length; i++) {
    const fish = fishGroups[i];
    const mesh = fish.mesh;
    if (draggingFish && selectedFish === fish) {
      fish.velocity.set(0, 0, 0);
      mesh.userData.tail.rotation.y = Math.sin(elapsed * 11) * 0.55;
      continue;
    }

    fish.wanderTimer -= dt;
    if (fish.wanderTimer <= 0 || mesh.position.distanceTo(fish.target) < 1.15) {
      chooseFishTarget(fish);
      fish.wanderTimer = 2.2 + Math.random() * 3.6;
    }

    _aiDesired.copy(fish.target).sub(mesh.position);
    const distance = _aiDesired.length();
    if (distance > 0.001) _aiDesired.normalize();

    // Gentle separation prevents fish from occupying exactly the same space.
    _aiAway.set(0, 0, 0);
    for (let j = 0; j < fishGroups.length; j++) {
      if (i === j) continue;
      const other = fishGroups[j].mesh;
      const dx = mesh.position.x - other.position.x;
      const dy = mesh.position.y - other.position.y;
      const dz = mesh.position.z - other.position.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 0.001 && d2 < 2.4 * 2.4) {
        _aiAway.x += dx / d2;
        _aiAway.y += dy / d2;
        _aiAway.z += dz / d2;
      }
    }
    if (_aiAway.lengthSq() > 0.0001) {
      _aiAway.normalize().multiplyScalar(0.72);
      _aiDesired.add(_aiAway).normalize();
    }

    // Steering eases velocity toward the desired heading instead of snapping direction.
    const size = mesh.scale.x || 1;
    const cruise = (1.05 + fish.aiSpeed * 1.15) / Math.sqrt(Math.max(size, 0.35));
    _aiSteer.copy(_aiDesired).multiplyScalar(cruise);
    fish.velocity.lerp(_aiSteer, 1 - Math.exp(-fish.turnRate * dt));
    if (distance < 1.2) fish.velocity.multiplyScalar(0.94);
    mesh.position.addScaledVector(fish.velocity, dt);

    // Soft boundary steering keeps fish in view without abrupt teleporting.
    if (mesh.position.x < -worldBounds.x + 2) fish.target.x = Math.abs(mesh.position.x) + 5;
    if (mesh.position.x > worldBounds.x - 2) fish.target.x = -Math.abs(mesh.position.x) - 5;
    if (mesh.position.y < worldBounds.yMin + 1) fish.target.y = 1.5 + Math.random() * 3;
    if (mesh.position.y > worldBounds.yMax - 1) fish.target.y = 1 + Math.random() * 3;
    if (mesh.position.z < -worldBounds.z + 2) fish.target.z = 5;
    if (mesh.position.z > worldBounds.z - 2) fish.target.z = -5;

    const vx = fish.velocity.x, vy = fish.velocity.y, vz = fish.velocity.z;
    const horizontal = Math.sqrt(vx * vx + vz * vz);
    if (fish.velocity.lengthSq() > 0.002) {
      const targetYaw = -Math.atan2(vz, vx);
      let yawDelta = targetYaw - mesh.rotation.y;
      yawDelta = Math.atan2(Math.sin(yawDelta), Math.cos(yawDelta));
      mesh.rotation.y += yawDelta * (1 - Math.exp(-fish.turnRate * dt));
      const targetPitch = Math.atan2(vy, Math.max(horizontal, 0.001));
      mesh.rotation.z += (targetPitch - mesh.rotation.z) * (1 - Math.exp(-2.2 * dt));
    }
    mesh.userData.tail.rotation.y = Math.sin(elapsed * (8 + fish.aiSpeed * 3) + fish.phase) * 0.48;
  }
}

// Mouse interaction: click a fish, then drag it through the water.
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const swimPlane = new THREE.Plane();
const hitPoint = new THREE.Vector3();
let selectedFish = null, draggingFish = false;
const toast = document.getElementById('sceneToast');
function showToast(message){
  toast.textContent=message; toast.classList.add('visible');
  clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.remove('visible'),2600);
}
function setPointer(event){
  const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
  pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
}
renderer.domElement.addEventListener('pointerdown',event=>{
  if(event.button!==0) return;
  setPointer(event);
  const pearlHits=raycaster.intersectObjects(pearls.filter(p=>p.visible),true);
  if(pearlHits.length){
    const pearl=pearlHits[0].object;
    const item=pearls.find(p=>p===pearl || p.children.includes(pearl) || p.userData.parts?.includes(pearl));
    if(item && item.visible){
      item.visible=false; pearlCount++;
      document.getElementById('pearlScore').textContent=`✧ PEARLS ${pearlCount} / 5`;
      showToast(pearlCount===5?'All pearls found! Reef explorer badge unlocked.':`Pearl collected! ${5-pearlCount} left.`);
      return;
    }
  }
  const fishHits=raycaster.intersectObjects(fishGroups.map(f=>f.mesh),true);
  if(fishHits.length){
    let node=fishHits[0].object;
    while(node.parent && !fishGroups.some(f=>f.mesh===node)) node=node.parent;
    const entry=fishGroups.find(f=>f.mesh===node);
    if(entry){
      selectedFish=entry; draggingFish=true; entry.manual=true; controls.enabled=false;
      entry.velocity.set(0,0,0);
      swimPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0,0,1),new THREE.Vector3(0,entry.mesh.position.y,entry.mesh.position.z));
      renderer.domElement.setPointerCapture(event.pointerId);
      showToast('Fish selected — drag to guide its swim!');
    }
  }
});
renderer.domElement.addEventListener('pointermove',event=>{
  if(!draggingFish || !selectedFish) return;
  setPointer(event);
  const plane=new THREE.Plane(new THREE.Vector3(0,0,1),-selectedFish.mesh.position.z);
  if(raycaster.ray.intersectPlane(plane,hitPoint)){
    selectedFish.mesh.position.x=THREE.MathUtils.clamp(hitPoint.x,-21,21);
    selectedFish.mesh.position.y=THREE.MathUtils.clamp(hitPoint.y,-3.2,10);
    selectedFish.target.copy(selectedFish.mesh.position);
    selectedFish.velocity.set(0,0,0);
  }
});
function releaseFish(){
  if(!draggingFish) return;
  draggingFish=false;
  if (selectedFish) {
    selectedFish.manual=false;
    selectedFish.wanderTimer=0.8;
    // Give the fish a short glide in the direction it was last facing.
    selectedFish.target.copy(selectedFish.mesh.position).add(new THREE.Vector3(Math.cos(selectedFish.mesh.rotation.y),0,-Math.sin(selectedFish.mesh.rotation.y)).multiplyScalar(4));
    selectedFish.target.x=THREE.MathUtils.clamp(selectedFish.target.x,-worldBounds.x,worldBounds.x);
    selectedFish.target.y=THREE.MathUtils.clamp(selectedFish.target.y,worldBounds.yMin,worldBounds.yMax);
    selectedFish.target.z=THREE.MathUtils.clamp(selectedFish.target.z,-worldBounds.z,worldBounds.z);
  }
  controls.enabled=true;
}
renderer.domElement.addEventListener('pointerup',releaseFish);
renderer.domElement.addEventListener('pointercancel',releaseFish);
renderer.domElement.addEventListener('lostpointercapture',releaseFish);

// Innovative mini-game: five hidden pearls revealed by an underwater sonar pulse.
const pearls=[];
let pearlCount=0, sonarUntil=0;
const pearlPositions=[[-14,-2,2],[-6,2,-13],[3,-1,-8],[13,3,5],[17,-2,-11]];
for(const pos of pearlPositions){
  const pearl=new THREE.Group();
  const orb=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),new THREE.MeshPhysicalMaterial({color:0xffe6ad,emissive:0x8b5c23,emissiveIntensity:1.1,metalness:.35,roughness:.16}));
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.39,12,10),new THREE.MeshBasicMaterial({color:0x73f5ff,transparent:true,opacity:.2,wireframe:true}));
  pearl.add(orb,halo); pearl.position.set(...pos); pearl.visible=false; scene.add(pearl); pearls.push(pearl);
}
const sonarWaves=[];
function echoPulse(){
  pearls.forEach(p=>{if(pearlCount<5)p.visible=true;});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.3,.42,64),new THREE.MeshBasicMaterial({color:0x79f7ff,transparent:true,opacity:.85,side:THREE.DoubleSide}));
  ring.rotation.x=0; ring.position.set(0,1,0); scene.add(ring); sonarWaves.push({mesh:ring,life:0});
  sonarUntil=elapsed+8; showToast('SONAR PING — five hidden pearls are glowing. Click each pearl!');
}

// Jellyfish with glowing bell and dangling tentacles
const jellyGroup=new THREE.Group();const jellyMat=new THREE.MeshStandardMaterial({color:0x9c8cff,emissive:0x5944d9,emissiveIntensity:1.4,transparent:true,opacity:.85});
const bell=new THREE.Mesh(new THREE.SphereGeometry(.75,20,14,0,Math.PI*2,0,Math.PI*.58),jellyMat);bell.scale.y=.8;jellyGroup.add(bell);
for(let i=0;i<8;i++){const pts=[];for(let j=0;j<6;j++)pts.push(new THREE.Vector3(Math.cos(i/8*Math.PI*2)*.48,-.35-j*.28,Math.sin(i/8*Math.PI*2)*.48));const curve=new THREE.CatmullRomCurve3(pts);jellyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.025,5,false),new THREE.MeshBasicMaterial({color:0x9bceff})));}jellyGroup.position.set(6,5,-9);scene.add(jellyGroup);

// Bubbles
const bubbleMat=new THREE.MeshPhysicalMaterial({color:0xb6f4ff,roughness:.05,metalness:.05,transparent:true,opacity:.35});
const bubbles=[];for(let i=0;i<85;i++){const r=.035+Math.random()*.09;const b=new THREE.Mesh(new THREE.SphereGeometry(r,8,8),bubbleMat);b.position.set((Math.random()-.5)*40,-4+Math.random()*18,(Math.random()-.5)*28);scene.add(b);bubbles.push({mesh:b,speed:.35+Math.random()*.75,drift:Math.random()*6});}

// Sunbeams and floating particles
const particleGeo=new THREE.BufferGeometry(),positions=[];for(let i=0;i<650;i++)positions.push((Math.random()-.5)*50,Math.random()*18-4,(Math.random()-.5)*35);particleGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0xc8f8ff,size:.045,transparent:true,opacity:.65}));scene.add(particles);
const beams=new THREE.Group();for(let i=0;i<7;i++){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,2.8,18,12,1,true),new THREE.MeshBasicMaterial({color:0x7de9f5,transparent:true,opacity:.045,side:THREE.DoubleSide,depthWrite:false}));beam.position.set(-13+i*4,5,-12);beam.rotation.z=.16;beams.add(beam);}scene.add(beams);

// Feeding particles
const food=[];function feedFish(){for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,7,7),new THREE.MeshBasicMaterial({color:0xffd78b}));m.position.set((Math.random()-.5)*5,5+Math.random()*2,(Math.random()-.5)*5);scene.add(m);food.push({mesh:m,life:0});}}
let paused=false,night=false,elapsed=0;
function setNight(value){night=value;scene.background=new THREE.Color(value?0x020d27:0x07506c);scene.fog.color.set(value?0x06142c:0x07506c);keyLight.intensity=value?.35:2.4;glow.intensity=value?75:45;jellyMat.emissiveIntensity=value?2.7:1.4;document.getElementById('dayBtn').classList.toggle('active',!value);document.getElementById('nightBtn').classList.toggle('active',value);document.getElementById('viewLabel').textContent=value?'NIGHT REEF · 12M':'REEF ZONE · 12M';}
scene.background=new THREE.Color(0x07506c);
document.getElementById('dayBtn').onclick=()=>setNight(false);document.getElementById('nightBtn').onclick=()=>setNight(true);
document.getElementById('pauseBtn').onclick=()=>{paused=!paused;document.getElementById('pauseBtn').textContent=paused?'▶ Play':'Ⅱ Pause';};
document.getElementById('feedBtn').onclick=feedFish;
document.getElementById('sonarBtn').onclick=echoPulse;
document.getElementById('resetBtn').onclick=()=>{camera.position.set(0,8,25);controls.target.set(0,2,0);controls.update();};
document.getElementById('exploreBtn').onclick=()=>document.getElementById('oceanStage').scrollIntoView({behavior:'smooth'});
document.getElementById('soundBtn').onclick=()=>{const b=document.getElementById('soundBtn');b.textContent=b.textContent==='♫'?'♪':'♫';b.title='Visual demo: ambient audio is not enabled';};
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(!paused){elapsed+=dt;updateFishAI(dt);bubbles.forEach(({mesh,speed,drift})=>{mesh.position.y+=speed*dt;mesh.position.x+=Math.sin(elapsed+drift)*dt*.12;if(mesh.position.y>13){mesh.position.y=-4;mesh.position.x=(Math.random()-.5)*40;}});jellyGroup.position.y=5+Math.sin(elapsed*1.2)*.5;
turtle.position.x=11+Math.sin(elapsed*.22)*3;
turtle.position.y=1.1+Math.sin(elapsed*.8)*.35;
turtle.rotation.y=Math.sin(elapsed*.22)*.18;
pearls.forEach((p,i)=>{if(p.visible){p.rotation.y+=dt*.8;p.position.y+=Math.sin(elapsed*2+i)*dt*.025;}});
for(let i=sonarWaves.length-1;i>=0;i--){const w=sonarWaves[i];w.life+=dt;w.mesh.scale.setScalar(1+w.life*3.2);w.mesh.material.opacity=Math.max(0,.85-w.life*.16);if(w.life>5){scene.remove(w.mesh);w.mesh.geometry.dispose();w.mesh.material.dispose();sonarWaves.splice(i,1);}}jellyGroup.rotation.z=Math.sin(elapsed)*.08;beams.rotation.y=Math.sin(elapsed*.12)*.05;for (let i = food.length - 1; i >= 0; i--) {
  const f = food[i];
  f.life += dt;
  f.mesh.position.y -= dt * .6;
  f.mesh.position.x += Math.sin(f.life * 3 + i) * dt * .15;
  if (f.life > 7) {
    scene.remove(f.mesh);
    f.mesh.geometry.dispose();
    f.mesh.material.dispose();
    food.splice(i, 1);
  }
}}controls.update();renderer.render(scene,camera);}
const clock=new THREE.Clock();animate();
function resizeScene() {
  const w = Math.max(container.clientWidth, 1);
  const h = Math.max(container.clientHeight, 1);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}
if (typeof ResizeObserver !== 'undefined') {
  const resizeObserver = new ResizeObserver(resizeScene);
  resizeObserver.observe(container);
} else {
  window.addEventListener('resize', resizeScene);
}
resizeScene();
window.addEventListener('load', () => {
  window.setTimeout(() => {
    const loading = document.getElementById('loading-screen');
    if (loading) loading.classList.add('done');
  }, 450);
});
