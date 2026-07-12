import {Mat} from "./linalg";
import {Spec} from "./fabric";

// A 1D radial barrier fabric, living in the task space produced by
// DistanceTaskMap (x = distance to an obstacle center). Replaces the old
// ad-hoc `direction * 1000 * exp(-|diff|^2/r) / r` obstacle term from the
// pre-port src/dmp/planning.ts: that term injected a fixed acceleration
// regardless of how fast the point was already moving, so avoidance
// strength was entangled with traversal speed. Here the metric M(x) blows
// up as x -> 0 and the forcing is exactly that metric's Christoffel term,
// so the pair is a *pure geometry* -- the traced path depends only on the
// obstacle's radius/strength, never on speed (see fabric.test.ts for the
// energy-conservation and speed-invariance checks this buys).
//
// A consequence of being a pure geometry: it only curves existing motion
// (the forcing is homogeneous degree 2 in xDot), so it exerts no force on a
// point at rest. Deflection comes from bending an approach velocity around
// the obstacle, not from pushing a stationary point away -- avoidance
// happens once it's combined with a forcing fabric (e.g. the goal
// attractor) that actually supplies motion toward the obstacle.
export class BarrierFabric {
    // Distance at which the barrier's influence vanishes.
    readonly radius: number;
    // Strength multiplier on the metric.
    readonly strength: number;

    constructor(radius: number, strength: number = 1) {
        this.radius = radius;
        this.strength = strength;
    }

    private metric(x: number): number {
        if (x >= this.radius) {
            return 0;
        }
        const w = 1 / x - 1 / this.radius;
        return this.strength * w * w;
    }

    private metricDerivative(x: number): number {
        if (x >= this.radius) {
            return 0;
        }
        const w = 1 / x - 1 / this.radius;
        const wPrime = -1 / (x * x);
        return this.strength * 2 * w * wPrime;
    }

    // (M, f) at task-space state (x, xDot). f = 0.5 * M'(x) * xDot^2 is the
    // Christoffel term of M(x) -- the unique degree-2-homogeneous forcing
    // that makes qDotDot = -f/M conserve 0.5 * M(x) * xDot^2 exactly.
    spec(x: number, xDot: number): Spec {
        const M = new Mat(1, 1, Float64Array.of(this.metric(x)));
        const f = Float64Array.of(0.5 * this.metricDerivative(x) * xDot * xDot);
        return {M, f};
    }
}
