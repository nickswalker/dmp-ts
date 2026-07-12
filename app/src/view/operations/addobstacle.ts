import InteractiveCurveRenderer from "../renderer/dmprenderer";
import {Operation} from "./operation";

// Ported as a stub, matching the old src/operations/addobstacle.ts -- the
// "Add Obstacle" tool was never wired up to a working operation upstream
// either. Left out of scope for Phase 0 (see task: obstacles are not part
// of the placeholder policy loop yet).
export default class AddObstacle implements Operation {
    apply(_renderer: InteractiveCurveRenderer) {
        throw new Error("Method not implemented.");
    }
}
