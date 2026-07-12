export enum Tool {
    Demonstrate = 0,
    AddObstacle = 1,
    Query = 2,
}

// Ported from src/ui/tools.ts, simplified. The old ToolParameters
// implementation kept per-tool primary/secondary "guides" (min/max/step)
// that were never actually populated (`primaryKeys`/`secondaryKeys`/`guides`
// were always empty objects), so increasePrimary/decreasePrimary etc. threw
// at runtime the moment they were invoked (e.g. via the Up/Down keyboard
// shortcuts or the scroll wheel). No tool in Phase 0 has adjustable
// parameters, so this keeps the class's shape (used by ToolsPane/DMPUI) but
// makes those calls safe no-ops instead of latent crashes.
export class ToolParameters {
    private parameters: { [key: number]: { [key: string]: number } } = {};
    onchange: () => void;

    constructor(onchange: () => void) {
        this.onchange = onchange;
    }

    forTool(tool: Tool) {
        return this.parameters[tool] ?? {};
    }

    increasePrimary(_tool: Tool) {
        this.onchange();
    }

    decreasePrimary(_tool: Tool) {
        this.onchange();
    }

    increaseSecondary(_tool: Tool) {
        this.onchange();
    }

    decreaseSecondary(_tool: Tool) {
        this.onchange();
    }
}
