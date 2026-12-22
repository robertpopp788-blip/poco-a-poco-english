// Keep it smooth: full resolution where the hardware can, a little softer where it can't. Changes rarely, and never see-saws.
const STEPS = [2, 1.75, 1.5, 1.25, 1, 0.85];
export class Quality {
  constructor(apply) {
    const dpr = Math.min(devicePixelRatio || 1, 2), coarse = matchMedia("(pointer: coarse)").matches;
    this.steps = [dpr, ...STEPS.filter(s => s < dpr - 0.1)];
    this.apply = apply; this.i = coarse && dpr > 1.6 ? 1 : 0; this.best = 0; this.times = []; this.good = 0; this.wait = 0;
    this.ms = 16;
  }
  get ratio() { return this.steps[Math.min(this.i, this.steps.length - 1)]; }
  /** ms between two drawn frames, only while drawing at full rate. */
  frame(ms) {
    if (ms > 250 || ms <= 0) { this.times.length = 0; return; }
    this.times.push(ms);
    if (this.times.length < 45) return;
    const t = this.times.sort((a, b) => a - b), mid = this.ms = t[22], slow = t[36]; this.times = [];
    if (this.wait > 0) { this.wait--; return; }
    if ((mid > 21 || slow > 30) && this.i < this.steps.length - 1) {
      this.best = Math.max(this.best, this.i + 1); // that was too much for this device
      this.i += mid > 32 && this.i < this.steps.length - 2 ? 2 : 1; this.good = 0; this.wait = 1; this.apply(this.ratio);
    } else if (mid < 17.6 && slow < 20 && this.i > this.best) {
      if (++this.good > 5) { this.i--; this.good = 0; this.wait = 1; this.apply(this.ratio); }
    } else this.good = 0;
  }
}
