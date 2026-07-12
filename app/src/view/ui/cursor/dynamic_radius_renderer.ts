import {default as Vec2, vecMax, vecMin} from "../../vec2";
import {CircleRenderer, CrossRenderer, CursorRenderer} from "./cursor_renderer";
import {circle} from "../../drawing_utilities";

// Ported as-is (not currently wired to any tool -- the old code only ever
// registered CrossRenderer for the Demonstrate tool -- but kept for
// fidelity since it's a self-contained CursorRenderer implementation).
export default class DynamicRadiusRenderer implements CursorRenderer {
    private crossRenderer: CrossRenderer;
    private circleRenderer: CircleRenderer;

    constructor() {
        this.crossRenderer = new CrossRenderer();
        this.circleRenderer = new CircleRenderer();
    }

    drawAtRest(ctx: CanvasRenderingContext2D, position: Vec2): [Vec2, Vec2] {
        return this.crossRenderer.drawAtRest(ctx, position);
    }

    drawActive(ctx: CanvasRenderingContext2D, mouseDown: Vec2, cursor: Vec2): [Vec2, Vec2] {
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.8)";
        ctx.beginPath();
        ctx.moveTo(mouseDown.x, mouseDown.y);
        ctx.lineTo(cursor.x, cursor.y);
        ctx.closePath();
        ctx.stroke();

        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.beginPath();
        ctx.moveTo(mouseDown.x, mouseDown.y);
        ctx.lineTo(cursor.x, cursor.y);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = "rgba(0,0,0,0.8)";
        circle(ctx, mouseDown, 4);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.8)";
        circle(ctx, mouseDown, 2);
        ctx.fill();

        const [crossMin, crossSize] = this.crossRenderer.drawAtRest(ctx, cursor);
        this.circleRenderer.radius = mouseDown.sub(cursor).length();
        const [circleMin, circleSize] = this.circleRenderer.drawAtRest(ctx, mouseDown);

        const min = vecMin(crossMin, circleMin);
        const max = vecMax(crossMin.add(crossSize), circleMin.add(circleSize));
        return [min, max.sub(min)];
    }
}
