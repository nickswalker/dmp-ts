import {UICommandable} from "../ui";

export enum ButtonBehavior {
    Toggle,
    Temporary,
}

export enum UICommand {
    Save,
    ShowField,
    ShowHelp,
    Reset,
    ShowKeyboardShortcutOverlay,
}

export default class ControlsPane {
    container: HTMLElement;
    optionToButtonMapping: { [key: number]: HTMLElement };
    buttonBehaviors: { [key: number]: ButtonBehavior };
    controlled: UICommandable | null = null;

    constructor(container: HTMLElement) {
        this.container = container;
        const saveButton = container.querySelector(".save-image") as HTMLElement;
        const showFieldButton = container.querySelector(".show-field") as HTMLElement;
        const helpButton = container.querySelector(".help") as HTMLElement;
        const resetButton = container.querySelector(".reset") as HTMLElement;
        const keyboardShortcutsButton = container.querySelector(".show-keyboard-shortcuts") as HTMLElement;
        this.optionToButtonMapping = {};
        this.buttonBehaviors = {};
        this.optionToButtonMapping[UICommand.Save] = saveButton;
        this.buttonBehaviors[UICommand.Save] = ButtonBehavior.Temporary;
        this.optionToButtonMapping[UICommand.ShowField] = showFieldButton;
        this.buttonBehaviors[UICommand.ShowField] = ButtonBehavior.Toggle;
        this.optionToButtonMapping[UICommand.ShowHelp] = helpButton;
        this.buttonBehaviors[UICommand.ShowHelp] = ButtonBehavior.Temporary;
        this.optionToButtonMapping[UICommand.Reset] = resetButton;
        this.buttonBehaviors[UICommand.Reset] = ButtonBehavior.Temporary;
        this.optionToButtonMapping[UICommand.ShowKeyboardShortcutOverlay] = keyboardShortcutsButton;
        this.buttonBehaviors[UICommand.ShowKeyboardShortcutOverlay] = ButtonBehavior.Temporary;

        for (const key in this.optionToButtonMapping) {
            this.optionToButtonMapping[key].onclick = this.optionClicked.bind(this);
        }
    }

    private optionClicked(event: MouseEvent) {
        const target = event.currentTarget;
        let option: UICommand | undefined;
        for (const key in this.optionToButtonMapping) {
            if (this.optionToButtonMapping[key] === target) {
                option = parseInt(key) as UICommand;
                if (this.buttonBehaviors[key] === ButtonBehavior.Temporary) {
                    break;
                }
                if (this.optionToButtonMapping[key].className.match("active")) {
                    const newClasses = this.optionToButtonMapping[key].className.replace(/(\s|^)active(\s|$)/, " ");
                    this.optionToButtonMapping[key].className = newClasses;
                } else {
                    this.optionToButtonMapping[key].className += " active";
                }
            }
        }
        if (option !== undefined) {
            this.controlled?.applyCommand(option);
        }
    }
}
