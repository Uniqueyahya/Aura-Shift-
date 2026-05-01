/**
 * Fast collision helpers — no physics engine needed.
 */
export class Physics {
  static clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Circle vs axis-aligned rectangle.
   */
  static circleRect(
    cx: number, cy: number, cr: number,
    rx: number, ry: number, rw: number, rh: number,
  ): boolean {
    const closestX = this.clamp(cx, rx, rx + rw);
    const closestY = this.clamp(cy, ry, ry + rh);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return (dx * dx + dy * dy) < (cr * cr);
  }

  /**
   * Circle vs line segment — returns minimum distance from circle center to segment.
   */
  static circleLineDistance(
    cx: number, cy: number,
    x1: number, y1: number, x2: number, y2: number,
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.sqrt((cx - x1) * (cx - x1) + (cy - y1) * (cy - y1));

    let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    t = this.clamp(t, 0.0, 1.0);
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    const distX = cx - projX;
    const distY = cy - projY;
    return Math.sqrt(distX * distX + distY * distY);
  }

  /**
   * Circle vs line segment collision test.
   */
  static circleLine(
    cx: number, cy: number, cr: number,
    x1: number, y1: number, x2: number, y2: number,
  ): boolean {
    return this.circleLineDistance(cx, cy, x1, y1, x2, y2) < cr;
  }

  /**
   * Circle vs circle.
   */
  static circleCircle(
    x1: number, y1: number, r1: number,
    x2: number, y2: number, r2: number,
  ): boolean {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const combined = r1 + r2;
    return (dx * dx + dy * dy) < (combined * combined);
  }
}
