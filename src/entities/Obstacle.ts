import { ObstacleType } from '../types';

export class Obstacle {
  type: ObstacleType;
  x: number = 0;
  y: number = 0;
  speed: number = 0;
  active: boolean = false;
  id: string;

  /** Prevents the same obstacle from awarding near-miss points more than once */
  nearMissTriggered: boolean = false;

  // -- Laser Gate fields --
  gapX: number = 0;
  gapSize: number = 90;
  isVertical: boolean = false;
  toggleEnabled: boolean = false;
  toggleTimer: number = 0;
  toggled: boolean = false;

  // -- Sliding Wall fields --
  wallWidth: number = 80;
  wallHeight: number = 24;
  slideDir: number = 1;
  slideSpeed: number = 80;

  // -- Rotating Blade fields --
  hubRadius: number = 10;
  armLength: number = 55;
  armWidth: number = 6;
  armCount: number = 3;
  angle: number = 0;
  rotationSpeed: number = 2.5;

  // -- Homing Spark fields --
  sparkRadius: number = 6;
  homingSpeed: number = 50;

  constructor(type: ObstacleType, id: string) {
    this.type = type;
    this.id = id;
  }

  reset() {
    this.active = false;
    this.toggleTimer = 0;
    this.toggled = false;
    this.angle = 0;
    this.nearMissTriggered = false;
  }

  setupLaser(screenWidth: number, gapSize: number, toggle: boolean = false) {
    this.type = ObstacleType.laserGate;
    this.gapSize = gapSize;
    this.toggleEnabled = toggle;
    this.toggled = false;
    this.toggleTimer = 0;
    this.gapX = gapSize / 2 + Math.random() * (screenWidth - gapSize);
  }

  setupWall(screenWidth: number, w: number, h: number, sSpeed: number) {
    this.type = ObstacleType.slidingWall;
    this.wallWidth = w;
    this.wallHeight = h;
    this.slideSpeed = sSpeed;
    this.x = Math.random() * (screenWidth - w);
    this.slideDir = Math.random() > 0.5 ? 1 : -1;
  }

  setupBlade(screenWidth: number, hub: number, arm: number, armW: number, rSpeed: number) {
    this.type = ObstacleType.rotatingBlade;
    this.hubRadius = hub;
    this.armLength = arm;
    this.armWidth = armW;
    this.rotationSpeed = rSpeed;
    this.angle = 0;
    this.x = arm + Math.random() * (screenWidth - arm * 2);
    this.armCount = 2 + Math.floor(Math.random() * 3); // 2-4 arms
  }

  setupSpark(screenWidth: number, radius: number, hSpeed: number) {
    this.type = ObstacleType.homingSpark;
    this.sparkRadius = radius;
    this.homingSpeed = hSpeed;
    this.x = Math.random() * screenWidth;
  }
}
