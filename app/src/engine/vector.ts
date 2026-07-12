// Dimension-generic vector helpers for the engine layer.
//
// Config-space state (q, qDot, qDotDot, ...) is represented as a plain
// Float64Array of length n. There is no fixed-dimension Vec2/Vec3 type here
// on purpose -- the engine must work for an arbitrary n-link arm later. The
// 2D-only `Vec2` used by the renderer/UI lives in `view/vec2.ts` and is a
// completely separate type; conversions between the two happen only at the
// boundary (see `view/renderer/dmprenderer.ts`).
//
// Kept intentionally small: just what Phase 0's integrator and point
// attractor policy need. Expect this to grow once real fabric/DMP math
// lands.

export function zeros(n: number): Float64Array {
    return new Float64Array(n);
}

export function add(a: Float64Array, b: Float64Array): Float64Array {
    const out = new Float64Array(a.length);
    for (let i = 0; i < a.length; i++) {
        out[i] = a[i] + b[i];
    }
    return out;
}

export function sub(a: Float64Array, b: Float64Array): Float64Array {
    const out = new Float64Array(a.length);
    for (let i = 0; i < a.length; i++) {
        out[i] = a[i] - b[i];
    }
    return out;
}

export function scale(a: Float64Array, s: number): Float64Array {
    const out = new Float64Array(a.length);
    for (let i = 0; i < a.length; i++) {
        out[i] = a[i] * s;
    }
    return out;
}

export function dot(a: Float64Array, b: Float64Array): number {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        sum += a[i] * b[i];
    }
    return sum;
}

export function norm(a: Float64Array): number {
    return Math.sqrt(dot(a, a));
}
