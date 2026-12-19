// Use actual frame intervals so fast screens retain full detail. Ignore
// isolated hitches, and recover more slowly to avoid repeated reallocations.
export function quality(renderer) {
  const max = Math.min(devicePixelRatio || 1, 2);
  let ratio = max, slow = 0, fast = 0, shadowTime = -Infinity;
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.autoUpdate = false;
  return (now, seconds, active) => {
    if (max > 1.25 && seconds > 0) {
      slow = seconds > .042 ? slow + 1 : 0;
      fast = seconds < .022 ? fast + 1 : 0;
      if (slow >= 8 || fast >= 120) {
        const next = slow ? Math.max(1.25, ratio - .5) : Math.min(max, ratio + .25);
        if (next !== ratio) renderer.setPixelRatio(ratio = next);
        slow = fast = 0;
      }
    }
    // Slow ambient motion needs fewer updates than walking or placing items.
    if (active || now - shadowTime >= 250) {
      renderer.shadowMap.needsUpdate = true;
      shadowTime = now;
    }
  };
}
