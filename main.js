// Constants
const WIDTH = 800;
const HEIGHT = 600;

// Grid
const grid = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];
const walls = [];

// Setting up the canvas
const canvas = document.getElementById("canvas");
canvas.width = WIDTH;
canvas.height = HEIGHT;
const ctx = canvas.getContext("2d");

// Setting up the second canvas
const canvas2 = document.getElementById("mainCanvas");
canvas2.width = WIDTH;
canvas2.height = HEIGHT;
const mainCtx = canvas2.getContext("2d");

// Player object
const player = new Object();
player.x = 100;
player.y = 100;
player.angle = 0;
player.moveSpeed = 2;
player.rotSpeed = 0.04;
player.draw = () => {
  ctx.fillStyle = "red";
  ctx.fillRect(player.x, player.y, 5, 5);
}

// Keyboard event listener
const keys = Object.create(null);
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
})

// Elementary drawing engine
const drawingEngine = new Object();
drawingEngine.drawLine = (x0, y0, x1, y1) => {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "white";
  ctx.stroke();
};
drawingEngine.drawGrid = (g) => {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  walls.length = 0;

  const dir = [
    [-1, 0], // Top 
    [1, 0],  // Bottom
    [0, -1], // Left
    [0, 1]   // Right
  ]
  for (let i = 0; i < g.length; i++) {
    for (let j = 0; j < g[0].length; j++) {
      if (g[i][j] == 1) {
        let dc = 0; // Direction counter
        for (const d of dir) {
          const ni = i + d[0];
          const nj = j + d[1];

          if (ni < 0 || ni >= g.length || nj < 0 || nj >= g[0].length) continue;
          if (g[ni][nj] == 1) continue;

          let x0, y0, x1, y1;

          if (d[0] == -1 && d[1] == 0) {          
            x0 = j * 37; y0 = i * 37;
            x1 = (j + 1) * 37; y1 = i * 37;
          } else if (d[0] == 1 && d[1] == 0) {   
            x0 = j * 37; y0 = (i + 1) * 37;
            x1 = (j + 1) * 37; y1 = (i + 1) * 37;
          } else if (d[0] == 0 && d[1] == -1) {   
            x0 = j * 37; y0 = i * 37;
            x1 = j * 37; y1 = (i + 1) * 37;
          } else if (d[0] == 0 && d[1] == 1) {    
            x0 = (j + 1) * 37; y0 = i * 37;
            x1 = (j + 1) * 37; y1 = (i + 1) * 37;
          }

          walls.push({ x0, y0, x1, y1 });
          drawingEngine.drawLine(x0, y0, x1, y1);
        }
      }
    }
  }
}

function intersect(px, py, dx, dy, w) {
  let x1 = w.x0, y1 = w.y0, x2 = w.x1, y2 = w.y1;    // Boundary
  let x3 = px, y3 = py, x4 = px + dx, y4 = py + dy;  // Player

  let den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (den == 0) return null;
  let t = ((x1 - x3)*(y3 - y4) - (y1 - y3)*(x3 - x4)) / den;
  let u = ((x1 - x3)*(y1 - y2) - (y1 - y3)*(x1 - x2)) / den;
  if (t >= 0 && t <= 1 && u > 0) {
    return {
      x: x1 + t * (x2 - x1),
      y: y1 + t * (y2 - y1),
      dist: u
    };
  }
  return null;
}

function castRays() {
  mainCtx.fillStyle = "rgb(50, 50, 150)";
  mainCtx.fillRect(0, 0, WIDTH, HEIGHT/2);
  mainCtx.fillStyle = "rgb(100, 150, 100)";
  mainCtx.fillRect(0, HEIGHT/2, WIDTH, HEIGHT);

  const FOV = Math.PI / 2;
  const RAYS = 800;
  const MAX_DIST = 800;

  for (let i = 0; i < RAYS; i++) {
    const angle = player.angle - FOV/2 + (i / RAYS) * FOV;
    const dx = Math.cos(angle) * MAX_DIST;
    const dy = Math.sin(angle) * MAX_DIST;
    let closest = null;

    for (const wall of walls) {
      const hit = intersect(player.x, player.y, dx, dy, wall);
      if (!hit) continue;
      if (!closest || hit.dist < closest.dist) closest = hit;
    }

    if (closest) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(closest.x, closest.y);
      ctx.stroke();
      
      const correctedDist = closest.dist * Math.cos(angle - player.angle);
      const c = Math.min(150, 0.03 / correctedDist * 255);
      mainCtx.fillStyle = `rgb(${Math.min(255, c + 105)}, ${c}, ${c})`;
      mainCtx.fillRect(i, HEIGHT/2 - 10 / correctedDist, 1, 20 / correctedDist);
    }
  }
}

function update() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  mainCtx.clearRect(0, 0, WIDTH, HEIGHT);

  if (keys.KeyW) {
    player.x += Math.cos(player.angle) * player.moveSpeed;
    player.y += Math.sin(player.angle) * player.moveSpeed;
  } 
  if (keys.KeyS) {
    player.x -= Math.cos(player.angle) * player.moveSpeed;
    player.y -= Math.sin(player.angle) * player.moveSpeed;
  }

  if (keys.KeyA) player.angle -= player.rotSpeed; 
  if (keys.KeyD) player.angle += player.rotSpeed;

  drawingEngine.drawGrid(grid);
  castRays();
  player.draw();

  requestAnimationFrame(update);
}

update();
