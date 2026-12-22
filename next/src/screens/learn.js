/* First simple version (area 2). */
import app from "../core/app.js";
import * as pr from "../core/progress.js";
import { el, Card, List, Button } from "../ui/index.js";
export default async function (root) {
  root.append(el("div.row", Button("Back", app.back, { kind: "soft" }), el("h1", "Learn"))); await app.content.load(app.side);
  if (app.side === "geo") return void root.append(Card(el("p", "The Geography games go here.")));
  root.append(Card(el("h3", "Lessons"), List(pr.SKILLS.map((k) => ({ title: app.t(...pr.LESSON[k]), sub: pr.doneToday(k) ? "Done today" : "", onTap: () => app.go("lesson", { skill: k, mode: pr.doneToday(k) ? "extra" : "normal" }) })))),
    Card(el("h3", "Boards"), List(Object.values(pr.boards()).map((B) => ({ title: app.t(B.name, B.nameEs), sub: app.t(B.about, B.aboutEs), onTap: () => app.go("board", { set: "words", id: pr.boardId(B) }) })))));
}
