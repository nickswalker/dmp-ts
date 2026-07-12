import Trajectory from "../trajectory";
import Obstacle from "../obstacle";
import Vec2 from "../vec2";
import VectorField from "../vectorfield";
import {black, cyan, white} from "../color";
import {Operation} from "../operations/operation";
import {MotionPolicy} from "../../engine/motionPolicy";
import {PointAttractorPolicy} from "../../engine/pointAttractorPolicy";
import {rollout as engineRollout} from "../../engine/integrator";
import {zeros} from "../../engine/vector";

export interface DMPRenderer {
    applyOperations(operations: Operation[]): void;

    save(): void;

    reset(): void;
}

// How long/fine a rollout to draw for each demonstration. This is a Phase 0
// placeholder policy, so these are just reasonable constants -- nothing here
// is learned or tuned.
const ROLLOUT_DT = 1 / 60;
const ROLLOUT_STEPS = 240; // 4 seconds

// Adapts whatever MotionPolicy is currently active into the view layer's
// VectorField interface, for the "show tool force field" overlay. This is
// the same seam the rollout uses (policy.step(q, qDot)) -- the overlay has
// no idea it's looking at a point attractor rather than a DMP or a fabric.
// Field vectors are visually clamped since raw accelerations from a stiff
// attractor are far too large to draw directly.
class PolicyVectorField implements VectorField {
    constructor(private policy: MotionPolicy, private maxDisplayLength: number = 40) {
    }

    atPoint(point: Vec2): Vec2 {
        const q = point.toFloat64Array();
        const qDot = zeros(this.policy.dim);
        const acc = Vec2.fromFloat64Array(this.policy.step(q, qDot));
        const len = acc.length();
        if (!(len > 1e-6)) {
            return Vec2.zero();
        }
        const displayLength = Math.min(len, this.maxDisplayLength);
        return acc.scale(displayLength / len);
    }
}

// Runs the placeholder MotionPolicy from a demonstration's start point to
// its end point and returns the resulting screen-space path. This is the
// whole point of Phase 0: prove that a policy driven purely through
// `MotionPolicy.step(q, qDot)` and a generic integrator can produce a
// rollout that the (otherwise unmodified) renderer can draw.
function rolloutForDemonstration(demonstration: Trajectory): { path: Trajectory; policy: MotionPolicy } | null {
    if (demonstration.points.length < 2) {
        return null;
    }
    const start = demonstration.points[0];
    const goal = demonstration.points[demonstration.points.length - 1];
    const policy = new PointAttractorPolicy(goal.toFloat64Array());
    const q0 = start.toFloat64Array();
    const qDot0 = zeros(policy.dim);

    const states = engineRollout(policy, q0, qDot0, ROLLOUT_DT, ROLLOUT_STEPS);
    const points = states.map(Vec2.fromFloat64Array);
    const stamps = states.map((_, i) => i * ROLLOUT_DT * 1000);

    return {path: new Trajectory(points, stamps), policy};
}

export default class InteractiveCurveRenderer implements DMPRenderer {
    renderCanvas: HTMLCanvasElement;
    displayCanvas: HTMLCanvasElement;
    obstacles: Obstacle[] = [];
    demonstrations: Trajectory[] = [];
    rollouts: Trajectory[] = [];

    // The MotionPolicy behind the most recently added demonstration. Exposed
    // so the UI can drive the vector field overlay through the same seam.
    currentPolicy: MotionPolicy | null = null;

    private dirty: boolean = true;

    constructor(container: HTMLElement) {
        this.displayCanvas = document.createElement("canvas");
        this.displayCanvas.className = "dmp-render-layer";
        container.insertBefore(this.displayCanvas, container.firstChild);
        this.renderCanvas = document.createElement("canvas");
        this.render();
        window.requestAnimationFrame(this.draw.bind(this));
    }

    setSize(width: number, height: number) {
        this.displayCanvas.width = width;
        this.displayCanvas.height = height;
        this.renderCanvas.width = width;
        this.renderCanvas.height = height;
        this.dirty = true;
    }

    addDemonstration(trajectory: Trajectory) {
        this.demonstrations.push(trajectory);
        const result = rolloutForDemonstration(trajectory);
        if (result !== null) {
            this.rollouts.push(result.path);
            this.currentPolicy = result.policy;
        }
        this.dirty = true;
    }

    // Vector field visualization of whatever policy currently drives the
    // rollout. Falls back to an all-zero field before any demonstration has
    // been drawn.
    vectorField(): VectorField {
        if (this.currentPolicy === null) {
            return {atPoint: () => Vec2.zero()};
        }
        return new PolicyVectorField(this.currentPolicy);
    }

    render() {
        const ctx = this.renderCanvas.getContext("2d")!;
        ctx.fillStyle = black.toHexString();
        ctx.fillRect(0, 0, this.renderCanvas.width, this.renderCanvas.height);

        // Raw mouse-drag demonstrations, dim.
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = white.withAlpha(0.35).toRGBAString();
        for (let i = 0; i < this.demonstrations.length; i++) {
            ctx.stroke(this.demonstrations[i].getPath());
        }

        // Rollouts produced by the MotionPolicy, bright, drawn on top.
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = cyan.toRGBAString();
        for (let i = 0; i < this.rollouts.length; i++) {
            ctx.stroke(this.rollouts[i].getPath());
        }
    }

    draw() {
        if (this.dirty) {
            this.render();
            this.dirty = false;
        }
        const ctx = this.displayCanvas.getContext("2d")!;
        ctx.drawImage(this.renderCanvas, 0, 0);
        window.requestAnimationFrame(this.draw.bind(this));
    }

    reset() {
        this.demonstrations = [];
        this.rollouts = [];
        this.obstacles = [];
        this.currentPolicy = null;
        this.dirty = true;
    }

    applyOperations(operations: Operation[]) {
        for (let i = 0; i < operations.length; i++) {
            operations[i].apply(this);
        }
        this.dirty = true;
    }

    save() {
        const newWindow = window.open("about:blank", "DMP Image");
        newWindow?.document.write("<img src='" + this.renderCanvas.toDataURL("image/png") + "' alt='from canvas'/>");
    }
}
