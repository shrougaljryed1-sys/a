// Main Three.js app: two sets of houses (modern & clay). Written to be simple and self-contained.
let scene, camera, renderer, controls;
let ambientLight, dirLight;
let currentMode = 'modern'; // 'modern' or 'clay'

const container = document.getElementById('canvas-container');

init();
createModernVillage();
animate();

function init(){
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 0.1, 2000);
  camera.position.set(30,20,40);

  renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio ? window.devicePixelRatio : 1);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0,3,0);
  controls.enableDamping = true;

  // Lights
  ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(50,50,20);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Ground
  const groundMat = new THREE.MeshStandardMaterial({color:0x556b2f, roughness:1});
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400,400), groundMat);
  ground.rotation.x = -Math.PI/2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  window.addEventListener('resize', onWindowResize);

  // UI bindings
  document.getElementById('btn-modern').onclick = ()=>{ currentMode='modern'; clearScene(); createModernVillage(); }
  document.getElementById('btn-clay').onclick = ()=>{ currentMode='clay'; clearScene(); createClayVillage(); }
  document.getElementById('btn-toggle-day').onclick = toggleDayNight;
  document.getElementById('btn-reset').onclick = resetCamera;
}

// remove everything except lights and ground
function clearScene(){
  // dispose objects (except lights and groundplane)
  const toRemove = [];
  scene.traverse((o)=>{
    if(o.isMesh && o.geometry && o.material){
      // keep ground (plane size 400)
      if(o.geometry.parameters && o.geometry.parameters.width===400) return;
      toRemove.push(o);
    }
  });
  toRemove.forEach((m)=>{
    scene.remove(m);
    if(m.geometry) m.geometry.dispose();
    if(m.material) {
      if(Array.isArray(m.material)) m.material.forEach(mat=>mat.dispose());
      else m.material.dispose();
    }
  });
}

// --- Modern houses ---
function createModernHouse(x,z,scale=1){
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(6*scale,4*scale,6*scale),
    new THREE.MeshStandardMaterial({color:0xf5f7fb, roughness:0.4, metalness:0.1}));
  body.position.y = 2*scale;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // windows - glass panels
  const glass = new THREE.Mesh(new THREE.BoxGeometry(4*scale,2.2*scale,0.1*scale),
    new THREE.MeshStandardMaterial({color:0x88c6ff, transparent:true, opacity:0.45, roughness:0.2}));
  glass.position.set(0,2*scale,3.05*scale);
  group.add(glass);

  // small balcony
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(2.6*scale,0.2*scale,1.6*scale),
    new THREE.MeshStandardMaterial({color:0x333333, roughness:0.8}));
  balcony.position.set(1.5*scale,1.1*scale,3.6*scale);
  group.add(balcony);

  group.position.set(x,0,z);
  scene.add(group);
}

// create a cluster of modern houses
function createModernVillage(){
  // sky
  scene.background = new THREE.Color(0xa8d3ff);
  ambientLight.intensity = 0.7;
  dirLight.intensity = 1.0;

  // add a few modern houses with variation
  for(let i=0;i<9;i++){
    const rx = (i%3 -1.0)*12 + (Math.random()-0.5)*2;
    const rz = (Math.floor(i/3)-1.0)*12 + (Math.random()-0.5)*2;
    createModernHouse(rx, rz, 0.9 + Math.random()*0.6);
  }

  // add a simple walkway and low walls
  const wallMat = new THREE.MeshStandardMaterial({color:0xdedede, roughness:0.9});
  const path = new THREE.Mesh(new THREE.BoxGeometry(12,0.05,2), wallMat);
  path.position.set(0,0.025, -10);
  scene.add(path);
}

// --- Clay houses (فخارية قديمة) ---
function createClayHouse(x,z,scale=1){
  const group = new THREE.Group();

  // base cylinder (mud bricks)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3*scale,3*scale,2.4*scale,36),
    new THREE.MeshStandardMaterial({color:0x996633, roughness:1}));
  base.position.y = 1.2*scale;
  base.castShadow = true;
  group.add(base);

  // small dome roof
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.2*scale,32,16,0,Math.PI*2),
    new THREE.MeshStandardMaterial({color:0x7a4f2b, roughness:1}));
  dome.scale.y = 0.6;
  dome.position.y = 2.6*scale;
  dome.castShadow = true;
  group.add(dome);

  // small wooden door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9*scale,1.4*scale,0.15*scale),
    new THREE.MeshStandardMaterial({color:0x4b2e1a, roughness:1}));
  door.position.set(0,0.7*scale,2.8*scale);
  group.add(door);

  // add small openings as windows
  for(let i=0;i<2;i++){
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.35*scale,16),
      new THREE.MeshStandardMaterial({color:0x111111, roughness:1}));
    const ang = (i===0)?0.5:-0.5;
    win.position.set(Math.sin(ang)*2.6*scale,1.5*scale,Math.cos(ang)*2.6*scale);
    win.rotation.y = -ang;
    group.add(win);
  }

  group.position.set(x,0,z);
  scene.add(group);
}

function createClayVillage(){
  scene.background = new THREE.Color(0xfff1de);
  ambientLight.intensity = 0.55;
  dirLight.intensity = 0.6;

  // scatter several clay houses with varied sizes
  for(let i=0;i<8;i++){
    const rx = (Math.random()-0.5)*40;
    const rz = (Math.random()-0.5)*40;
    createClayHouse(rx, rz, 0.8 + Math.random()*0.7);
  }

  // small mud path
  const path = new THREE.Mesh(new THREE.BoxGeometry(50,0.05,6), new THREE.MeshStandardMaterial({color:0xbe8b5c}));
  path.position.set(0,0.025,0);
  scene.add(path);
}

function toggleDayNight(){
  if(scene.background.equals(new THREE.Color(0x0b1220))){
    // switch to day
    if(currentMode==='modern') scene.background.set(0xa8d3ff);
    else scene.background.set(0xfff1de);
    ambientLight.intensity = 0.7;
    dirLight.intensity = 1.0;
  } else {
    // night
    scene.background.set(0x0b1220);
    ambientLight.intensity = 0.18;
    dirLight.intensity = 0.25;
  }
}

function resetCamera(){
  camera.position.set(30,20,40);
  controls.target.set(0,3,0);
  controls.update();
}

function onWindowResize(){
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate(){
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
