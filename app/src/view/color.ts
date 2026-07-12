// Ported as-is from src/models/color.ts (view-layer concern, no engine
// dependency).
export default class Color {
    readonly r: number;
    readonly g: number;
    readonly b: number;
    readonly a: number;

    constructor(r: number, g: number, b: number, a: number = 1.0) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }

    static withHex(hex: string): Color | null {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            const r = parseInt(result[1], 16);
            const g = parseInt(result[2], 16);
            const b = parseInt(result[3], 16);

            return new Color(r, g, b);
        }
        return null;
    }

    toRGBAString(): string {
        return "rgba(" + this.r + ", " + this.g + ", " + this.b + "," + this.a + ")";
    }

    toHexString(): string {
        function componentToHex(c: number) {
            const hex = c.toString(16);
            return hex.length === 1 ? "0" + hex : hex;
        }

        return "#" + componentToHex(this.r) + componentToHex(this.g) + componentToHex(this.b);
    }

    withAlpha(alpha: number): Color {
        return new Color(this.r, this.g, this.b, alpha);
    }
}

export const black = new Color(0, 0, 0);
export const white = new Color(255, 255, 255);
export const cyan = new Color(0, 200, 220);
export const red = new Color(220, 60, 60);
