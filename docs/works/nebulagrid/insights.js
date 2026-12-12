// Standalone, fictional walkthrough. Lyra is a four-GPU node owned by a mentor.
(() => {
  'use strict';
  const periods = [7, 30, 90];
  const dailyLoad = [
    34, 31, 45, 38, 42, 56, 52, 69, 77, 66, 62, 47, 48, 55, 34,
    36, 48, 43, 58, 72, 63, 66, 80, 76, 83, 90, 74, 62, 70, 58,
    51, 45, 62, 55, 42, 39, 36, 48, 64, 68, 71, 50, 47, 61, 69,
    76, 69, 78, 89, 83, 71, 68, 72, 76, 62, 61, 44, 39, 45, 36,
    29, 43, 52, 56, 48, 69, 81, 72, 53, 47, 59, 66, 81, 89, 68,
    71, 57, 63, 49, 43, 56, 50, 39, 36, 63, 46, 74, 88, 61, 78
  ];
  // All periods use the same history, ending at 18:00 on the demo day.
  const history = dailyLoad.map((load, i) => ({
    load,
    jobs: 4 + ((i * 13) % 7) + Math.floor(load / 16),
    allocated: Math.round((i === dailyLoad.length - 1 ? 18 : 24) * 4 * (load + 7) / 100)
  }));

  const copy = {
    zh: {
      share: '共享算力，<br>也保留边界。',
      shareLead: '组内集中训练时，把 GPU 留给自己的学生。项目告一段落，再把空闲算力开放给其他课题组。',
      scope: '节点共享范围',
      scopes: ['不共享', '组内共享', '公开共享'],
      explanations: [
        '只有节点所属的导师和管理员可以使用 Lyra。',
        'Lyra 对导师、名下学生和管理员开放，其他课题组不可见。',
        '所有课题组都可以使用 Lyra，由系统根据资源情况安排任务。'
      ],
      roles: ['管理员', '本组学生', '导师（所有者）', '其他课题组'],
      usage: '每一份算力，<br>都有迹可循。',
      usageLead: '哪台服务器最忙，谁用了多少卡时？按节点和成员查看用量，为下一轮实验安排资源。',
      period: '节点统计周期',
      days: n => '近 ' + n + ' 天',
      note: '任务统计按程序运行时间计算 GPU 执行卡时。节点统计的 GPU 占用卡时还包括准备和清理时间。',
      load: 'GPU 日均使用率', demo: '示例数据',
      inspect: '选择日期查看 GPU 日均使用率',
      ago: n => n ? n + ' 天前' : '今天',
      jobs: '本期提交任务', allocated: 'GPU 占用卡时'
    },
    en: {
      share: 'Shared GPUs.<br>Clear boundaries.',
      shareLead: 'Reserve GPUs for your students during a training run. When the project winds down, share spare capacity with other groups.',
      scope: 'Node sharing',
      scopes: ['Private', 'Group', 'Public'],
      explanations: [
        'Only the mentor who owns Lyra and administrators can use it.',
        'Lyra is available to the mentor, their students and administrators.',
        'All groups can use Lyra. Jobs run as resources become available.'
      ],
      roles: ['Admin', 'Students', 'Mentor · Owner', 'Other groups'],
      usage: 'See where the<br>GPU hours go.',
      usageLead: 'Spot busy days in the GPU usage chart. Review jobs and allocations by member to plan the next round of experiments.',
      period: 'Node statistics period',
      days: n => n + ' days',
      note: 'Job statistics count GPU-hours during execution. Allocated GPU-hours in node statistics also include setup and cleanup.',
      load: 'Daily GPU utilization', demo: 'Demo data',
      inspect: 'Select day to inspect average GPU utilization',
      ago: n => n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n + ' days ago',
      jobs: 'Jobs submitted', allocated: 'GPU-hours allocated'
    }
  };

  let share, usage, t, paused = false;
  let scope = 1, period = 7, selectedDay = 4;
  const roles = [
    // Coordinates also anchor the HTML labels so they stay readable on small screens.
    { x: 106, y: 94, min: 0, path: 'M300 207 C208 207 225 94 106 94', icon: 'M0 -19Q9 -13 16 -13V-2Q16 12 0 20Q-16 12 -16 -2V-13Q-9 -13 0 -19ZM-7 0L-2 5L8 -6' },
    { x: 494, y: 94, min: 1, path: 'M300 207 C392 207 375 94 494 94', icon: 'M-23 -7L0 -18L23 -7L0 4ZM-14 -2V10Q0 20 14 10V-2M22 -7V6' },
    { x: 106, y: 340, min: 0, path: 'M300 256 C196 256 219 340 106 340', icon: 'M-8 -10A8 8 0 1 0 8 -10A8 8 0 1 0 -8 -10ZM-17 17Q-16 4 0 4Q16 4 17 17Z' },
    { x: 494, y: 340, min: 2, path: 'M300 256 C404 256 381 340 494 340', icon: 'M-13 -9A7 7 0 1 0 1 -9A7 7 0 1 0 -13 -9ZM-20 15Q-19 3 -6 3Q7 3 8 15ZM8 -16A7 7 0 0 1 8 -2M12 3Q21 5 21 15' }
  ];

  function topology() {
    const nodes = roles.map((r, i) => `
      <g class="ngi-role" data-role="${i}">
        <path class="ngi-shadow" d="${r.path}"/>
        <path class="ngi-route" d="${r.path}"/>
        <path class="ngi-pulse" d="${r.path}" pathLength="100"/>
        <g transform="translate(${r.x} ${r.y})">
          <circle r="70" fill="url(#ngi-halo)" class="ngi-light"/>
          <circle r="46" stroke="currentColor" stroke-opacity=".42" stroke-dasharray="1 6" fill="none"/>
          <circle r="38" fill="url(#ngi-disc)" stroke="currentColor" stroke-width="1.4"/>
          <path d="${r.icon}" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>`).join('');
    const labels = roles.map((r, i) => `
      <span class="ngi-role-label" data-role="${i}" style="left:${r.x / 6}%;top:${(r.y + 55) / 4.5}%">${t.roles[i]}</span>`).join('');
    return `
      <div class="ngi-orbit" aria-hidden="true">
        <svg viewBox="0 0 600 450" focusable="false">
          <defs>
            <radialGradient id="ngi-halo">
              <stop stop-color="currentColor" stop-opacity=".72"/>
              <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="ngi-disc" x2=".6" y2="1">
              <stop stop-color="#292956"/><stop offset=".52" stop-color="#111124"/><stop offset="1" stop-color="#201838"/>
            </linearGradient>
            <linearGradient id="ngi-side">
              <stop stop-color="#6170ff"/><stop offset=".03" stop-color="#4039a4"/>
              <stop offset=".48" stop-color="#120944"/><stop offset=".5" stop-color="#6450c9"/>
              <stop offset=".53" stop-color="#2d1462"/><stop offset=".95" stop-color="#4125bd"/><stop offset="1" stop-color="#b99fff"/>
            </linearGradient>
            <linearGradient id="ngi-face" x1=".1" y1=".1" x2=".85" y2=".9">
              <stop stop-color="#69e4ff"/><stop offset=".19" stop-color="#4167d3"/>
              <stop offset=".61" stop-color="#4731aa"/><stop offset=".9" stop-color="#8a55e6"/><stop offset="1" stop-color="#ddd0ff"/>
            </linearGradient>
            <linearGradient id="ngi-rim" x1="0" x2="1">
              <stop stop-color="#7deeff"/><stop offset=".51" stop-color="#f9faff"/><stop offset="1" stop-color="#db8bff"/>
            </linearGradient>
            <path id="ngi-tile" d="M-94 -6Q-105 0 -94 6L-10 50Q0 55 10 50L94 6Q105 0 94 -6L10 -50Q0 -55 -10 -50Z"/>
            <g id="ngi-layer">
              <path fill="url(#ngi-side)" stroke="url(#ngi-rim)" d="M-99.5 0V14Q-99.5 17 -94 20L-10 64Q0 69 10 64L94 20Q99.5 17 99.5 14V0Z"/>
              <use href="#ngi-tile" fill="url(#ngi-face)" stroke="url(#ngi-rim)" stroke-width="2"/>
              <path d="M-89 16L-44 40" stroke="#8affff" stroke-width="2.7" stroke-linecap="round"/>
              <path d="M15 56L83 20" stroke="#edbaff" stroke-width="4" stroke-dasharray="2 4"/>
            </g>
          </defs>
          <g fill="none" stroke="#b2a7ff" stroke-width=".8">
            <ellipse cx="300" cy="220" rx="251" ry="166" stroke-opacity=".24"/>
            <ellipse cx="300" cy="220" rx="273" ry="186" stroke-opacity=".38" stroke-dasharray="1 8"/>
            <ellipse cx="300" cy="220" rx="233" ry="138" stroke-opacity=".16"/>
            <circle cx="300" cy="220" r="175" stroke-opacity=".15"/>
            <circle cx="300" cy="220" r="142" stroke-opacity=".28" stroke-dasharray="1 7"/>
          </g>
          <g fill="#d9dfff">
            <circle cx="49" cy="220" r="2.2"/><circle cx="551" cy="220" r="2.2"/>
            <circle cx="300" cy="54" r="2.5"/><circle cx="300" cy="386" r="2.5"/>
          </g>
          ${nodes}
          <g transform="translate(300 196)">
            <ellipse rx="160" ry="120" cy="46" fill="url(#ngi-halo)" color="#834bff"/>
            <use href="#ngi-layer" y="56"/>
            <use href="#ngi-layer" y="28"/>
            <use href="#ngi-layer"/>
            <use href="#ngi-tile" transform="scale(.86)" fill="none" stroke="#bdceff" stroke-width="1"/>
            <g transform="matrix(.82 .43 -.82 .43 0 0)" stroke="#d4eaff" fill="#232071">
              <rect x="-32" y="-32" width="64" height="64" rx="5" stroke-width="9" stroke-dasharray="3 5"/>
              <rect x="-30" y="-30" width="60" height="60" rx="4" stroke-width="3"/>
              <rect x="-19" y="-19" width="38" height="38" rx="3" fill="url(#ngi-rim)"/>
            </g>
          </g>
        </svg>
        ${labels}
        <span class="ngi-node-name">Lyra</span>
      </div>`;
  }

  function choices(label, items) {
    return `<div class="ngi-choice" role="group" aria-label="${label}">${items.map(item =>
      `<button type="button">${item}</button>`).join('')}</div>`;
  }

  function markChoice(section, index) {
    section.querySelectorAll('.ngi-choice button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
  }

  function setScope(index) {
    scope = index;
    markChoice(share, scope);
    share.querySelectorAll('[data-role]').forEach(el => {
      el.classList.toggle('ngi-active', roles[el.dataset.role].min <= scope);
    });
    share.querySelector('.ngi-note').textContent = t.explanations[scope];
  }

  function renderShare() {
    share.innerHTML = `
      <div class="wrap ngi-layout">
        <div class="ngi-copy">
          <div class="ng-kicker" lang="en">03 / SHARING</div>
          <h2 class="ng-title">${t.share}</h2>
          <p class="ng-lead">${t.shareLead}</p>
          ${choices(t.scope, t.scopes)}
          <p class="ngi-note" aria-live="polite"></p>
        </div>
        ${topology()}
      </div>`;
    share.querySelectorAll('.ngi-choice button').forEach((button, i) => {
      button.onclick = () => setScope(i);
    });
    setScope(scope);
  }

  // Horizontal handles keep the curve between each pair of sample values.
  function linePath(samples) {
    const step = 600 / (samples.length - 1);
    let path = `M0 ${100 - samples[0].load}`;
    for (let i = 1; i < samples.length; i++) {
      const x = step * i;
      const y = 100 - samples[i].load;
      const offset = step * (samples.length === 7 ? .4 : .25);
      path += `C${x - step + offset} ${100 - samples[i - 1].load} ${x - offset} ${y} ${x} ${y}`;
    }
    return path;
  }

  function selectDay(index) {
    selectedDay = index;
    const sample = history[history.length - period + selectedDay];
    const label = t.ago(period - 1 - selectedDay);
    const slider = usage.querySelector('input');
    slider.value = selectedDay;
    slider.setAttribute('aria-valuetext', `${label} · ${sample.load}%`);
    usage.querySelector('.ngi-value strong').textContent = sample.load + '%';
    usage.querySelector('.ngi-value span').textContent = label;
    const guide = usage.querySelector('.ngi-guide');
    guide.style.left = (selectedDay / (period - 1) * 100) + '%';
    guide.style.height = sample.load + '%';
  }

  function setPeriod(days, keepDay = false) {
    period = days;
    markChoice(usage, periods.indexOf(days));
    const samples = history.slice(-days);
    const path = linePath(samples);
    usage.querySelector('#ngi-line').setAttribute('d', path);
    usage.querySelector('.ngi-area').setAttribute('d', path + 'L600 100H0Z');
    usage.querySelector('input').max = days - 1;
    usage.querySelector('.ngi-labels').innerHTML = [0, 1/3, 1/2, 2/3, 1].map(fraction => {
      const index = Math.round((days - 1) * fraction);
      return `<span style="left:${100 * index / (days - 1)}%">${t.ago(days - 1 - index)}</span>`;
    }).join('');
    const format = new Intl.NumberFormat(t === copy.zh ? 'zh-CN' : 'en');
    const total = key => format.format(samples.reduce((sum, day) => sum + day[key], 0));
    usage.querySelector('.ngi-stats').innerHTML = `
      <div><dt>${t.jobs}</dt><dd>${total('jobs')}</dd></div>
      <div><dt>${t.allocated}</dt><dd>${total('allocated')}</dd></div>`;
    selectDay(keepDay ? selectedDay : Math.round((days - 1) * .66));
  }

  function renderUsage() {
    usage.innerHTML = `
      <div class="wrap ngi-layout">
        <div class="ngi-copy">
          <div class="ng-kicker" lang="en">04 / USAGE</div>
          <h2 class="ng-title">${t.usage}</h2>
          <p class="ng-lead">${t.usageLead}</p>
          ${choices(t.period, periods.map(t.days))}
          <p class="ngi-note">${t.note}</p>
        </div>
        <div class="ngi-plot">
          <div class="ngi-legend"><span>Lyra · ${t.load}</span><small>${t.demo}</small></div>
          <div class="ngi-value"><strong></strong><span></span></div>
          <div class="ngi-chart">
            <div class="ngi-axes" aria-hidden="true">
              ${[100,75,50,25,0].map(n => `<span>${n}%</span>`).join('')}
            </div>
            <svg viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="ngi-signal">
                  <stop stop-color="#a981ff"/><stop offset=".48" stop-color="#b4baff"/><stop offset="1" stop-color="#62ebff"/>
                </linearGradient>
                <linearGradient id="ngi-glow" x2="0" y2="1">
                  <stop stop-color="#74d7ff" stop-opacity=".52"/><stop offset=".64" stop-color="#8661ff" stop-opacity=".22"/><stop offset="1" stop-color="#894fff" stop-opacity=".02"/>
                </linearGradient>
                <path id="ngi-line" fill="none" stroke="url(#ngi-signal)" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
              </defs>
              <path class="ngi-area" fill="url(#ngi-glow)"/>
              <use href="#ngi-line" stroke-width="8" opacity=".14"/>
              <use href="#ngi-line" stroke-width="2.6"/>
            </svg>
            <div class="ngi-guide" aria-hidden="true"></div>
            <div class="ngi-labels" aria-hidden="true"></div>
            <input type="range" min="0" step="1" aria-label="${t.inspect}">
          </div>
          <dl class="ngi-stats" aria-live="polite"></dl>
        </div>
      </div>`;
    usage.querySelectorAll('.ngi-choice button').forEach((button, i) => {
      button.onclick = () => setPeriod(periods[i]);
    });
    const slider = usage.querySelector('input');
    slider.oninput = () => selectDay(slider.valueAsNumber);
    slider.onpointermove = event => {
      if (event.pointerType !== 'mouse' || event.buttons) return;
      const box = slider.parentNode.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
      const index = Math.round(x * (period - 1));
      if (index !== selectedDay) selectDay(index);
    };
    setPeriod(period, true);
  }

  function setLanguage(lang) {
    t = copy[lang] || copy.en;
    renderShare();
    renderUsage();
  }

  function setPaused(value) {
    paused = !!value;
    share?.classList.toggle('ngi-paused', paused);
  }

  function init(lang) {
    share = document.getElementById('ng-share');
    usage = document.getElementById('ng-usage');
    setLanguage(lang);
    setPaused(paused);
    if ('IntersectionObserver' in window) {
      const active = new IntersectionObserver(([entry]) => {
        share.classList.toggle('ngi-visible', entry.isIntersecting);
      });
      active.observe(share);
    }
  }

  window.NGInsights = { init, setLanguage, setPaused };
})();
