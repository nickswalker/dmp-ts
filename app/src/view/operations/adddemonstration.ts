import Trajectory from "../trajectory";
import InteractiveCurveRenderer from "../renderer/dmprenderer";
import {Operation} from "./operation";

export default class AddDemonstration implements Operation {
    trajectory: Trajectory;

    constructor(trajectory: Trajectory) {
        this.trajectory = trajectory;
    }

    apply(renderer: InteractiveCurveRenderer) {
        renderer.addDemonstration(this.trajectory);
    }
}
