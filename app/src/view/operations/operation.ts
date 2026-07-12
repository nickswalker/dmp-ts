import InteractiveCurveRenderer from "../renderer/dmprenderer";

export interface Operation {
    apply(renderer: InteractiveCurveRenderer): void;
}
