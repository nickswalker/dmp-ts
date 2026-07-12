import {MotionPolicy} from "./motionPolicy";
import {Mat} from "./linalg";
import {geometricAcceleration, pullback, sum} from "./fabric";
import {DistanceTaskMap} from "./taskMaps";
import {BarrierFabric} from "./barrierFabric";
import {GoalAttractorFabric} from "./goalAttractorFabric";

export interface ObstacleSpec {
    center: Float64Array;
    radius: number;
}

// The barrier's metric only grows large in the last few percent of its
// radius (see BarrierFabric), so with a fixed integration step a fast
// enough approach can cross that thin shell in a single step before the
// repulsion has "noticed" -- classic tunneling for an explicit integrator
// meeting a stiff potential. This default multiplies the barrier's metric
// (relative to the attractor's identity metric) so it engages meaningfully
// well before contact at the approach speeds the goal attractor's gain
// produces over a UI-scale drag at the rollout's fixed step (see
// dmprenderer.ts's ROLLOUT_DT) -- not a per-obstacle fudge factor, one
// constant shared by every barrier fabric in the composition.
const DEFAULT_BARRIER_STRENGTH = 10000;

// The Phase 1 "brain": a goal attractor fabric plus one barrier fabric per
// obstacle, pulled back into config space and summed, then resolved to an
// acceleration. Generic over dimension n (n=2 for the point robot, but
// nothing here assumes that) -- interchangeable with any other
// MotionPolicy behind the same step(q, qDot) seam.
export class FabricPolicy implements MotionPolicy {
    readonly dim: number;
    attractor: GoalAttractorFabric;
    obstacles: ObstacleSpec[];
    barrierStrength: number;

    constructor(goal: Float64Array, obstacles: ObstacleSpec[] = [], barrierStrength: number = DEFAULT_BARRIER_STRENGTH) {
        this.dim = goal.length;
        this.attractor = new GoalAttractorFabric(goal);
        this.obstacles = obstacles;
        this.barrierStrength = barrierStrength;
    }

    setGoal(goal: Float64Array) {
        this.attractor.setGoal(goal);
    }

    step(q: Float64Array, qDot: Float64Array): Float64Array {
        const specs = [this.attractor.spec(q, qDot)];
        for (const obstacle of this.obstacles) {
            const taskMap = new DistanceTaskMap(obstacle.center);
            const barrier = new BarrierFabric(obstacle.radius, this.barrierStrength);
            const x = taskMap.phi(q)[0];
            const xDot = Mat.matVec(taskMap.jacobian(q), qDot)[0];
            specs.push(pullback(taskMap, q, qDot, barrier.spec(x, xDot)));
        }
        return geometricAcceleration(sum(specs));
    }
}
