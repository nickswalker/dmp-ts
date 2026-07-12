import {Mat} from "./linalg";
import {add, scale} from "./vector";

// A fabric's natural form at a point: a metric M and a forcing f, related to
// acceleration by qDotDot = -M^-1 f. This convention (rather than +M^-1 f)
// is what makes the pullback below exact rather than an RMPflow-style
// approximation -- see pullback's comment.
export interface Spec {
    M: Mat;
    f: Float64Array;
}

// Maps configuration space (dimIn) to a task space (dimOut), e.g. forward
// kinematics or "distance to an obstacle". Implementations hand-derive
// jacobian and jacobianDotTimesQDot; autodiff doesn't land until Phase 5.
export interface TaskMap {
    readonly dimIn: number;
    readonly dimOut: number;

    phi(q: Float64Array): Float64Array;

    // d(phi)/dq, evaluated at q. dimOut x dimIn.
    jacobian(q: Float64Array): Mat;

    // The total time derivative of jacobian(q(t)) along qDot, dotted again
    // with qDot: (d/dt J(q(t))) * qDot. This is what pullback needs (not
    // the full J-dot tensor), and for the task maps in this file it has a
    // short closed form, so we hand-derive it directly instead of building
    // J-dot and multiplying.
    jacobianDotTimesQDot(q: Float64Array, qDot: Float64Array): Float64Array;
}

// Pulls a child spec (M, f) living in task space back through taskMap into
// config space.
//
// Derivation: task space obeys M xDotDot = -f. Chain rule gives
// xDotDot = J qDotDot + Jdot qDot, so
//   M J qDotDot = -f - M Jdot qDot
// Left-multiplying by J^T:
//   (J^T M J) qDotDot = -J^T (f + M Jdot qDot)
// which is exactly M' qDotDot = -f' for the pulled-back pair below -- so
// the same qDotDot = -M'^-1 f' convention holds at every level, and pulling
// back and summing several fabrics before solving once is equivalent to
// solving each and combining accelerations with the right metric weighting.
export function pullback(taskMap: TaskMap, q: Float64Array, qDot: Float64Array, child: Spec): Spec {
    const J = taskMap.jacobian(q);
    const Jt = Mat.transpose(J);
    const M = Mat.multiply(Jt, Mat.multiply(child.M, J));
    const JdotQdot = taskMap.jacobianDotTimesQDot(q, qDot);
    const MJdotQdot = Mat.matVec(child.M, JdotQdot);
    const f = Mat.matVec(Jt, add(child.f, MJdotQdot));
    return {M, f};
}

// Combines fabrics already expressed in the same space (typically config
// space, after each has been pulled back) by summing metrics and forcing.
export function sum(specs: Spec[]): Spec {
    console.assert(specs.length > 0, "sum: need at least one spec");
    let M = specs[0].M;
    let f = specs[0].f;
    for (let i = 1; i < specs.length; i++) {
        M = Mat.add(M, specs[i].M);
        f = add(f, specs[i].f);
    }
    return {M, f};
}

// Converts an acceleration-space policy (e.g. a damped attractor -- not
// necessarily conservative, not necessarily path-consistent) into natural
// form under metric M, so it can be pulled back and summed alongside pure
// geometries through the same algebra. f = -M*policy is exactly what makes
// qDotDot = -M^-1 f recover `policy` when this spec is solved alone.
export function energize(M: Mat, policy: Float64Array): Spec {
    return {M, f: scale(Mat.matVec(M, policy), -1)};
}

// Resolves a spec into an acceleration: qDotDot = -M^-1 f.
export function geometricAcceleration(spec: Spec): Float64Array {
    return Mat.solve(spec.M, scale(spec.f, -1));
}
