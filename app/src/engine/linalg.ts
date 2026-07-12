// Small dense linear algebra for the fabric core. Deliberately generic over
// size -- nothing here assumes 2D. Matrices are row-major Float64Array
// buffers; this is the only representation the engine layer uses for M and
// J, so fabric.ts never has to special-case dimension.

export class Mat {
    readonly rows: number;
    readonly cols: number;
    readonly data: Float64Array;

    constructor(rows: number, cols: number, data?: Float64Array) {
        this.rows = rows;
        this.cols = cols;
        this.data = data ?? new Float64Array(rows * cols);
    }

    static zeros(rows: number, cols: number): Mat {
        return new Mat(rows, cols);
    }

    static identity(n: number): Mat {
        const m = new Mat(n, n);
        for (let i = 0; i < n; i++) {
            m.set(i, i, 1);
        }
        return m;
    }

    // Builds a matrix from an outer product row * col: (rows x 1) * (1 x cols).
    static outer(a: Float64Array, b: Float64Array): Mat {
        const m = new Mat(a.length, b.length);
        for (let i = 0; i < a.length; i++) {
            for (let j = 0; j < b.length; j++) {
                m.set(i, j, a[i] * b[j]);
            }
        }
        return m;
    }

    get(i: number, j: number): number {
        return this.data[i * this.cols + j];
    }

    set(i: number, j: number, v: number): void {
        this.data[i * this.cols + j] = v;
    }

    static transpose(a: Mat): Mat {
        const out = new Mat(a.cols, a.rows);
        for (let i = 0; i < a.rows; i++) {
            for (let j = 0; j < a.cols; j++) {
                out.set(j, i, a.get(i, j));
            }
        }
        return out;
    }

    static multiply(a: Mat, b: Mat): Mat {
        console.assert(a.cols === b.rows, "Mat.multiply: inner dimensions must match");
        const out = new Mat(a.rows, b.cols);
        for (let i = 0; i < a.rows; i++) {
            for (let k = 0; k < a.cols; k++) {
                const aik = a.get(i, k);
                if (aik === 0) {
                    continue;
                }
                for (let j = 0; j < b.cols; j++) {
                    out.set(i, j, out.get(i, j) + aik * b.get(k, j));
                }
            }
        }
        return out;
    }

    static matVec(a: Mat, v: Float64Array): Float64Array {
        console.assert(a.cols === v.length, "Mat.matVec: dimensions must match");
        const out = new Float64Array(a.rows);
        for (let i = 0; i < a.rows; i++) {
            let sum = 0;
            for (let j = 0; j < a.cols; j++) {
                sum += a.get(i, j) * v[j];
            }
            out[i] = sum;
        }
        return out;
    }

    static add(a: Mat, b: Mat): Mat {
        console.assert(a.rows === b.rows && a.cols === b.cols, "Mat.add: dimensions must match");
        const out = new Mat(a.rows, a.cols);
        for (let i = 0; i < a.data.length; i++) {
            out.data[i] = a.data[i] + b.data[i];
        }
        return out;
    }

    static scale(a: Mat, s: number): Mat {
        const out = new Mat(a.rows, a.cols);
        for (let i = 0; i < a.data.length; i++) {
            out.data[i] = a.data[i] * s;
        }
        return out;
    }

    // Solves the square system A x = b via Gaussian elimination with partial
    // pivoting. Used to invert the fabric metric (M qDotDot = -f) without
    // ever forming M^-1 explicitly.
    static solve(a: Mat, b: Float64Array): Float64Array {
        console.assert(a.rows === a.cols, "Mat.solve: matrix must be square");
        console.assert(a.rows === b.length, "Mat.solve: dimensions must match");
        const n = a.rows;
        // Augmented matrix [A | b], worked on in place.
        const aug: number[][] = [];
        for (let i = 0; i < n; i++) {
            const row = new Array(n + 1);
            for (let j = 0; j < n; j++) {
                row[j] = a.get(i, j);
            }
            row[n] = b[i];
            aug.push(row);
        }

        for (let col = 0; col < n; col++) {
            let pivotRow = col;
            let pivotMag = Math.abs(aug[col][col]);
            for (let r = col + 1; r < n; r++) {
                const mag = Math.abs(aug[r][col]);
                if (mag > pivotMag) {
                    pivotMag = mag;
                    pivotRow = r;
                }
            }
            console.assert(pivotMag > 1e-12, "Mat.solve: matrix is singular");
            if (pivotRow !== col) {
                const tmp = aug[col];
                aug[col] = aug[pivotRow];
                aug[pivotRow] = tmp;
            }
            const pivot = aug[col][col];
            for (let r = 0; r < n; r++) {
                if (r === col) {
                    continue;
                }
                const factor = aug[r][col] / pivot;
                if (factor === 0) {
                    continue;
                }
                for (let c = col; c <= n; c++) {
                    aug[r][c] -= factor * aug[col][c];
                }
            }
        }

        const x = new Float64Array(n);
        for (let i = 0; i < n; i++) {
            x[i] = aug[i][n] / aug[i][i];
        }
        return x;
    }
}

