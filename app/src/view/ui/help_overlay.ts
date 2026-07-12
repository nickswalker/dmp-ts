import Modal from "./panes/modal";

// Ported from src/ui/help_overlay.ts, which fetched
// "views/keyboard_shortcuts.html" via XMLHttpRequest -- a view file that
// never existed in this repo. That was silently harmless under the old
// static file server (404 -> empty modal), but under Vite's dev server,
// requesting an unmatched path falls back to serving index.html itself (SPA
// fallback), so the fetch would "succeed" and splice the *entire page* into
// the modal. Rather than fetch a file that doesn't exist, the shortcut list
// is written out directly here, generated from the shortcuts actually wired
// up in DMPUI.didPressShortcut.
const shortcuts: Array<[string, string]> = [
    ["Click + drag", "Draw a demonstration"],
    ["Ctrl/Cmd + S", "Save canvas as image"],
    ["R", "Reset canvas"],
    ["F", "Toggle policy vector field overlay"],
    ["Q / W", "Decrease / increase field resolution"],
    ["?", "Show this overlay"],
];

export default class KeyboardShortcutOverlay extends Modal {
    constructor() {
        super();
        this.modal.className += " keyboard-shortcut-overlay";
        this.renderContent();
    }

    willDismiss() {
        // Nothing to do here
    }

    private renderContent() {
        const list = shortcuts
            .map(([key, description]) => `<li class="help-key-unit"><span class="help-key"><span>${key}</span></span><span class="help-key-def">${description}</span></li>`)
            .join("");
        this.modal.innerHTML += `<h1>Keyboard Shortcuts</h1><div class="help-list-wrap"><ul class="help-list">${list}</ul></div>`;
    }
}
