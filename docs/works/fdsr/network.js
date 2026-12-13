(() => {
  "use strict";
  const ice = "#82d8ff", violet = "#b699ff", gold = "#ffce82", white = "#f3f5ff";
  const names = ["DGM", "FDM", "ReM", "PixelShuffle", "FDL"];
  const colors = [ice, ice, violet, violet, gold];
  const zh = {
    title: "图像如何穿过网络？",
    intro: "沿着光路看，像素先按位置排队，再按频率分组。32 组依次更新，最后拼回一张大图。点任意模块，看看里面发生了什么。",
    inside: "拆开看每一步。",
    ports: ["按位置拆分", "按频率分组", "逐步重建", "像素归位", "仅训练时"],
    stages: ["拆分位置", "分离频带", "逐步重建", "重排像素"],
    play: "播放", pause: "暂停", replay: "从头播放", timeline: "网络数据流", demo: "模块演示",
    sections: "选择模块", details: "看技术细节",
    titles: ["同一位置，放在同一层。", "把细纹和明暗分开。", "每一步，都能用到前面的结果。", "把像素放回原位。", "训练时，逐步对照答案。"],
    types: ["DGM · 位移生成模块", "FDM · 分频模块", "ReM · 重建模块 × 32", "PixelShuffle · 亚像素重排", "FDL · 分频损失"],
    text: [
      "以放大两倍为例。先用双三次插值把图放大，再把每个 2 × 2 小格里左上角的像素抽到一层，其他三个位置各放一层。接下来，网络就能在原图大小的网格上处理这四层。",
      "栏杆的细线让亮度快速变化，属于高频。墙面缓慢的明暗变化多在低频。把图像变成频谱后，用一圈圈滤波器选出不同频率，就能单独看它们各自描绘了什么。",
      "先处理变化快的细节，再处理变化慢的区域。每一步都同时看已经更新的部分和仍待处理的部分，只替换自己负责的那一组。这样，后面的步骤就能参考前面找到的线索。",
      "把 32 组重建结果逐位置相加，再按最初的拆分规则，把各层的值放回对应的小格。四层排成一张宽和高都翻倍的图，像素的位置由规则决定。",
      "只检查最后一张图，很难知道中间每一步学到了什么。加入 FDL 后，训练时还要把每一步的输出与高清原图中相应的频带比较。于是，每一步的分工更容易看清。"
    ],
    tech: [
      "放大 r 倍时，每个颜色通道使用 r² 个固定的卷积核。卷积核和步长均为 r × r，每个核只取一个位置。重排后的空间尺寸为原始 H × W，通道数增至原来的 r² 倍。",
      "FDM 对各通道做二维傅里叶变换，移到中心的低频向外过渡到高频。32 个理想带通掩模分别选取一组频率，再做逆变换。网络按从外到内的顺序重建。",
      "1 × 1 卷积把拼接结果投影到 64 通道。RFA 汇集四层卷积的残差特征。前 16 步用多尺度 Hessian 注意力关注细节，后 16 步用 CBAM 依次调整通道和空间权重。加回跳连后，用 1 × 1 卷积输出当前组。",
      "PixelShuffle 是 DGM 中位置拆分的逆操作。它把 H × W × Cr² 重排为 rH × rW × C，不引入新的可学习参数。网络已经在重排前更新了每个位置的数值。",
      "采用 FDL 的配置把高清参考图用高斯滤波器分成 32 组。各组分别与对应 ReM 输出经 PixelShuffle 后的图计算均方误差，再加上整图的均方误差。推理时无需高清参考图。"
    ],
    tips: [
      "×2 重排示意 · 同色边框标记相同位置",
      "栏杆局部的分频演示 · 单频带对比度已增强",
      "重建模块示意 · 拖动到第 17 步，观察注意力切换",
      "×2 重排示意 · 拖动滑块追踪每个像素",
      "训练示意 · 32 组频带误差与 1 组整图误差相加"
    ]
  };
  const en = {
    title: "Follow an image through FDSR.",
    intro: "Pixels are grouped by position, then by frequency. The network updates 32 bands in turn and puts them back together. Select any module to see how it works.",
    inside: "Inside each module.",
    ports: ["Split", "Bands", "Rebuild", "Reorder", "Training only"],
    stages: ["Split", "Filter", "Rebuild", "Reorder"],
    play: "Play", pause: "Pause", replay: "Replay", timeline: "Network flow", demo: "Module animation",
    sections: "Choose a module", details: "Technical details",
    titles: ["Group pixels by position.", "Separate texture from tone.", "Build on every previous step.", "Put the pixels back in place.", "Check every step during training."],
    types: ["DGM · Displacement generation", "FDM · Frequency division", "ReM · Reconstruction × 32", "PixelShuffle · Subpixel layer", "FDL · Frequency division loss"],
    text: [
      "For 2× enlargement, bicubic interpolation first doubles the image width and height. The top-left pixels of all 2 × 2 cells go into one layer, and each other position gets its own layer. The network can now work on four layers at the original grid size.",
      "Fine rails cause rapid changes in brightness, or high frequencies. Broad shading changes slowly, at low frequencies. In the spectrum, a ring-shaped filter isolates one range so we can see its contribution.",
      "FDSR works from high to low frequencies. Each step sees both the updated bands and those still waiting. It replaces just its own band, giving the next step access to every earlier result.",
      "First, sum the 32 updated groups at each position. Then reverse the original split. Every value has a designated spot in a small cell. Four layers become an image twice as wide and twice as tall.",
      "Judging only the final image leaves each step’s contribution unclear. FDL also compares every step with its corresponding frequency band in a sharp reference image, making each step’s role easier to see."
    ],
    tech: [
      "At scale r, each color channel has r² fixed kernels of size r × r and stride r. Each kernel selects one position. The output retains the original H × W grid with r² times as many channels.",
      "A 2D Fourier transform maps each channel to a spectrum, with low frequencies shifted to the center. Each of 32 ideal band-pass masks selects a range before the inverse transform. Reconstruction proceeds from the outside in.",
      "A 1 × 1 convolution projects the concatenated input to 64 channels. RFA aggregates residual features from four convolutions. Steps 1–16 use multiscale Hessian attention. Steps 17–32 use channel then spatial attention (CBAM). A skip connection and a 1 × 1 convolution produce the updated band.",
      "PixelShuffle reverses DGM’s positional split. It rearranges H × W × Cr² into rH × rW × C without learnable parameters. Reconstruction has already updated the values before this rearrangement.",
      "The FDL configuration splits the reference into 32 bands with Gaussian filters. Each target is compared with the matching pixel-shuffled ReM output. Those mean squared errors are added to the full-image mean squared error. Inference needs no reference image."
    ],
    tips: [
      "2× schematic · Matching outlines track the same position",
      "Rail detail · Individual band contrast is enhanced",
      "ReM schematic · Attention changes at step 17",
      "2× schematic · Drag to follow the pixels",
      "Training schematic · 32 band errors plus one full-image error"
    ]
  };

  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const number = n => String(n).padStart(2, "0");
  const tau = Math.PI * 2;
  function square(n) {
    const surface = document.createElement("canvas");
    surface.height = surface.width = n;
    return surface.getContext("2d");
  }

  // A small, real 2D Fourier example on one crop. The same radix-2 routine
  // runs on each row and column. The inverse uses conjugation and scaling.
  function fft2(real, imag, n) {
    function transform(start, stride) {
      for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        while (j & bit) { j ^= bit; bit >>= 1; }
        j ^= bit;
        if (i >= j) continue;
        const a = start + i * stride, b = start + j * stride;
        [real[a], real[b]] = [real[b], real[a]];
        [imag[a], imag[b]] = [imag[b], imag[a]];
      }
      for (let span = 1; span < n; span *= 2) {
        for (let k = 0; k < span; k++) {
          const cosine = Math.cos(Math.PI * k / span), sine = -Math.sin(Math.PI * k / span);
          for (let j = k; j < n; j += 2 * span) {
            const a = start + j * stride, b = a + span * stride;
            const r = real[b] * cosine - imag[b] * sine, i = real[b] * sine + imag[b] * cosine;
            real[b] = real[a] - r;
            imag[b] = imag[a] - i;
            real[a] += r;
            imag[a] += i;
          }
        }
      }
    }
    for (let i = 0; i < n; i++) transform(i * n, 1);
    for (let i = 0; i < n; i++) transform(i, n);
  }

  function filterBank(source) {
    const n = 128, count = n * n;
    const ctx = square(n);
    ctx.drawImage(source, 0, 0, n, n);
    const pixels = ctx.getImageData(0, 0, n, n).data;
    const real = new Float32Array(count), imag = new Float32Array(count);
    const band = new Uint8Array(count);
    const views = new Map();
    for (let i = 0; i < count; i++) {
      const x = i % n, y = Math.floor(i / n);
      const luma = pixels[i * 4] * .299 + pixels[i * 4 + 1] * .587 + pixels[i * 4 + 2] * .114;
      real[i] = (x + y) % 2 ? -luma : luma;
      const radius = Math.hypot(x - n / 2, y - n / 2) / (n * Math.SQRT1_2);
      band[i] = Math.max(1, 32 - Math.floor(radius * 32));
    }
    fft2(real, imag, n);
    function render(values, spectrum) {
      const c = square(n), frame = c.createImageData(n, n);
      const range = Math.max(...values) - Math.min(...values) || 1, min = Math.min(...values);
      for (let j = 0; j < count; j++) {
        const value = (values[j] - min) / range;
        const alpha = spectrum ? value ** 2.2 : value;
        frame.data[j * 4] = 6 + alpha * 214;
        frame.data[j * 4 + 1] = 10 + alpha * 252;
        frame.data[j * 4 + 2] = 30 + alpha * 283;
        frame.data[j * 4 + 3] = 255;
      }
      c.putImageData(frame, 0, 0);
      return c.canvas;
    }
    const spectrum = render(real.map((r, i) => Math.log1p(Math.hypot(r, imag[i]))), true);
    return {
      spectrum,
      get(step) {
        if (!views.has(step)) {
          const r = real.map((v, i) => band[i] === step ? v : 0);
          const im = imag.map((v, i) => band[i] === step ? -v : 0);
          fft2(r, im, n);
          for (let i = 0; i < count; i++) r[i] *= ((i % n + Math.floor(i / n)) % 2 ? -1 : 1) / count;
          views.set(step, render(r, false));
        }
        return views.get(step);
      }
    };
  }

  function glow(c, x, y, radius, color, intensity = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    c.save();
    c.globalAlpha *= intensity;
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    c.restore();
  }
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function caption(c, text, x, y, color = white, size = 23) {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = '500 ' + size + 'px "Space Grotesk","Microsoft YaHei",sans-serif';
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  function trace(c, color, width, ...points) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  function spark(c, x, y, color, size = 2) {
    glow(c, x, y, size * 5, color, .8);
    dot(c, x, y, size, white);
  }
  function glass(c, x, y, w, h, color, photo, strength = .8, tilt = -.42) {
    c.save();
    c.translate(x, y);
    c.transform(1, tilt, 0, 1, 0, 0);
    c.translate(-w / 2, -h / 2);
    const edge = c.createLinearGradient(0, 0, w, h);
    edge.addColorStop(0, white);
    edge.addColorStop(.26, color + "74");
    edge.addColorStop(.63, color + "bb");
    edge.addColorStop(1, white);
    c.beginPath();
    c.roundRect(0, 0, w, h, 4);
    c.fillStyle = color + "16";
    c.fill();
    if (photo) {
      c.save();
      c.clip();
      c.globalAlpha *= strength;
      c.drawImage(photo, 0, 0, w, h);
      c.restore();
    }
    c.lineWidth = 1.6;
    c.strokeStyle = edge;
    c.stroke();
    c.restore();
  }
  function grid(c, x, y, w, h, tint, count, tilt = -.42) {
    c.save();
    c.translate(x, y);
    c.transform(1, tilt, 0, 1, 0, 0);
    for (let i = 1; i < count; i++) {
      const pos = i / count - .5;
      trace(c, tint, 1, w * pos, -h / 2, w * pos, h / 2);
      trace(c, tint, 1, -w / 2, h * pos, w / 2, h * pos);
    }
    c.restore();
  }
  function ringMask(c, x, y, w, h, step, tilt, color) {
    c.save();
    c.translate(x, y);
    c.transform(1, tilt, 0, 1, 0, 0);
    c.scale(w, h);
    c.beginPath();
    c.rect(-.5, -.5, 1, 1);
    c.clip();
    const dr = Math.SQRT1_2 / 32;
    for (let n = 1; n <= 32; n++) {
      c.beginPath();
      c.arc(0, 0, (32.5 - n) * dr, 0, tau);
      c.strokeStyle = n === step ? color : color + "30";
      c.lineWidth = n === step ? dr : .003;
      c.stroke();
    }
    c.restore();
  }
  // Orthographic projection. Narrow screens wrap the signal onto a second row.
  const wide = { w: 1240, h: 470, nodes: [[128, 38], [376, 38], [703, 38], [1095, 38], [889, 430]], top: 214, bottom: 214 };
  const narrow = { w: 620, h: 812, nodes: [[136, 40], [463, 40], [162, 410], [474, 410], [317, 775]], top: 199, bottom: 565 };

  function machine(c, t, layout, texture, chinese) {
    const small = layout === narrow;
    const {nodes, top, bottom} = layout;
    const [[a], [b], [d], [e], [f, fy]] = nodes;
    const stage = [clamp(1 - Math.abs(t - .08) * 5), clamp(1 - Math.abs(t - .28) * 6),
      clamp(1 - Math.abs(t - .57) * 3), clamp(1 - Math.abs(t - .90) * 6)];
    const pulse = clamp((t - .34) / .44);
    const width = small ? 206 : 290;
    const typeSize = small ? 21 : 16;
    const current = Math.min(32, 1 + Math.floor(pulse * 32));
    c.save();
    const beamX = small ? t < .34 ? (a + (b - a) * t / .34) : (d + (e - d) * pulse) : a + (e - a) * t;
    c.translate(beamX, small && t < .34 ? top : bottom);
    c.scale(1.9, .38);
    glow(c, 0, 0, 136, t < .54 ? "#3598fe" : "#9460fd", .5);
    c.restore();
    for (let i = 0; i < 4; i++) {
      const [x, y] = nodes[i], lineY = i < 2 ? top : bottom;
      glow(c, x, lineY, 155 + 26 * stage[i], i < 2 ? "#326bdf" : "#8149ee", .17 + .28 * stage[i]);
      trace(c, colors[i] + "77", 1, x, y + (small ? 29 : 24), x, lineY - 110);
      spark(c, x, lineY - 110, colors[i], 1.8 + 1.8 * stage[i]);
    }

    // Optical paths cross the translucent planes. All progress derives from the scrubber.
    function beam(x1, x2, y, color, phase) {
      for (let i = -6; i <= 6; i++) {
        const dy = i * 7, offset = (phase + 1 + i * .18) % 1;
        const x = x1 + offset * (x2 - x1);
        const curve = dy * Math.sin(offset * Math.PI);
        c.beginPath();
        c.moveTo(x1, y);
        c.bezierCurveTo(x1 + 60, y + dy * 1.34, x2 - 60, y + dy * 1.34, x2, y);
        c.strokeStyle = color + (i ? "3e" : "97");
        c.lineWidth = i ? 1 : 2;
        c.stroke();
        spark(c, x, y + curve, color, i % 3 ? 1.4 : 2.3);
      }
    }
    beam(a, b, top, ice, t * 4);
    if (small) {
      const path = new Path2D("M 463 268 Q 463 343 390 343 H 67 Q 13 343 13 397 V 539 Q 13 565 62 565");
      c.strokeStyle = ice + "8f";
      c.lineWidth = 2;
      c.stroke(path);
      spark(c, 390 - ((t * 4) % 1) * 323, 343, ice, 3);
      trace(c, ice, 2, 247, 334, 232, 343, 247, 352);
    } else beam(b, d, top, ice, t * 4);
    beam(d, e, bottom, violet, t * 5);
    // DGM at scale 2. Each of the four offset layers gets a separate rim.
    glass(c, a - 75, top, 78, 103, ice, texture.low, 1);
    grid(c, a - 75, top, 78, 103, ice + "55", 8);
    for (let i = 0; i < 4; i++) {
      const x = a + i * (19 + 7 * stage[0]);
      glass(c, x, top, 68, 130, ice, texture.low, .20 + i * .12);
      grid(c, x, top, 68, 130, ice + "53", 4);
      spark(c, x + 34, top - 77, ice);
    }
    // FDM and the active annulus.
    const band = Math.min(32, 1 + Math.floor(t * 32));
    for (let j = 0; j < 3; j++) {
      const x = b + (j - 1) * (22 + 12 * stage[1]);
      glass(c, x, top, 112, 144, ice, texture.bank.spectrum, j === 2 ? .92 : .5);
      ringMask(c, x, top, 112, 144, j === 2 ? band : band + j + 3, -.42, ice);
    }
    // Thirty-two ordered reconstruction layers. A brighter face marks the update.
    const start = d - width / 2;
    for (let i = 0; i < 32; i++) {
      const x = start + width * i / 31;
      const color = i < 16 ? ice : violet;
      const active = i + 1 === current, face = i === 31 || i === 15;
      const h = 132 + (active ? 22 : 0);
      c.save();
      c.globalAlpha = active || face ? 1 : i < current ? .67 : .34;
      const photo = active || face || i % 8 === 0 ? texture.bank.get(i + 1) : null;
      glass(c, x, bottom, 58, h, color, photo, active ? .95 : face ? .72 : .26, -.64);
      if (active) {
        trace(c, white, 2.5, x - 29, bottom - h / 2 + 19, x + 29, bottom - h / 2 - 19);
        spark(c, x + 29, bottom - h / 2 - 19, color, 4);
      }
      c.restore();
    }
    caption(c, chinese ? "高频" : "High", d - width * .31, bottom + 113, ice, typeSize);
    caption(c, chinese ? "低频" : "Low", d + width * .31, bottom + 113, violet, typeSize);
    trace(c, white + "77", 1.5, d - 20, bottom + 113, d + 20, bottom + 113, d + 13, bottom + 109);
    // Sum precedes the final spatial rearrangement.
    const sum = (d + width / 2 + e - 77) / 2;
    glow(c, sum, bottom, 46, violet, .78);
    dot(c, sum, bottom, 21, "#1f1539");
    caption(c, "Σ", sum, bottom, white, 27);
    for (let i = 0; i < 3; i++) {
      const x = e - 41 + 24 * i;
      glass(c, x, bottom, 109, 151, violet, texture.high, .14);
      grid(c, x, bottom, 109, 151, violet + "55", 9);
    }
    glass(c, e + 42, bottom, 132, 169, violet, texture.high, 1);
    const scan = 102 - 120 * ease((t - .76) / .24);
    spark(c, e + scan, bottom - 84 - (scan - 42) * .42, violet, 3.5);
    // FDL compares both the intermediate outputs and the final image during training.
    const lineY = fy - (small ? 47 : 38);
    c.setLineDash([5, 6]);
    trace(c, gold + "9a", 1.5, d, bottom + 124, d, lineY, e, lineY, e, bottom + 124);
    c.setLineDash([]);
    spark(c, d, bottom + 124, gold);
    spark(c, e, bottom + 124, gold);
    for (const x of [d, e]) spark(c, x + (f - x) * (t * 3 % 1), lineY, gold, 2.6);
    spark(c, f, lineY, gold, 3.6);
  }

  // Four interleaved sets form the 2× example. A cell keeps its color and
  // its offset index on both journeys. Only the positions are interpolated.
  function rearrange(c, t, reverse, texture, chinese) {
    const phase = reverse ? 1 - t : t;
    const palette = [ice, "#66efdc", violet, "#ff9fcb"];
    const photo = reverse ? texture.high : texture.low;
    const n = 12;
    caption(c, chinese ? "2 × 2 小格" : "2 × 2 cells", 157, 32, white, 25);
    caption(c, chinese ? "4 个位置" : "4 offsets", 523, 32, white, 25);
    glow(c, 155, 215, 195, "#2974df", .25);
    glow(c, 525, 215, 195, "#7845ce", .24);
    c.save();
    c.globalAlpha = .36;
    glass(c, 157, 218, 241, 241, ice, photo, .53, -.16);
    grid(c, 157, 218, 241, 241, white + "8f", 6, -.16);
    for (let k = 0; k < 4; k++) {
      const x = 450 + k % 2 * 146, y = 146 + Math.floor(k / 2) * 144;
      glass(c, x, y, 118, 118, palette[k], photo, .45, -.16);
      grid(c, x, y, 118, 118, white + "80", 6, -.16);
    }
    c.restore();
    const direction = reverse ? -1 : 1;
    trace(c, white + "99", 2, 311, 216, 365, 216);
    trace(c, white + "99", 2, 338 + 16 * direction, 205, 338 + 27 * direction, 216, 338 + 16 * direction, 227);
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const k = (col % 2) + 2 * (row % 2);
        const d = ease((phase - k * .12 - (n - col - 1) * .009) / .54);
        const x1 = 157 + (col - 5.5) * 20, y1 = 218 + (row - 5.5) * 20 - (x1 - 157) * .16;
        const x2 = 450 + (col % 2) * 146 + (Math.floor(col / 2) - 2.5) * 20;
        const y2 = 146 + (row % 2) * 144 + (Math.floor(row / 2) - 2.5) * 20 - (x2 - 450 - (col % 2) * 146) * .16;
        const x = x1 + (x2 - x1) * d, y = y1 + (y2 - y1) * d + Math.sin(d * Math.PI) * (k < 2 ? -16 : 16);
        c.save();
        c.translate(x, y);
        c.transform(1, -.16, 0, 1, 0, 0);
        c.drawImage(photo, col * photo.width / n, row * photo.height / n, photo.width / n, photo.height / n, -9, -9, 18, 18);
        c.strokeStyle = palette[k];
        c.lineWidth = 1.45;
        c.strokeRect(-9, -9, 18, 18);
        c.restore();
      }
    }
  }

  function filter(c, step, bank, chinese) {
    const tint = step < 17 ? ice : violet;
    glow(c, 164, 206, 178, "#1881f7", .26);
    glow(c, 516, 206, 173, "#8756e9", .24);
    glass(c, 164, 198, 248, 248, ice, bank.spectrum, 1, 0);
    ringMask(c, 164, 198, 248, 248, step, 0, tint);
    glass(c, 516, 198, 248, 248, violet, bank.get(step), 1, 0);
    caption(c, "FFT", 164, 37, ice);
    caption(c, "IFFT", 516, 37, violet);
    trace(c, white + "94", 2, 314, 198, 366, 198, 354, 188);
    trace(c, white + "94", 2, 366, 198, 354, 208);
    caption(c, chinese ? "选中频带" : "Selected ring", 164, 366, white, 25);
    caption(c, chinese ? "对应纹理" : "Isolated band", 516, 366, white, 25);
  }
  function reconstruct(c, step, bank, chinese) {
    const high = step <= 16, tint = high ? ice : violet;
    const slot = i => 61 + (i - 1) * 18;
    for (let i = 1; i <= 32; i++) {
      const color = i < 17 ? ice : violet, x = slot(i);
      const active = i === step;
      c.fillStyle = i <= step ? color : color + "36";
      c.fillRect(x - 6, active ? 32 : 41, 12, active ? 38 : 20);
      if (active) spark(c, x, 71, color, 4);
    }
    caption(c, chinese ? "高频" : "High", 82, 98, ice);
    caption(c, chinese ? "低频" : "Low", 598, 98, violet);
    caption(c, "ReM  " + number(step) + " / 32", 340, 101, white, 25);
    const y = 235;
    glow(c, 210, y, 152, "#2e70d6", .22);
    glow(c, 455, y, 142, "#704cec", .27);
    trace(c, tint + "99", 2, 30, y, 610, y);
    trace(c, tint + "88", 2, 53, y, 53, 317, 537, 317, 537, y);
    for (let i = 0; i < 4; i++) {
      const x = 97 + 50 * i;
      trace(c, ice + "99", 1.5, x, y - 38, x, 155 + i * 8, 281 + i * 9, 155 + i * 8, 323, y);
      glass(c, x, y, 40, 84, ice, bank.get(step), .65, -.55);
      spark(c, x, y - 47, ice);
    }
    dot(c, 323, y, 25, "#252345");
    caption(c, "1×1", 323, y, white, 19);
    if (high) {
      for (let i = 0; i < 3; i++) {
        glass(c, 397 + i * 33, y, 62, 88, ice, bank.get(12 + i * 5), .76);
        spark(c, 428 + i * 33, y - 56, ice);
      }
    } else {
      for (let i = 0; i < 5; i++) {
        glass(c, 397 + i * 8, y, 29, 72 + 24 * Math.sin(i * 3.4), violet);
      }
      glass(c, 476, y, 48, 92, violet, bank.get(step), .63);
      grid(c, 476, y, 48, 92, violet, 4);
    }
    dot(c, 537, y, 14, "#392f5b");
    caption(c, "+", 537, y, white, 28);
    glass(c, 609, y, 62, 95, tint, bank.get(step), .84);
    trace(c, tint, 2, 609, y - 66, 609, 133, slot(step), 133, slot(step), 120);
    spark(c, slot(step), 120, tint, 3);
    caption(c, "RFA", 174, 362, ice, 25);
    caption(c, high ? "Hessian" : "CBAM", 441, 362, tint, 25);
    caption(c, chinese ? "更新" : "Update", 609, 362, white, 23);
  }

  function supervise(c, step, texture, chinese) {
    // Matching marks are schematic. No feature maps are passed off as targets.
    glow(c, 309, 202, 213, "#934814", .18);
    caption(c, chinese ? "网络的 32 个输出" : "32 model outputs", 244, 47, white, 24);
    caption(c, chinese ? "参考图的 32 个频带" : "32 reference bands", 244, 365, white, 24);
    for (let i = 1; i <= 32; i++) {
      const x = 43 + (i - 1) * 13, selected = i === step;
      trace(c, selected ? gold : gold + "3f", selected ? 3 : 1, x, 119, x, 295);
      dot(c, x, 207, selected ? 7 : 2.5, selected ? white : gold + "88");
      c.fillStyle = i <= 16 ? ice : violet;
      c.fillRect(x - 4, 94, 8, 28);
      c.fillStyle = gold;
      c.fillRect(x - 4, 291, 8, 28);
      if (selected) {
        glow(c, x, 207, 55, gold, .5);
        spark(c, x, 119, gold, 4);
        spark(c, x, 295, gold, 4);
        dot(c, x, 207, 24, "#31233a");
        caption(c, number(i), x, 207, white, 23);
      }
    }
    caption(c, "+", 496, 207, white, 37);
    caption(c, chinese ? "整图" : "Image", 585, 36, white, 24);
    caption(c, chinese ? "参考图" : "Target", 585, 378, white, 24);
    glass(c, 585, 114, 90, 90, ice, texture.high, 1, -.15);
    glass(c, 585, 301, 90, 90, gold, texture.reference, 1, -.15);
    trace(c, gold, 2, 585, 164, 585, 251);
    spark(c, 585, 207, gold, 4);
  }

  const glyph = path => '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none">' + path + '</svg>';
  const plus = glyph('<circle cx="12" cy="12" r="10"/><path d="M7 12h10m-5-5v10"/>');
  const play = glyph('<path d="M6 3l14 9-14 9z" fill="currentColor"/>');
  const pause = glyph('<path d="M8 4v16m8-16v16" stroke-width="4"/>');
  const replay = glyph('<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1.5 7"/>');
  const controls = '<div class="net-controls"><button class="net-play" type="button"></button><button class="net-replay" type="button">' + replay +
    '</button><input type="range" min="0" max="100" step="1"><span class="net-readout" aria-hidden="true"></span></div>';

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 760px)");
  let language, stopped = false;
  let changeLanguage, changeMotion;
  function mount(root, lang) {
    language = lang === "en" ? en : zh;
    root.innerHTML =
      '<div class="wrap net-overview"><div class="fd-kicker">03 / ARCHITECTURE</div>' +
      '<h2 class="fd-heading" id="net-heading"></h2><p class="fd-lead"></p>' +
      '<div class="net-machine"><canvas aria-hidden="true"></canvas>' +
      names.map((name, i) => '<a class="net-port" href="#modules" style="--net-tint:' + colors[i] + '"></a>').join("") +
      '</div>' + controls + '</div>' +
      '<div class="wrap net-inside" id="modules"><div class="fd-kicker">04 / INSIDE THE MODULES</div>' +
      '<h2 class="fd-heading"></h2><div role="tablist" class="net-tabs">' +
      names.map((name, i) => '<button role="tab" type="button" id="net-tab-' + i + '" aria-controls="net-panel" style="--net-tint:' + colors[i] + '">' + name + '</button>').join("") +
      '</div><div class="net-exhibit" role="tabpanel" id="net-panel" tabindex="0">' +
      '<div><div class="net-view"><div class="net-demo"><canvas aria-hidden="true"></canvas></div>' + controls +
      '</div><p class="net-note"></p></div><div class="net-explain"><div class="net-type"></div>' +
      '<h3 class="net-title"></h3><p class="net-description"></p><details class="net-extra"><summary></summary><p></p></details></div></div></div>';
    root.setAttribute("aria-labelledby", "net-heading");
    const get = selector => root.querySelector(selector);
    const ports = Array.from(root.querySelectorAll(".net-port"));
    const tabs = Array.from(root.querySelectorAll(".net-tabs button"));
    const panel = get(".net-exhibit");
    let selected = 0;
    let layout = wide, texture = null;
    const positions = [.44, .48, .32, .54, .39];
    const auto = () => !stopped && !motion.matches;

    // One timeline per exhibit. Pausing a timeline detaches it from scrolling.
    // Everything remains scrubbable, including when reduced motion is enabled.
    function timeline(container, main) {
      const canvas = container.querySelector("canvas"), c = canvas.getContext("2d");
      const slider = container.querySelector("input"), readout = container.querySelector(".net-readout");
      const toggle = container.querySelector(".net-play"), restart = container.querySelector(".net-replay");
      let progress = main ? .46 : positions[selected];
      let playing = auto(), manual = false, visible = false, frame = 0, last = 0;
      const banded = () => !main && selected !== 0 && selected !== 3;
      const duration = () => main ? 13600 : banded() ? 16400 : 6400;
      function sync() {
        const offset = banded() ? 1 : 0, n = banded() ? 31 : 100;
        const value = Math.round(progress * n) + offset;
        const title = (main ? language.timeline : language.types[selected]);
        toggle.innerHTML = playing ? pause : play;
        toggle.setAttribute("aria-label", (playing ? language.pause : language.play) + " · " + title);
        restart.setAttribute("aria-label", language.replay + " · " + title);
        slider.setAttribute("aria-label", title);
        slider.min = offset;
        slider.max = n + offset;
        slider.value = value;
        paint();
      }
      function paint() {
        const step = Math.round(progress * 31) + 1;
        const val = banded() ? step : Math.round(progress * 100);
        const display = main ? language.stages[progress < .18 ? 0 : progress < .34 ? 1 : progress < .78 ? 2 : 3]
          : banded() ? number(step) + " / 32" : val + "%";
        if (slider.valueAsNumber !== val) slider.value = val;
        if (display !== readout.textContent) readout.textContent = display;
        slider.style.setProperty("--net-pct", (banded() ? (step - 1) / 31 : progress) * 100 + "%");
        slider.setAttribute("aria-valuetext", main ? display + " " + val + "%" : display);
        if (!texture || !c || !visible) return;
        const w = main ? layout.w : 680, h = main ? layout.h : 412;
        c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
        c.clearRect(0, 0, w, h);
        const chinese = language === zh;
        if (main) machine(c, progress, layout, texture, chinese);
        else if (selected === 1) filter(c, step, texture.bank, chinese);
        else if (selected === 2) reconstruct(c, step, texture.bank, chinese);
        else if (selected === 4) supervise(c, step, texture, chinese);
        else rearrange(c, progress, selected === 3, texture, chinese);
      }
      function tick(now) {
        frame = 0;
        const dt = last ? now - last : 0;
        if (!last || dt >= (banded() ? 100 : 32)) {
          const old = Math.round(progress * 31);
          last = now;
          progress += Math.min(200, dt) / duration();
          if (progress > 1) progress = 0;
          if (!banded() || old !== Math.round(progress * 31)) paint();
        }
        loop();
      }
      function loop() {
        if (playing && visible && !document.hidden && texture) {
          if (!frame) frame = requestAnimationFrame(tick);
        } else {
          if (frame) cancelAnimationFrame(frame);
          frame = last = 0;
        }
      }
      function setPlay(value, explicit) {
        manual = explicit;
        playing = value;
        if (playing && progress >= 1) progress = 0;
        sync();
        loop();
      }
      toggle.addEventListener("click", () => setPlay(!playing, true));
      restart.addEventListener("click", () => { progress = 0; setPlay(true, true); });
      slider.addEventListener("input", () => {
        progress = (slider.valueAsNumber - Number(slider.min)) / (Number(slider.max) - Number(slider.min));
        setPlay(false, true);
      });
      new ResizeObserver(() => {
        const scale = Math.min(2, devicePixelRatio);
        canvas.width = Math.round(canvas.clientWidth * scale);
        canvas.height = Math.round(canvas.clientHeight * scale);
        paint();
      }).observe(canvas.parentElement);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) paint();
        loop();
      }).observe(canvas);
      document.addEventListener("visibilitychange", loop);
      if (main) {
        window.addEventListener("scroll", () => {
          if (!visible || !playing || manual) return;
          const rect = canvas.getBoundingClientRect();
          progress = clamp((innerHeight * .79 - rect.top) / (innerHeight * .48 + rect.height * .44));
        }, { passive: true });
      }
      return {
        sync, ready() { paint(); loop(); },
        pause(value) { if (value || !manual) setPlay(!value, false); },
        select(i) {
          positions[selected] = progress;
          selected = i;
          progress = positions[selected];
          sync();
        }
      };
    }
    const overview = timeline(get(".net-overview"), true);
    const inside = timeline(get(".net-inside"), false);
    function labelPanel() {
      tabs.forEach((tab, i) => {
        tab.setAttribute("aria-selected", i === selected);
        tab.tabIndex = i === selected ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", tabs[selected].id);
      panel.style.setProperty("--net-tint", colors[selected]);
      get(".net-type").textContent = language.types[selected];
      get(".net-title").textContent = language.titles[selected];
      get(".net-description").textContent = language.text[selected];
      get(".net-note").textContent = selected === 1 && texture?.simulated
        ? (language === zh ? "条纹示意 · 单频带对比度已增强" : "Stripe example · Individual band contrast is enhanced")
        : language.tips[selected];
      get(".net-extra summary").textContent = language.details;
      get(".net-extra p").textContent = language.tech[selected];
      inside.sync();
    }
    function select(i) {
      inside.select(i);
      labelPanel();
    }
    function arrange() {
      layout = compact.matches ? narrow : wide;
      overview.sync();
    }
    compact.addEventListener("change", arrange);
    ports.forEach((port, i) => {
      for (const shape of [wide, narrow]) {
        const prefix = shape === wide ? "--net-wide-" : "--net-narrow-";
        port.style.setProperty(prefix + "x", shape.nodes[i][0] * 100 / shape.w + "%");
        port.style.setProperty(prefix + "y", shape.nodes[i][1] * 100 / shape.h + "%");
      }
      port.addEventListener("click", () => {
        select(i);
        tabs[i].focus({ preventScroll: true });
      });
    });
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", event => {
        const n = tabs.length;
        const keys = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select(keys[event.key]);
        tabs[selected].focus();
      });
    });
    changeLanguage = lang => {
      language = lang === "en" ? en : zh;
      get(".net-overview h2").textContent = language.title;
      get(".net-overview p").textContent = language.intro;
      get(".net-inside h2").textContent = language.inside;
      get(".net-tabs").setAttribute("aria-label", language.sections);
      ports.forEach((port, i) => {
        port.innerHTML = names[i] + (i === 2 ? " × 32" : "") +
          (i !== 3 ? "<small>" + language.ports[i] + "</small>" : "") + plus;
      });
      labelPanel();
      overview.sync();
    };
    changeMotion = () => {
      overview.pause(!auto());
      inside.pause(!auto());
    };
    motion.addEventListener("change", changeMotion);
    arrange();
    changeLanguage(lang);

    function image(name) {
      return new Promise(resolve => {
        const photo = new Image();
        photo.onload = () => resolve(photo);
        photo.onerror = () => resolve(null);
        photo.src = "assets/urban-" + name + "-patch.png";
      });
    }
    const preload = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      const [low, high, reference] = await Promise.all(["bicubic", "fdsr", "hr"].map(image));
      // Keep a labeled stripe example if images fail or file:// blocks pixel reads.
      let bank;
      if (low) {
        try { bank = filterBank(low); } catch { /* Opaque local origin. */ }
      }
      const fallback = square(96);
      fallback.fillStyle = "#1d3150";
      fallback.fillRect(0, 0, 96, 96);
      for (let x = -96; x < 96; x += 10) trace(fallback, ice, 2, x, 96, x + 96, 0);
      texture = {
        low: low || fallback.canvas, high: high || fallback.canvas, reference: reference || fallback.canvas,
        bank: bank || filterBank(fallback.canvas), simulated: !bank
      };
      if (!bank) labelPanel();
      overview.ready();
      inside.ready();
    }, { rootMargin: "650px" });
    preload.observe(root);
  }

  window.FDSRNetwork = {
    mount,
    setLanguage(lang) { changeLanguage?.(lang); },
    setPaused(value) {
      if (stopped === Boolean(value)) return;
      stopped = Boolean(value);
      changeMotion?.();
    }
  };
})();

