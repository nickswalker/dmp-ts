import {describe, expect, it} from "vitest";
import {Mat} from "./linalg";
import {energize, geometricAcceleration, pullback, Spec, sum} from "./fabric";
import {DistanceTaskMap, IdentityTaskMap} from "./taskMaps";
import {BarrierFabric} from "./barrierFabric";
import {add, dot, scale, sub} from "./vector";

describe("pullback", () => {
    it("is a no-op through the identity task map", () => {
        const taskMap = new IdentityTaskMap(2);
        const child: Spec = {M: new Mat(2, 2, Float64Array.of(2, 0, 0, 3)), f: Float64Array.of(5, -1)};
        const q = Float64Array.of(1, 2);
        const qDot = Float64Array.of(0.5, -0.5);

        const parent = pullback(taskMap, q, qDot, child);

        expect(Array.from(parent.M.data)).toEqual(Array.from(child.M.data));
        expect(Array.from(parent.f)).toEqual(Array.from(child.f));
    });

    it("matches a hand-computed pullback through a distance task map", () => {
        // center at the origin, q = (3, 4) -> r = 5, J = [3/5, 4/5].
        const taskMap = new DistanceTaskMap(Float64Array.of(0, 0));
        const q = Float64Array.of(3, 4);
        const qDot = Float64Array.of(1, 2);
        const child: Spec = {M: new Mat(1, 1, Float64Array.of(2)), f: Float64Array.of(7)};

        const parent = pullback(taskMap, q, qDot, child);

        // J-dot . qDot = |qDot|^2/r - (d.qDot)^2/r^3 = 5/5 - 121/125 = 4/125.
        const jDotQDot = 4 / 125;
        const innerForcing = 7 + 2 * jDotQDot; // f + M * (J-dot . qDot)
        const expectedM = [
            2 * (3 / 5) * (3 / 5), 2 * (3 / 5) * (4 / 5),
            2 * (4 / 5) * (3 / 5), 2 * (4 / 5) * (4 / 5),
        ];
        const expectedF = [(3 / 5) * innerForcing, (4 / 5) * innerForcing];

        for (let i = 0; i < 4; i++) {
            expect(parent.M.data[i]).toBeCloseTo(expectedM[i], 10);
        }
        expect(parent.f[0]).toBeCloseTo(expectedF[0], 10);
        expect(parent.f[1]).toBeCloseTo(expectedF[1], 10);
    });
});

describe("sum", () => {
    it("adds metrics and forcing elementwise", () => {
        const a: Spec = {M: new Mat(2, 2, Float64Array.of(1, 0, 0, 1)), f: Float64Array.of(1, 2)};
        const b: Spec = {M: new Mat(2, 2, Float64Array.of(3, 0, 0, 4)), f: Float64Array.of(-1, 5)};
        const total = sum([a, b]);
        expect(Array.from(total.M.data)).toEqual([4, 0, 0, 5]);
        expect(Array.from(total.f)).toEqual([0, 7]);
    });
});

describe("energize / geometricAcceleration", () => {
    it("recovers the original policy when solved alone", () => {
        const M = new Mat(2, 2, Float64Array.of(2, 0, 0, 3));
        const policy = Float64Array.of(4, -6);
        const spec = energize(M, policy);
        const accel = geometricAcceleration(spec);
        expect(accel[0]).toBeCloseTo(policy[0], 10);
        expect(accel[1]).toBeCloseTo(policy[1], 10);
    });
});

describe("BarrierFabric pure geometry", () => {
    // A single barrier fabric pulled back to 2D config space only "sees"
    // the radial direction -- its metric is rank 1 and not invertible on
    // its own (Mat.solve correctly rejects it). That's expected: fabrics
    // are meant to be summed before solving. Two obstacles whose gradients
    // are non-parallel at the test point give a full-rank sum, which is
    // also a more faithful exercise of the actual pullback+summation
    // pipeline FabricPolicy uses.
    const centers = [Float64Array.of(0, 0), Float64Array.of(0, 8)];
    const radius = 20;

    function pureGeometrySpec(q: Float64Array, qDot: Float64Array): Spec {
        const specs = centers.map((center) => {
            const taskMap = new DistanceTaskMap(center);
            const barrier = new BarrierFabric(radius);
            const x = taskMap.phi(q)[0];
            const xDot = Mat.matVec(taskMap.jacobian(q), qDot)[0];
            return pullback(taskMap, q, qDot, barrier.spec(x, xDot));
        });
        return sum(specs);
    }

    it("is exactly homogeneous of degree 2 in qDot (speed invariance)", () => {
        const q = Float64Array.of(4, 3);
        const qDot = Float64Array.of(1, -2);
        const base = geometricAcceleration(pureGeometrySpec(q, qDot));
        for (const s of [0.5, 2, 3]) {
            const scaled = geometricAcceleration(pureGeometrySpec(q, scale(qDot, s)));
            expect(scaled[0]).toBeCloseTo(s * s * base[0], 8);
            expect(scaled[1]).toBeCloseTo(s * s * base[1], 8);
        }
    });

    it("conserves the metric-weighted kinetic energy under integration", () => {
        let q: Float64Array = Float64Array.of(4, 3);
        let qDot: Float64Array = Float64Array.of(1, -2);
        const dt = 0.001;
        const steps = 500;

        const energyOf = (q: Float64Array, qDot: Float64Array) => {
            const M = pureGeometrySpec(q, Float64Array.of(0, 0)).M;
            return 0.5 * dot(qDot, Mat.matVec(M, qDot));
        };

        const e0 = energyOf(q, qDot);
        let maxDeviation = 0;
        for (let i = 0; i < steps; i++) {
            const qDotDot = geometricAcceleration(pureGeometrySpec(q, qDot));
            qDot = add(qDot, scale(qDotDot, dt));
            q = add(q, scale(qDot, dt));
            for (const center of centers) {
                expect(Math.sqrt(dot(sub(q, center), sub(q, center)))).toBeLessThan(radius);
            }
            maxDeviation = Math.max(maxDeviation, Math.abs(energyOf(q, qDot) - e0));
        }

        expect(maxDeviation / e0).toBeLessThan(1e-2);
    });
});
