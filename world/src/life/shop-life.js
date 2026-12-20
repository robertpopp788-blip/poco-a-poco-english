// Street signs stay on the island. Fetch the room code and art together on entry.
export function shopLife(ctx, doors, loadRoom, dispose) {
  const engine = window.POCO_LIFE_SHOPS, es = ctx.island === "es";
  let room, target, release, check = 0;
  function select(id, step, door = ctx.player) {
    if (ctx.paused || ctx.busy) return;
    target = null;
    if (es && !engine.isOpen(id)) {
      const sheet = engine.open(id);
      if (sheet?.open) sheet.addEventListener("close", ctx.pause(), { once: true });
      return;
    }
    target = { id, step, door, remaining: es ? 15 : 18 };
    ctx.goTo(step);
  }
  function refresh() {
    for (const info of engine.list(ctx.island)) doors.get(info.id)?.update(info);
    if (es && room && !engine.isOpen(room.id)) {
      leave();
      ctx.api.toast?.(ctx.two("Closing time. See you soon!", "Ya cerramos. ¡Hasta pronto!"));
    }
  }
  function leave() {
    room?.dispose();
    room = null;
    release?.();
    release = null;
  }
  async function enter({ id, door }) {
    target = null;
    if (!engine.isOpen(id)) return engine.open(id);
    release = ctx.pause();
    const dismiss = ctx.say(door, ctx.two("Opening…", "Abriendo…"), 8000);
    try {
      const [asset, { interior }] = await Promise.all([ctx.load(es ? "life/es-shops.glb" : "life/en-shops.glb"), loadRoom()]);
      if (ctx.signal.aborted) return;
      if (!engine.isOpen(id)) return engine.open(id);
      room = interior(ctx, asset.scene, engine.view(id), leave);
    } catch (error) {
      console.error("Shop interior", error);
      ctx.api.toast?.(ctx.two("Couldn't open the door. Try again.", "No se pudo abrir la puerta. Inténtalo de nuevo."));
    } finally {
      dismiss();
      if (!room) leave();
    }
  }
  window.addEventListener("poco:time-of-day", refresh, { signal: ctx.signal });
  return {
    select, refresh,
    tick(dt, now) {
      if (now >= check) { check = now + (es ? 5 : 10); refresh(); }
      if (room) return room.tick(dt, now);
      if (!target) return;
      if (ctx.busy || ctx.paused || (target.remaining -= dt) <= 0) target = null;
      else if (ctx.player.position.distanceToSquared(target.step) < (es ? .18 : .25)) enter(target);
    },
    dispose() {
      leave();
      for (const door of doors.values()) door.dispose();
      dispose?.();
    }
  };
}
