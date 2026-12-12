/**
 * Global quiz/question shortcuts must yield while a dialog or disclosure owns
 * the keyboard. Checking visibility at event time also covers the Escape event
 * that unmounts the panel in a later window listener.
 */
export const KEYBOARD_TRAP_SELECTOR =
  '[role="dialog"][aria-modal="true"], [data-quiz-keyboard-trap="true"]';

type KeyboardTrapRoot = Pick<Document, "querySelectorAll">;

export function hasVisibleKeyboardTrap(root: KeyboardTrapRoot = document): boolean {
  return Array.from(root.querySelectorAll<HTMLElement>(KEYBOARD_TRAP_SELECTOR)).some(
    (element) => element.getClientRects().length > 0,
  );
}
