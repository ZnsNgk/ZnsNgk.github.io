(() => {
  'use strict';

  // The four rows of Fig. 11 share the same high-to-low step index.
  const rows = ['spatial', 'spectrum', 'fdl-spatial', 'fdl-spectrum'];
  const pad = n => String(n).padStart(2, '0');
  const copy = {
    zh: {
      title: '这一步，恢复了什么？',
      intro: '对比同一幅插画的两种训练方式。FDSR 用最终图像检查重建效果。加入分频监督（FDL）后，每一步还要与高清原图中对应的频段对照。',
      play: '从当前步骤播放', replay: '从第 1 步重播', pause: '暂停播放', prev: '上一步', next: '下一步',
      range: '重建步骤', high: '高频 · 细节', low: '低频 · 色块', step: n => `第 ${n} 步，共 32 步`,
      band: '目标频段示意', plain: '仅监督最终图像', guided: '增加逐步监督',
      space: '图像', spectrum: '频谱', zoom: '同步放大', reset: '恢复原尺寸',
      hint: '点按图像或频谱，同步放大两组结果。', zoomHint: '已放大 3 倍。再次点按即可还原。',
      loading: '正在载入此步的四张图…', error: '本步图像载入失败', retry: '重试',
      notes: [
        '从头饰边缘的细线看起。前面的步骤主要处理亮度变化快的部分，平坦区域的颜色还很少。',
        '留意额前的流苏与衣领的纹路。加入分频监督后，轮廓逐渐分明，频谱上也开始出现亮环。',
        '比较两幅频谱。加入分频监督后，明亮的环带更集中。随着步数增加，它会向代表低频的中心收拢。',
        '最后几步主要呈现色彩和大块明暗。第 32 步只是一层分量，完整的超分图像要合并全部 32 步才能得到。'
      ],
      takeaway: '分工更清楚，也有代价。',
      tradeoff: '加入分频监督后，更容易从频谱判断各步在处理什么。但这种约束减少了模型自由调整的空间，在论文的标准测试中，重建分数也有所下降。',
      source: '论文图 11 · Comic ×2 · 每张图独立归一化，亮度不能直接跨步比较。', code: '查看可视化代码'
    },
    en: {
      title: 'What did this step recover?',
      intro: 'Two models, one illustration. FDSR learns by comparing the final image with a reference. Frequency division loss (FDL) also checks each step against the matching band of the high-resolution image.',
      play: 'Play from this step', replay: 'Replay from step 1', pause: 'Pause', prev: 'Previous step', next: 'Next step',
      range: 'Reconstruction step', high: 'High · Detail', low: 'Low · Color', step: n => `Step ${n} of 32`,
      band: 'Target band illustration', plain: 'Final image only', guided: 'Per-step supervision',
      space: 'Image', spectrum: 'Spectrum', zoom: 'Zoom both views', reset: 'Reset zoom',
      hint: 'Select an image or spectrum to zoom both models together.', zoomHint: '3× magnification. Select again to reset.',
      loading: 'Loading all four views…', error: 'Couldn’t load this step', retry: 'Retry',
      notes: [
        'Start with the fine lines along the headdress. The early steps mostly capture rapid changes in brightness, with little color from flat regions.',
        'Look at the tassels and the embroidered collar. With FDL, contours become distinct and a bright ring begins to emerge in the spectrum.',
        'Compare the spectra. With FDL, the bright band is more concentrated. As you move forward, it contracts toward the low frequencies at the center.',
        'The last steps contribute broad areas of light and color. Step 32 is a single component. The final image combines all 32 outputs.'
      ],
      takeaway: 'Clearer roles come at a cost.',
      tradeoff: 'With FDL, the spectra make it easier to see what each step contributes. That constraint leaves less freedom to adjust the reconstruction, and the model scores lower on the paper’s standard benchmarks.',
      source: 'Fig. 11 · Comic ×2 · Views are normalized separately, so brightness cannot be compared across steps.', code: 'Visualization code'
    }
  };
  const paths = {
    play: '<path fill="currentColor" stroke="none" d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z"/>',
    pause: '<path stroke-width="4" d="M8 5v14M16 5v14"/>',
    replay: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    prev: '<path d="m15 5-7 7 7 7"/>', next: '<path d="m9 5 7 7-7 7"/>',
    zoom: '<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5.5 5.5M7 10h6M10 7v6"/>',
    link: '<path d="M6 18 18 6M7 6h11v11"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${paths[name]}</svg>`;
  const model = i => `
    <div class="lab-model">
      <h3>FDSR${i ? ' + FDL' : ''}<span data-lab="${i ? 'guided' : 'plain'}"></span></h3>
      ${['space','spectrum'].map(key => `
        <button type="button" class="lab-view">
          <span class="lab-frame"></span><span class="lab-caption" data-lab="${key}"></span>
        </button>`).join('')}
    </div>`;

  let changeLanguage, stopPlayback;
  function mount(root, language) {
    let t = copy[language];
    let step = 28, displayed = 0, zoomed = -1;
    let playing = false, near = false, visible = false;
    let clock, scrub;
    const $ = sel => root.querySelector(sel);
    root.innerHTML = `
      <div class="wrap">
        <div class="fd-kicker">05 / INTERPRETABILITY</div>
        <h2 class="fd-heading" id="lab-title" data-lab="title"></h2>
        <p class="fd-lead" data-lab="intro"></p>
        <div class="lab-player" role="group" aria-labelledby="lab-title">
          <div class="lab-tools">
            <div class="lab-transport">
              <button type="button" class="lab-prev">${icon('prev')}</button>
              <button type="button" class="lab-play"></button>
              <button type="button" class="lab-next">${icon('next')}</button>
            </div>
            <div class="lab-timeline">
              <input type="range" min="1" max="32" step="1" value="28" aria-describedby="lab-note">
              <div class="lab-scale"><span data-lab="high"></span><span data-lab="low"></span></div>
            </div>
            <div class="lab-readout">
              <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M0 36h72M36 0v72" opacity=".45"/>
                ${[7,14,21,28,34].map(r => `<circle cx="36" cy="36" r="${r}"/>`).join('')}
                <circle class="lab-band" cx="36" cy="36" stroke-width="3"/>
              </svg>
              <span><strong></strong> / 32</span>
            </div>
          </div>
          <div class="lab-canvas">
            ${model(0)}${model(1)}
            <div class="lab-status" role="status" hidden>
              <span></span><button type="button" data-lab="retry" hidden></button>
            </div>
          </div>
          <div class="lab-help">${icon('zoom')}<span></span></div>
          <p id="lab-note"></p>
        </div>
        <div class="lab-credit">
          <span data-lab="source"></span>
          <a href="https://github.com/ZnsNgk/FDSR/blob/main/visualisation/main.py" target="_blank" rel="noopener noreferrer"><span data-lab="code"></span>${icon('link')}</a>
        </div>
        <p class="lab-end"><strong data-lab="takeaway"></strong> <span data-lab="tradeoff"></span></p>
      </div>`;

    const player = $('.lab-player'), slider = $('.lab-timeline input');
    const views = [...root.querySelectorAll('.lab-view')];
    const play = $('.lab-play'), prev = $('.lab-prev'), next = $('.lab-next');
    const status = $('.lab-status'), retry = $('.lab-status button');
    const label = (el, name) => {
      el.setAttribute('aria-label', name);
      el.title = name;
    };
    function describeViews() {
      views.forEach((view, i) => {
        const active = zoomed === i % 2;
        const model = i < 2 ? 'FDSR' : 'FDSR + FDL';
        label(view, [model, i % 2 ? t.spectrum : t.space, t.step(step), active ? t.reset : t.zoom].join(' · '));
        view.setAttribute('aria-pressed', active);
      });
      $('.lab-help span').textContent = zoomed < 0 ? t.hint : t.zoomHint;
    }
    function updateControls() {
      const key = playing ? 'pause' : step === 32 ? 'replay' : 'play';
      label(play, t[key]);
      if (play.dataset.icon !== key) {
        play.dataset.icon = key;
        play.innerHTML = icon(key);
      }
      prev.disabled = step === 1;
      next.disabled = step === 32;
    }
    function describeStep() {
      slider.value = step;
      slider.setAttribute('aria-valuetext', t.step(step));
      slider.style.setProperty('--progress', `${100 * (step - 1) / 31}%`);
      $('.lab-readout strong').textContent = pad(step);
      $('.lab-band').setAttribute('r', 2 + 31 * (32 - step) / 31);
      $('#lab-note').textContent = t.notes[step <= 8 ? 0 : step <= 20 ? 1 : step <= 29 ? 2 : 3];
      updateControls();
      describeViews();
    }
    changeLanguage = lang => {
      t = copy[lang];
      root.querySelectorAll('[data-lab]').forEach(el => el.textContent = t[el.dataset.lab]);
      label(prev, t.prev);
      label(next, t.next);
      $('.lab-readout').title = t.band;
      slider.setAttribute('aria-label', t.range);
      $('.lab-status span').textContent = retry.hidden ? t.loading : t.error;
      describeStep();
    };

    // Reuse in-flight and downloaded images. Only force decoding for a step
    // about to be displayed, leaving the browser free to discard other bitmaps.
    const cache = new Map();
    function imageFor(name, n, priority) {
      const src = `assets/steps/${name}-${pad(n)}.webp`;
      const cached = cache.get(src);
      if (cached) {
        if (priority === 'high') cached.img.fetchPriority = 'high';
        return cached.ready;
      }
      const img = new Image(250, 362);
      img.alt = '';
      img.decoding = 'async';
      img.fetchPriority = priority;
      const ready = new Promise(resolve => {
        img.onload = () => resolve(img);
        img.onerror = () => { cache.delete(src); resolve(null); };
      });
      cache.set(src, {img, ready});
      img.src = src;
      return ready;
    }
    function download(n, priority) {
      return Promise.all(rows.map(name => imageFor(name, n, priority)));
    }
    async function load(n, priority) {
      const images = await download(n, priority);
      if (images.includes(null)) return null;
      try {
        await Promise.all(images.map(img => img.decode()));
        return images;
      } catch {
        for (const img of images) cache.delete(img.getAttribute('src'));
        return null;
      }
    }
    function schedule() {
      clearTimeout(clock);
      if (!playing || !visible || document.hidden || displayed !== step) return;
      if (step === 32) return stopPlayback();
      if (!navigator.connection?.saveData) load(step + 1, 'auto');
      clock = setTimeout(() => select(step + 1), 880);
    }
    stopPlayback = () => {
      playing = false;
      schedule();
      updateControls();
    };
    async function render(priority = 'high') {
      if (displayed === step) return schedule();
      const n = step;
      const images = await load(n, priority);
      if (n !== step) return;
      if (!images) {
        if (priority === 'low') return;
        stopPlayback();
        $('.lab-status span').textContent = t.error;
        retry.hidden = false;
        return;
      }
      views.forEach((view, i) => view.firstElementChild.replaceChildren(images[i]));
      displayed = n;
      status.hidden = true;
      player.classList.remove('lab-busy');
      schedule();
    }
    function select(n, dragging = false) {
      clearTimeout(clock);
      clearTimeout(scrub);
      step = n;
      describeStep();
      const busy = displayed !== n;
      player.classList.toggle('lab-busy', busy);
      status.hidden = !busy;
      retry.hidden = true;
      $('.lab-status span').textContent = t.loading;
      if (dragging) scrub = setTimeout(render, 65);
      else render();
    }
    slider.addEventListener('input', () => {
      stopPlayback();
      select(Number(slider.value), true);
    });
    prev.onclick = () => { stopPlayback(); select(step - 1); };
    next.onclick = () => { stopPlayback(); select(step + 1); };
    retry.onclick = () => select(step);
    play.onclick = () => {
      if (playing) return stopPlayback();
      playing = true;
      select(step === 32 ? 1 : step);
    };

    // Zoom matching domains at the same coordinates for a direct comparison.
    function aim(view, event) {
      const r = view.firstElementChild.getBoundingClientRect();
      const clamp = x => Math.max(0, Math.min(100, x));
      const x = event ? clamp(100 * (event.clientX - r.left) / r.width) : 50;
      const y = event ? clamp(100 * (event.clientY - r.top) / r.height) : 50;
      player.style.setProperty('--lab-origin', `${x}% ${y}%`);
    }
    views.forEach((view, i) => {
      view.onclick = event => {
        if (displayed !== step) return;
        stopPlayback();
        zoomed = zoomed === i % 2 ? -1 : i % 2;
        aim(view, event.detail ? event : null);
        describeViews();
      };
      view.onpointermove = event => {
        if (zoomed === i % 2 && event.pointerType === 'mouse') aim(view, event);
      };
    });
    player.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        zoomed = -1;
        describeViews();
      }
    });
    changeLanguage(language);
    // Start after the hero, one quartet at a time. Follow the most recent
    // selection in playback order, wrapping from step 32 back to step 1.
    const pending = new Set(Array.from({length: 32}, (_, i) => i + 1));
    let idle = false, warming = false;
    function canWarm() {
      const connection = navigator.connection;
      return !document.hidden && navigator.onLine !== false && !connection?.saveData &&
        !['slow-2g', '2g'].includes(connection?.effectiveType);
    }
    async function warm() {
      if (!idle || warming || !canWarm()) return;
      warming = true;
      try {
        while (pending.size && canWarm()) {
          let n = step;
          while (!pending.has(n)) n = n % 32 + 1;
          pending.delete(n);
          if (!near && n === step) await render('low');
          else await download(n, 'low');
        }
      } finally {
        warming = false;
      }
    }
    function afterLoad() {
      const start = () => { idle = true; warm(); };
      if ('requestIdleCallback' in window) requestIdleCallback(start, {timeout: 1200});
      else setTimeout(start, 200);
    }
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, {once: true});
    window.addEventListener('online', warm);
    navigator.connection?.addEventListener?.('change', warm);
    document.addEventListener('visibilitychange', warm);
    document.addEventListener('visibilitychange', schedule);
    if ('IntersectionObserver' in window) {
      const preload = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        preload.disconnect();
        if (!near) select(step);
        near = true;
      }, {rootMargin: '420px'});
      preload.observe(player);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !near) {
          near = true;
          select(step);
        } else schedule();
      }).observe(player);
    } else {
      visible = true;
      select(step);
    }
  }
  window.FDSRLab = {
    mount,
    setLanguage(lang) { changeLanguage?.(lang); },
    setPaused(paused) { if (paused) stopPlayback?.(); }
  };
})();
