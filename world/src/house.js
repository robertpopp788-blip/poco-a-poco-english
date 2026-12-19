import { OrthographicCamera, PointLight, Vector3 } from "three";
import layout from "../layout_house.json";

export const cottageDoor = new Vector3(0, 0, -1.18);
export const roomDoor = new Vector3(layout.door[0], 0, layout.door[1]);
export const roomAngle = .62;

export function house(root, catalog, eco) {
  const boards = root.getObjectByName("boards"), exit = root.getObjectByName("outside");
  const book = root.getObjectByName("storybook");
  book.visible = false;
  const finishes = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const type = boards.getObjectById(o.id) ? "floor" : o.material.name === "m" + layout.wallpaper ? "wall" : null;
    if (type) finishes.push({ type, material: o.material, base: o.material.color.clone() });
  });
  function paint() {
    for (const { type, material, base } of finishes) {
      const def = catalog.get(eco[type]);
      material.color.copy(base);
      if (def?.finish === type) {
        material.color.set(def.color);
        if (type === "floor") material.color.multiplyScalar(.68 + base.g*.64);
      }
    }
  }
  paint();
  const light = new PointLight(0xffebbc, 5.5, 6, 1.5);
  light.position.set(layout.window[0], 2.9, layout.window[1]+1.1);
  root.add(light);

  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 100);
  const center = new Vector3(), offset = new Vector3(Math.sin(roomAngle), .82, Math.cos(roomAngle)).multiplyScalar(18);
  function frame(w, h, zoom, focus, drawerHeight) {
    // Keep the whole diorama between the controls, including the near corner.
    const top = drawerHeight ? 12 : 56, bottom = drawerHeight || 98;
    const scale = Math.max(14.85/w, 12.85/Math.max(h*.55, h-top-bottom)) * zoom;
    camera.left = -w*scale/2; camera.right = -camera.left;
    camera.top = (h+top-bottom)*scale/2; camera.bottom = camera.top-h*scale;
    camera.updateProjectionMatrix();
    center.set(0, 2.16, 0);
    const follow = drawerHeight ? 1 : Math.max(0, 1-zoom)*1.25;
    center.x = focus.x*follow; center.z = focus.z*follow;
    camera.position.copy(center).add(offset);
    camera.lookAt(center);
  }
  const panes = new Set();
  root.traverse(o => {
    if (o.isMesh && ["m#abebffe", "m#89ddffe"].includes(o.material.name)) panes.add(o.material);
  });
  function night(d) {
    light.intensity = 5.5 - d * 4.6;
    for (const m of panes) {
      m.color.set(m.name.slice(1,-1)).multiplyScalar(1 - .93*d);
      m.emissiveIntensity = 1 - .87*d;
    }
  }
  return { root, layout, boards, exit, book, camera, frame, paint, night };
}
