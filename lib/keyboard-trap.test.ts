import assert from "node:assert/strict";
import { test } from "node:test";
import { hasVisibleKeyboardTrap, KEYBOARD_TRAP_SELECTOR } from "./keyboard-trap.ts";

test("visible modal/tool dialogs own keyboard input until hidden or unmounted", () => {
  let selector = "";
  let panels: Array<{ getClientRects: () => object[] }> = [];
  const root = {
    querySelectorAll: (value: string) => {
      selector = value;
      return panels;
    },
  } as unknown as Pick<Document, "querySelectorAll">;

  assert.equal(hasVisibleKeyboardTrap(root), false);
  assert.ok(selector.includes('[role="dialog"][aria-modal="true"]'));
  assert.ok(selector.includes('[data-quiz-keyboard-trap="true"]'));

  panels = [{ getClientRects: () => [] }];
  assert.equal(hasVisibleKeyboardTrap(root), false, "an unmounted/hidden panel releases keys");

  panels = [
    { getClientRects: () => [] },
    { getClientRects: () => [{} as DOMRect] },
  ];
  assert.equal(hasVisibleKeyboardTrap(root), true, "one visible panel is enough to block background keys");
  assert.equal(KEYBOARD_TRAP_SELECTOR, selector);
});
