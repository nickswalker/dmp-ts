import InteractiveCurveRenderer from "../renderer/dmprenderer";
import {Operation} from "./operation";
import Obstacle from "../obstacle";

export default class AddObstacle implements Operation {
    obstacle: Obstacle;

    constructor(obstacle: Obstacle) {
        this.obstacle = obstacle;
    }

    apply(renderer: InteractiveCurveRenderer) {
        renderer.addObstacle(this.obstacle);
    }
}
