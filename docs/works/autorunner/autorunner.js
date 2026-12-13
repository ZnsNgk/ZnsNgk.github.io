(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const icons = {
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    external: '<path d="M5 19 19 5M6 5h13v13"/>',
    left: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4.1" ry="9.25"/><path d="M3 12h18"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    menu: '<path d="M3 8h18M3 16h18"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>',
    down: '<path d="M12 4v16m6-6-6 6-6-6"/>',
    restart: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
    disconnect: '<path d="M3 3l18 18M6 4H3v15h14M12 4h9v9M8 9l2 2-2 2m5 1h1"/>'
  };
  $$('[data-icon]').forEach(el => {
    const name = el.dataset.icon;
    el.innerHTML = `<svg class="icon i-${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
  });
  let lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  try {
    const saved = localStorage.getItem('px.language');
    if (['zh','en'].includes(saved)) lang = saved;
  } catch {}
  const t = (zh, en) => lang === 'zh' ? zh : en;
  const translated = $$('[data-en]').map(el => [el,el.textContent]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ambient = $('#ambient');
  let paused = false;

  // One GPU, three independent jobs. Advance the same clock for playback and scrubbing.
  const slider = $('#hour'), play = $('#play'), rows = $$('.runs li');
  const boundaries = [0,150,330,480];
  const minutes = () => slider.valueAsNumber;
  const end = Number(slider.max);
  const pad = number => String(number).padStart(2,'0');
  let playing = !reduced.matches, visible = false, timer;
  function showTime() {
    const m = minutes();
    const clock = pad((22 + Math.floor(m/60)) % 24) + ':' + pad(m%60);
    $('#time').textContent = clock;
    slider.setAttribute('aria-valuetext', clock);
    slider.style.setProperty('--at', m/end * 100 + '%');
    const dawn = Math.max(0, (m-365)/(end-365));
    $('.sky').style.setProperty('--dawn',dawn);
    $('.moon').style.opacity = 1-dawn;
    $('.moon').style.left = (55 + m/end * 26) + '%';
    $('.moon').style.top = (41 - 24 * Math.sin(m/end * Math.PI)) + '%';
    rows.forEach((row,i) => {
      const fraction = (m-boundaries[i]) / (boundaries[i+1]-boundaries[i]);
      const state = fraction < 0 ? 'queued' : fraction >= 1 ? 'done' : 'running';
      const progress = Math.max(0,Math.min(1,fraction));
      row.dataset.state = state;
      row.querySelector('.track i').style.transform = 'scaleX('+progress+')';
      row.querySelector('.status').textContent = state === 'done' ? t('已完成','Complete')
        : state === 'queued' ? t('排队中','Queued') : t('运行中 ','Running ') + Math.floor(progress*100) + '%';
      if (state === 'running') $('#report').textContent = t('GPU 0 正在运行任务 ','GPU 0 · Running job ') + pad(i+1);
    });
    if (m === end) $('#report').textContent = t('三组实验全部完成','All three jobs complete');
  }
  function playback() {
    clearInterval(timer);
    const finished = minutes() === end;
    play.dataset.action = finished ? 'restart' : playing ? 'pause' : 'play';
    play.setAttribute('aria-label',finished ? t('重新播放','Replay') :
      playing ? t('暂停演示','Pause demo') : t('播放演示','Play demo'));
    if (!playing || !visible || document.hidden || finished) return;
    timer = setInterval(() => {
      slider.stepUp();
      showTime();
      if (minutes() === end) {
        playing = false;
        playback();
      }
    },50);
  }
  slider.oninput = () => {
    playing = false;
    showTime();
    playback();
  };
  play.onclick = () => {
    if (minutes() === end) {
      slider.value = 0;
      showTime();
    }
    playing = !playing;
    playback();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe($('.night'));
  document.addEventListener('visibilitychange', playback);

  // Each card runs one job. Only job 02 changes its model constraint.
  let restricted = true, released = false;
  const choices = $$('.switch button'), release = $('#release');
  const jobs = $$('.jobs li'), labels = $$('.device span'), wires = $$('.wires path');
  function route() {
    choices[0].setAttribute('aria-pressed', restricted);
    choices[1].setAttribute('aria-pressed', !restricted);
    $('#model').textContent = restricted ? 'RTX 4090' : t('不限型号','Any model');
    const owners = [released ? (restricted ? 1 : 2) : 0, restricted ? 2 : 1];
    jobs.forEach((job,i) => {
      const gpu = owners.indexOf(i);
      const done = i === 0 && released;
      job.dataset.state = done ? 'done' : gpu === -1 ? 'queued' : 'running';
      job.querySelector('.state').textContent = done ? t('已完成','Complete') :
        gpu === -1 ? t('排队中','Queued') : 'GPU ' + gpu;
    });
    owners.forEach((job,i) => {
      labels[i].textContent = t('任务 ','Job ') + pad(job+1) + t(' 运行中',' running');
      const from = 50 + job*100, to = 75 + i*150;
      const path = `M0 ${from} C145 ${from} 155 ${to} 300 ${to}`;
      wires[i].setAttribute('d',path);
      wires[i+2].setAttribute('d',path);
    });
    $('#match').textContent = released ?
      (restricted ? t('RTX 4090 空出来了，等候它的任务 02 自动开始。','The RTX 4090 is free. Job 02 starts on it automatically.')
        : t('任务 01 结束，任务 03 接过了这张 RTX 4090。','Job 01 is done. Job 03 takes the RTX 4090.')) :
      (restricted ? t('任务 02 在等 RTX 4090，任务 03 可以先用 A100。','Job 02 needs the busy RTX 4090, so job 03 takes the A100.')
        : t('任务 02 也能用 A100，按提交顺序先于任务 03 启动。','Job 02 can use the A100, so it starts ahead of job 03.'));
    release.firstElementChild.textContent = released ? t('重置演示','Reset demo') : t('让任务 01 完成','Finish job 01');
  }
  choices.forEach((btn,i) => btn.onclick = () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    restricted = i === 0;
    released = false;
    route();
  });
  release.onclick = () => { released = !released; route(); };

  const options = $$('.options button'), views = $$('.views > div');
  options.forEach((btn,i) => btn.onclick = () => {
    options.forEach((other,j) => {
      other.setAttribute('aria-pressed',i===j);
      other.nextElementSibling.hidden = views[j].hidden = i!==j;
    });
  });

  const menu = $('.menu-toggle'), links = $$('nav a'), pages = links.map(link => $(link.hash));
  function expand(open) {
    $('header').classList.toggle('expanded',open);
    menu.setAttribute('aria-expanded',open);
  }
  menu.onclick = event => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    expand(open);
    if (open && !event.detail) links[0].focus();
  };
  document.addEventListener('click',event => { if (!menu.contains(event.target)) expand(false); });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      expand(false);
      menu.focus();
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
    if (menu.getAttribute('aria-expanded') !== 'true' && current().id === 'terminal') {
      options.find(btn => btn.getAttribute('aria-keyshortcuts') === event.key.toUpperCase())?.click();
    }
  });
  $('header').addEventListener('focusout',e => {
    if (e.relatedTarget && !$('header').contains(e.relatedTarget)) expand(false);
  });
  const current = () => pages.filter(p => p.getBoundingClientRect().top <= innerHeight*.42).pop() || pages[0];
  function update() {
    const max = Math.max(1,document.documentElement.scrollHeight - innerHeight);
    const active = scrollY >= max-2 ? pages.at(-1) : current();
    $('#progress').style.transform = 'scaleX('+Math.min(1,Math.max(0,scrollY/max))+')';
    links.forEach((link,i) => {
      if (active === pages[i]) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function motion() {
    document.body.classList.toggle('still',paused || reduced.matches);
    ambient.hidden = reduced.matches;
    ambient.setAttribute('aria-pressed',paused);
    ambient.setAttribute('aria-label',paused ? t('恢复动效','Resume motion') : t('暂停动效','Pause motion'));
  }
  let resume = false;
  ambient.onclick = () => {
    paused = !paused;
    if (paused) { resume = playing; playing = false; }
    else if (resume && minutes() < end) playing = true;
    motion();
    playback();
  };
  reduced.addEventListener('change',() => {
    if (reduced.matches) playing = false;
    motion();
    playback();
  });
  const meta = $('meta[name=description]'), description = meta.content;
  function translate() {
    document.documentElement.lang = t('zh-CN','en');
    document.title = t('AutoRunner · 单机实验队列 | 许鹏程','AutoRunner · Single-server job queue | Pengcheng Xu');
    meta.content = t(description,'A single-server scheduler inspired by NebulaGrid. Queue training runs over SSH and let your cloud server run them in the background.');
    translated.forEach(([el,zh]) => el.textContent = t(zh,el.dataset.en));
    $$('[data-lang]').forEach(el => el.setAttribute('aria-pressed',el.dataset.lang === lang));
    menu.setAttribute('aria-label',t('导航菜单','Navigation menu'));
    $('nav').setAttribute('aria-label',t('章节','Chapters'));
    slider.setAttribute('aria-label',t('模拟时间','Simulated time'));
    motion();
    route();
    showTime();
    playback();
  }
  $$('[data-lang]').forEach(btn => btn.onclick = () => {
    try { localStorage.setItem('px.language',btn.dataset.lang); } catch {}
    if (lang === btn.dataset.lang) return;
    const anchor = current(), top = anchor.getBoundingClientRect().top;
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight-2;
    lang = btn.dataset.lang;
    translate();
    scrollTo({top: bottom ? document.documentElement.scrollHeight : scrollY + anchor.getBoundingClientRect().top-top,behavior:'instant'});
    update();
  });
  let frame;
  addEventListener('scroll',() => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); });
  },{passive:true});
  addEventListener('resize',update);
  addEventListener('pageshow',update);
  translate();
  document.fonts.ready.then(update);
  new IntersectionObserver(([entry]) => $('#intro').classList.toggle('away',!entry.isIntersecting)).observe($('#intro'));
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (paused || reduced.matches || entry.boundingClientRect.top < innerHeight*.45) continue;
      entry.target.classList.add('arrive');
      entry.target.addEventListener('animationend',() => entry.target.classList.remove('arrive'),{once:true});
    }
  });
  $$('.stage').forEach(node => reveal.observe(node));
})();
