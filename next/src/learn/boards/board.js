/* First simple board (area 4 replaces this): the board's words as a round. */
import app from "../../core/app.js";
import * as pr from "../../core/progress.js";
import { startRound } from "../player.js";
export default async function (root, { id }) {
  await app.content.load(app.side);
  const B = pr.allBoards().find((x) => pr.boardId(x) === id) || pr.boardNow(), was = pr.boardDone(B);
  startRound({ id: pr.boardThing(B), kind: "board", title: B.name, items: pr.shuffle(B.list).map((w) => ({ type: "choice", prompt: w.es, options: pr.shuffle([w, ...pr.shuffle(B.list.filter((x) => x !== w)).slice(0, 3)]).map((x) => x.en), answer: w.en })),
    onEnd: ({ right, total, secs }) => { pr.best(pr.boardRecord(B).bests, pr.boardKey(B, false, "tap"), { right, total, secs }); return { reward: app.pay(pr.boardThing(B), was ? "again" : "first", right / total), isNew: !was }; } });
}
