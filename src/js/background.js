/* Fundo "maré de dados": ondas de pontos, ciano à esquerda e vermelho à direita, como o retrato. */
(() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'bg-tide';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, frame = 0, last = 0;

  const draw = (time) => {
    const t = time * 0.00035;
    ctx.clearRect(0, 0, w, h);
    const rows = 22;
    const gap = w < 700 ? 14 : 18;
    for (let r = 0; r < rows; r++) {
      const depth = r / (rows - 1); // 0 = horizonte, 1 = perto
      const base = h * (0.52 + 0.52 * depth * depth);
      for (let x = (r % 2) * gap / 2; x <= w; x += gap) {
        const wave = Math.sin(x * 0.008 + t * 2 + r * 0.45) + Math.sin(x * 0.003 - t + r * 0.2);
        const mix = x / w;
        const red = Math.round(255 * mix), green = Math.round(231 - 172 * mix), blue = Math.round(223 - 145 * mix);
        const alpha = 0.12 + depth * 0.4 + Math.max(0, wave) * 0.12;
        ctx.fillStyle = `rgba(${red},${green},${blue},${alpha})`;
        const size = 0.8 + depth * 1.8;
        ctx.fillRect(x, base + wave * (8 + depth * 26), size, size);
      }
    }
  };

  const loop = (time) => {
    if (time - last > 33) { draw(time); last = time; } // ~30 fps poupa bateria
    frame = requestAnimationFrame(loop);
  };
  const start = () => {
    cancelAnimationFrame(frame);
    if (still.matches || document.hidden) draw(0);
    else frame = requestAnimationFrame(loop);
  };
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(last);
  };

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', start);
  still.addEventListener?.('change', start);
  resize();
  start();
})();
