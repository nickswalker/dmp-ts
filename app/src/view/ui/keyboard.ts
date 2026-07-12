// Ported as-is from src/ui/keyboard.ts (module import removed; TS 2.5's
// `///<reference>` triple-slash directive for toolspane.ts was unused dead
// weight and dropped).
export enum KeyboardShortcut {
    Plus,
    Minus,
    S,
    R,
    D,
    L,
    C,
    W,
    V,
    F,
    B,
    Q,
    QuestionMark,
    Up,
    Right,
    Down,
    Left,
}

const keyMapping: { [key: string]: KeyboardShortcut } = {
    "=": KeyboardShortcut.Plus,
    "-": KeyboardShortcut.Minus,
    "s": KeyboardShortcut.S,
    "r": KeyboardShortcut.R,
    "d": KeyboardShortcut.D,
    "l": KeyboardShortcut.L,
    "c": KeyboardShortcut.C,
    "q": KeyboardShortcut.Q,
    "w": KeyboardShortcut.W,
    "v": KeyboardShortcut.V,
    "f": KeyboardShortcut.F,
    "b": KeyboardShortcut.B,
    "?": KeyboardShortcut.QuestionMark,
    "ArrowRight": KeyboardShortcut.Right,
    "ArrowLeft": KeyboardShortcut.Left,
    "ArrowDown": KeyboardShortcut.Down,
    "ArrowUp": KeyboardShortcut.Up,
};

const keyDownOnly = new Set([
    "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp",
]);

export interface KeyboardUIDelegate {
    didPressShortcut(shortcut: KeyboardShortcut): void;
}

export default class KeyboardUI {
    keyboardDelegate: KeyboardUIDelegate | null = null;
    acceptingNewKeys: boolean = true;
    shiftDown: boolean = false;
    controlDown: boolean = false;
    altDown: boolean = false;
    metaDown: boolean = false;

    constructor() {
        window.addEventListener("keypress", this.keyWasPressed.bind(this));
        window.addEventListener("keydown", this.keyDown.bind(this));
        window.addEventListener("keyup", this.keyUp.bind(this));
    }

    private keyDown(e: KeyboardEvent) {
        this.shiftDown = e.shiftKey;
        this.controlDown = e.ctrlKey;
        this.altDown = e.altKey;
        this.metaDown = e.metaKey;

        if (this.controlDown && e.key.toLowerCase() === "s") {
            e.preventDefault();
            this.keyboardDelegate?.didPressShortcut(KeyboardShortcut.S);
            return;
        } else if (keyDownOnly.has(e.key)) {
            e.preventDefault();
            const shortcut = keyMapping[e.key];
            this.keyboardDelegate?.didPressShortcut(shortcut);
        }
    }

    private keyUp(e: KeyboardEvent) {
        this.shiftDown = e.shiftKey;
        this.controlDown = e.ctrlKey;
        this.altDown = e.altKey;
        this.metaDown = e.metaKey;
    }

    keyWasPressed(event: KeyboardEvent) {
        if (!this.acceptingNewKeys) {
            return;
        }
        const shortcut = keyMapping[event.key];
        if (shortcut !== undefined) {
            this.keyboardDelegate?.didPressShortcut(shortcut);
        }
    }
}
