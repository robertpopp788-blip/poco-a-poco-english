// Each entry is a split point. The bundler shares common areas between scenes.
const loaders = {
  en: () => import("./scene-en.js"),
  es: () => import("./scene-es.js"),
  geo: () => import("./scene-geo.js"),
  home: () => import("./scene-home.js"),
  house: () => import("./scene-house.js"),
  bunkhouse: () => import("./scene-crew.js"),
  tavern: () => import("./scene-crew.js"),
  "deep-sea": () => import("./scene-sea.js")
};

export function loadScene(id) {
  return loaders[id]?.() ?? Promise.resolve({});
}
