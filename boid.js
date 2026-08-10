class Boid {
    constructor(x, y, r, velocity, viewingAngle) {
      this.acceleration = createVector(0, 0);
      this.velocity = createVector(random(-velocity, velocity), random(-velocity, velocity));
      this.position = createVector(x, y);
      this.viewingAngle = viewingAngle;
      this.r = r;
      this.maxspeed = 3;
      this.maxforce = 0.05;
      this.wandertheta = 0.0;
    }

    boundaries(offset) {
        let desired = null;

        if (this.position.x < offset) {
            desired = createVector(this.maxspeed, this.velocity.y);
        } else if (this.position.x > width - offset) {
            desired = createVector(-this.maxspeed, this.velocity.y);
        }

        if (this.position.y < offset) {
            desired = createVector(this.velocity.x, this.maxspeed);
        } else if (this.position.y > height - offset) {
            desired = createVector(this.velocity.x, -this.maxspeed);
        }

        if (desired !== null) {
            desired.normalize();
            desired.mult(this.maxspeed);
            let steer = p5.Vector.sub(desired, this.velocity);
            steer.limit(this.maxforce);
            this.applyForce(steer);
        }
    }

    wander() {
        let wanderR = 25;
        let wanderD = 80;
        let change = 0.3;
        this.wandertheta += random(-change, change);
    
        let circlePos = this.velocity.copy();
        circlePos.normalize();
        circlePos.mult(wanderD);
        circlePos.add(this.position);
    
        let h = this.velocity.heading();
    
        let circleOffSet = createVector(
          wanderR * cos(this.wandertheta + h),
          wanderR * sin(this.wandertheta + h)
        );
        let target = p5.Vector.add(circlePos, circleOffSet);
        this.seek(target);
    
        if (debug) this.drawWanderStuff(this.position, circlePos, target, wanderR);
        // this.drawWanderStuff(this.position, circlePos, target, wanderR);
    }

    drawWanderStuff(location, circlePos, target, rad) {
        stroke(255);
        noFill();
        strokeWeight(1);
        circle(circlePos.x, circlePos.y, rad * 2);
        circle(target.x, target.y, 4);
        line(location.x, location.y, circlePos.x, circlePos.y);
        line(circlePos.x, circlePos.y, target.x, target.y);
      }
  
    run(boids) {
      if (swarm) {
        this.flock(boids);
        if (followMouse) {
            let mouse = createVector(mouseX, mouseY);
            this.seek(mouse);
        }
      } else {
        if (followMouse) {
            let mouse = createVector(mouseX, mouseY);
            this.seek(mouse);
        } else if (wander) {
            this.wander();
        }
        
      }

      if (containment) {
        this.boundaries(offset);
      }
      
      this.update();
      this.borders();
      this.show();
    }
  
    applyForce(force) {
      this.acceleration.add(force);
    }
    
    flock(boids) {
      let sep = this.separate(boids);
      let ali = this.align(boids);
      let coh = this.cohere(boids);
      
      sep.mult(1.5);
      ali.mult(1.0);
      coh.mult(1.0);
      
      this.applyForce(sep);
      this.applyForce(ali);
      this.applyForce(coh);
    }
  
    update() {
      this.velocity.add(this.acceleration);
      this.velocity.limit(this.maxspeed);
      this.position.add(this.velocity);
      this.acceleration.mult(0);
    }
    
    seekFlock(target) {
      let desired = p5.Vector.sub(target, this.position);
      desired.normalize();
      desired.mult(this.maxspeed);
      let steer = p5.Vector.sub(desired, this.velocity);
      steer.limit(this.maxforce);
      return steer;
    }

    seek(target) {
      let desired = p5.Vector.sub(target, this.position);
      //   desired.setMag(this.maxspeed);

      let d = desired.mag();
      if (d < 100) {
        let m = map(d, 0, 100, 0, this.maxspeed);
        desired.setMag(m);
      } else {
        desired.setMag(this.maxspeed);
      }

      let steer = p5.Vector.sub(desired, this.velocity);
      steer.limit(this.maxforce);
      this.applyForce(steer);
    }
  
    show() {
      let angle = this.velocity.heading();
      fill(255);
      stroke(0);
      push();
      translate(this.position.x, this.position.y);
      rotate(angle);
      beginShape();
      vertex(this.r * 2, 0);
      vertex(-this.r * 2, -this.r);
      vertex(-this.r * 2, this.r);
      endShape(CLOSE);

      if (debug) {
        console.log(this.viewingAngle);
        noFill();
        stroke(255, 0, 0);
        if (this.viewingAngle < 360) {
            let viewingAngleRadians = radians(this.viewingAngle);
            arc(0, 0, this.r * 8, this.r * 8, -viewingAngleRadians / 2, viewingAngleRadians / 2);
        } else {
            ellipse(0, 0, this.r * 8, this.r * 8);
        }
      }

      pop();
    }

    borders() {
      if (this.position.x < -this.r) this.position.x = width + this.r;
      if (this.position.y < -this.r) this.position.y = height + this.r;
      if (this.position.x > width + this.r) this.position.x = -this.r;
      if (this.position.y > height + this.r) this.position.y = -this.r;
    }

    isInView(other) {
        let toOther = p5.Vector.sub(other.position, this.position);
        let angleBetween = this.velocity.angleBetween(toOther);
        if (Math.abs(angleBetween) <= this.viewingAngle / 2) {
            if (debug) {
                stroke(0, 255, 0);
                line(this.position.x, this.position.y, other.position.x, other.position.y);
            }
            return true;
        } else {
            if (debug) {
                stroke(255, 0, 0);
                line(this.position.x, this.position.y, other.position.x, other.position.y);
            }
            return false;
        }
    }
  
    separate(boids) {
      let desiredSeparation = 25;
      let steer = createVector(0, 0);
      let count = 0;
      
      for (let i = 0; i < boids.length; i++) {
        let d = p5.Vector.dist(this.position, boids[i].position);
        
        if (d > 0 && d < desiredSeparation && this.isInView(boids[i])) {
            
          let diff = p5.Vector.sub(this.position, boids[i].position);
          diff.normalize();
          diff.div(d);
          steer.add(diff);
          count++;
        }
      }
      
      if (count > 0) {
        steer.div(count);
      }
  
      if (steer.mag() > 0) {
        steer.normalize();
        steer.mult(this.maxspeed);
        steer.sub(this.velocity);
        steer.limit(this.maxforce);
      }
      return steer;
    }

    align(boids) {
      let neighborDistance = 50;
      let sum = createVector(0, 0);
      let count = 0;
      for (let i = 0; i < boids.length; i++) {
        let d = p5.Vector.dist(this.position, boids[i].position);
        if (d > 0 && d < neighborDistance && this.isInView(boids[i])) {
          sum.add(boids[i].velocity);
          count++;
        }
      }
      if (count > 0) {
        sum.div(count);
        sum.normalize();
        sum.mult(this.maxspeed);
        let steer = p5.Vector.sub(sum, this.velocity);
        steer.limit(this.maxforce);
        return steer;
      } else {
        return createVector(0, 0);
      }
    }
  
    cohere(boids) {
      let neighborDistance = 50;
      let sum = createVector(0, 0);
      let count = 0;
      for (let i = 0; i < boids.length; i++) {
        let d = p5.Vector.dist(this.position, boids[i].position);
        if (d > 0 && d < neighborDistance && this.isInView(boids[i])) {
          sum.add(boids[i].position);
          count++;
        }
      }
      if (count > 0) {
        sum.div(count);
        return this.seekFlock(sum);
      } else {
        return createVector(0, 0);
      }
    }
}