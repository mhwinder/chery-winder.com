let particles = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 255);
  noStroke();
  for (let i = 0; i < 150; i++) {
    particles.push(new Particle());
  }
}

function draw() {
  background(0, 20); // motion trail effect

  for (let p of particles) {
    p.update();
    p.display();
  }
}

class Particle {
  constructor() {
    this.x0 = random(width);
    this.y0 = random(height);
    this.freq = random(0.5, 2.5);
    this.amp = random(50, 200);
    this.size = random(5, 15);
    this.hue = random(360);
  }

  update() {
    let t = millis() * 0.001;
    this.x = this.x0 + sin(t * this.freq + this.y0 * 0.01) * this.amp;
    this.y = this.y0 + cos(t * this.freq + this.x0 * 0.01) * this.amp;
  }

  display() {
    fill(this.hue, 100, 255, 150);
    ellipse(this.x, this.y, this.size);
  }
}
