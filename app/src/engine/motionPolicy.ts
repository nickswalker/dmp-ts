// The central seam between the "brain" (DMP, fabric, ...) and everything
// else (UI, renderer, integrator). Neither the renderer nor the UI knows or
// cares which kind of policy it is driving -- they only ever call `step`.
//
// `step` is a pure function of the current config-space position and
// velocity: given q and qDot, it returns the commanded acceleration qDotDot.
// Everything else a concrete policy needs (goal, gains, learned forcing
// terms, obstacle list, ...) is the implementation's own business and is
// supplied through its constructor/setters, not through this interface --
// that's what keeps the interface stable across very different "brains".
//
// A policy is generic over dimension `n`; `dim` records what it expects so
// callers (e.g. the integrator) can allocate state without hardcoding 2D.
export interface MotionPolicy {
    readonly dim: number;

    step(q: Float64Array, qDot: Float64Array): Float64Array;
}
