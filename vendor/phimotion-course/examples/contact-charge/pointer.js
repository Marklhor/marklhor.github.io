// SPDX-License-Identifier: MPL-2.0
// The browser owns native scrolling and links. Cancel only a confirmed grip.
export function bindPointer({
  stage,
  window,
  listen,
  enabled,
  input,
  end,
  leave,
}) {
  let previousSelection;
  function release(id) {
    if (previousSelection === undefined) return;
    stage.style.userSelect = previousSelection;
    previousSelection = undefined;
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
  }
  function move(e) {
    if (!enabled() || e.pointerType !== "mouse") return;
    if (e.target.closest("a")) {
      leave();
      return;
    }
    const down = e.type === "pointerdown";
    if (down && e.button !== 0) return;
    const rect = stage.getBoundingClientRect(),
      id = e.pointerId;
    const intent = {
      id,
      down,
      now: performance.now(),
      X: e.clientX - rect.left,
      Y: e.clientY - rect.top - stage.clientTop,
    };
    function capture() {
      try {
        stage.setPointerCapture(id);
      } catch {
        return false;
      }
      if (!stage.hasPointerCapture(id)) return false;
      previousSelection = stage.style.userSelect;
      stage.style.userSelect = "none";
      return true;
    }
    if (input(intent, capture)) e.preventDefault();
  }
  for (const type of ["pointermove", "pointerdown"]) listen(stage, type, move);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    listen(stage, type, (e) => end(e.pointerId, type === "pointerup"));
  listen(stage, "pointerleave", leave);
  listen(window, "blur", () => {
    leave();
    end(undefined, false);
  });
  return { release };
}
