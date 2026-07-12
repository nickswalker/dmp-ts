import {describe, expect, it} from "vitest";
import {Mat} from "./linalg";

describe("Mat", () => {
    it("transposes a rectangular matrix", () => {
        const a = new Mat(2, 3, Float64Array.of(1, 2, 3, 4, 5, 6));
        const at = Mat.transpose(a);
        expect(at.rows).toBe(3);
        expect(at.cols).toBe(2);
        expect(Array.from(at.data)).toEqual([1, 4, 2, 5, 3, 6]);
    });

    it("multiplies matrices", () => {
        const a = new Mat(2, 2, Float64Array.of(1, 2, 3, 4));
        const b = new Mat(2, 2, Float64Array.of(5, 6, 7, 8));
        const c = Mat.multiply(a, b);
        // [[1,2],[3,4]] * [[5,6],[7,8]] = [[19,22],[43,50]]
        expect(Array.from(c.data)).toEqual([19, 22, 43, 50]);
    });

    it("multiplies a matrix by a vector", () => {
        const a = new Mat(2, 3, Float64Array.of(1, 0, 2, -1, 3, 1));
        const v = Float64Array.of(2, 1, 4);
        const out = Mat.matVec(a, v);
        expect(Array.from(out)).toEqual([10, 5]);
    });

    it("solves a well-conditioned linear system", () => {
        // [[2, 1], [1, 3]] x = [8, 13] -> x = [11/5, 18/5]
        const a = new Mat(2, 2, Float64Array.of(2, 1, 1, 3));
        const b = Float64Array.of(8, 13);
        const x = Mat.solve(a, b);
        expect(x[0]).toBeCloseTo(11 / 5, 10);
        expect(x[1]).toBeCloseTo(18 / 5, 10);
    });

    it("solves a system that needs partial pivoting", () => {
        // Zero in the (0,0) position forces a row swap.
        const a = new Mat(2, 2, Float64Array.of(0, 1, 1, 1));
        const b = Float64Array.of(3, 5);
        const x = Mat.solve(a, b);
        expect(x[0]).toBeCloseTo(2, 10);
        expect(x[1]).toBeCloseTo(3, 10);
    });

    it("round-trips identity through solve", () => {
        const n = 4;
        const I = Mat.identity(n);
        const b = Float64Array.of(1, 2, 3, 4);
        const x = Mat.solve(I, b);
        expect(Array.from(x)).toEqual(Array.from(b));
    });
});
