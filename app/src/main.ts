import InteractiveCurveRenderer from "./view/renderer/dmprenderer";
import Vec2 from "./view/vec2";
import {DMPUI} from "./view/ui/ui";

addEventListener("DOMContentLoaded", () => {
    const workspace = document.getElementById("workspace")!;
    const toolsPane = document.getElementById("tools")!;
    const optionsPane = document.getElementById("options")!;
    const ui = new DMPUI(workspace, toolsPane, optionsPane);
    const renderer = new InteractiveCurveRenderer(workspace);
    ui.renderer = renderer;
    renderer.setSize(window.innerWidth, window.innerHeight);
    ui.size = new Vec2(window.innerWidth, window.innerHeight);

    window.onresize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        ui.size = new Vec2(window.innerWidth, window.innerHeight);
    };
});
