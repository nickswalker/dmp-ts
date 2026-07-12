import {Mat} from "./linalg";
import {energize, Spec} from "./fabric";
import {scale, sub} from "./vector";

// Critically damped point attractor, living directly in config space (its
// task map is the identity, so it needs no pullback before summing with
// other fabrics). Expressed via `energize` rather than commanding
// acceleration directly the way Phase 0's PointAttractorPolicy did --
// that's what lets it combine with a barrier fabric through the same
// (M, f) algebra instead of being bolted on as a separate term.
export class GoalAttractorFabric {
    private readonly metric: Mat;
    k: number;
    d: number;
    goal: Float64Array;

    constructor(goal: Float64Array, k: number = 120) {
        this.metric = Mat.identity(goal.length);
        this.goal = goal.slice();
        this.k = k;
        this.d = 2 * Math.sqrt(k);
    }

    setGoal(goal: Float64Array) {
        console.assert(goal.length === this.goal.length, "Goal dimension must match fabric dimension");
        this.goal = goal.slice();
    }

    spec(q: Float64Array, qDot: Float64Array): Spec {
        const springAccel = scale(sub(this.goal, q), this.k);
        const dampingAccel = scale(qDot, this.d);
        const policy = sub(springAccel, dampingAccel);
        return energize(this.metric, policy);
    }
}
