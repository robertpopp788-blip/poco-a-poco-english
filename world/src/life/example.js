// Opt-in demo. The loader always returns a shared template, so clone it.
export async function install(ctx) {
  if (ctx.island !== "en") return;
  const spot = ctx.spots("plaza")[0];
  if (!spot) return;
  const asset = await ctx.load("characters.glb");
  if (ctx.signal.aborted) return;
  const guide = ctx.npc(asset.scene.getObjectByName("pet_bunny").clone(), {
    name: "Pip", at: spot, onTap() {
      ctx.sound("hello");
      ctx.say(guide, ctx.two("See you at the dock!", "¡Nos vemos en el muelle!"));
      ctx.walk(guide, ctx.spots("dock")[0]);
    }
  });
}
