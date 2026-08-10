let bird;
let debug = false;
const width = 750;
const height = 600;
const offset = 250;
let containment = false;
let birds = [];
let flock;
let numberOfAgents = 1;
let swarm = false;
let followMouse = false;
let boidSize = 3.0;
let spawn = false;
let wander = false;
let viewAngle = 360;
let velocity = 1;

document.getElementById('agentForm').addEventListener('submit', function(event) {
  event.preventDefault();
  containment = document.querySelector('input[name="containment"]:checked').value === 'true';
  wander = document.querySelector('input[name="wander"]:checked').value === 'true';
  birds = [];
  numberOfAgents = parseInt(document.getElementById('num-agents').value, 10);
  boidSize = parseInt(document.getElementById('size-agents').value, 10);
  velocity = parseInt(document.getElementById('velocity-agents').value, 10);
  viewAngle = parseInt(document.getElementById('view-angle').value, 10);
  console.log(viewAngle);

  if (numberOfAgents > 1) {
    swarm = true;
  } else {
    swarm = false;
  }

  clear();
  setup();

  
  flock = new Flock();
  
  for (let i = 0; i < numberOfAgents; i++) {
    let boid = new Boid(width / 2, height / 2, boidSize, velocity, viewAngle);
    flock.addBoid(boid);
  }
});

function setup() {
    createCanvas(width, height);
    flock = new Flock();
  
    for (let i = 0; i < numberOfAgents; i++) {
      let boid = new Boid(width / 2, height / 2, boidSize, velocity, viewAngle);
      flock.addBoid(boid);
    }
}

function draw() {
    background(0);
    flock.run();

    if (debug && containment) {
        stroke(255);
        noFill();
        rectMode(CENTER);
        rect(width / 2, height / 2, width - offset * 2, height - offset * 2);
    }
}

function mousePressed() {
}

function mouseDragged() {
  if (spawn) {
    flock.addBoid(new Boid(mouseX, mouseY, boidSize, velocity, viewAngle));
    numberOfAgents++;
    swarm = true;
  }
}

function keyPressed() {
  if (key === 'F' || key === 'f') {
    followMouse = !followMouse;
  }
  if (key === 'D' || key === 'd') {
    debug = !debug;
  }
  if (key === 'S' || key === 's') {
    spawn = !spawn;
  }
}