/* pattern.ts — the pattern on the first screen of the home page: a landscape of tiny light points,
   seen in perspective, that rolls slowly and leans a little towards the pointer. */

const ROWS = 54;

export function startPattern(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, toX: 0 };
  let w = 0, h = 0, frame = 0, visible = true;

  const draw = (now: number) => {
    const t = still ? 8 : now / 1000;
    pointer.x += (pointer.toX - pointer.x) * 0.03;
    ctx.clearRect(0, 0, w, h);
    const narrow = w < 860;
    // Wide screens: to the right of the text. Narrow screens: above it.
    const horizon = h * (narrow ? 0.12 : 0.2);
    const depth = h * (narrow ? 0.36 : 0.52);
    const middle = w * (narrow ? 0.55 : 0.74);
    const unit = narrow ? w * 0.32 : Math.min(w * 0.2, 360);
    const cols = narrow ? 60 : 118;
    const width = narrow ? 5.2 : 6.4;

    for (let r = 0; r < ROWS; r++) {
      const far = 1 - r / (ROWS - 1);          // 1 at the back, 0 at the front
      const z = 1 + far * far * 5;
      const fade = Math.min(1, (1 - far) * 3.2) * Math.min(1, far * 7);
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1) - 0.5) * width * (0.45 + z * 0.3);
        const height =
          Math.sin(x * 1.1 + t * 0.22 + z * 0.9) * 0.2 +
          Math.sin(x * 0.55 - t * 0.16 + z * 1.7) * 0.24 +
          Math.sin((x + z) * 2.1 + t * 0.3) * 0.06;
        const sx = middle + ((x + pointer.x * 0.3) * unit) / z;
        if (sx < -4 || sx > w + 4) continue;
        const sy = horizon + ((1 - height) * depth) / z;
        const crest = Math.max(0, Math.min(1, height * 1.15 + 0.5)); // brighter on top of the waves
        const side = narrow ? 1 : Math.max(0, Math.min(1, (sx / w - 0.38) * 4.5)); // gone before it reaches the text
        ctx.globalAlpha = fade * side * (0.08 + 0.72 * crest * crest);
        ctx.fillStyle = crest > 0.72 ? "#c4dbff" : crest > 0.45 ? "#8db8fb" : "#5c8ede";
        const size = 0.9 + 1.25 / z;
        ctx.fillRect(sx, sy, size, size);
      }
    }
  };

  const loop = (now: number) => {
    draw(now);
    frame = visible && !still ? requestAnimationFrame(loop) : 0;
  };

  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw(performance.now());
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  }).observe(canvas);

  if (!still) addEventListener("pointermove", (e) => { pointer.toX = 0.5 - e.clientX / innerWidth; }, { passive: true });
}
