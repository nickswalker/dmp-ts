import {MotionPolicy} from "./motionPolicy";
import {add, scale} from "./vector";

export interface State {
    q: Float64Array;
    qDot: Float64Array;
}

// Fixed-step semi-implicit (symplectic) Euler integration, in the spirit of
// the old `takePlanningStep` in src/dmp/planning.ts: the velocity is updated
// from the policy's commanded acceleration first, and the *new* velocity is
// then used to advance position. This is dimension-generic -- q/qDot can be
// any length, driven entirely by `policy.dim`.
export function step(policy: MotionPolicy, state: State, dt: number): State {
    const qDotDot = policy.step(state.q, state.qDot);
    const qDot = add(state.qDot, scale(qDotDot, dt));
    const q = add(state.q, scale(qDot, dt));
    return {q, qDot};
}

// Runs `policy` forward from (q0, qDot0) for `steps` fixed steps of size
// `dt`, returning the sequence of positions visited (including the starting
// position). This is the "rollout" the renderer draws to show what the
// current MotionPolicy would actually do.
export function rollout(policy: MotionPolicy, q0: Float64Array, qDot0: Float64Array, dt: number, steps: number): Float64Array[] {
    let state: State = {q: q0.slice(), qDot: qDot0.slice()};
    const path: Float64Array[] = [state.q];
    for (let i = 0; i < steps; i++) {
        state = step(policy, state, dt);
        path.push(state.q);
    }
    return path;
}
