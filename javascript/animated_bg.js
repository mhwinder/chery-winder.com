// Background Animation for Site
//
// A checkerboard of boxes behind the page that morph square -> circle -> square
// in a wave. Boxes near the mouse brighten, and the hidden half of the
// checkerboard fades in around it.
//
// Pages start it with <body onload="init()">. init() is safe to call more than
// once: it rebuilds the grid, but there is only ever one mousemove listener,
// one resize listener and one animation loop.

let divGrid = []; // 2D array of { div, cx, cy } (cx, cy = box centre in page coordinates)
let timer = 0;
let mouse_x = 0; // viewport coordinates, like event.clientX
let mouse_y = 0;
let running = false;
let resizeTimer = null;

const CELL_SIZE = 100;
const CELL_GAP = 20;
const CELL_STEP = CELL_SIZE + CELL_GAP;
const FADE_RADIUS = 250;

function init() {
  if (!document.body) return; // too early; onload will call again

  buildGrid();

  if (!running) {
    running = true;
    document.addEventListener("mousemove", (event) => {
      mouse_x = event.clientX;
      mouse_y = event.clientY;
    });
    window.addEventListener("resize", () => {
      // Rebuild once the window has stopped changing size.
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildGrid, 150);
    });
    window.requestAnimationFrame(draw);
  }
}

function buildGrid() {
  // Clear existing boxes first so they don't count towards the page height
  document.querySelectorAll(".dynamic_element").forEach(e => e.remove());
  divGrid = [];

  // Calculate counts
  let x_count = Math.floor(window.innerWidth / CELL_STEP);
  let y_count = Math.floor(document.documentElement.scrollHeight / CELL_STEP);

  // Force odd count
  if (x_count % 2 === 0) x_count--;

  // Compute centering offset
  const totalWidth = x_count * CELL_STEP;
  const x_offset = (window.innerWidth - totalWidth) / 2;

  for (let j = 0; j < y_count; j++) {
    const row = [];
    for (let i = 0; i < x_count; i++) {
      const newDiv = document.createElement("div");
      const left = x_offset + i * CELL_STEP;
      const top = j * CELL_STEP;
      newDiv.classList.add("dynamic_element");
      newDiv.style.width = `${CELL_SIZE}px`;
      newDiv.style.height = `${CELL_SIZE}px`;
      newDiv.style.borderColor = "white";
      newDiv.style.position = "absolute";
      newDiv.style.left = `${left}px`;
      newDiv.style.top = `${top}px`;

      // Checkerboard visibility
      newDiv.style.opacity = (i + j) % 2 === 1 ? "0.0" : "0.5";

      document.body.appendChild(newDiv);
      row.push({ div: newDiv, cx: left + CELL_SIZE / 2, cy: top + CELL_SIZE / 2 });
    }
    divGrid.push(row);
  }
}

function draw() {
  const y_count = divGrid.length;
  const x_count = y_count > 0 ? divGrid[0].length : 0;

  // Mouse in page coordinates, so no layout reads are needed per box
  const mx = mouse_x + window.scrollX;
  const my = mouse_y + window.scrollY;

  for (let j = 0; j < y_count; j++) {
    for (let i = 0; i < x_count; i++) {
      const cell = divGrid[j][i];
      const n = j * x_count + i;
      const my_time = (n * 10 + timer) % 360;

      // Animate between square and circle
      if (my_time < 180) {
        cell.div.style.borderRadius = `${80 * my_time / 180}px`;
      } else {
        cell.div.style.borderRadius = `${80 * (360 - my_time) / 180}px`;
      }

      // Fade near mouse
      const dx = cell.cx - mx;
      const dy = cell.cy - my;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if ((i + j) % 2 === 1) {
        cell.div.style.opacity = dist < FADE_RADIUS ? (FADE_RADIUS - dist) / FADE_RADIUS : 0.0;
      } else {
        cell.div.style.opacity = dist < FADE_RADIUS
          ? 0.5 * (FADE_RADIUS - dist) / FADE_RADIUS + 0.5
          : 0.5;
      }
    }
  }

  timer += 0.5;
  if (timer >= 360) timer -= 360;
  window.requestAnimationFrame(draw);
}
