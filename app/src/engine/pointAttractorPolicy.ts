import {MotionPolicy} from "./motionPolicy";
import {scale, sub} from "./vector";

// Phase 0 placeholder "brain". A critically-damped point attractor:
//
//   qDotDot = k * (goal - q) - d * qDot,   d = 2*sqrt(k)  (critical damping)
//
// This is exactly the linear part of a DMP's transformation system with the
// forcing term dropped, so swapping this out for a real DMP or a fabric
// later is just swapping the MotionPolicy implementation -- the integrator,
// renderer, and UI don't change. Works for any dimension n.
export class PointAttractorPolicy implements MotionPolicy {
    readonly dim: number;
    k: number;
    d: number;
    goal: Float64Array;

    constructor(goal: Float64Array, k: number = 120) {
        this.dim = goal.length;
        this.goal = goal.slice();
        this.k = k;
        this.d = 2 * Math.sqrt(k);
    }

    setGoal(goal: Float64Array) {
        console.assert(goal.length === this.dim, "Goal dimension must match policy dimension");
        this.goal = goal.slice();
    }

    step(q: Float64Array, qDot: Float64Array): Float64Array {
        const springForce = scale(sub(this.goal, q), this.k);
        const dampingForce = scale(qDot, this.d);
        return sub(springForce, dampingForce);
    }
}
