import { useRef, useEffect } from "react";

const REVEAL_SECONDS = 1.2;

function createField(canvas) {
  const ctx = canvas.getContext("2d");
  let width,
    height,
    seed = 121;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const dust = Array.from({ length: 460 }, () => ({
    x: random(),
    y: random(),
    depth: random() ** 3,
    phase: random() * Math.PI * 2,
  }));
  // Stagger the vertices so the water breaks into irregular facets.
  const rows = Array.from({ length: 34 }, (_, row) =>
    Array.from({ length: 76 }, (_, col) => ({
      u: (col - 37.5 + (row % 2) * 0.5 + random() * 0.78 - 0.39) / 44,
      v: (row + random() * 0.85) / 33,
      phase: random() * Math.PI * 2,
      x: 0,
      y: 0,
      light: 0,
    })),
  );
  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const brush = glow.getContext("2d");
  const gradient = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#efffff");
  gradient.addColorStop(0.09, "#99fffedd");
  gradient.addColorStop(0.28, "#54edec44");
  gradient.addColorStop(1, "#38d6df00");
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 64, 64);
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function draw(time, pan) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#dcfffd";
    for (const [i, p] of dust.entries()) {
      const x =
        p.x * width + pan * 32 * p.depth + 9 * Math.sin(p.phase + time * 0.19);
      const y =
        ((((p.y - time * (0.004 + 0.017 * p.depth)) % 1) + 1) % 1) * height;
      const edge = Math.min(
        1,
        Math.hypot((x / width - 0.5) * 2.6, (y / height - 0.37) * 3),
      );
      ctx.globalAlpha =
        (0.15 + 0.26 * p.depth) *
        edge ** 2 *
        (0.7 + 0.3 * Math.sin(time + p.phase));
      const size = 0.85 + 2 * p.depth;
      if (i % 9 === 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.phase + time * 0.23);
        ctx.beginPath();
        ctx.moveTo(-size, 0);
        ctx.lineTo(size * 2.4, -size);
        ctx.lineTo(0, size);
        ctx.fill();
        ctx.restore();
      } else if (p.depth > 0.68) {
        const d = size * 8;
        ctx.drawImage(glow, x - d / 2, y - d / 2, d, d);
      } else ctx.fillRect(x, y, size, size);
    }
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = "#74e1e1";
    // v increases toward the viewer. Measure the ripple on the water
    // before perspective spreads the near rows across the screen.
    const progress = Math.min(1, time / REVEAL_SECONDS);
    const cameraV = 1.06;
    const feather = 0.4;
    const reveal = 0.1 + 0.9 * (1 - (1 - progress) ** 2);
    const radius = 0.22 + 1.44 * reveal;
    const span = Math.max(width, 820);
    const waveTime = time * 0.75;
    for (const [j, row] of rows.entries()) {
      for (const [i, p] of row.entries()) {
        const { u, v, phase } = p;
        const depth = v ** 2;
        const wave =
          Math.sin(u * 9 + v * 6 + waveTime * 0.55) +
          0.53 * Math.cos(u * 16 - v * 8 - waveTime * 0.37);
        p.x =
          width * 0.5 +
          u * span * (0.83 + depth * 0.95) +
          pan * depth * 52 +
          7 * Math.sin(waveTime * 0.48 + phase);
        p.y =
          height *
          (0.68 +
            0.43 * depth +
            0.9 *
              ((0.014 + 0.039 * v) * wave +
                0.011 * Math.cos(phase + waveTime * 0.6)));
        p.light =
          Math.min(1, v * 2.4) *
          (0.52 + 0.39 * Math.sin(phase + waveTime * 0.85)) *
          (0.75 + 0.25 * Math.cos(u * 12 + waveTime));
        if (i === 0 || j === 0) continue;
        const left = row[i - 1],
          back = rows[j - 1][i];
        if (
          Math.max(p.x, left.x, back.x) < -24 ||
          Math.min(p.x, left.x, back.x) > width + 24 ||
          Math.min(p.y, left.y, back.y) > height + 24
        )
          continue;
        if (progress < 1) {
          const distance = Math.hypot(u * 1.15, cameraV - v);
          const t = Math.max(0, Math.min(1, (radius - distance) / feather));
          p.light *= 0.25 + 0.75 * t * t * (3 - 2 * t);
        }
        ctx.globalAlpha = p.light * 0.46;
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(p.x, p.y);
        ctx.lineTo(back.x, back.y);
        if (phase < 4) ctx.closePath();
        ctx.stroke();
        if (phase < 1.4) {
          ctx.globalAlpha = p.light * 0.095;
          ctx.fillStyle = "#62eae5";
          ctx.fill();
        }
        ctx.globalAlpha = p.light;
        ctx.fillStyle = "#dcfffd";
        const r = 0.7 + depth * 1.7;
        ctx.fillRect(p.x - r / 2, p.y - r / 2, r, r);
        if (phase > 5.3) {
          const d = 12 + depth * 32;
          ctx.drawImage(glow, p.x - d / 2, p.y - d / 2, d, d);
        }
      }
    }
  }
  return { resize, draw };
}

export default function ParticleField() {
  const ref = useRef(null);
  useEffect(() => {
    const field = createField(ref.current);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      last = performance.now(),
      time = 0,
      pan = 0,
      target = 0;
    function animate(now) {
      if (now - last >= 1000 / 32) {
        const dt = Math.min(0.08, (now - last) / 1000);
        time += dt;
        last = now;
        pan += (target - pan) * dt * 3;
        field.draw(time, pan);
      }
      frame = requestAnimationFrame(animate);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      if (motion.matches) time = Math.max(time, REVEAL_SECONDS);
      field.resize();
      field.draw(time, pan);
      if (!motion.matches) frame = requestAnimationFrame(animate);
    }
    function move(e) {
      target = e.clientX / innerWidth - 0.5;
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(ref.current);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pointermove", move);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
