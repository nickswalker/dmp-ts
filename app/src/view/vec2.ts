// Screen-space 2D vector for the rendering/UI layer only. This is
// deliberately separate from the engine's dimension-generic Float64Array
// state (see engine/vector.ts) -- the view layer is inherently 2D (mouse
// coordinates, canvas pixels), the engine is not. Ported from the old
// src/models/vec2.ts; the `mult(Mat2x2)` method was dropped since nothing
// in the ported shell used it and Mat2x2 belonged to the retired engine.
export default class Vec2 {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    static zero() {
        return new Vec2(0, 0);
    }

    sub(other: Vec2): Vec2 {
        return new Vec2(this.x - other.x, this.y - other.y);
    }

    add(other: Vec2): Vec2 {
        return new Vec2(this.x + other.x, this.y + other.y);
    }

    dot(other: Vec2): number {
        return this.x * other.x + this.y * other.y;
    }

    copy(): Vec2 {
        return new Vec2(this.x, this.y);
    }

    scale(factor: number): Vec2 {
        return new Vec2(this.x * factor, this.y * factor);
    }

    norm(): Vec2 {
        const l = this.length();
        return new Vec2(this.x / l, this.y / l);
    }

    length(): number {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    angle(): number {
        return Math.atan2(this.y, this.x);
    }

    // Bridges to/from the engine's dimension-generic representation.
    toFloat64Array(): Float64Array {
        return Float64Array.from([this.x, this.y]);
    }

    static fromFloat64Array(v: Float64Array): Vec2 {
        return new Vec2(v[0], v[1]);
    }

    eq(other: Vec2): boolean {
        return this.x === other.x && this.y === other.y;
    }
}

export function vecMax(first: Vec2, second: Vec2): Vec2 {
    return new Vec2(Math.max(first.x, second.x), Math.max(first.y, second.y));
}

export function vecMin(first: Vec2, second: Vec2): Vec2 {
    return new Vec2(Math.min(first.x, second.x), Math.min(first.y, second.y));
}
