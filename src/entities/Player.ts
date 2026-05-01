import { Vector2D } from '../types';

export class Player {
  x: number = 0;
  y: number = 0;
  active: boolean = true;
  radius: number = 18;
  targetX: number = 0;
  trail: Vector2D[] = [];
  static readonly MAX_TRAIL = 12;

  constructor(radius: number = 18) {
    this.radius = radius;
  }

  reset() {
    this.active = true;
    this.clearTrail();
  }

  updateTrail() {
    this.trail.unshift({ x: this.x, y: this.y });
    if (this.trail.length > Player.MAX_TRAIL) {
      this.trail.pop();
    }
  }

  clearTrail() {
    this.trail = [];
  }
}
