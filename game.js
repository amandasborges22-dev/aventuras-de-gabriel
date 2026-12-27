
import * as THREE from "three";
import { GLTFLoader } from "GLTFLoader";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 50, 180);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x56804c, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-30, 60, 30);
sun.castShadow = true;
scene.add(sun);

const material = (color) =>
  new THREE.MeshStandardMaterial({color});

function box(x,y,z,w,h,d,color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    material(color)
  );
  mesh.position.set(x,y,z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// Mundo e gramado
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300,300),
  material(0x56a94e)
);
ground.rotation.x = -Math.PI/2;
ground.receiveShadow = true;
scene.add(ground);

// Estrada principal
box(0,0.04,0,12,0.1,300,0x444951);
box(0,0.05,0,300,0.1,12,0x444951);

// Cidade
const houseColors = [
  0xffd166,0xffa6a6,0x9bd1ff,
  0xffe0a3,0xc8a7ff,0xb2e5cf
];

for(let x=-90; x<=90; x+=30) {
  for(let z=-90; z<=90; z+=30) {
    if(Math.abs(x)<20 && Math.abs(z)<20) continue;

    const h = 6 + Math.random()*9;
    const color = houseColors[
      Math.floor(Math.random()*houseColors.length)
    ];

    box(x,h/2,z,10,h,10,color);
    box(x,h+0.3,z,11,0.6,11,0x8d583b);

    for(let y=2; y<h; y+=3) {
      box(x-5.06,y,z,0.12,1.1,1.2,0x7de0ff);
      box(x+5.06,y,z,0.12,1.1,1.2,0x7de0ff);
    }
  }
}

// Árvores
function tree(x,z) {
  box(x,1,z,0.7,2,0.7,0x80502b);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(1.8,20,16),
    material(0x278b42)
  );
  leaves.position.set(x,3,z);
  leaves.castShadow = true;
  scene.add(leaves);
}

for(let i=0;i<55;i++) {
  const x=(Math.random()-0.5)*180;
  const z=(Math.random()-0.5)*180;
  tree(x,z);
}

// Parque
box(-30,0.15,-30,25,0.2,25,0x44bd61);

const lake = new THREE.Mesh(
  new THREE.CircleGeometry(6,40),
  material(0x32bde8)
);
lake.rotation.x=-Math.PI/2;
lake.position.set(-30,0.3,-30);
scene.add(lake);

// Estádio
box(65,0.2,5,45,0.4,34,0x228b42);
box(65,0.45,5,32,0.15,20,0x4fc45a);
box(65,2,23,46,4,2,0xececec);
box(65,2,-13,46,4,2,0xececec);
box(65,1,5,0.15,0.05,20,0xffffff);

// Gabriel
const player = new THREE.Group();
scene.add(player);

let modelLoaded = false;
let mixer = null;

const loader = new GLTFLoader();

loader.load(
  "./cartoon-boy-character.glb",
  (gltf) => {
    const model = gltf.scene;
    model.scale.setScalar(1.5);
    model.position.y = 0;
    model.traverse((obj) => {
      if(obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    player.add(model);
    modelLoaded = true;

    if(gltf.animations.length) {
      mixer = new THREE.AnimationMixer(model);
      const idle = mixer.clipAction(gltf.animations[0]);
      idle.play();
    }
  },
  undefined,
  (error) => {
    console.error("Erro ao carregar personagem:", error);
    document.getElementById("mission").textContent =
      "Não foi possível carregar o personagem 3D.";
  }
);

// Moedas
const coins = [];

for(let i=0;i<25;i++) {
  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.55,0.15,12,24),
    material(0xffd21f)
  );
  coin.position.set(
    (Math.random()-0.5)*100,
    1.5,
    (Math.random()-0.5)*100
  );
  scene.add(coin);
  coins.push(coin);
}

let score = Number(localStorage.getItem("gabrielCoins") || 0);
document.getElementById("score").textContent = score;

// Controle do joystick
let moveX=0, moveY=0;
let running=false;
let jumping=false;
let jumpSpeed=0;

const joystick=document.getElementById("joystick");
const stick=document.getElementById("stick");

joystick.addEventListener("pointerdown", e=>{
  joystick.setPointerCapture(e.pointerId);
  moveJoystick(e);
});

joystick.addEventListener("pointermove", e=>{
  if(joystick.hasPointerCapture(e.pointerId)) {
    moveJoystick(e);
  }
});

function moveJoystick(e) {
  const rect=joystick.getBoundingClientRect();
  let x=e.clientX-rect.left-rect.width/2;
  let y=e.clientY-rect.top-rect.height/2;
  const length=Math.hypot(x,y);
  if(length>42) {
    x=x/length*42;
    y=y/length*42;
  }
  moveX=x/42;
  moveY=y/42;
  stick.style.left=(35+x)+"px";
  stick.style.top=(35+y)+"px";
}

function resetJoystick() {
  moveX=0;
  moveY=0;
  stick.style.left="35px";
  stick.style.top="35px";
}

joystick.addEventListener("pointerup",resetJoystick);
joystick.addEventListener("pointercancel",resetJoystick);

const runButton=document.getElementById("run");
runButton.addEventListener("pointerdown",()=>running=true);
runButton.addEventListener("pointerup",()=>running=false);
runButton.addEventListener("pointercancel",()=>running=false);
runButton.addEventListener("pointerleave",()=>running=false);

document.getElementById("jump").onclick=()=>{
  if(!jumping) {
    jumping=true;
    jumpSpeed=8;
  }
};

document.getElementById("kick").onclick=()=>{
  document.getElementById("mission").textContent =
    "Gabriel chutou a bola! ⚽";
};

// Teclado
const keys={};

window.addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;
});

window.addEventListener("keyup",e=>{
  keys[e.key.toLowerCase()]=false;
});

document.getElementById("play").onclick=()=>{
  document.getElementById("start").style.display="none";
};

const clock=new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt=Math.min(clock.getDelta(),0.04);
  const time=performance.now()*0.001;

  let x=moveX;
  let z=moveY;

  if(keys["arrowright"] || keys["d"]) x+=1;
  if(keys["arrowleft"] || keys["a"]) x-=1;
  if(keys["arrowdown"] || keys["s"]) z+=1;
  if(keys["arrowup"] || keys["w"]) z-=1;

  const length=Math.hypot(x,z);
  if(length>1) {
    x/=length;
    z/=length;
  }

  const speed=running?12:6;

  if(Math.abs(x)+Math.abs(z)>0.05) {
    const angle=Math.atan2(x,z);
    player.rotation.y=angle;

    player.position.x+=x*speed*dt;
    player.position.z+=z*speed*dt;
  }

  if(jumping) {
    player.position.y+=jumpSpeed*dt;
    jumpSpeed-=20*dt;

    if(player.position.y<=0) {
      player.position.y=0;
      jumping=false;
    }
  }

  if(mixer) mixer.update(dt);

  coins.forEach(coin=>{
    coin.rotation.y+=dt*2;
    coin.position.y=1.5+Math.sin(time*2+coin.position.x)*0.2;

    if(coin.visible &&
       coin.position.distanceTo(player.position)<2) {
      coin.visible=false;
      score++;
      document.getElementById("score").textContent=score;
      localStorage.setItem("gabrielCoins",score);
      document.getElementById("mission").textContent =
        "Moeda encontrada! ⭐";
    }
  });

  // Câmera atrás do Gabriel
  const offset=new THREE.Vector3(0,6,-10);
  offset.applyAxisAngle(
    new THREE.Vector3(0,1,0),
    player.rotation.y
  );

  const targetCamera=player.position.clone().add(offset);
  camera.position.lerp(targetCamera,0.09);
  camera.lookAt(
    player.position.x,
    player.position.y+1.7,
    player.position.z
  );

  renderer.render(scene,camera);
}

window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});

animate();
