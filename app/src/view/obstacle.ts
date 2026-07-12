import Vec2 from "./vec2";

// Ported as-is from src/models/obstacle.ts. Not wired up to any tool yet in
// Phase 0 (the old AddObstacle operation was already a stub) -- kept so the
// renderer's `obstacles` list and the Operation shell type-check end to end.
export default class Obstacle {
    center: Vec2;
    r: number;

    constructor(center: Vec2, radius: number) {
        this.center = center;
        this.r = radius;
    }
}
