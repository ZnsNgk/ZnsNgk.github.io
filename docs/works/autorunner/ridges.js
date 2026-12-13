(() => {
  const canvas = document.getElementById('ridges');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {width, height} = canvas;
  ctx.save();
  // Keep the same skyline on each visit.
  let seed = 47;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  ctx.fillStyle = '#ebeaff';
  for (let i = 0; i < 350; i++) {
    ctx.globalAlpha = .25 + random() * .7;
    ctx.beginPath();
    ctx.arc(random() * width, random() * height * .51, .55 + random() ** 3 * 1.65, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Subdivide each slope, reducing the roughness down to the pixel scale.
  function ridge(peaks, rock, mist) {
    function slope(x, y, end, next) {
      if (end - x < 3) return ctx.lineTo(end, next);
      const mid = (x + end) / 2;
      const rough = (random() - .5) * (end - x) ** .68;
      const level = Math.max(208, Math.min(300, (y + next) / 2 + rough));
      slope(x, y, mid, level);
      slope(mid, level, end, next);
    }
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, peaks[0]);
    const step = width / (peaks.length - 1);
    for (let i = 1; i < peaks.length; i++) slope((i - 1) * step, peaks[i - 1], i * step, peaks[i]);
    ctx.lineTo(width, height);
    const shade = ctx.createLinearGradient(0, Math.min(...peaks), 0, Math.max(...peaks) + 36);
    shade.addColorStop(0, rock);
    shade.addColorStop(1, mist);
    ctx.fillStyle = shade;
    ctx.fill();
  }
  ridge([240, 226, 252, 210, 260, 235, 270, 249, 211, 244, 230, 257], '#4c448ac9', '#ae8bf1b0');
  ridge([247, 265, 278, 260, 285, 250, 276, 267, 253, 290, 271, 244, 238], '#292650', '#7560aa');
  ridge([260, 290, 296, 279, 295, 300, 270, 289, 264], '#151433', '#0d0d25');

  // Small groups of lights in the valleys.
  ctx.clip();
  for (const x of [190, 378, 931, 1140, 1320, 1810, 2030]) {
    const y = 324 + random() * 20;
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 120);
    glow.addColorStop(0, '#d697f124');
    glow.addColorStop(1, '#d697f100');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, y - 120, 240, 240);
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = random() < .6 ? '#ffd6a1' : '#bed0ff';
      ctx.globalAlpha = .2 + random() * .75;
      ctx.fillRect(x + (random() - random()) * 134, y + (random() - random()) * 17, 1 + random() * 3, 2);
    }
  }
  ctx.restore();
})();
