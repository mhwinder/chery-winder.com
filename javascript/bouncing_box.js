// Background Animation for Aquarium Care Web App

//Global variables, many are overwritten during runtime
var timer = 0;
var newDiv;
var x_dir;
var y_dir;

function init() {

  x_dir = 1;
  y_dir = 1;

  newDiv = document.createElement('div');
  // Set attributes and styles
  newDiv.classList.add('dynamic_element');
  newDiv.style.width = '100px';
  newDiv.style.height = '100px';
  newDiv.style.backgroundColor = 'violet';
  // Append the div to the body of the document
  document.body.appendChild(newDiv);

  window.requestAnimationFrame(draw);
}

function draw() {

  const rect = newDiv.getBoundingClientRect();
  //Change direction of box
  //Left wall
  if (x_dir > 0){
    if (rect.right > (document.documentElement.clientWidth-1)) {
      x_dir = -1;
    }
  } else { //Right wall
    if (rect.left < 0) {
      x_dir = 1;
    }
  }
  //Bottom wall
  if (y_dir > 0){
    if (rect.bottom > (document.documentElement.clientHeight-1)) {
      y_dir = -1;
    }
  } else { //Top wall
    if (rect.top < 0) {
      y_dir = 1;
    }
  }

  //Update box position
  newDiv.style.top = ((rect.top+y_dir)+'px');
  newDiv.style.left = ((rect.left+x_dir)+'px');

  timer += 1;
  if (timer >= 360) {
    timer = 0;
  }

  window.requestAnimationFrame(draw);
}
