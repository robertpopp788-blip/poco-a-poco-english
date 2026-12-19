import { Color, Vector3 } from "three";
import { nightSky } from "./nightSky.js";

// Night haze, moonlight, dawn, evening. Keep the original midday palette.
const palettes = {
  en:   [0x37385e,0x99b7ff,0xffb4bf,0xffac6c],
  geo:  [0x253568,0x8ec6ff,0xffc19b,0xff9e52],
  es:   [0x392b62,0xb3acff,0xffafad,0xff8754],
  home: [0x243959,0x95c2ff,0xffb9ce,0xffac74]
};

// The villages bake panes and walls into the same mesh. Select only the
// vertical panes in the builder's glass colour, without splitting the draw.
function windows(world, style, dark) {
  const glass = new Color({ en:0x367f8c, geo:0xffe9a1, es:0x1b4f9c }[style]);
  const copies = new Map();
  for (const chunk of world.children) {
    if (!chunk.name.startsWith("chunk_")) continue;
    chunk.traverse(o => {
      if (!o.isMesh || !o.material.vertexColors) return;
      const m = o.material;
      if (!copies.has(m)) {
        const facade = m.clone();
        facade.onBeforeCompile = shader => {
          shader.uniforms.pane = { value:glass };
          shader.uniforms.night = dark;
          shader.vertexShader = `uniform vec3 pane; varying float litPane;\n` + shader.vertexShader
            .replace("#include <color_vertex>", `#include <color_vertex>
              litPane = float(position.y>.68 && position.y<3.57 && abs(normal.y)<.18 && distance(color.rgb,pane)<.012);`);
          shader.fragmentShader = `uniform float night; varying float litPane;\n` + shader.fragmentShader
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
              totalEmissiveRadiance+=litPane*night*vec3(1.19,.55,.083);`);
        };
        copies.set(m,facade);
      }
      o.material=copies.get(m);
    });
  }
}

export function daylight({ style, layout, radius, scene, world, sky, sun, haze, bounce, dark, tide, el }) {
  const [mist, moon, dawn, gold] = palettes[style].map(c => new Color(c));
  const skyFx = nightSky(style,layout,radius,tide,dark);
  scene.add(skyFx);
  const uniforms = skyFx.material.uniforms;
  const windowsLit = new Set();
  world.traverse(o => {
    if (o.isMesh && o.material.name === "m#ffd86be") windowsLit.add(o.material);
  });
  if (style !== "home") windows(world,style,dark);
  let last, lastRoom;
  const tint = new Color(), direction = new Vector3();
  return (state,room,w,h) => {
    uniforms.viewport.value.set(w,h);
    // The village shadow camera follows the player in four-metre steps.
    sun.position.copy(sun.target.position).add(direction);
    if (last === state && room === lastRoom) return;
    last = state;
    lastRoom = room;
    const d = dark.value = state.darkness, warm = state.warmth;
    uniforms.indoors.value = +!!room;
    uniforms.warmth.value = warm;
    uniforms.morning.value = +state.morning;
    skyFx.visible = d + warm > .003;
    const amber = state.morning ? dawn : gold;
    scene.fog.color.set(haze).lerp(amber,warm*.88).lerp(mist,d*(1-warm*.38));
    sky.color.set(0xfff5fc).lerp(amber,warm*.44).lerp(moon,d);
    sky.groundColor.set(room ? 0xffcfba : bounce).lerp(amber,warm*.8)
      .lerp(tint.set(room ? 0xeea375 : 0x736bad),d);
    sky.intensity = 1.84 - warm*.16 - d*(room ? .49 : .91);
    sun.color.set(0xfff0de).lerp(amber,warm*.78).lerp(room ? tint.set(0xffc784) : moon,d*(1-warm*.26));
    sun.intensity = 2.1 + warm*.09 - d*(room ? .58 : 1.42);
    const progress = Math.max(0,Math.min(1,(state.hour-state.sunrise)/(state.sunset-state.sunrise)));
    if (room) direction.set(6,20,12);
    else direction.set((-17+32*progress)*(1-d)-9*d,20-8*warm,12);
    sun.position.copy(sun.target.position).add(direction);
    for (const m of windowsLit) m.emissiveIntensity = 1 + 5*d;
    if (room) room.night(d);
    // Behind the diorama, match the clear colour to the outdoor sky.
    el.style.backgroundColor = "#" + scene.fog.color.getHexString();
    el.style.backgroundImage = d || warm ? "none" : "";
  };
}
