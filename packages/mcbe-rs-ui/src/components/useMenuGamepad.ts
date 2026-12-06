import { useEffect, useEffectEvent, type RefObject } from "react";

const controls = "button:enabled, input:enabled, select:enabled, textarea:enabled, a[href]";

/** Standard gamepad: D-pad moves focus, A activates, B backs out, Start pauses. */
export function useMenuGamepad(shell: RefObject<HTMLDivElement | null>, pause: () => void) {
  const onPause = useEffectEvent(pause);
  useEffect(() => {
    if (!navigator.getGamepads) return;
    let frame = 0;
    let previous: boolean[] = [];
    const update = () => {
      frame = 0;
      const pad = Array.from(navigator.getGamepads()).find(pad => pad?.mapping === "standard");
      if (!pad) {
        previous = [];
        return;
      }
      frame = requestAnimationFrame(update);
      const buttons = pad.buttons.map(button => button.pressed);
      const pressed = buttons.findIndex((down, i) => down && !previous[i]);
      previous = buttons;
      if (pressed < 0 || !shell.current || !document.hasFocus()) return;

      const dialog = Array.from(shell.current.querySelectorAll<HTMLDialogElement>("dialog[open]")).at(-1);
      const menu = dialog ?? shell.current.querySelector(".ore-title-card");
      if (!menu) {
        if (pressed === 9) onPause();
        return;
      }
      if (dialog && (pressed === 1 || pressed === 9)) {
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        return;
      }
      const items = Array.from(menu.querySelectorAll<HTMLElement>(controls))
        .filter(item => item.getClientRects().length > 0);
      const current = items.find(item => item === document.activeElement);
      if (!current) {
        items[0]?.focus();
        return;
      }
      if (pressed === 0) {
        current.click();
        return;
      }
      if (pressed < 12 || pressed > 15) return;
      const horizontal = pressed >= 14;
      const sign = pressed === 12 || pressed === 14 ? -1 : 1;
      if (horizontal && current instanceof HTMLInputElement && current.type === "range") {
        if (sign > 0) current.stepUp();
        else current.stepDown();
        current.dispatchEvent(new Event("input", { bubbles: true }));
        return;
      }
      const origin = current.getBoundingClientRect();
      let best: HTMLElement | null = null;
      let distance = Infinity;
      for (const item of items) {
        const rect = item.getBoundingClientRect();
        const dx = rect.x - origin.x + (rect.width - origin.width) / 2;
        const dy = rect.y - origin.y + (rect.height - origin.height) / 2;
        const forward = sign * (horizontal ? dx : dy);
        const sideways = Math.abs(horizontal ? dy : dx);
        const score = forward + 2 * sideways;
        if (forward > 1 && score < distance) {
          best = item;
          distance = score;
        }
      }
      best?.focus();
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    start();
    window.addEventListener("gamepadconnected", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("gamepadconnected", start);
    };
  }, [shell]);
}
