// Most days an island has no calendar decorations. Check for a new event
// without fetching the procedural models or installing an idle animation.
export function install(ctx) {
  const calendar = window.POCO_LIFE_EVENTS;
  if (!calendar?.active) return;
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearInterval(timer);
      window.removeEventListener("poco:time-of-day", check);
    };
    function check() {
      if (!calendar.active(ctx.island).length) return;
      stop();
      import("./events.js").then(m => !ctx.signal.aborted && m.install(ctx)).then(resolve, reject);
    }
    const timer = setInterval(check, 5000);
    window.addEventListener("poco:time-of-day", check);
    ctx.signal.addEventListener("abort", () => { stop(); resolve(); }, { once: true });
    check();
  });
}
