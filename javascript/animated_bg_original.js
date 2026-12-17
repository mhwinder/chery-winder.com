// Background Animation for Site

//Global variables, many are overwritten during runtime
var timer = 0;
var divArray = new Array(60)
var x_dir;
var y_dir;
var mouse_x;
var mouse_y;
var x_count;
var y_count;
var max_div;

function init() {

// Decide how many divs to draw
x_count = Math.floor(window.innerWidth/125)
y_count = Math.floor(document.documentElement.scrollHeight/125)
// Force odd sized grid
if (x_count%2 == 0) {
  x_count-=1;
}

  var n = 0;
  for (let j = 0; j < y_count; j++) {
    for (let i = 0; i < x_count; i++) {

      newDiv = document.createElement('div');
      // Set attributes and styles
      newDiv.classList.add('dynamic_element');
      newDiv.style.width = '100px';
      newDiv.style.height = '100px';
      newDiv.style.borderColor = 'white';
      newDiv.style.opacity = '0.8'

      newDiv.style.left = (i*120+15)+'px';
      newDiv.style.top = (j*120+15)+'px';
      // Append the div to the body of the document
      document.body.appendChild(newDiv);

      if (n%2 > 0) {
        newDiv.style.opacity = '0.0'
      }

      //Save div to array
      divArray[n] = newDiv;
      n++;
    }
    max_div = n;
  }

  document.addEventListener('mousemove', function(event) {
    mouse_x = event.clientX;
    mouse_y = event.clientY;
  });

  window.requestAnimationFrame(draw);
}

function draw() {

  var rect;

  for (let n = 0; n < max_div; n++) {

    // Offset the timer for each div
    my_time = n*10+timer
    my_time = my_time - Math.floor(my_time/360)*360

    rect = divArray[n].getBoundingClientRect();

    //divArray[n].style.opacity = (my_time)/360.0

    // Cycle between circle nd square
    if (my_time < 180) {
      divArray[n].style.borderRadius = 80*my_time/180+'px'
    } else {
      divArray[n].style.borderRadius = 80*(360-my_time)/180+'px'
    }

    //opacity based on mouse pos
    var mdist = 250.0;
    dist = Math.sqrt((rect.top+50-mouse_y)*(rect.top+50-mouse_y)+(rect.left+50-mouse_x)*(rect.left+50-mouse_x))

    if (n%2 > 0) {
      if ((mdist-dist) > 0) {
        divArray[n].style.opacity = (mdist-dist)/mdist
      } else {
        divArray[n].style.opacity = 0.0
      }

    } else {
      if ((mdist-dist) > 0) {
        divArray[n].style.opacity = 0.5*(mdist-dist)/mdist+0.5
      } else {
        divArray[n].style.opacity = 0.5
      }
    }
  }

  timer += 1;
  if (timer >= 360) {
    timer = 0;
  }

  window.requestAnimationFrame(draw);
}
