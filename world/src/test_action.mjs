// Use after a real canvas tap, including tests that dispatch a pointer pair
// within a single render frame. Never call a scene handler directly.
export async function pressAction(key) {
  const limit = performance.now() + 45000;
  const button = document.querySelector("#islAction");
  while (__isl.t || button.hidden || (key && button.dataset.k !== key)) {
    if (performance.now() > limit) throw Error("Expected action " + (key || "") +
      " near " + __isl.p + ", walking to " + __isl.t + ", got " + (button.hidden ? "none" : button.dataset.k));
    await new Promise(requestAnimationFrame);
  }
  if (document.querySelector("dialog[open]")) throw Error("Dialog opened before action");
  button.click();
}
