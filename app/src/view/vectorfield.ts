import Vec2 from "./vec2";

// Ported as-is from src/models/vectorfield.ts (trimmed to just the
// interface -- the old UniformVectorField/SinVectorField demo
// implementations aren't needed; see PolicyVectorField in
// renderer/dmprenderer.ts for the Phase 0 replacement, which visualizes
// whatever MotionPolicy is currently driving the rollout).
export default interface VectorField {
    atPoint(point: Vec2): Vec2;
}
