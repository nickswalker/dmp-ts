import {Mat} from "./linalg";
import {dot, sub, zeros} from "./vector";
import {TaskMap} from "./fabric";

// phi(q) = q. Used to let a fabric defined directly in config space (e.g.
// the goal attractor) go through the same pullback/sum algebra as fabrics
// that live in a lower-dimensional task space.
export class IdentityTaskMap implements TaskMap {
    readonly dimIn: number;
    readonly dimOut: number;

    constructor(n: number) {
        this.dimIn = n;
        this.dimOut = n;
    }

    phi(q: Float64Array): Float64Array {
        return q.slice();
    }

    jacobian(_q: Float64Array): Mat {
        return Mat.identity(this.dimIn);
    }

    jacobianDotTimesQDot(_q: Float64Array, _qDot: Float64Array): Float64Array {
        return zeros(this.dimOut);
    }
}

// phi(q) = ||q - center||: config space collapsed to a single scalar,
// distance to a point. This is the task space the barrier fabric is
// defined in; pulling it back through this map is what turns a 1D radial
// repulsion into an n-D deflection.
export class DistanceTaskMap implements TaskMap {
    readonly dimIn: number;
    readonly dimOut = 1;
    private center: Float64Array;

    // Floor on r to avoid a literal division by zero if q coincides exactly
    // with the center; not a tunable behavioral constant.
    private static readonly MIN_R = 1e-9;

    constructor(center: Float64Array) {
        this.center = center.slice();
        this.dimIn = center.length;
    }

    phi(q: Float64Array): Float64Array {
        const d = sub(q, this.center);
        return Float64Array.of(Math.max(Math.sqrt(dot(d, d)), DistanceTaskMap.MIN_R));
    }

    jacobian(q: Float64Array): Mat {
        const d = sub(q, this.center);
        const r = Math.max(Math.sqrt(dot(d, d)), DistanceTaskMap.MIN_R);
        const J = new Mat(1, this.dimIn);
        for (let i = 0; i < this.dimIn; i++) {
            J.set(0, i, d[i] / r);
        }
        return J;
    }

    // d/dt[ d(t)^T / r(t) ] * qDot = |qDot|^2/r - (d.qDot)^2/r^3, derived by
    // differentiating the jacobian above along the trajectory and dotting
    // with qDot again.
    jacobianDotTimesQDot(q: Float64Array, qDot: Float64Array): Float64Array {
        const d = sub(q, this.center);
        const r = Math.max(Math.sqrt(dot(d, d)), DistanceTaskMap.MIN_R);
        const dDotQdot = dot(d, qDot);
        const qDotSq = dot(qDot, qDot);
        return Float64Array.of(qDotSq / r - (dDotQdot * dDotQdot) / (r * r * r));
    }
}
