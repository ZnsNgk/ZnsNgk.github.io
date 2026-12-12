// Compare an editable 3×3 filter with the trained LeNet C1 filters.
(() => {
  'use strict';
  const side = 28, count = side * side;
  const kernels = [
    [-1, 0, 1, -1, 0, 1, -1, 0, 1],
    [-1,-1,-1,  0, 0, 0,  1, 1, 1],
    [ 0,-1, 0, -1, 4,-1,  0,-1, 0],
    [ 0, 0, 0,  0, 1, 0,  0, 0, 0]
  ];
  const text = {
    filters: ['卷积核', 'Filter'],
    vertical: ['竖边', 'Vertical'], horizontal: ['横边', 'Horizontal'],
    outline: ['轮廓', 'Outline'], custom: ['自定义', 'Custom'],
    pooling: ['池化方式', 'Pooling'], max: ['最大池化', 'Max pool'], avg: ['平均池化', 'Avg pool'],
    input: ['输入', 'Input'], kernel: ['像素 × 权重', 'Pixel × weight'],
    feature: ['特征图', 'Features'], pooled: ['池化结果', 'Pooled'],
    maxShort: ['最大', 'Max'], avgShort: ['平均', 'Avg'],
    sum: ['求和', 'Sum'], raw: ['原值', 'Raw'],
    auto: ['自动扫描', 'Scan'], stop: ['暂停', 'Pause'],
    prev: ['上一个位置', 'Previous position'], next: ['下一个位置', 'Next position'],
    seek: ['扫描位置', 'Scan position'], peak: ['定位最强响应', 'Find the strongest response'],
    row: ['行', 'Row'], col: ['列', 'Column'],
    move: ['拖动或按方向键移动窗口', 'Drag or use the arrow keys to move the window'],
    click: ['点击修改权重', 'Click to change this weight'],
    learned: ['LeNet 第一层卷积核', 'LeNet first-layer filter'],
    weights: ['权重', 'Weights'], bias: ['偏置', 'Bias'],
    copy: [
      '点击格子可改 3×3 教学核的权重。切到 LeNet 试试训练好的 5×5 卷积核。边界外补 0。',
      'Tap a cell to edit this 3×3 filter or try a trained 5×5 LeNet filter. Values outside the image are zero.'
    ],
    trained: [
      '这里显示 LeNet 的 25 个权重。每一项与对应像素相乘，再求和并加上偏置。图像边界外补 0。',
      'Each of these 25 LeNet weights multiplies one pixel. Add the bias to the sum. Pixels outside the image are zero.'
    ],
    empty: ['手写板已清空。写一个数字或选择样本，观察笔画变化。', 'The pad is empty. Draw a digit or pick a sample to see its features.'],
    active: ['ReLU 把负值变为 0。', 'ReLU sets negative values to zero.'],
    inactive: ['橙色表示负值。', 'Orange marks negative values.'],
    poolMax: ['每组 2×2 取最大值。', 'Keep the largest value in each 2×2 block.'],
    poolAvg: ['每组 2×2 取平均值。', 'Average the four values in each 2×2 block.']
  };
  const effects = [
    ['右侧比左侧亮时，响应为正。', 'The response is positive when the right side is brighter than the left.'],
    ['下方比上方亮时，响应为正。', 'The response is positive when the bottom is brighter than the top.'],
    ['中心比上下左右四点的平均值亮时，响应为正。', 'The response is positive when the center is brighter than the average of its four neighbors.'],
    ['点击权重，在 −1、0、1 之间切换。', 'Tap a weight to cycle through −1, 0 and 1.']
  ];
  const icons = {
    vertical: '<path d="M5 5v14M12 2v20M19 5v14"/>',
    horizontal: '<path d="M5 5h14M2 12h20M5 19h14"/>',
    outline: '<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
    custom: '<path d="M3 6h6m4 0h8M3 17h10m4 0h4"/><circle cx="10" cy="6" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
    auto: '<path fill="currentColor" d="M6 4l13 8L6 20Z"/>',
    stop: '<path stroke-width="4" d="M8 5v14M16 5v14"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    peak: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>'
  };
  const svg = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${icons[key]}</svg>`;
  const clamp = (i, n) => Math.max(0, Math.min(n-1, i));
  const fmt = v => (Math.abs(v) < .005 ? 0 : v).toFixed(2).replace('-', '−');
  const raw = new Float64Array(count), activation = new Float64Array(count), pooled = new Float64Array(count / 4);
  function pixel(index,i) {
    const x = index % side + i % size - pad;
    const y = Math.floor(index / side) + Math.floor(i / size) - pad;
    return x < 0 || x >= side || y < 0 || y >= side ? 0 : input[y*side+x];
  }
  const block = i => Math.floor(i / 14) * 56 + (i % 14) * 2;
  const sub = [0, 1, 28, 29];
  let root, maps, cells, shapes, slider, input, observer, resize, timer, lang = 0;
  let filter = 0, relu = true, avg = false, pos = 0, strongest = 0;
  let size = 3, pad = 1, bias = 0;
  let visible = true, pending = false;
  const t = key => text[key][lang];
  const find = s => root.querySelector(s);

  function stage(key, size) {
    const center = key === 'kernel'
      ? `<div class="kl-matrix">${Array.from({length:9}, (_,i) => `<button type="button" data-weight="${i}"><span></span><b></b></button>`).join('')}</div>
         <div class="kl-trained" hidden></div>`
      : `<canvas width="448" height="448" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${size === 14 ? 196 : count}" data-map="${key}"></canvas>`;
    return `<div class="kl-stage kl-${key}">
      <div class="kl-label"><strong data-kl="${key}"></strong><span>${size} × ${size}</span></div>
      <div class="kl-surface">${center}</div>
      <div class="kl-read"></div>
    </div>`;
  }
  function mount(el, pixels, language) {
    pause();
    observer?.disconnect();
    resize?.disconnect();
    root = el;
    visible = true;
    const trained = window.CNNDigits?.kernels || [];
    kernels.splice(4, kernels.length-4, ...trained);
    root.innerHTML = `
      <div class="kl-settings">
        <div class="kl-switch kl-filter" role="group">
          ${['vertical','horizontal','outline','custom'].map((key,i) =>
            `<button type="button" data-filter="${i}">${svg(key)}<span data-kl="${key}"></span></button>`).join('')}
          <select ${trained.length ? '' : 'hidden'}><option hidden disabled value="">LeNet</option>
            ${trained.map((w,i) => `<option value="${4+i}">C1 · ${i+1}</option>`).join('')}</select>
        </div>
        <button class="kl-relu" type="button" role="switch">ReLU<span></span></button>
        <div class="kl-switch kl-pool" role="group">
          <button type="button" data-pool="0" data-kl="max"></button><button type="button" data-pool="1" data-kl="avg"></button>
        </div>
      </div>
      <div class="kl-flow">
        ${stage('input',28)}${stage('kernel',3)}${stage('feature',28)}${stage('pooled',14)}
        <svg class="kl-guides" aria-hidden="true">
          <path stroke="#86cfff" fill="#6dc6ff"/><path stroke="#bca5ff" fill="#996aff"/><path stroke="#68e5ff" fill="#68e5ff"/>
        </svg>
      </div>
      <div class="kl-scan">
        <button type="button" class="kl-play"></button>
        <button type="button" class="kl-prev">${svg('prev')}</button>
        <input type="range" min="1" max="${count}" step="1">
        <button type="button" class="kl-next">${svg('next')}</button>
        <span class="kl-count"></span>
        <button type="button" class="kl-peak">${svg('peak')}</button>
      </div>
      <div class="kl-note"><span></span><span></span></div>`;
    shapes = [...root.querySelectorAll('.kl-surface')];
    maps = [...root.querySelectorAll('[data-map]')];
    cells = [...root.querySelectorAll('[data-weight]')];
    slider = find('input');
    slider.oninput = () => move(Number(slider.value) - 1);
    slider.onkeydown = e => keyMove(e, false);
    maps.forEach(bindMap);
    find('.kl-play').onclick = toggle;
    find('.kl-prev').onclick = () => move(pos - 1);
    find('.kl-next').onclick = () => move(pos + 1);
    find('.kl-peak').onclick = () => move(strongest);
    find('.kl-relu').onclick = () => { relu = !relu; update(); };
    find('select').onchange = e => { filter = Number(e.target.value); update(); };
    root.querySelectorAll('[data-pool]').forEach(btn => {
      btn.onclick = () => { avg = btn.dataset.pool === '1'; update(); };
    });
    root.querySelectorAll('[data-filter]').forEach(btn => {
      btn.onclick = () => { filter = Number(btn.dataset.filter); update(); };
    });
    cells.forEach((cell,i) => {
      cell.onclick = () => {
        if (filter !== 3) kernels[3] = kernels[filter].slice();
        filter = 3;
        const w = kernels[3][i];
        kernels[3][i] = w >= 1 ? -1 : w + 1;
        update();
      };
    });
    setLanguage(language);
    setInput(pixels);
    observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (!visible) pause();
      else if (pending) update(true);
    }, {rootMargin:'60px 0px'});
    observer.observe(find('.kl-flow'));
    resize = new ResizeObserver(guides);
    resize.observe(find('.kl-flow'));
    document.addEventListener('visibilitychange', pauseWhenHidden);
  }
  function pauseWhenHidden() { if (document.hidden) pause(); }
  function setLanguage(code) {
    lang = code === 'en' ? 1 : 0;
    if (!root) return;
    root.querySelectorAll('[data-kl]').forEach(node => { node.textContent = t(node.dataset.kl); });
    for (const [node,key] of [['.kl-filter','filters'],['.kl-pool','pooling'],['input','seek'],['select','learned'],['.kl-prev','prev'],['.kl-next','next'],['.kl-peak','peak']]) {
      const el = find(node);
      el.setAttribute('aria-label', t(key));
      if (el.tagName === 'BUTTON') el.title = t(key);
    }
    maps.forEach(el => {
      el.title = t('move');
      el.setAttribute('aria-label', t(el.dataset.map) + ' · ' + t('move'));
    });
    playLabel();
    if (input) update(pending);
  }
  function setInput(pixels) {
    input = pixels || new Float32Array(784);
    if (root) {
      pause();
      // Avoid repainting three offscreen maps on every pen move in the other lesson.
      if (visible) update(true);
      else pending = true;
    }
  }
  function move(index) {
    pause();
    pos = clamp(index, count);
    inspect();
  }
  function keyMove(e, pool) {
    const n = pool ? 14 : 28;
    const i = pool ? Math.floor(pos / 56) * 14 + Math.floor((pos % side) / 2) : pos;
    const keys = {ArrowLeft:i-1, ArrowRight:i+1, ArrowUp:i-n, ArrowDown:i+n, Home:0, End:n*n-1};
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    const v = clamp(keys[e.key],n*n);
    move(pool ? block(v) : v);
  }
  function bindMap(el, i) {
    function point(event) {
      const box = el.getBoundingClientRect(), n = i === 2 ? 14 : 28;
      const coord = u => clamp(Math.floor(u*n), n);
      const x = coord((event.clientX-box.left) / box.width), y = coord((event.clientY-box.top) / box.height);
      move(i === 2 ? block(y*14+x) : y*side+x);
    }
    el.onkeydown = e => keyMove(e, i === 2);
    el.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      point(e);
    };
    el.onpointermove = e => { if (el.hasPointerCapture(e.pointerId)) point(e); };
  }
  function playLabel() {
    const key = timer ? 'stop' : 'auto';
    find('.kl-play').innerHTML = svg(key) + '<span>' + t(key) + '</span>';
  }
  function pause() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    playLabel();
  }
  function toggle() {
    if (timer) return pause();
    timer = setInterval(() => {
      pos = (pos+1) % count;
      inspect();
    }, 100);
    playLabel();
  }

  function update(jump = false) {
    pending = false;
    const learned = filter >= 4;
    size = learned ? 5 : 3;
    pad = (size-1)/2;
    bias = learned ? window.CNNDigits.biases[filter-4] : 0;
    let peak = 0;
    strongest = 0;
    for (let i = 0; i < count; ++i) {
      let sum = bias;
      for (let j = 0; j < size*size; ++j) sum += pixel(i,j) * kernels[filter][j];
      raw[i] = sum;
      activation[i] = relu ? Math.max(0, sum) : sum;
      const strength = Math.abs(activation[i]);
      if (strength > peak) { peak = strength; strongest = i; }
    }
    for (let i = 0; i < pooled.length; ++i) {
      const values = sub.map(delta => activation[block(i)+delta]);
      pooled[i] = avg ? values.reduce((a,b) => a+b, 0)/4 : Math.max(...values);
    }
    if (jump) pos = peak ? strongest : 13 * side + 13;
    find('select').value = learned ? String(filter) : '';
    find('select').classList.toggle('kl-active', learned);
    find('.kl-matrix').hidden = learned;
    find('.kl-trained').hidden = !learned;
    find('.kl-kernel strong').textContent = t(learned ? 'weights' : 'kernel');
    find('.kl-kernel .kl-label span').textContent = `${size} × ${size}`;
    if (learned) {
      find('.kl-trained').innerHTML = Array.from(kernels[filter], w =>
        `<span data-sign="${Math.sign(w)}">${fmt(w).replace(/^([−]?)0\./,'$1.')}</span>`).join('');
    }
    find('.kl-relu').setAttribute('aria-checked', String(relu));
    root.querySelectorAll('[data-pool]').forEach(el => el.setAttribute('aria-pressed', el.dataset.pool === String(+avg)));
    root.querySelectorAll('[data-filter]').forEach(el => el.setAttribute('aria-pressed', el.dataset.filter === String(filter)));
    const effect = learned ? `C1 · ${filter-3}   ${t('bias')} b = ${fmt(bias)}${lang ? '.' : '。'}` : effects[filter][lang];
    find('.kl-note span').textContent = input.some(v => v > 0)
      ? [effect, t(relu ? 'active' : 'inactive'), t(avg ? 'poolAvg' : 'poolMax')].join(' ')
      : t('empty');
    find('.kl-note span + span').textContent = t(learned ? 'trained' : 'copy');
    paint(maps[0], input, 28, 1, [94,156,255]);
    paint(maps[1], activation, 28, peak, [143,88,255]);
    paint(maps[2], pooled, 14, peak, [31,207,240]);
    inspect();
  }
  function paint(canvas, values, n, peak, tint) {
    // Use the same display scale for the feature and pooling maps.
    const size = 16;
    canvas.width = canvas.height = n*size;
    const g = canvas.getContext('2d');
    g.fillStyle = '#070817';
    g.fillRect(0,0,canvas.width,canvas.height);
    for (let i = 0; i < values.length; i++) {
      const c = values[i] < 0 ? [254,122,53] : tint;
      const v = Math.sqrt(Math.abs(values[i]) / (peak || 1));
      const rgb = [18,20,43].map((base,k) => Math.round(base + (c[k]-base)*Math.min(1,v*1.6) + (255-c[k])*Math.max(0,v-.625)*1.65));
      g.fillStyle = 'rgb(' + rgb.join(',') + ')';
      g.fillRect(i%n*size, Math.floor(i/n)*size, size-1, size-1);
    }
  }
  function inspect() {
    const x = pos % side, y = Math.floor(pos / side), poolIndex = Math.floor(y/2)*14 + Math.floor(x/2);
    const where = (a,b) => `${t('row')} ${b+1}, ${t('col')} ${a+1}`;
    if (size === 3) cells.forEach((cell,i) => {
      const value = fmt(pixel(pos,i)), weight = kernels[filter][i];
      cell.firstElementChild.textContent = value;
      cell.lastElementChild.textContent = '× ' + String(weight).replace('-', '−');
      cell.dataset.sign = Math.sign(weight);
      cell.title = t('click');
      cell.setAttribute('aria-label', `${where(i%3,Math.floor(i/3))}, ${value} × ${weight}, ${t('click')}`);
    });
    const read = (key,html) => { find('.kl-'+key+' .kl-read').innerHTML = html; };
    read('input', `X <b>${x+1}</b> &nbsp; Y <b>${y+1}</b>`);
    read('kernel', t('sum') + (size === 5 ? ' + b' : '') + ' ≈ <b>' + fmt(raw[pos]) + '</b>');
    read('feature', (relu ? 'ReLU' : t('raw')) + ' → <b>' + fmt(activation[pos]) + '</b>');
    const values = sub.map(offset => activation[block(poolIndex)+offset]);
    read('pooled', `<span class="kl-block">${values.map(v => `<span class="${!avg && v === pooled[poolIndex] ? 'kl-best' : ''}">${fmt(v)}</span>`).join('')}</span>
      <span>${t(avg ? 'avgShort' : 'maxShort')} <b>${fmt(pooled[poolIndex])}</b></span>`);
    maps.forEach((map,i) => {
      map.setAttribute('aria-valuenow', (i === 2 ? poolIndex : pos)+1);
      map.setAttribute('aria-valuetext', i === 2 ? where(Math.floor(x/2),Math.floor(y/2)) : where(x,y));
    });
    slider.value = pos + 1;
    slider.style.setProperty('--pct', (pos/(count-1)*100)+'%');
    slider.setAttribute('aria-valuetext', where(x,y));
    find('.kl-count').textContent = `${pos+1} / ${count}`;
    find('.kl-prev').disabled = pos === 0;
    find('.kl-next').disabled = pos === count - 1;
    guides();
  }
  function guides() {
    const x = pos%28, y = Math.floor(pos/28);
    const rect = (i,x,y,w,n) => {
      const box = shapes[i], size = box.offsetWidth/n;
      return [box.offsetLeft+x*size, box.offsetTop+y*size, w*size];
    };
    const source = rect(0,x-pad,y-pad,size,28), matrix = rect(1,0,0,1,1), pixel = rect(2,x,y,1,28);
    const group = rect(2,x-x%2,y-y%2,2,28), target = rect(3,Math.floor(x/2),Math.floor(y/2),1,14);
    const svg = find('.kl-guides');
    const connect = (i,[u,v,s],[a,b,d]) => {
      svg.children[i].setAttribute('d', a > u ? `M${u+s},${v} L${a},${b} v${d} L${u+s},${v+s} Z` : '');
    };
    connect(0,source,matrix);
    connect(1,matrix,pixel);
    connect(2,group,target);
    if (!svg.querySelector('rect')) {
      ['#fff','#68e5ff','#fff','#68e5ff'].forEach(color => {
        const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
        rect.setAttribute('stroke', color);
        svg.append(rect);
      });
    }
    [source,group,pixel,target].forEach(([left,top,size],i) => {
      const frame = svg.children[3+i];
      frame.setAttribute('x',left); frame.setAttribute('y',top);
      frame.setAttribute('width',size); frame.setAttribute('height',size);
    });
  }
  window.CNNKernel = {mount, setInput, setLanguage, pause};
})();
