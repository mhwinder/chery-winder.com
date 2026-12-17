// Background Animation for Aquarium Care Web App

//Global variables, many are overwritten during runtime
var timer = 0;
var divArray = new Array(60)
var max_div = 50;
var x_win
var y_win

function init() {

  x_win = window.innerWidth
  y_win = window.innerHeight

  var n = 0;
  for (let n = 0; n < max_div; n++) {
    newDiv = document.createElement('div');
    // Set attributes and styles
    newDiv.classList.add('dynamic_element');

    newDiv.style.borderColor = 'white';
    newDiv.style.margin = '0px'
    newDiv.style.padding = '0px'

    var div_size = Math.random()*20+10
    newDiv.style.width = div_size+'px';
    newDiv.style.height = div_size+'px';
    newDiv.style.borderRadius = div_size+'px';

    newDiv.style.left = (Math.random()*x_win)+'px';
    newDiv.style.top = (Math.random()*y_win)+'px';
    // Append the div to the body of the document
    document.body.appendChild(newDiv);

    //Save div to array
    divArray[n] = newDiv;
  }

  window.requestAnimationFrame(draw);
}

function draw() {

  var rect;
  x_win = window.innerWidth
  y_win = window.innerHeight

  //Update divs position and appearance - loop thru each
  for (let n = 0; n < max_div; n++) {

    rect = divArray[n].getBoundingClientRect();

    divArray[n].style.left = (rect.left + (Math.sin(timer*0.0174533)*0.8+1.2)*rect.width/15.0)+'px'
    divArray[n].style.top = (rect.top + (-Math.cos((timer+110)*0.0174533))*rect.width/15.0)+'px'

    // Check for scroll off the right side
    if (rect.right > (x_win-20)) {
      divArray[n].style.left = 0;
      divArray[n].style.top = (Math.random()*y_win)+'px';
    }

    // Loop bottom to top
    if (rect.top > (y_win-70)) {
      divArray[n].style.top = '0px'
    }

    // Loop top to bottom
    if (rect.top < 0) {
      divArray[n].style.top = (y_win-70)+'px'
    }

    // find closest edge and set opacity
    var my_edge_dist = 100;
    if (rect.left < my_edge_dist) {my_edge_dist = rect.left}
    if ((x_win-rect.right) < my_edge_dist) {my_edge_dist = (x_win-rect.right)}
    if (rect.top < my_edge_dist) {my_edge_dist = rect.top}
    if ((y_win-rect.bottom-70) < my_edge_dist) {my_edge_dist = (y_win-rect.bottom-70)}

    divArray[n].style.opacity = my_edge_dist/100.0;
  }

  timer += 1;
  if (timer >= 360) {
    timer = 0;
  }

  window.requestAnimationFrame(draw);
}
