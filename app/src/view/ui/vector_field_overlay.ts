import Vec2 from "../vec2";
import VectorField from "../vectorfield";

// Ported from src/ui/vector_field_overlay.ts. Shows whatever VectorField is
// handed to it -- in Phase 0 that's `InteractiveCurveRenderer.vectorField()`,
// which reads the current MotionPolicy through the same `step` seam the
// rollout uses. The overlay itself has no idea what kind of policy it's
// looking at.
export class VectorFieldOverlay {
    private renderer: VectorFieldRenderer;

    constructor(container: HTMLElement) {
        this.renderer = new VectorFieldRenderer(container);
    }

    setSize(width: number, height: number) {
        this.renderer.setSize(width, height);
    }

    set vectorField(value: VectorField) {
        this.renderer.vectorField = value;
    }

    toggleVisibility() {
        this.renderer.toggleVisibility();
    }

    increaseResolution() {
        this.renderer.spacing = Math.min(80, this.renderer.spacing + 2);
    }

    decreaseResolution() {
        this.renderer.spacing = Math.max(5, this.renderer.spacing - 2);
    }
}

class VectorFieldRenderer {
    private overlayCanvas: HTMLCanvasElement;
    private overlayContext: CanvasRenderingContext2D;
    private _spacing: number = 40;
    private visible: boolean = false;
    private _vectorField: VectorField | null = null;
    private dirty: boolean = true;
    private readonly arrowWidth = 20;
    private readonly arrowHeight = 12;
    private readonly arrow = this.generateArrowPath();

    constructor(container: HTMLElement) {
        this.overlayCanvas = document.createElement("canvas");
        this.overlayCanvas.className = "dmp-vector-field-overlay";
        this.overlayContext = this.overlayCanvas.getContext("2d")!;
        container.appendChild(this.overlayCanvas);
        this.drawOverlay();
    }

    set vectorField(value: VectorField) {
        this._vectorField = value;
        this.dirty = true;
    }

    set spacing(value: number) {
        this._spacing = value;
        this.dirty = true;
    }

    get spacing(): number {
        return this._spacing;
    }

    private drawOverlay() {
        if (!this.visible) {
            requestAnimationFrame(this.drawOverlay.bind(this));
            return;
        }

        if (!this.dirty) {
            requestAnimationFrame(this.drawOverlay.bind(this));
            return;
        }

        const ctx = this.overlayContext;
        const halfWidth = this.arrowWidth / 2;
        const halfHeight = this.arrowHeight / 2;
        ctx.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);
        if (this._vectorField === null) {
            this.dirty = false;
            requestAnimationFrame(this.drawOverlay.bind(this));
            return;
        }

        ctx.fillStyle = "rgba(0,0,0, 0.8)";
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        for (let x = 0; x < this.overlayCanvas.width; x += this._spacing) {
            for (let y = 0; y < this.overlayCanvas.height; y += this._spacing) {
                const dir = this._vectorField.atPoint(new Vec2(x, y));
                const angle = dir.angle();
                const size = dir.length() / this.arrowHeight;
                if (size > 0.1) {
                    ctx.translate(x - halfWidth, y - halfHeight);
                    ctx.scale(size, size);
                    ctx.rotate(angle);

                    ctx.stroke(this.arrow);
                    ctx.fill(this.arrow);

                    ctx.scale(1 / size, 1 / size);
                    ctx.rotate(-angle);
                    ctx.translate(-x + halfWidth, -y + halfHeight);
                }
            }
        }
        this.dirty = false;
        requestAnimationFrame(this.drawOverlay.bind(this));
    }

    private generateArrowPath() {
        const path = new Path2D();
        path.moveTo(0, 2);
        path.lineTo(2, 2);
        path.lineTo(12, 2);
        path.lineTo(12, 6);
        path.lineTo(20, 3);
        path.lineTo(12, 0);
        path.lineTo(12, 4);
        path.lineTo(0, 4);
        path.closePath();
        return path;
    }

    setSize(width: number, height: number) {
        this.overlayCanvas.width = width;
        this.overlayCanvas.height = height;
        this.dirty = true;
    }

    toggleVisibility() {
        if (this.visible) {
            this.visible = false;
            this.overlayCanvas.style.visibility = "hidden";
        } else {
            this.visible = true;
            this.overlayCanvas.style.visibility = "visible";
            this.dirty = true;
        }
    }
}
