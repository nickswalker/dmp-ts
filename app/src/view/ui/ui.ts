import Vec2 from "../vec2";
import Trajectory from "../trajectory";
import {VectorFieldOverlay} from "./vector_field_overlay";
import {Operation} from "../operations/operation";
import CursorOverlay from "./cursor/cursor_overlay";
import {UICommand} from "./panes/controlspane";
import AddDemonstration from "../operations/adddemonstration";
import AddObstacle from "../operations/addobstacle";
import Obstacle from "../obstacle";
import InteractiveCurveRenderer from "../renderer/dmprenderer";
import ToolsPane from "./panes/toolspane";
import KeyboardUI, {KeyboardShortcut} from "./keyboard";
import Modal from "./panes/modal";
import KeyboardShortcutOverlay from "./help_overlay";
import ControlsPane from "./panes/controlspane";
import {Tool} from "./tools";

// Screen-space radius given to a newly placed obstacle.
const OBSTACLE_RADIUS = 60;

export interface UICommandable {
    applyCommand(command: UICommand): void;
}

export class DMPUI implements UICommandable {
    toolsPane: ToolsPane;
    controlsPane: ControlsPane;
    private _renderer: InteractiveCurveRenderer | null = null;
    private _size: Vec2 = Vec2.zero();
    private lastMouseCoord: Vec2 | null = null;
    private mouseDownCoord: Vec2 | null = null;
    private mouseDownStamp: number | null = null;
    private mouseInterval: ReturnType<typeof setInterval> | 0 = 0;

    private keyboardShortcutOverlay: Modal;
    private keyboardManager: KeyboardUI;

    private cursorOverlay: CursorOverlay;
    private vectorFieldOverlay: VectorFieldOverlay;

    private currentTrajectory: Trajectory | null = null;

    constructor(container: HTMLElement, toolsContainer: HTMLElement, optionsContainer: HTMLElement) {
        this.toolsPane = new ToolsPane(toolsContainer);
        this.controlsPane = new ControlsPane(optionsContainer);
        this.controlsPane.controlled = this;
        this.keyboardShortcutOverlay = new KeyboardShortcutOverlay();
        this.keyboardManager = new KeyboardUI();
        this.keyboardManager.keyboardDelegate = this;
        container.addEventListener("mousedown", this.mouseDown.bind(this));
        container.addEventListener("mouseup", this.mouseUp.bind(this));
        container.addEventListener("mousemove", this.mouseMove.bind(this));
        document.addEventListener("mouseout", this.mouseOut.bind(this));
        this.cursorOverlay = new CursorOverlay(container);
        this.vectorFieldOverlay = new VectorFieldOverlay(container);
    }

    set renderer(renderer: InteractiveCurveRenderer) {
        this._renderer = renderer;
    }

    set size(size: Vec2) {
        this.cursorOverlay.setSize(size.x, size.y);
        this.vectorFieldOverlay.setSize(size.x, size.y);
        this._size = size;
    }

    get size(): Vec2 {
        return this._size;
    }

    didPressShortcut(shortcut: KeyboardShortcut) {
        switch (shortcut) {
            case KeyboardShortcut.S:
                if (this.keyboardManager.controlDown) {
                    this._renderer?.save();
                } else {
                    this.keyboardManager.acceptingNewKeys = false;
                }
                return;
            case KeyboardShortcut.Up:
                this.toolsPane.toolParameters.increasePrimary(this.toolsPane.currentTool);
                return;
            case KeyboardShortcut.Down:
                this.toolsPane.toolParameters.decreasePrimary(this.toolsPane.currentTool);
                return;
            case KeyboardShortcut.Right:
                this.toolsPane.toolParameters.increaseSecondary(this.toolsPane.currentTool);
                return;
            case KeyboardShortcut.Left:
                this.toolsPane.toolParameters.decreaseSecondary(this.toolsPane.currentTool);
                return;
            case KeyboardShortcut.R:
                if (confirm("Clear the composition?")) {
                    this._renderer?.reset();
                }
                return;
            case KeyboardShortcut.F:
                this.vectorFieldOverlay.toggleVisibility();
                return;
            case KeyboardShortcut.Q:
                this.vectorFieldOverlay.decreaseResolution();
                return;
            case KeyboardShortcut.W:
                this.vectorFieldOverlay.increaseResolution();
                return;
            case KeyboardShortcut.QuestionMark:
                if (this.keyboardManager.shiftDown) {
                    this.keyboardShortcutOverlay.show();
                }
                return;
        }
    }

    applyCommand(command: UICommand) {
        switch (command) {
            case UICommand.Reset: {
                if (confirm("Clear the composition?")) {
                    this._renderer?.reset();
                }
                return;
            }
            case UICommand.Save: {
                this._renderer?.save();
                return;
            }
            case UICommand.ShowField: {
                this.vectorFieldOverlay.toggleVisibility();
                return;
            }
            case UICommand.ShowHelp: {
                return;
            }
            case UICommand.ShowKeyboardShortcutOverlay: {
                this.keyboardShortcutOverlay.show();
                return;
            }
        }
    }

    private mouseDown(e: MouseEvent) {
        const x = e.offsetX;
        const y = e.offsetY;
        this.mouseDownCoord = new Vec2(x, y);
        this.mouseDownStamp = Date.now();
        switch (this.toolsPane.currentTool) {
            case Tool.Demonstrate:
                this.currentTrajectory = new Trajectory([], []);
        }
        this.mouseInterval = setInterval(this.mouseHeldHandler.bind(this), 10);
    }

    private mouseUp(_e: MouseEvent) {
        let operation: Operation | undefined;
        switch (this.toolsPane.currentTool) {
            case Tool.Demonstrate:
                if (this.currentTrajectory !== null) {
                    operation = new AddDemonstration(this.currentTrajectory);
                }
                break;
            case Tool.AddObstacle:
                if (this.mouseDownCoord !== null) {
                    operation = new AddObstacle(new Obstacle(this.mouseDownCoord, OBSTACLE_RADIUS));
                }
                break;
        }
        this.lastMouseCoord = null;
        this.mouseDownCoord = null;
        this.mouseDownStamp = null;
        clearInterval(this.mouseInterval);
        this.mouseInterval = 0;
        this.currentTrajectory = null;
        if (operation !== undefined) {
            this._renderer?.applyOperations([operation]);
            this.vectorFieldOverlay.vectorField = this._renderer!.vectorField();
        }
    }

    private mouseMove(e: MouseEvent) {
        this.lastMouseCoord = new Vec2(e.offsetX, e.offsetY);
    }

    private mouseOut(_e: MouseEvent) {
        this.mouseDownCoord = null;
        this.lastMouseCoord = null;
        this.mouseDownStamp = null;
        this.currentTrajectory = null;
    }

    private mouseHeldHandler() {
        switch (this.toolsPane.currentTool) {
            case Tool.Demonstrate:
                if (this.mouseDownCoord !== null && this.lastMouseCoord !== null && this.mouseDownStamp !== null) {
                    this.currentTrajectory?.append(this.lastMouseCoord, Date.now() - this.mouseDownStamp);
                }
        }
    }
}
