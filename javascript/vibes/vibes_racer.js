const pointSpheres = [];
let obstacleDelay = 0; // starts at 0 so no obstacles at score 0
let score = 0;
let gameStarted = false;
let gameOver = true;

let pointSphereInterval = null;
let obstacleInterval = null;


const overlay = document.getElementById("gameOverlay");
overlay.style.display = "block";


// === Basic Setup ===
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.zIndex = 0;
renderer.domElement.style.position = 'absolute';
document.body.appendChild(renderer.domElement);

// === Lighting ===
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const pointLight = new THREE.PointLight(0xff00ff, 2, 100);
pointLight.position.set(0, 10, 10);
scene.add(pointLight);

function startGame() {
  gameStarted = true;
  gameOver = false;
  score = 0;
  document.getElementById("scoreDisplay").innerText = `SCORE: 0`;

  // Remove all scene objects
  obstacles.forEach(o => scene.remove(o));
  obstacles.length = 0;

  pointSpheres.forEach(s => scene.remove(s));
  pointSpheres.length = 0;

  player.position.set(0, 0.25, 0);

  document.getElementById("scoreDisplay").innerText = `SCORE: 0`;

  overlay.style.display = "none";
  overlay.innerText = "";

  // Start spawners
  updateObstacleSpawner();
  pointSphereInterval = setInterval(spawnPointSphere, 1000);
}



function endGame() {
  gameOver = true;
  gameStarted = false;

  clearInterval(obstacleInterval);
  clearInterval(pointSphereInterval);

  overlay.innerText = "GAME OVER\nPRESS ANY KEY TO RESTART";
  overlay.style.display = "block";
}



// === Wireframe Grid Floor ===
const gridSegments = [];
const gridLength = 5;
const gridCount = 10;

function createGridSegment(z) {
  const geometry = new THREE.PlaneGeometry(10, gridLength, 10, 3);
  const material = new THREE.MeshBasicMaterial({
    color: 0xff99ff,
    wireframe: true,
    transparent: true,         // <== required for fading
    opacity: 0.0               // <== start fully transparent
  });
  const segment = new THREE.Mesh(geometry, material);
  segment.rotation.x = -Math.PI / 2;
  segment.position.set(0, -0.5, z);
  segment.userData.fadeProgress = 0;  // custom property to track fade
  scene.add(segment);
  gridSegments.push(segment);
}

// Initialize grid
for (let i = 0; i < gridCount; i++) {
  createGridSegment(i * -gridLength);
}

function updateGrid() {
  for (let segment of gridSegments) {
    segment.position.z += 0.2;

    // Fade in
    if (segment.userData.fadeProgress < 1) {
      segment.userData.fadeProgress += 0.02;  // adjust speed if needed
      segment.material.opacity = Math.min(segment.userData.fadeProgress, 1);
    }
  }

  // Recycle logic
  const firstSegment = gridSegments[0];
  if (firstSegment.position.z > 10) {
    const lastSegment = gridSegments[gridSegments.length - 1];
    firstSegment.position.z = lastSegment.position.z - gridLength;

    firstSegment.userData.fadeProgress = 0;
    firstSegment.material.opacity = 0;

    gridSegments.push(gridSegments.shift());
  }
}


// === Player ===
const playerGeometry = new THREE.BoxGeometry(0.5, 0.5, 1);
const playerMaterial = new THREE.MeshStandardMaterial({
  color: 0x00ffff,
  emissive: 0x00ffff,
  emissiveIntensity: 1
});
const player = new THREE.Mesh(playerGeometry, playerMaterial);
player.position.set(0, 0.25, 0);
scene.add(player);

// === Controls ===
const keys = { a: false, d: false };
window.addEventListener('keydown', e => {
  if (e.key === 'a' || e.key === 'A') keys.a = true;
  if (e.key === 'd' || e.key === 'D') keys.d = true;
});
window.addEventListener('keyup', e => {
  if (e.key === 'a' || e.key === 'A') keys.a = false;
  if (e.key === 'd' || e.key === 'D') keys.d = false;
});

// Game start control
window.addEventListener("keydown", () => {
  if (!gameStarted || gameOver) {
    startGame();
  }
});

// === Obstacles ===
const obstacles = [];

function spawnObstacle() {
  const geometry = new THREE.ConeGeometry(0.5, 1.2, 4);
  const material = new THREE.MeshBasicMaterial({
  color: 0xff0000,
  wireframe: true,
  transparent: true,
  opacity: 0.0
});


  const obstacle = new THREE.Mesh(geometry, material);
  obstacle.position.set((Math.random() - 0.5) * 6, 0.6, -20);
  obstacle.userData.fadeProgress = 0;
  scene.add(obstacle);
  obstacles.push(obstacle);
}

function updateObstacles() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    o.position.z += 0.2;

    // Fade in
    if (o.userData.fadeProgress < 1) {
      o.userData.fadeProgress += 0.02;
      o.material.opacity = Math.min(o.userData.fadeProgress, 1);
    }

    // 🚨 Check for collision with player
    if (o.position.distanceTo(player.position) < 0.5) {
      console.log(`Obstacle Collision`);
      endGame();
      return; // Stop processing obstacles this frame
    }

    // Despawn if behind camera
    if (o.position.z > 10) {
      scene.remove(o);
      obstacles.splice(i, 1);
    }
  }
}

function updateObstacleSpawner() {
  if (obstacleInterval) clearInterval(obstacleInterval);

  // Delay gets shorter as score increases
  obstacleDelay = Math.max(150, 2000 - score * 50); // Min delay of 150ms

  if (score > 0) {
    obstacleInterval = setInterval(() => {
      spawnObstacle();
    }, obstacleDelay);
  }
}

updateObstacleSpawner();

//points

function spawnPointSphere() {
  const geometry = new THREE.SphereGeometry(0.2, 8, 8);
  const material = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    wireframe: true,
    transparent: true,
    opacity: 0.0
  });

  const sphere = new THREE.Mesh(geometry, material);
  sphere.position.set((Math.random() - 0.5) * 6, 0.6, -20);
  sphere.userData.fadeProgress = 0;
  pointSpheres.push(sphere);
  scene.add(sphere);
}
function updatePointSpheres() {
  for (let i = pointSpheres.length - 1; i >= 0; i--) {
    const s = pointSpheres[i];
    s.position.z += 0.2;

    // Fade in
    if (s.userData.fadeProgress < 1) {
      s.userData.fadeProgress += 0.02;
      s.material.opacity = Math.min(s.userData.fadeProgress, 1);
    }

    // Collision with player (simple distance check)
    if (s.position.distanceTo(player.position) < 0.5) {
      scene.remove(s);
      pointSpheres.splice(i, 1);
      score += 1;
      updateObstacleSpawner();
      document.getElementById("scoreDisplay").innerText = `SCORE: ${score}`;

      console.log(`Score: ${score}`);
      continue;
    }

    if (s.position.z > 10) {
      scene.remove(s);
      pointSpheres.splice(i, 1);
    }
  }
}



// === Main Loop ===
function animate() {
  requestAnimationFrame(animate);

  if (!gameStarted) {
    renderer.render(scene, camera);
    return;
  }

  // Player movement
  const speed = 0.1;
  if (keys.a) player.position.x -= speed;
  if (keys.d) player.position.x += speed;
  player.position.x = Math.max(-3, Math.min(3, player.position.x));

  updateGrid();
  updatePointSpheres();
  updateObstacles();
  renderer.render(scene, camera);
}
animate();

// === Resize Handling ===
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
