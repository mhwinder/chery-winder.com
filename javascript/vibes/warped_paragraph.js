// === CONFIGURABLE PARAMETERS ===
const repelDistance = 100;
const repelForce = 50;

const MAX_WIGGLE_INTENSITY = 10;
const TIME_TO_MAX_WIGGLE = 2000;

const SHOCKWAVE_DURATION = 5000;
const SHOCKWAVE_MAX_RADIUS = 1000;
const SHOCKWAVE_FORCE = 200;
const SHOCKWAVE_EXPANSION_SPEED = 0.9; // 0.1 = slow, 1 = fast/linear

const RETURN_SPEED = 0.9; // How quickly letters return to original position (0–1)

// === MOUSE + TOUCH STATE ===
let mouseX = 0;
let mouseY = 0;
let isMouseDown = false;
let wiggleStartTime = 0;
let wiggleIntensity = 0;
let hasInteracted = false;

// === WIGGLE FADE STATE ===
let wiggleFadeStart = 0;
let wiggleFadeFrom = 0;

// === SHOCKWAVE STATE ===
let shockwaveActive = false;
let shockwaveStartTime = 0;
let shockwaveOrigin = { x: 0, y: 0 };

// === TRACK PER-LETTER STATE ===
const letterStateMap = new WeakMap();

// === HELPERS ===
function lerp(a, b, t) {
  return a + (b - a) * t;
}

// === TEXT WRAPPING FUNCTION ===
function wrapLetters(element) {
  const wrapTextNode = (node, parentEl) => {
    const words = node.textContent.split(/(\s+)/);
    words.forEach((word) => {
      if (word === ' ') {
        const space = document.createElement('span');
        space.classList.add('letter');
        space.innerHTML = '&nbsp;';
        parentEl.appendChild(space);
        letterStateMap.set(space, { x: 0, y: 0 });
      } else if (word.trim() !== '') {
        const wordSpan = document.createElement('span');
        wordSpan.classList.add('word');
        for (let char of word) {
          const letterSpan = document.createElement('span');
          letterSpan.classList.add('letter');
          letterSpan.textContent = char;
          wordSpan.appendChild(letterSpan);
          letterStateMap.set(letterSpan, { x: 0, y: 0 });
        }
        parentEl.appendChild(wordSpan);
      }
    });
  };

  const processNode = (node, parentEl) => {
    if (node.nodeType === Node.TEXT_NODE) {
      wrapTextNode(node, parentEl);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.tagName === 'BR') {
        parentEl.appendChild(document.createElement('br'));
      } else {
        const clone = document.createElement(node.tagName);
        // Copy classes and styles
        clone.className = node.className;
        clone.style.cssText = node.style.cssText;
        // Recurse into child nodes
        node.childNodes.forEach(child => processNode(child, clone));
        parentEl.appendChild(clone);
      }
    }
  };

  const nodes = Array.from(element.childNodes);
  element.innerHTML = '';

  nodes.forEach((node) => {
    processNode(node, element);
  });
}

// === INITIALIZE LETTERS ===
wrapLetters(document.getElementById('title'));
wrapLetters(document.getElementById('paragraph'));

const letters = document.querySelectorAll('.letter');

// === INPUT HANDLERS (Mouse + Touch) ===
function updatePointerPosition(e) {
  hasInteracted = true;
  if (e.touches) {
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
  } else {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }
}

function handleDown(e) {
  isMouseDown = true;
  wiggleStartTime = performance.now();
  wiggleFadeStart = 0;
  wiggleFadeFrom = 0;
  updatePointerPosition(e);
}

function handleUp(e) {
  isMouseDown = false;
  updatePointerPosition(e);

  if (!hasInteracted) return;

  // Start shockwave
  shockwaveActive = true;
  shockwaveStartTime = performance.now();
  shockwaveOrigin = { x: mouseX, y: mouseY };

  // Start wiggle fade
  wiggleFadeStart = performance.now();
  wiggleFadeFrom = wiggleIntensity;
}

// Mouse
document.addEventListener('mousemove', updatePointerPosition);
document.addEventListener('mousedown', handleDown);
document.addEventListener('mouseup', handleUp);

// Touch
document.addEventListener('touchstart', handleDown, { passive: false });
document.addEventListener('touchmove', updatePointerPosition, { passive: false });
document.addEventListener('touchend', handleUp);

// === LETTER POSITION UPDATE ===
function updateLetters() {
  const now = performance.now();

  // Wiggle intensity calculation
  if (isMouseDown) {
    const heldTime = now - wiggleStartTime;
    const progress = Math.min(heldTime / TIME_TO_MAX_WIGGLE, 1);
    wiggleIntensity = progress * MAX_WIGGLE_INTENSITY;
  } else if (wiggleFadeStart > 0) {
    const fadeElapsed = now - wiggleFadeStart;
    const fadeProgress = Math.min(fadeElapsed / SHOCKWAVE_DURATION, 1);
    wiggleIntensity = wiggleFadeFrom * (1 - fadeProgress);
    if (fadeProgress >= 1) {
      wiggleIntensity = 0;
      wiggleFadeStart = 0;
      wiggleFadeFrom = 0;
    }
  }

  // Shockwave progress
  const shockwaveElapsed = now - shockwaveStartTime;
  const shockwaveProgress = Math.min(shockwaveElapsed / SHOCKWAVE_DURATION, 1);
  const easedProgress = Math.pow(shockwaveProgress, SHOCKWAVE_EXPANSION_SPEED);
  const currentShockwaveRadius = easedProgress * SHOCKWAVE_MAX_RADIUS;

  if (shockwaveProgress >= 1 && shockwaveActive) {
    shockwaveActive = false;
  }

  letters.forEach((letter) => {
    const rect = letter.getBoundingClientRect();
    const letterX = rect.left + rect.width / 2;
    const letterY = rect.top + rect.height / 2;

    const dx = letterX - mouseX;
    const dy = letterY - mouseY;
    const distanceToMouse = Math.sqrt(dx * dx + dy * dy);

    let offsetX = 0, offsetY = 0;

    // Mouse repulsion
    if (distanceToMouse < repelDistance) {
      const angle = Math.atan2(dy, dx);
      const force = (repelDistance - distanceToMouse) / repelDistance * repelForce;
      offsetX += Math.cos(angle) * force;
      offsetY += Math.sin(angle) * force;
    }

    // Wiggle effect
    if (wiggleIntensity > 0) {
      offsetX += (Math.random() - 0.5) * wiggleIntensity * 2;
      offsetY += (Math.random() - 0.5) * wiggleIntensity * 2;
    }

    // Shockwave effect
    if (shockwaveActive && hasInteracted) {
      const sx = letterX - shockwaveOrigin.x;
      const sy = letterY - shockwaveOrigin.y;
      const dist = Math.sqrt(sx * sx + sy * sy);

      if (dist < currentShockwaveRadius) {
        const angle = Math.atan2(sy, sx);
        const waveProgress = 1 - dist / currentShockwaveRadius;
        const shockForce = waveProgress * SHOCKWAVE_FORCE * (1 - shockwaveProgress);
        offsetX += Math.cos(angle) * shockForce;
        offsetY += Math.sin(angle) * shockForce;
      }
    }

    // Smooth return to origin (no lerp now, just assign directly)
    const state = letterStateMap.get(letter) || { x: 0, y: 0 };
    state.x = offsetX;
    state.y = offsetY;
    letterStateMap.set(letter, state);

    letter.style.transform = `translate(${state.x}px, ${state.y}px)`;
  });
}

// === ANIMATION LOOP ===
function animate() {
  updateLetters();
  requestAnimationFrame(animate);
}
animate();
