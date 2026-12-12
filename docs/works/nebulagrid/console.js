// A local illustration. The overview is a snapshot; the job story starts from it.
(() => {
  'use strict';
  let lang = 'zh', selected = 0, step = 0, dashboard, jobs;
  const t = (zh, en) => lang === 'zh' ? zh : en;
  const symbols = {
    brand: 'M12 2 21 7v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5v5',
    nodes: 'M8 4h8v6H8z M12 10v5 M5 18v-3h14v3 M2 18h6v4H2z M16 18h6v4h-6z',
    online: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7.5 12l3 3 6-6',
    gpu: 'M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M2 9h3 M2 15h3 M19 9h3 M19 15h3',
    available: 'M13 2 4 14h7l-1 8 10-13h-8z',
    running: 'M2 12h5l3-9 4 18 3-9h5',
    next: 'M9 5l7 7-7 7',
    demo: 'M12 3 22 8l-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5',
    task: 'M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7 M9 17h5'
  };
  const icon = name => `<svg class="ngc-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[name]}"/></svg>`;
  const demo = () => `<span class="ngc-demo">${icon('demo')}${t('虚构数据', 'Sample data')}</span>`;

  // [GPU load %, VRAM %, estimated minutes left or occupancy type]
  const nodes = [
    { name: 'Lyra', cpu: 46, cards: [[91, 76, 18], [73, 58, 42], [0, 1, 'free'], [36, 28, 'external']] },
    { name: 'Draco', cpu: 28, cards: [[0, 2, 'free'], [82, 68, 36], [0, 1, 'free'], [55, 40, 23]] },
    { name: 'Vela', cpu: 61, cards: [[66, 87, 14], [29, 41, 'external'], [95, 79, 51], [0, 1, 'free']] }
  ];
  const available = cards => cards.filter(card => card[2] === 'free').length;
  const allCards = nodes.flatMap(node => node.cards);
  const activeJobs = allCards.filter(card => typeof card[2] === 'number').length;
  const status = val => val === 'free' ? t('可使用', 'Available')
    : val === 'external' ? t('外部占用', 'External use') : t(`预计剩余 ${val} 分钟`, `~${val} min left`);

  function showDashboard() {
    const metrics = [
      ['nodes', t('节点总数', 'Total nodes'), nodes.length],
      ['online', t('在线节点', 'Online nodes'), nodes.length, nodes.length],
      ['gpu', t('GPU 总数', 'Total GPUs'), allCards.length],
      ['available', t('可用 GPU', 'Free GPUs'), available(allCards), allCards.length],
      ['running', t('运行任务', 'Running jobs'), activeJobs]
    ];
    dashboard.innerHTML = `
      <div class="ngc-rail">
        <span class="ngc-name">${icon('brand')}NebulaGrid</span>
        <span class="ngc-view">${icon('next')}${t('总览', 'Overview')}</span>
        ${demo()}
      </div>
      <dl class="ngc-metrics">
        ${metrics.map(([id, label, count, total]) => `
          <div class="ngc-${id}">
            <dt>${icon(id)}${label}</dt><dd>${count}${total ? `<small> / ${total}</small>` : ''}</dd>
          </div>`).join('')}
      </dl>
      <div class="ngc-body">
        <div class="ngc-picker" role="group" aria-label="${t('选择计算节点', 'Select a compute node')}">
          <span class="ngc-pick-title">${t('计算节点', 'Compute nodes')}</span>
          ${nodes.map(({ name, cards }, i) => `
            <button type="button" data-ngc-node="${i}" aria-controls="ngc-detail" aria-pressed="${i === selected}">
              <span class="ngc-ticks" aria-hidden="true">${cards.map(([load]) => `<i style="--level:${Math.max(9, load)}%"></i>`).join('')}</span>
              <span><b>${name}</b><small>${t(`${available(cards)} / ${cards.length} 可用`, `${available(cards)} of ${cards.length} free`)}</small></span>
              ${icon('next')}
            </button>`).join('')}
        </div>
        <div id="ngc-detail"></div>
      </div>`;
    showNode();
  }

  function showNode() {
    const { name, cards, cpu } = nodes[selected];
    const columns = ['GPU', t('GPU 使用率', 'GPU usage'), t('显存使用量', 'VRAM usage'), t('占用状态', 'Occupancy')];
    const metric = (value, label) => `<div class="ngc-meter">
      <span>${label}</span><i><i style="width:${value}%"></i></i><b>${value}%</b>
    </div>`;
    dashboard.querySelectorAll('[data-ngc-node]').forEach((el, i) => el.setAttribute('aria-pressed', i === selected));
    dashboard.querySelector('#ngc-detail').innerHTML = `
      <div class="ngc-detail-top" role="status">
        <b>${name}</b><span class="ngc-online-state">${t('在线', 'Online')}</span>
        <span class="ngc-cpu">CPU <strong>${cpu}%</strong></span>
      </div>
      <div class="ngc-row ngc-head" aria-hidden="true">${columns.map(c => `<span>${c}</span>`).join('')}</div>
      <ul>${cards.map(([load, vram, use], i) => `
        <li class="ngc-row">
          <span class="ngc-index">GPU ${i}</span>
          ${metric(load, columns[1])}${metric(vram, columns[2])}
          <span class="ngc-use" data-state="${typeof use === 'number' ? 'busy' : use}">${status(use)}</span>
        </li>`).join('')}
      </ul>`;
  }

  // The map shares the same four GPU slots per node as the overview.
  function routingMap() {
    const tier = `
      <path d="M-39 0 0 17 39 0v9L0 26-39 9z" fill="url(#ngc-face)" stroke="#b9cbff" stroke-width=".65"/>
      <path d="M0 17 39 0v9L0 26z" fill="#152054" opacity=".75"/>
      <path d="M-39 0 0-17 39 0 0 17z" fill="url(#ngc-lid)" stroke="currentColor" stroke-width="1"/>
      <path d="M-34 7-13 16M6 18 15 14M19 12 22 11" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M-34 7-13 16M6 18 15 14M19 12 22 11" stroke="white" stroke-width=".75"/>`;
    const cables = ['M114 156H170Q181 156 188 146L228 80Q236 67 250 67H320', 'M114 163H320',
      'M114 170H170Q181 170 188 180L228 246Q236 259 250 259H320'];
    return `<svg class="ngc-map" viewBox="0 0 495 320" aria-hidden="true">
      <defs>
        <linearGradient id="ngc-face">
          <stop stop-color="#323976"/><stop offset=".49" stop-color="#495291"/>
          <stop offset=".51" stop-color="#151b46"/><stop offset="1" stop-color="#492da9"/>
        </linearGradient>
        <linearGradient id="ngc-lid" x2=".7" y2="1">
          <stop stop-color="#8797ff"/><stop offset=".5" stop-color="#4b48a1"/><stop offset="1" stop-color="#152442"/>
        </linearGradient>
        <linearGradient id="ngc-prism" x2="1" y2=".5">
          <stop stop-color="#7c4af7"/><stop offset=".5" stop-color="#c2b6ff"/><stop offset="1" stop-color="#70e8fb"/>
        </linearGradient>
        <radialGradient id="ngc-glow">
          <stop stop-color="currentColor" stop-opacity=".6"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
        </radialGradient>
        <pattern id="ngc-mesh" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r=".8" fill="#b5bceb" opacity=".3"/>
        </pattern>
        <g id="ngc-server">${tier}</g>
      </defs>
      <rect width="100%" height="100%" fill="url(#ngc-mesh)"/>
      ${cables.map((d, idx) => `<g class="ngc-wire ${idx === 1 ? 'ngc-match' : ''}">
        <path d="${d}" stroke="currentColor" stroke-width="7" fill="none" opacity=".1"/>
        <path d="${d}" stroke="currentColor" stroke-width="1.5" fill="none"/>
        <path class="ngc-flow" d="${d}" stroke="white" stroke-linecap="round" stroke-width="2.5" fill="none" stroke-dasharray="3 110"/>
      </g>`).join('')}
      <g transform="translate(96 163)">
        <circle r="100" fill="url(#ngc-glow)" opacity=".66"/>
        <circle r="73" stroke="currentColor" fill="none" opacity=".32"/>
        <circle class="ngc-orbit" r="64" stroke="currentColor" fill="none" stroke-dasharray="30 58 3 9" stroke-width="2.5"/>
        <circle r="54" fill="#171436" stroke="currentColor" stroke-opacity=".7"/>
        <g class="ngc-cube" stroke="#e4e2ff" stroke-width="1.2" stroke-linejoin="round">
          <path d="M0-34 31-16 31 17 0 35-31 17-31-16z" fill="url(#ngc-prism)"/>
          <path d="M0 0 31-16V17L0 35z" fill="#33266b" fill-opacity=".67"/>
          <path d="M0 0-31-16V17L0 35z" fill="#744aed" fill-opacity=".54"/>
          <path d="M0-34V0M-31 17 0 0 31 17" fill="none" opacity=".55" stroke-dasharray="2 3"/>
        </g>
        <circle r="4" fill="#fff"/>
        <path class="ngc-check" d="M-16 0-4 12 18-12" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${[1, 0, 2].map((index, i) => `<g class="ngc-target ${index === 0 ? 'ngc-match' : ''}" transform="translate(343 ${60 + i * 96})">
        <ellipse cy="16" rx="85" ry="53" fill="url(#ngc-glow)" opacity=".72"/>
        <path d="M-53 15 0-8 53 15 0 38z" fill="#999aff18" stroke="currentColor" opacity=".78"/>
        <use href="#ngc-server" y="6"/><use href="#ngc-server" y="-7"/><use href="#ngc-server" y="-20"/>
        <path d="M-11-20 0-25 11-20 0-15z" fill="currentColor" stroke="white" stroke-width=".7"/>
        <text x="64" y="-3" font-size="17" font-weight="600" fill="#f4f6ff">${nodes[index].name}</text>
        ${nodes[index].cards.map(([, , use], slot) => `<rect x="${64 + slot * 13}" y="8" width="10" height="5" rx="1.8" fill="${use === 'free' ? '#64edcc' : '#717098'}" class="${index === 0 && use === 'free' ? 'ngc-slot' : ''}"/>`).join('')}
      </g>`).join('')}
    </svg>`;
  }

  function showJobs() {
    const labels = [t('提交排队', 'Queue'), t('自动匹配', 'Match'), t('训练中', 'Train'), t('已完成', 'Finish')];
    jobs.innerHTML = `
      <div class="ngc-rail">
        <span class="ngc-name">${icon('task')}${t('星云分类', 'Nebula classification')}</span>${demo()}
      </div>
      <div class="ngc-job-stage">${routingMap()}<div class="ngc-narrative" aria-live="polite" aria-atomic="true"></div></div>
      <div class="ngc-steps" role="group" aria-label="${t('演示步骤', 'Job walkthrough')}">
        ${labels.map((label, i) => `<button type="button" data-ngc-step="${i}">
          <span>0${i + 1}</span>${label}
        </button>`).join('')}
      </div>`;
    showStep();
  }

  function showStep() {
    const [zone, title, copy, field, value] = [
      [t('等待区', 'Queue'), t('需要一张 GPU。', 'One GPU, please.'),
        t('选好环境，填入训练命令，提交任务。计算节点留空，让系统自动选择。', 'Choose an environment and submit the job. Leave the node selection to NebulaGrid.'),
        t('计算节点', 'Compute node'), t('自动选择', 'Automatic')],
      [t('执行区 · 准备中', 'Execution · Preparing'), t('找到了，Lyra。', 'Matched to Lyra.'),
        t('Lyra 有一张空闲卡，与所选环境兼容。系统为这次训练分配 GPU 2。', 'GPU 2 on Lyra is free and compatible with your environment. The job moves to Lyra.'),
        t('已分配', 'Assigned'), 'Lyra · GPU 2'],
      [t('执行区 · 运行中', 'Execution · Running'), t('训练进度，随时看。', 'Follow the run.'),
        t('系统从日志中识别训练进度，信息充足时还会估算剩余时间。', 'Training logs show progress and, when detailed enough, help estimate time left.'),
        t('预计剩余 18 分钟', '~18 min left'), '62%'],
      [t('历史区 · 已完成', 'History · Completed'), t('训练结束，释放 GPU。', 'Done. GPU released.'),
        t('GPU 2 已可供下一个任务使用。回到历史区，随时查看日志或重新提交。', 'GPU 2 is ready for the next job. Open the history to review logs or resubmit.'),
        t('运行时长', 'Run time'), t('48 分钟', '48 min')]
    ][step];
    jobs.dataset.stage = step;
    jobs.querySelectorAll('[data-ngc-step]').forEach((el, i) => {
      el.setAttribute('aria-pressed', i === step);
      el.classList.toggle('ngc-done', i < step);
    });
    jobs.querySelector('.ngc-narrative').innerHTML = `
      <span class="ngc-zone">${zone}</span>
      <strong class="ngc-caption">${title}</strong>
      <p>${copy}</p>
      <div class="ngc-result">
        <div><span>${field}</span><b>${value}</b></div>
        ${step === 2 ? '<i class="ngc-progress"></i><code>Epoch 62/100 · loss 0.084</code>' : ''}
      </div>`;
  }

  function setLanguage(next) {
    lang = next;
    showDashboard();
    showJobs();
  }

  window.NGConsole = {
    init(next) {
      dashboard = document.getElementById('ng-dashboard');
      jobs = document.getElementById('ng-jobs');
      dashboard.addEventListener('click', event => {
        const node = event.target.closest('[data-ngc-node]');
        if (!node) return;
        selected = Number(node.dataset.ngcNode);
        showNode();
      });
      jobs.addEventListener('click', event => {
        const button = event.target.closest('[data-ngc-step]');
        if (!button) return;
        const index = Number(button.dataset.ngcStep);
        if (window.NGGoStep) window.NGGoStep(index);
        else this.setStep(index);
      });
      if ('IntersectionObserver' in window) {
        const visibility = new IntersectionObserver(([entry]) => {
          jobs.classList.toggle('ngc-offscreen', !entry.isIntersecting);
        });
        visibility.observe(jobs);
      }
      setLanguage(next);
    },
    setLanguage,
    setStep(index) {
      if (step === index || !Number.isInteger(index) || index < 0 || index > 3) return;
      step = index;
      if (jobs) showStep();
    },
    setPaused(value) {
      for (const el of [dashboard, jobs]) el?.classList.toggle('ngc-paused', value);
    }
  };
})();
