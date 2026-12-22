/* The "warmup" screen: opens today's helping as a round, and the page of what she knows when nothing is due. */
import app from "../../core/app.js";
import { startReview } from "./review.js";
export default async function (el, params, ctx) {
  await app.content.load(app.side);
  if (!ctx.signal.aborted && !startReview()) app.go("reviews", {}, { replace: true });
}
