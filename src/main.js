import * as THREE from 'three';
import './style.css';

// PROJECT ZERO — Build 001: movement + arena + target practice
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab6c3);
scene.fog = new THREE.Fog(0x9ab6c3, 24, 75);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 120);
camera.position.set(0, 1.7, 9);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector('#app').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe6f5ff, 0x52616a, 2.1));
const sun = new THREE.DirectionalLight(0xffedcf, 2.5);
sun.position.set(-8, 16, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -32;
sun.shadow.camera.right = 32;
sun.shadow.camera.top = 29;
sun.shadow.camera.bottom = -27;
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);

const materials = {
  floor: new THREE.MeshStandardMaterial({ color: 0x52636a, roughness: 0.95 }),
  wall: new THREE.MeshStandardMaterial({ color: 0x344b55, roughness: 0.9 }),
  trim: new THREE.MeshStandardMaterial({ color: 0xf05a4f, roughness: 0.65 }),
  crate: new THREE.MeshStandardMaterial({ color: 0xc18c61, roughness: 0.9 }),
  target: new THREE.MeshStandardMaterial({ color: 0xe85d52, roughness: 0.7 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x18262d, roughness: 0.8 })
};

const solidBounds=[];
function box(w,h,d,mat,x,y,z,shadow=true){
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  mesh.position.set(x,y,z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
function solidBox(w,h,d,mat,x,y,z,shadow=true){
  const mesh=box(w,h,d,mat,x,y,z,shadow);
  solidBounds.push({x,z,halfWidth:w/2,halfDepth:d/2,box:new THREE.Box3().setFromObject(mesh)});
  return mesh;
}

// Arena floor and perimeter
box(44,0.5,44,materials.floor,0,-0.3,0);
solidBox(44,5,0.8,materials.wall,0,2.2,-22);
solidBox(44,5,0.8,materials.wall,0,2.2,22);
solidBox(0.8,5,44,materials.wall,-22,2.2,0);
solidBox(0.8,5,44,materials.wall,22,2.2,0);

// Coloured wall bands
box(44,0.18,0.84,materials.trim,0,0.2,-21.55,false);
box(44,0.18,0.84,materials.trim,0,0.2,21.55,false);

// Cover objects
[
  [-7,1,-5,3,2,2], [7,1,-7,3,2,2], [-9,1,7,3,2,3],
  [8,1,7,3,2,3], [0,0.65,-12,5,1.3,2], [0,0.65,12,5,1.3,2],
  [-14,0.8,0,2,1.6,4], [14,0.8,0,2,1.6,4]
].forEach(([x,y,z,w,h,d])=>solidBox(w,h,d,materials.crate,x,y,z));

// Simple architectural pillars
for (const x of [-15,15]) for (const z of [-15,15]) {
  solidBox(1.2,4,1.2,materials.wall,x,2,z);
  box(1.35,.18,1.35,materials.trim,x,3.7,z,false);
}

// Floor markings
const lineMat = new THREE.MeshBasicMaterial({color:0xd6e0d9});
for (let i=-18;i<=18;i+=6) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(.045,.012,36),lineMat);
  line.position.set(i,-.035,0); scene.add(line);
}

// Targets: simple stylized practice bots, each made from a few meshes.
const targets = [];
function makeTarget(x,z){
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(.85,1.15,.48),materials.target);
  body.position.y = 1.05; body.castShadow = true; group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),materials.dark);
  head.position.y = 1.9; head.castShadow = true; group.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(.42,.09,.05),new THREE.MeshBasicMaterial({color:0x76d8f2}));
  visor.position.set(0,1.92,-.31); group.add(visor);
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.0,2.35,.7),new THREE.MeshBasicMaterial({visible:false}));
  hitbox.position.y=1.2; hitbox.userData.target=group; group.add(hitbox);
  group.position.set(x,0,z);
  group.userData.maxHp=100;
  group.userData.hp=100;
  group.userData.eliminated=false;
  group.userData.spawnPosition=new THREE.Vector3(x,0,z);
  scene.add(group);
  targets.push(group);
}
makeTarget(-12,-13); makeTarget(11,-14); makeTarget(0,-18);

const enemies=[];
const enemyMaterials={
  armor:new THREE.MeshStandardMaterial({color:0x2855a6,roughness:0.72}),
  accent:new THREE.MeshStandardMaterial({color:0xf2c94c,roughness:0.62}),
  dark:new THREE.MeshStandardMaterial({color:0x17283d,roughness:0.78})
};
function createEnemy(x,z){
  const group=new THREE.Group();
  const indicatorMaterial=new THREE.MeshBasicMaterial({color:0x76d8f2});
  function addPart(geometry,material,px,py,pz){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(px,py,pz);
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  addPart(new THREE.BoxGeometry(.68,1,.38),enemyMaterials.armor,0,1.25,0);
  addPart(new THREE.SphereGeometry(.29,12,10),enemyMaterials.accent,0,2.02,0);
  addPart(new THREE.BoxGeometry(.34,.1,.08),indicatorMaterial,0,2.02,-.25);
  for(const side of [-1,1]){
    addPart(new THREE.BoxGeometry(.2,.82,.22),enemyMaterials.accent,side*.47,1.27,0);
    addPart(new THREE.BoxGeometry(.25,.82,.28),enemyMaterials.dark,side*.2,.36,0);
  }
  group.position.set(x,0,z);
  group.userData.kind='enemy';
  group.userData.spawnPosition=new THREE.Vector3(x,0,z);
  group.userData.eyeHeight=2.02;
  group.userData.detectionRadius=12;
  group.userData.collisionRadius=0.58;
  group.userData.idleRotationY=group.rotation.y;
  group.userData.detected=false;
  group.userData.lastKnownPosition=new THREE.Vector3(x,0,z);
  group.userData.navigationActive=false;
  group.userData.navigationX=x;
  group.userData.navigationZ=z;
  group.userData.indicatorMaterial=indicatorMaterial;
  scene.add(group);
  enemies.push(group);
  return group;
}
createEnemy(-4,-5);
const enemySightOrigin=new THREE.Vector3();
const enemySightDirection=new THREE.Vector3();
const enemySightHit=new THREE.Vector3();
const enemySightRay=new THREE.Ray();
function hasEnemyLineOfSight(enemy){
  enemySightOrigin.set(enemy.position.x,enemy.position.y+enemy.userData.eyeHeight,enemy.position.z);
  for(let point=0;point<3;point++){
    const targetY=point===0?Math.max(0.25,camera.position.y-1.1):point===1?camera.position.y-0.45:camera.position.y;
    enemySightDirection.set(
      camera.position.x-enemySightOrigin.x,
      targetY-enemySightOrigin.y,
      camera.position.z-enemySightOrigin.z
    );
    const distanceSquared=enemySightDirection.lengthSq();
    const distance=Math.sqrt(distanceSquared);
    if(distance===0)return true;
    enemySightDirection.multiplyScalar(1/distance);
    enemySightRay.set(enemySightOrigin,enemySightDirection);
    let blocked=false;
    for(const solid of solidBounds){
      const hit=enemySightRay.intersectBox(solid.box,enemySightHit);
      if(hit && enemySightOrigin.distanceToSquared(enemySightHit)<distanceSquared-0.01){
        blocked=true;
        break;
      }
    }
    if(!blocked)return true;
  }
  return false;
}
function enemyCollides(enemy,x,z){
  const radius=enemy.userData.collisionRadius;
  for(const solid of solidBounds){
    const nearestX=Math.max(solid.x-solid.halfWidth,Math.min(x,solid.x+solid.halfWidth));
    const nearestZ=Math.max(solid.z-solid.halfDepth,Math.min(z,solid.z+solid.halfDepth));
    const dx=x-nearestX;
    const dz=z-nearestZ;
    if(dx*dx+dz*dz<radius*radius)return true;
  }
  return false;
}
function enemyRouteBlocked(enemy,startX,startZ,endX,endZ){
  const radius=enemy.userData.collisionRadius;
  const moveX=endX-startX;
  const moveZ=endZ-startZ;
  for(const solid of solidBounds){
    const minX=solid.x-solid.halfWidth-radius;
    const maxX=solid.x+solid.halfWidth+radius;
    const minZ=solid.z-solid.halfDepth-radius;
    const maxZ=solid.z+solid.halfDepth+radius;
    let enter=0,exit=1;
    if(Math.abs(moveX)<1e-8){
      if(startX<minX || startX>maxX)continue;
    }else{
      let first=(minX-startX)/moveX;
      let last=(maxX-startX)/moveX;
      if(first>last){const swap=first;first=last;last=swap;}
      enter=Math.max(enter,first);
      exit=Math.min(exit,last);
    }
    if(Math.abs(moveZ)<1e-8){
      if(startZ<minZ || startZ>maxZ)continue;
    }else{
      let first=(minZ-startZ)/moveZ;
      let last=(maxZ-startZ)/moveZ;
      if(first>last){const swap=first;first=last;last=swap;}
      enter=Math.max(enter,first);
      exit=Math.min(exit,last);
    }
    if(enter<=exit && exit>=0 && enter<1-1e-4)return true;
  }
  return false;
}
function findEnemyWaypoint(enemy,targetX,targetZ){
  const margin=enemy.userData.collisionRadius+0.22;
  const startX=enemy.position.x;
  const startZ=enemy.position.z;
  let bestRoute=Infinity;
  let found=false;
  for(const solid of solidBounds){
    const offsetX=solid.halfWidth+margin;
    const offsetZ=solid.halfDepth+margin;
    for(let sideX=-1;sideX<=1;sideX+=2){
      for(let sideZ=-1;sideZ<=1;sideZ+=2){
        const pointX=solid.x+sideX*offsetX;
        const pointZ=solid.z+sideZ*offsetZ;
        if(enemyCollides(enemy,pointX,pointZ))continue;
        if(enemyRouteBlocked(enemy,startX,startZ,pointX,pointZ))continue;
        if(enemyRouteBlocked(enemy,pointX,pointZ,targetX,targetZ))continue;
        const route=Math.hypot(pointX-startX,pointZ-startZ)+Math.hypot(targetX-pointX,targetZ-pointZ);
        if(route<bestRoute){
          bestRoute=route;
          enemy.userData.navigationX=pointX;
          enemy.userData.navigationZ=pointZ;
          found=true;
        }
      }
    }
  }
  enemy.userData.navigationActive=found;
  return found;
}
function updateEnemyDetection(enemy,dt){
  const dx=camera.position.x-enemy.position.x;
  const dy=camera.position.y-(enemy.position.y+enemy.userData.eyeHeight);
  const dz=camera.position.z-enemy.position.z;
  const distanceSquared=dx*dx+dy*dy+dz*dz;
  const inRange=distanceSquared<=enemy.userData.detectionRadius**2;
  const wasDetected=enemy.userData.detected;
  const visible=inRange && hasEnemyLineOfSight(enemy);
  if(!inRange){
    enemy.userData.detected=false;
  }else if(visible){
    enemy.userData.detected=true;
    enemy.userData.lastKnownPosition.copy(camera.position);
  }
  if(wasDetected!==enemy.userData.detected){
    enemy.userData.indicatorMaterial.color.setHex(enemy.userData.detected?0xff514d:0x76d8f2);
  }
  const focus=visible?camera.position:enemy.userData.lastKnownPosition;
  let focusX=focus.x-enemy.position.x;
  let focusZ=focus.z-enemy.position.z;
  if(enemy.userData.detected){
    const distance=Math.sqrt(focusX*focusX+focusZ*focusZ);
    if(distance<=3){
      enemy.userData.navigationActive=false;
    }else{
      const directBlocked=enemyRouteBlocked(enemy,enemy.position.x,enemy.position.z,focus.x,focus.z);
      if(enemy.userData.navigationActive && !directBlocked)enemy.userData.navigationActive=false;
      if(!enemy.userData.navigationActive && directBlocked){
        findEnemyWaypoint(enemy,focus.x,focus.z);
      }
      const moveTargetX=enemy.userData.navigationActive?enemy.userData.navigationX:focus.x;
      const moveTargetZ=enemy.userData.navigationActive?enemy.userData.navigationZ:focus.z;
      focusX=moveTargetX-enemy.position.x;
      focusZ=moveTargetZ-enemy.position.z;
      const moveDistance=Math.sqrt(focusX*focusX+focusZ*focusZ);
      const stoppingDistance=enemy.userData.navigationActive?0.04:3;
      if(moveDistance<=stoppingDistance){
        if(enemy.userData.navigationActive){
          enemy.position.x=moveTargetX;
          enemy.position.z=moveTargetZ;
          enemy.userData.navigationActive=false;
        }
      }else{
        const step=Math.min(2.4*dt,moveDistance-stoppingDistance);
        const moveX=focusX/moveDistance*step;
        const moveZ=focusZ/moveDistance*step;
        const startX=enemy.position.x;
        const startZ=enemy.position.z;
        const nextX=startX+moveX;
        const nextZ=startZ+moveZ;
        if(!enemyCollides(enemy,nextX,startZ))enemy.position.x=nextX;
        if(!enemyCollides(enemy,enemy.position.x,nextZ))enemy.position.z=nextZ;
        const movedX=enemy.position.x-startX;
        const movedZ=enemy.position.z-startZ;
        if(movedX*movedX+movedZ*movedZ>1e-8){
          focusX=movedX;
          focusZ=movedZ;
        }
      }
    }
  }else{
    enemy.userData.navigationActive=false;
  }
  const targetYaw=enemy.userData.detected
    ?Math.atan2(-focusX,-focusZ)
    :enemy.userData.idleRotationY;
  const angleDifference=THREE.MathUtils.euclideanModulo(targetYaw-enemy.rotation.y+Math.PI,Math.PI*2)-Math.PI;
  enemy.rotation.y+=angleDifference*(1-Math.exp(-7*dt));
}

// Tiny weapon silhouette attached to camera
const weapon = new THREE.Group();
const gunMat = new THREE.MeshStandardMaterial({color:0x202c33,metalness:.55,roughness:.45});
const gunBody = new THREE.Mesh(new THREE.BoxGeometry(.22,.2,.72),gunMat);
gunBody.position.set(.38,-.32,-.65); weapon.add(gunBody);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.55,12),materials.dark);
barrel.rotation.x=Math.PI/2; barrel.position.set(.38,-.28,-1.12); weapon.add(barrel);
const stock = new THREE.Mesh(new THREE.BoxGeometry(.16,.25,.25),materials.trim);
stock.position.set(.38,-.36,-.28); weapon.add(stock);
camera.add(weapon);
scene.add(camera);
camera.updateMatrixWorld(true);
weapon.updateMatrixWorld(true);
const weaponBounds=new THREE.Box3().setFromObject(weapon);
const weaponProbes=[weaponBounds.getCenter(new THREE.Vector3())];
for(const x of [weaponBounds.min.x,weaponBounds.max.x]){
  for(const y of [weaponBounds.min.y,weaponBounds.max.y]){
    for(const z of [weaponBounds.min.z,weaponBounds.max.z]){
      weaponProbes.push(new THREE.Vector3(x,y,z));
    }
  }
}
weaponProbes.forEach(point=>camera.worldToLocal(point));
let weaponRetraction=0;
let weaponKickback=0;
const obstructionRay=new THREE.Ray();
const obstructionHit=new THREE.Vector3();

// Pointer-lock FPS controls
const keys = {};
const weaponStates=[
  {name:'PISTOL',automatic:false,magazineSize:12,startingAmmo:12,ammo:12,startingReserve:48,reserve:48,damage:30,fireInterval:180,lastShot:0,recoil:{cameraStep:0.012,cameraMax:0.075,weaponStep:0.12,weaponMax:0.32}},
  {name:'ASSAULT RIFLE',automatic:true,magazineSize:30,startingAmmo:30,ammo:30,startingReserve:120,reserve:120,damage:50,fireInterval:100,lastShot:0,recoil:{cameraStep:0.004,cameraMax:0.06,weaponStep:0.15,weaponMax:0.55}}
];
let activeWeapon=weaponStates[0], fireHeld=false;
const playerMaxHealth=100;
let playerHealth=playerMaxHealth, playerDead=false;
let cameraStanceHeight=1.7, jumpHeight=0, verticalVelocity=0, grounded=true, jumpBufferRemaining=0;
let deathAnimationActive=false, deathAnimationElapsed=0, deathStartHeight=1.7, deathStartPitch=0, deathStartYaw=0;
let damageFlashTimer, damageIndicatorTimer;
let yaw=0, pitch=0, recoilPitch=0, isLocked=false, playing=false, score=0, hitMarkerTimer;
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const shotBlockerHit = new THREE.Vector3();
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const resetButton = document.querySelector('#reset-button');
const ammoEl = document.querySelector('#ammo');
const weaponNameEl = document.querySelector('#weapon-name');
const playerHealthEl = document.querySelector('#player-health');
const healthFill = document.querySelector('#health-fill');
const damageFlash = document.querySelector('#damage-flash');
const damageIndicator = document.querySelector('#damage-indicator');
const deathOverlay = document.querySelector('#death-overlay');
const scoreEl = document.querySelector('#score');
const messageEl = document.querySelector('#message');
const hitMarker = document.querySelector('#hit-marker');
const performanceMonitor = document.querySelector('#performance-monitor');
const fpsEl = document.querySelector('#perf-fps');
const frameTimeEl = document.querySelector('#perf-frame-time');
const drawCallsEl = document.querySelector('#perf-draw-calls');
const trianglesEl = document.querySelector('#perf-triangles');

function updateAmmo(){
  weaponNameEl.textContent=activeWeapon.name;
  ammoEl.innerHTML = `${activeWeapon.ammo} <span>/ ${activeWeapon.reserve}</span>`;
}
function updatePlayerHealth(){
  playerHealthEl.innerHTML=`${playerHealth} <span>/ ${playerMaxHealth}</span>`;
  healthFill.style.width=`${playerHealth/playerMaxHealth*100}%`;
  healthFill.style.backgroundColor=playerHealth<=25?'#f05a4f':'#70c8ff';
}
function showDamageFeedback(amount){
  damageFlash.hidden=false;
  damageFlash.classList.remove('active');
  void damageFlash.offsetWidth;
  damageFlash.classList.add('active');
  clearTimeout(damageFlashTimer);
  damageFlashTimer=setTimeout(()=>damageFlash.classList.remove('active'),120);
  damageIndicator.hidden=false;
  damageIndicator.textContent=`-${amount} HP`;
  damageIndicator.classList.add('active');
  clearTimeout(damageIndicatorTimer);
  damageIndicatorTimer=setTimeout(()=>damageIndicator.classList.remove('active'),500);
}
function clearDamageEffects(){
  clearTimeout(damageFlashTimer);
  clearTimeout(damageIndicatorTimer);
  damageFlash.classList.remove('active');
  damageFlash.hidden=true;
  damageIndicator.classList.remove('active');
  damageIndicator.hidden=true;
  damageIndicator.textContent='';
}
function applyPlayerDamage(amount){
  if(playerDead || !Number.isFinite(amount) || amount<=0)return;
  const previousHealth=playerHealth;
  playerHealth=Math.max(0,playerHealth-amount);
  updatePlayerHealth();
  showDamageFeedback(previousHealth-playerHealth);
  if(playerHealth===0){
    playerDead=true;
    clearHeldKeys();
    jumpHeight=0;
    verticalVelocity=0;
    grounded=true;
    deathStartHeight=camera.position.y;
    deathStartPitch=pitch+recoilPitch;
    deathStartYaw=yaw;
    recoilPitch=0;
    deathAnimationElapsed=0;
    deathAnimationActive=true;
    deathOverlay.hidden=true;
    announce('YOU ARE DOWN — PRESS T TO RESET');
  }
}
function resetPractice(){
  const wasDead=playerDead;
  clearHeldKeys();
  playerHealth=playerMaxHealth;
  playerDead=false;
  deathAnimationActive=false;
  deathAnimationElapsed=0;
  jumpHeight=0;
  verticalVelocity=0;
  grounded=true;
  jumpBufferRemaining=0;
  updatePlayerHealth();
  clearDamageEffects();
  deathOverlay.hidden=true;
  for(const target of targets){
    target.visible=true;
    target.position.copy(target.userData.spawnPosition);
    target.userData.hp=target.userData.maxHp;
    target.userData.eliminated=false;
  }
  score=0;
  scoreEl.textContent='00';
  for(const gun of weaponStates){
    gun.ammo=gun.startingAmmo;
    gun.reserve=gun.startingReserve;
    gun.lastShot=0;
  }
  updateAmmo();
  clearTimeout(announce.timer);
  messageEl.textContent='';
  messageEl.style.opacity='0';
  clearTimeout(hitMarkerTimer);
  hitMarker.style.opacity='0';
  if(wasDead){
    cameraStanceHeight=1.7;
    camera.position.set(0,1.7,9);
    yaw=0;
    pitch=0;
    recoilPitch=0;
    velocity.set(0,0,0);
    direction.set(0,0,0);
    camera.rotation.order='YXZ';
    camera.rotation.set(0,0,0);
  }
  if(collides(camera.position.x,camera.position.z)) camera.position.set(0,cameraStanceHeight,9);
}
function announce(text,duration=1100){
  messageEl.textContent=text; messageEl.style.opacity='1';
  clearTimeout(announce.timer);
  announce.timer=setTimeout(()=>messageEl.style.opacity='0',duration);
}
function clearHeldKeys(){
  fireHeld=false;
  jumpBufferRemaining=0;
  for(const key of Object.keys(keys)) delete keys[key];
}
function pauseGame(){
  playing=false;
  clearHeldKeys();
  startScreen.style.display='grid';
  startButton.textContent='RESUME ARENA';
  if(document.pointerLockElement===renderer.domElement) document.exitPointerLock();
}
function pointerLockUnavailable(){
  if(playing && !isLocked) announce('POINTER LOCK UNAVAILABLE — MOUSE AIM IS LIMITED. PRESS ESC TO PAUSE.',4500);
}
function startGame(){
  clearHeldKeys();
  playing=true;
  startScreen.style.display='none';
  if(!renderer.domElement.requestPointerLock){
    pointerLockUnavailable();
    return;
  }
  try {
    const request=renderer.domElement.requestPointerLock();
    // Browsers may return a promise or use pointerlockerror instead.
    request?.catch?.(pointerLockUnavailable);
  } catch(error) {
    pointerLockUnavailable();
  }
}
startButton.addEventListener('click',startGame);
resetButton.addEventListener('click',()=>{
  resetPractice();
  startGame();
});
document.addEventListener('pointerlockchange',()=>{
  const wasLocked=isLocked;
  isLocked=document.pointerLockElement===renderer.domElement;
  if(isLocked && !playing) document.exitPointerLock();
  if(wasLocked && !isLocked && playing) pauseGame();
});
document.addEventListener('pointerlockerror',pointerLockUnavailable);
document.addEventListener('mousemove',(e)=>{
  if(!playing || playerDead)return;
  yaw -= e.movementX*0.0022;
  pitch -= e.movementY*0.0022;
  pitch=Math.max(-1.35,Math.min(1.35,pitch));
  camera.rotation.order='YXZ';
  camera.rotation.set(pitch+recoilPitch,yaw,0);
});
document.addEventListener('keydown',(e)=>{
  if(playerDead && deathAnimationActive){
    if(e.code==='Space')e.preventDefault();
    return;
  }
  if(e.code==='F3'){
    e.preventDefault();
    if(!e.repeat){
      performanceMonitor.hidden=!performanceMonitor.hidden;
      performanceMonitor.setAttribute('aria-hidden',String(performanceMonitor.hidden));
    }
    return;
  }
  if(e.code==='Escape' && playing){
    pauseGame();
    return;
  }
  if(e.code==='KeyT'){
    resetPractice();
    return;
  }
  if(e.code==='KeyH'){
    if(playing && !playerDead && !e.repeat)applyPlayerDamage(25);
    return;
  }
  if(e.code==='Space'){
    if(playing)e.preventDefault();
    if(playing && !playerDead && !e.repeat)jumpBufferRemaining=0.14;
    return;
  }
  if(!playing || playerDead)return;
  keys[e.code]=true;
  if(e.code==='KeyR') reload();
});
document.addEventListener('keyup',(e)=>keys[e.code]=false);
function handleFocusLoss(){
  clearHeldKeys();
  if(playing) pauseGame();
}
addEventListener('blur',handleFocusLoss);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) handleFocusLoss();
});
document.addEventListener('mousedown',(e)=>{
  if(e.button===0 && playing && !playerDead){
    fireHeld=true;
    shoot();
  }
});
document.addEventListener('mouseup',(e)=>{
  if(e.button===0)fireHeld=false;
});
document.addEventListener('wheel',(e)=>{
  if(!playing || playerDead || e.deltaY===0)return;
  e.preventDefault();
  fireHeld=false;
  const currentIndex=weaponStates.indexOf(activeWeapon);
  const direction=e.deltaY>0?1:-1;
  activeWeapon=weaponStates[(currentIndex+direction+weaponStates.length)%weaponStates.length];
  updateAmmo();
},{passive:false});
function reload(){
  if(activeWeapon.ammo===activeWeapon.magazineSize || activeWeapon.reserve===0)return;
  const needed=activeWeapon.magazineSize-activeWeapon.ammo;
  const amount=Math.min(needed,activeWeapon.reserve);
  activeWeapon.ammo+=amount;
  activeWeapon.reserve-=amount;
  updateAmmo(); announce('RELOADED');
}
function shoot(){
  if(!playing || playerDead)return;
  const now=performance.now();
  if(now-activeWeapon.lastShot<activeWeapon.fireInterval)return;
  if(activeWeapon.ammo<=0){
    fireHeld=false;
    announce(activeWeapon.reserve>0?'PRESS R TO RELOAD':'OUT OF AMMO');
    return;
  }
  activeWeapon.lastShot=now;
  activeWeapon.ammo--;
  if(activeWeapon.ammo===0)fireHeld=false;
  updateAmmo();
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera);
  recoilPitch=Math.max(-activeWeapon.recoil.cameraMax,recoilPitch-activeWeapon.recoil.cameraStep);
  weaponKickback=Math.min(activeWeapon.recoil.weaponMax,weaponKickback+activeWeapon.recoil.weaponStep);
  const hitboxes=[];
  targets.filter(t=>t.visible).forEach(t=>t.children.forEach(c=>{if(c.userData.target)hitboxes.push(c)}));
  const hits=raycaster.intersectObjects(hitboxes,false);
  if(hits.length){
    const firstHit=hits[0];
    const blocked=solidBounds.some(solid=>{
      const intersection=raycaster.ray.intersectBox(solid.box,shotBlockerHit);
      return intersection && raycaster.ray.origin.distanceTo(shotBlockerHit)<firstHit.distance;
    });
    if(blocked)return;
    const target=firstHit.object.userData.target;
    if(target.userData.eliminated)return;
    hitMarker.style.opacity='1';
    clearTimeout(hitMarkerTimer);
    hitMarkerTimer=setTimeout(()=>hitMarker.style.opacity='0',120);
    target.userData.hp=Math.max(0,target.userData.hp-activeWeapon.damage);
    if(target.userData.hp===0){
      target.userData.eliminated=true;
      target.visible=false;
      score++; scoreEl.textContent=String(score).padStart(2,'0');
      announce('TARGET ELIMINATED');
      if(targets.every(t=>t.userData.eliminated)) announce('RANGE CLEARED — NICE WORK');
    }else{
      announce('TARGET HIT');
    }
  }
}

// Circular player footprint against geometry-backed solid boxes.
const playerRadius=0.38;
function collides(x,z){
  return solidBounds.some(b=>{
    const nearestX=Math.max(b.x-b.halfWidth,Math.min(x,b.x+b.halfWidth));
    const nearestZ=Math.max(b.z-b.halfDepth,Math.min(z,b.z+b.halfDepth));
    const dx=x-nearestX;
    const dz=z-nearestZ;
    return dx*dx+dz*dz<playerRadius*playerRadius;
  });
}

const clock=new THREE.Clock();
let monitorElapsed=0,monitorFrames=0;
function updateWeaponObstruction(dt){
  camera.updateMatrixWorld(true);
  const origin=camera.getWorldPosition(new THREE.Vector3());
  let targetRetraction=0;
  for(const probe of weaponProbes){
    const endpoint=camera.localToWorld(probe.clone());
    const rayDirection=endpoint.clone().sub(origin);
    const endpointDistance=rayDirection.length();
    obstructionRay.set(origin,rayDirection.normalize());
    for(const solid of solidBounds){
      const hit=obstructionRay.intersectBox(solid.box,obstructionHit);
      if(hit){
        const hitDistance=origin.distanceTo(hit);
        if(hitDistance<endpointDistance){
          targetRetraction=Math.max(targetRetraction,endpointDistance-hitDistance+0.06);
        }
      }
    }
  }
  targetRetraction=Math.min(targetRetraction,1.25);
  weaponRetraction=THREE.MathUtils.damp(weaponRetraction,targetRetraction,12,dt);
  weaponKickback=THREE.MathUtils.damp(weaponKickback,0,18,dt);
  weapon.position.z=weaponRetraction+weaponKickback;
  weapon.position.y=-weaponRetraction*0.1;
}
function animate(){
  requestAnimationFrame(animate);
  const frameDelta=clock.getDelta();
  const dt=Math.min(frameDelta,.05);
  recoilPitch=THREE.MathUtils.damp(recoilPitch,0,14,dt);
  monitorElapsed+=frameDelta;
  monitorFrames++;
  updateWeaponObstruction(dt);
  if(playing && !playerDead && fireHeld && activeWeapon.automatic)shoot();
  jumpBufferRemaining=Math.max(0,jumpBufferRemaining-dt);
  if(playing && !playerDead && grounded && jumpBufferRemaining>0){
    jumpBufferRemaining=0;
    grounded=false;
    verticalVelocity=5.5;
  }
  if(playing && !playerDead){
    direction.set(0,0,0);
    if(keys.KeyW)direction.z-=1;
    if(keys.KeyS)direction.z+=1;
    if(keys.KeyA)direction.x-=1;
    if(keys.KeyD)direction.x+=1;
    direction.normalize();
    const speed=keys.ControlLeft?2.6:(keys.ShiftLeft?8:5.2);
    const moveX=(direction.x*Math.cos(yaw)+direction.z*Math.sin(yaw))*speed*dt;
    const moveZ=(-direction.x*Math.sin(yaw)+direction.z*Math.cos(yaw))*speed*dt;
    const nextX=camera.position.x+moveX;
    const nextZ=camera.position.z+moveZ;
    if(!collides(nextX,camera.position.z))camera.position.x=nextX;
    if(!collides(camera.position.x,nextZ))camera.position.z=nextZ;
  }
  if(playerDead){
    if(deathAnimationActive){
      deathAnimationElapsed=Math.min(deathAnimationElapsed+dt,1.15);
      const progress=deathAnimationElapsed/1.15;
      const easedProgress=progress*progress*(3-2*progress);
      const fallArc=Math.sin(progress*Math.PI)*0.12;
      camera.position.y=deathStartHeight+(0.22-deathStartHeight)*easedProgress+fallArc;
      camera.rotation.order='YXZ';
      camera.rotation.set(deathStartPitch+(-1.45-deathStartPitch)*easedProgress,deathStartYaw,0);
      if(progress===1){
        deathAnimationActive=false;
        deathOverlay.hidden=false;
      }
    }
  }else{
    const targetCameraHeight=playing && keys.ControlLeft?1.05:1.7;
    cameraStanceHeight=THREE.MathUtils.damp(cameraStanceHeight,targetCameraHeight,12,dt);
    if(!grounded){
      verticalVelocity-=18*dt;
      jumpHeight+=verticalVelocity*dt;
      if(jumpHeight<=0){
        jumpHeight=0;
        verticalVelocity=0;
        grounded=true;
      }
    }
    camera.position.y=cameraStanceHeight+jumpHeight;
    camera.rotation.order='YXZ';
    camera.rotation.set(pitch+recoilPitch,yaw,0);
  }
  for(let i=0;i<enemies.length;i++)updateEnemyDetection(enemies[i],dt);
  renderer.render(scene,camera);
  if(monitorElapsed>=.25){
    fpsEl.textContent=String(Math.round(monitorFrames/monitorElapsed));
    frameTimeEl.textContent=`${(monitorElapsed/monitorFrames*1000).toFixed(1)} ms`;
    drawCallsEl.textContent=String(renderer.info.render.calls);
    trianglesEl.textContent=String(renderer.info.render.triangles);
    monitorElapsed=0;
    monitorFrames=0;
  }
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
updateAmmo();
updatePlayerHealth();
