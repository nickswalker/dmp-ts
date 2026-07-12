import Vec2 from "./vec2";

// Ported as-is from src/models/trajectory.ts. Holds a raw mouse-drag
// demonstration as a polyline of screen-space points with timestamps.
export default class Trajectory {
    points: Vec2[];
    stamps: number[];
    private cachedPath: Path2D | undefined;
    private dirty: boolean = true;

    constructor(points: Vec2[], stamps: number[]) {
        this.points = points;
        this.stamps = stamps;
    }

    getPath(): Path2D {
        if (!this.dirty && this.cachedPath) {
            return this.cachedPath;
        }
        const newPath = new Path2D();
        if (this.points.length > 0) {
            const firstPoint = this.points[0];
            newPath.moveTo(firstPoint.x, firstPoint.y);
            for (let i = 1; i < this.points.length; i++) {
                const nextPoint = this.points[i];
                newPath.lineTo(nextPoint.x, nextPoint.y);
            }
        }

        this.cachedPath = newPath;
        this.dirty = false;

        return newPath;
    }

    append(point: Vec2, stamp: number) {
        this.points.push(point);
        this.stamps.push(stamp);
        this.dirty = true;
    }
}
