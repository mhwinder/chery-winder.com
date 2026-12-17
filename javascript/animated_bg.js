// Background Animation for Site

let divGrid = []; // 2D array
let timer = 0;
let mouse_x = 0;
let mouse_y = 0;

const CELL_SIZE = 100;
const CELL_GAP = 20;
const CELL_STEP = CELL_SIZE + CELL_GAP;
const FADE_RADIUS = 250;

function init() {
  // Clear any existing divs (useful if resizing)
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

  let n = 0;
  for (let j = 0; j < y_count; j++) {
    const row = [];
    for (let i = 0; i < x_count; i++) {
      const newDiv = document.createElement("div");
      newDiv.classList.add("dynamic_element");
      newDiv.style.width = `${CELL_SIZE}px`;
      newDiv.style.height = `${CELL_SIZE}px`;
      newDiv.style.borderColor = "white";
      newDiv.style.opacity = "0.8";
      newDiv.style.position = "absolute";
      newDiv.style.left = `${x_offset + i * CELL_STEP}px`;
      newDiv.style.top = `${j * CELL_STEP}px`;

      // Checkerboard visibility
      if ((i + j) % 2 === 1) newDiv.style.opacity = "0.0";

      document.body.appendChild(newDiv);
      row.push(newDiv);
      n++;
    }
    divGrid.push(row);
  }

  document.addEventListener("mousemove", (event) => {
    mouse_x = event.clientX;
    mouse_y = event.clientY;
  });

  window.requestAnimationFrame(draw);
}

function draw() {
  const y_count = divGrid.length;
  const x_count = y_count > 0 ? divGrid[0].length : 0;

  for (let j = 0; j < y_count; j++) {
    for (let i = 0; i < x_count; i++) {
      const div = divGrid[j][i];
      const rect = div.getBoundingClientRect();
      const n = j * x_count + i;
      const my_time = (n * 10 + timer) % 360;

      // Animate between square and circle
      if (my_time < 180) {
        div.style.borderRadius = `${80 * my_time / 180}px`;
      } else {
        div.style.borderRadius = `${80 * (360 - my_time) / 180}px`;
      }

      // Fade near mouse
      const dx = rect.left + CELL_SIZE / 2 - mouse_x;
      const dy = rect.top + CELL_SIZE / 2 - mouse_y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if ((i + j) % 2 === 1) {
        div.style.opacity = dist < FADE_RADIUS ? (FADE_RADIUS - dist) / FADE_RADIUS : 0.0;
      } else {
        div.style.opacity = dist < FADE_RADIUS
          ? 0.5 * (FADE_RADIUS - dist) / FADE_RADIUS + 0.5
          : 0.5;
      }
    }
  }

  timer += 0.5;
  if (timer >= 360) timer -= 360;
  window.requestAnimationFrame(draw);
}

window.addEventListener("resize", () => {
  // Rebuild grid on resize
  init();
});

// Kick it off
init();
