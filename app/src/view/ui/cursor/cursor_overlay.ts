import Vec2 from "../../vec2";
import {CrossRenderer, CursorRenderer} from "./cursor_renderer";
import {Tool} from "../tools";

export default class CursorOverlay {
    private overlayCanvas: HTMLCanvasElement;
    private overlayContext: CanvasRenderingContext2D;
    private currentCursorRenderer: CursorRenderer;

    private lastMoveCoord: Vec2 | null = null;
    private mouseDownCoord: Vec2 | null = null;

    private prevDrawOrigin: Vec2 = new Vec2(-1, -1);
    private prevDrawSize: Vec2 = new Vec2(-1, -1);

    private currentTool: Tool = Tool.Demonstrate;

    private rendererForTool: { [key: number]: CursorRenderer };
    private defaultRenderer: CrossRenderer;

    constructor(container: HTMLElement) {
        this.overlayCanvas = document.createElement("canvas");
        this.overlayContext = this.overlayCanvas.getContext("2d")!;
        this.overlayCanvas.className = "cursor-overlay";
        container.appendChild(this.overlayCanvas);

        container.addEventListener("mousemove", this.mouseMove.bind(this));
        container.addEventListener("mousedown", this.mouseDown.bind(this));
        container.addEventListener("mouseup", this.mouseUp.bind(this));
        document.addEventListener("mouseout", this.mouseOut.bind(this));
        document.addEventListener("toolchange", this.toolChange.bind(this) as EventListener);

        this.defaultRenderer = new CrossRenderer();

        this.rendererForTool = {};
        this.rendererForTool[Tool.Demonstrate] = this.defaultRenderer;
        this.currentCursorRenderer = this.rendererForTool[this.currentTool];
        this.drawOverlay();
    }

    private toolChange(e: CustomEvent) {
        this.currentTool = e.detail.currentTool;
        this.currentCursorRenderer = this.rendererForTool[this.currentTool] ?? this.defaultRenderer;
    }

    private mouseDown(e: MouseEvent) {
        this.mouseDownCoord = new Vec2(e.offsetX, e.offsetY);
    }

    private mouseMove(e: MouseEvent) {
        this.lastMoveCoord = new Vec2(e.offsetX, e.offsetY);
    }

    private mouseUp(_e: MouseEvent) {
        this.mouseDownCoord = null;
    }

    private mouseOut(_e: MouseEvent) {
        this.lastMoveCoord = null;
        this.mouseDownCoord = null;
    }

    private drawOverlay() {
        const ctx = this.overlayContext;
        ctx.clearRect(this.prevDrawOrigin.x, this.prevDrawOrigin.y, this.prevDrawSize.x, this.prevDrawSize.y);

        if (this.lastMoveCoord === null) {
            requestAnimationFrame(this.drawOverlay.bind(this));
            return;
        }

        let minExtent: Vec2;
        let drawSize: Vec2;
        if (this.mouseDownCoord === null) {
            [minExtent, drawSize] = this.currentCursorRenderer.drawAtRest(ctx, this.lastMoveCoord);
        } else {
            [minExtent, drawSize] = this.currentCursorRenderer.drawActive(ctx, this.mouseDownCoord, this.lastMoveCoord);
        }

        this.prevDrawSize = drawSize;
        this.prevDrawOrigin = minExtent;

        requestAnimationFrame(this.drawOverlay.bind(this));
    }

    setSize(width: number, height: number) {
        this.overlayCanvas.width = width;
        this.overlayCanvas.height = height;
    }
}
