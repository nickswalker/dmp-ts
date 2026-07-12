import {Tool, ToolParameters} from "../tools";

export default class ToolsPane {
    container: HTMLElement;
    toolToButtonMapping: { [key: number]: HTMLElement };
    private _currentTool: Tool;
    toolParameters: ToolParameters;

    constructor(container: HTMLElement) {
        this.container = container;
        const demonstrateTool = container.querySelector(".demonstrate-tool") as HTMLElement;
        const addObstacleTool = container.querySelector(".add-obstacle-tool") as HTMLElement;

        this.toolToButtonMapping = {};
        this.toolToButtonMapping[Tool.Demonstrate] = demonstrateTool;
        this.toolToButtonMapping[Tool.AddObstacle] = addObstacleTool;

        this.toolParameters = new ToolParameters(this.fireEvent.bind(this));

        // Set default tool
        this._currentTool = Tool.Demonstrate;
        this.toolToButtonMapping[this._currentTool.valueOf()].className += " active";
        for (const key in this.toolToButtonMapping) {
            this.toolToButtonMapping[key].onclick = this.toolClicked.bind(this);
        }
    }

    private toolClicked(event: MouseEvent) {
        for (const key in this.toolToButtonMapping) {
            const newClasses = this.toolToButtonMapping[key].className.replace(/(\s|^)active(\s|$)/, " ");
            this.toolToButtonMapping[key].className = newClasses;
        }
        const target = event.currentTarget;
        for (const key in this.toolToButtonMapping) {
            if (this.toolToButtonMapping[key] === target) {
                this._currentTool = parseInt(key) as Tool;
            }
        }

        this.toolToButtonMapping[this._currentTool.valueOf()].className += " active";
        this.fireEvent();
    }

    get currentTool(): Tool {
        return this._currentTool;
    }

    set currentTool(value: Tool) {
        this._currentTool = value;
        this.fireEvent();
    }

    private fireEvent() {
        const dict = {currentTool: this.currentTool, parameters: this.toolParameters.forTool(this.currentTool)};
        const event = new CustomEvent("toolchange", {detail: dict});
        document.dispatchEvent(event);
    }
}
