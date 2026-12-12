(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const texts = {
    title: ['NebulaGrid · 实验室算力调度 | 许鹏程','NebulaGrid · Shared lab GPUs | Pengcheng Xu'],
    description: ['NebulaGrid 天枢 · 实验室 GPU 调度与管理平台。体验任务自动调度、课题组共享与用量统计，查看部署指南。','Discover GPU scheduling, group sharing and usage reports in NebulaGrid. Explore an interactive demo and deploy it in your lab.'],
    skip: ['跳到正文','Skip to content'], works: ['成果展示','Work'], overview: ['概览','Overview'],
    resources: ['资源','GPUs'], jobs: ['调度','Jobs'], share: ['共享','Sharing'], usage: ['用量','Usage'],
    workspace: ['工作空间','Workspace'], deploy: ['部署','Deploy'], top: ['回到顶部','Back to top'],
    author: ['许鹏程','Pengcheng Xu'], menu: ['导航菜单','Navigation menu'], nav: ['专题导航','Page navigation'],
    pause: ['暂停动效','Pause motion'], play: ['继续动效','Resume motion'],
    product: ['实验室 GPU 调度与管理平台','GPU scheduling for research labs'],
    tagline: ['不用再问「哪张卡有空？」','Skip the hunt for a free GPU.'],
    summary: ['成员提交任务，系统自动匹配可用的 GPU。管理员打开浏览器，就能看清全组的任务进度和资源占用。','Submit a job and NebulaGrid finds an available GPU. Follow every run and see how your lab uses its resources in one browser window.'],
    explore: ['体验控制台','Explore the demo'], local: ['部署到实验室','Deploy in your lab'],
    scroll: ['向下滚动，进入控制台','Scroll into the console'],
    all: ['整个实验室，一眼看清。','Your whole lab at a glance.'],
    allCopy: ['选择一个节点，看看哪些 GPU 可以使用，哪些还在训练，预计还要多久。','Select a node to see which GPUs are free, which are busy and when they might be available.'],
    schedule: ['提交任务，然后继续研究。','Submit a job. Get back to research.'],
    scheduleCopy: ['系统在可用范围内匹配 GPU。资源不足时，任务自动排队。','NebulaGrid looks for a matching GPU on nodes you can use. If none are free, your job waits in the queue.'],
    workTitle: ['从代码到实验，一个浏览器。','From code to experiments, in one browser.'],
    sample: ['界面示意 · 虚构数据','Illustration with sample data'],
    end1: ['让算力服务于','More room for'], end2: ['更多想法。','new ideas.'],
    endCopy: ['在自己的实验室部署 NebulaGrid，接入计算节点，为课题组设置共享范围。','Run NebulaGrid in your own lab. Connect your compute nodes and choose how groups share them.'],
    guide: ['查看部署教程','Deployment guide'],
    files: ['文件管理','Files'], envs: ['环境管理','Environments'], batch: ['批量提交','Batch jobs'], logs: ['任务日志','Job logs'],
    filesDesc: ['在浏览器中整理项目文件，打开配置，直接编辑。','Organize project files and edit configurations right in the browser.'],
    envsDesc: ['导入已有环境，在提交训练前检查 GPU 兼容性。','Import an existing environment and check GPU compatibility before training.'],
    batchDesc: ['多组实验参数，一行一条命令，一次加入队列。','Submit several experiments at once, with one command per line.'],
    logsDesc: ['跟踪训练输出，随时暂停刷新或下载日志。','Follow training output, pause updates or download the log.'],
    ready: ['可用','Ready'], native: ['原生支持','Native support'], match: ['兼容性检查','Compatibility check'],
    runs: ['组实验','experiments'], experiment: ['星云分类','Nebula classification'], progress: ['训练中','Training']
  };
  const icons = {
    left:'M20 12H4m6-6-6 6 6 6', arrow:'M4 12h16m-6-6 6 6-6 6',
    external:'M5 19 19 5M6 5h13v13', down:'M12 4v16m-6-6 6 6 6-6', up:'M12 20V4m-6 6 6-6 6 6',
    pause:'M8 5v14m8-14v14', play:'M7 4l12 8-12 8Z', menu:'M3 8h18M3 16h18', close:'M5 19 19 5M5 5l14 14',
    globe:'M2.75 12a9.25 9.25 0 1 0 18.5 0 9.25 9.25 0 1 0-18.5 0M3 12h18M12 2.75c-5.6 3-5.6 15.5 0 18.5 5.6-3 5.6-15.5 0-18.5Z',
    files:'M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Zm0 3h20',
    envs:'M12 2 3 7v10l9 5 9-5V7L12 2Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5v4',
    batch:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
    logs:'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
    tick:'m5 12 5 5 9-10', file:'M5 2h9l5 5v15H5zm9 0v6h5M9 12h6m-6 4h5'
  };
  const icon = key => `<svg class="icon i-${key}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${icons[key]}"/></svg>`;
  $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  let lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  try {
    const saved = localStorage.getItem('px.language');
    if (saved === 'zh' || saved === 'en') lang = saved;
  } catch {}
  const t = key => texts[key][lang === 'zh' ? 0 : 1];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cinema = matchMedia('(min-width: 901px) and (min-height: 650px)');
  const hero = $('.ng-hero'), panel = $('#resources .ng-screen'), story = $('#ng-job-story');
  const sticky = $('#ng-job-sticky'), menu = $('.menu-toggle'), pause = $('#ng-pause');
  const nav = $$('#nav a'), sections = nav.map(el => $(el.hash));
  const choices = ['files','envs','batch','logs'];
  let active = 'files', paused = false, pinned = false, step = 0;
  const still = () => paused || reduced.matches;
  const absoluteTop = el => el.getBoundingClientRect().top + scrollY;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => clamp(value) ** 2 * (3 - 2 * clamp(value));

  // Illustrative fragments only. No commands, files or sessions are sent anywhere.
  function showSample() {
    $$('.ng-choice').forEach(el => el.setAttribute('aria-expanded', el.dataset.choice === active));
    const sample = $('#ng-sample');
    const examples = {
      files: `<div class="ng-files"><div>
        <span>${icon('files')} nebula</span><span>${icon('files')} configs</span>
        <span>${icon('file')} train.yaml</span><span>${icon('file')} train.py</span>
        </div><div class="ng-code"><em># train.yaml</em><br>model: <b>resnet</b><br>epochs: <b>100</b><br>batch_size: <b>32</b><br>seed: <b>42</b></div></div>`,
      envs: `<div class="ng-env"><div>${icon('envs')} vision-lab <small>${icon('tick')}${t('ready')}</small></div>
        <div>Python <b>3.11</b></div><div>PyTorch <b>2.5</b></div><div>${t('match')} <small>${icon('tick')}${t('native')}</small></div></div>`,
      batch: `<div class="ng-code"><em># ${t('experiment')} · 3 ${t('runs')}</em>${[42,43,44].map(n=>`<br><b>python</b> train.py <span>--seed</span> ${n}`).join('')}</div>`,
      logs: `<div class="ng-code"><em>${t('experiment')} · ${t('progress')}</em>${['094','091','088','084'].map((v,i)=>`<br>Epoch <b>${59+i}/100</b>　loss <span>0.${v}</span>`).join('')}<i></i></div>`
    };
    sample.innerHTML = `<div class="ng-sheet"><div class="ng-strip">${icon(active)}${t(active)}<span>NebulaGrid</span></div><div class="ng-sheet-body">${examples[active]}</div></div>`;
  }
  function renderChoices() {
    $('.ng-choices').innerHTML = choices.map(key=>`<div class="ng-choice-row">
      <button type="button" class="ng-choice" data-choice="${key}" aria-controls="ng-sample ng-desc-${key}">
      ${icon(key)}${t(key)}${icon('arrow')}</button><p id="ng-desc-${key}">${t(key+'Desc')}</p></div>`).join('');
    showSample();
  }
  $('.ng-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (!button || active === button.dataset.choice) return;
    active = button.dataset.choice;
    showSample();
  });

  function translate(initial) {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('title');
    $('meta[name=description]').content = t('description');
    $$('[data-t]').forEach(n => n.textContent = t(n.dataset.t));
    $$('[data-lang]').forEach(n => n.setAttribute('aria-pressed', n.dataset.lang === lang));
    menu.setAttribute('aria-label', t('menu'));
    $('#nav').setAttribute('aria-label',t('nav'));
    for (const part of [window.NGConsole,window.NGInsights]) {
      if (initial) part?.init(lang);
      else part?.setLanguage(lang);
    }
    renderChoices();
    motion();
  }
  function motion() {
    document.body.classList.toggle('ng-still', still());
    pause.hidden = reduced.matches;
    pause.setAttribute('aria-pressed', paused);
    pause.setAttribute('aria-label', t(paused ? 'play' : 'pause'));
    for (const part of [window.NGScene,window.NGConsole,window.NGInsights]) part?.setPaused(still());
    layout();
  }
  function layout() {
    pinned = cinema.matches && !still() && sticky.offsetHeight <= innerHeight + 1;
    story.classList.toggle('ng-pin',pinned);
    update();
  }
  function changeStep(index) {
    step = index;
    window.NGConsole?.setStep(index);
  }
  const distance = () => story.offsetHeight - sticky.offsetHeight;
  window.NGGoStep = index => {
    changeStep(index);
    if (pinned) scrollTo({top: absoluteTop(story) + distance() * index / 3, behavior:'instant'});
  };
  function update() {
    const cinematic = cinema.matches && !still();
    const p = cinematic ? clamp(scrollY / hero.offsetHeight) : 0;
    const fade = smooth((p-.16)/.55), enter = smooth((p-.24)/.75);
    hero.style.opacity = 1 - smooth((p-.32)/.54);
    hero.style.visibility = p >= .86 ? 'hidden' : '';
    $('.ng-hero-copy').style.visibility = $('.ng-cue').style.visibility = p >= .59 ? 'hidden' : '';
    $('.ng-hero-copy').style.opacity = 1-fade;
    $('.ng-cue').style.opacity = 1-fade;
    $('.ng-hero-copy').style.transform = p ? `translateY(${-90*fade}px)` : '';
    panel.style.transform = cinematic && enter < 1 ? `translateY(${-12*(1-enter)}svh) rotateX(${18*(1-enter)}deg) scale(${.73+.27*enter})` : '';
    panel.style.opacity = cinematic ? smooth((p-.15)/.47) : 1;
    window.NGScene?.setProgress(smooth(p/.86));
    if (pinned) {
      const pos = clamp(-story.getBoundingClientRect().top / distance());
      const next = Math.round(pos * 3);
      if (step !== next) changeStep(next);
    }
    const max = document.documentElement.scrollHeight-innerHeight;
    $('.ng-progress').style.transform = `scaleX(${clamp(scrollY/Math.max(1,max))})`;
    let index = 0;
    sections.forEach((section,i) => { if(section.getBoundingClientRect().top <= innerHeight * .42) index=i; });
    if (scrollY >= max-2) index = sections.length - 1;
    nav.forEach((a,i) => {
      if(i === index) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  // Preserve the reader's chapter when translated text or motion settings change its height.
  function anchored(fn) {
    const end = scrollY+innerHeight >= document.documentElement.scrollHeight-2;
    const marker = sections.filter(s=>s.getBoundingClientRect().top <= innerHeight*.42).pop() || sections[0];
    const before = marker.getBoundingClientRect().top, lastStep = step;
    const progress = marker === story && pinned && before <= 0 ? clamp(-before/distance()) : null;
    fn();
    let y = absoluteTop(marker)-before;
    if (progress !== null && !pinned) y=absoluteTop(marker);
    if (marker === story && pinned && before <= 0) y=absoluteTop(story)+(progress ?? lastStep/3)*distance();
    scrollTo({top:end ? document.documentElement.scrollHeight : y,behavior:'instant'});
    update();
  }
  function toggleMenu(open) {
    $('#ng-header').classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded',open);
  }
  menu.onclick = e => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    toggleMenu(open);
    if (open && !e.detail) nav[0].focus();
  };
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {toggleMenu(false);menu.focus()}
  });
  $('#ng-header').addEventListener('focusout',e=>{if(e.relatedTarget && !$('#ng-header').contains(e.relatedTarget)) toggleMenu(false)});
  $$('[data-lang]').forEach(button => button.onclick=()=>{
    try {localStorage.setItem('px.language',button.dataset.lang)} catch {}
    if (lang === button.dataset.lang) return;
    anchored(()=>{
      lang = button.dataset.lang;
      translate(false);
    });
  });
  pause.onclick = () => anchored(()=>{paused = !paused; motion()});
  reduced.addEventListener('change',()=>anchored(motion));
  let raf = 0;
  addEventListener('scroll',()=>{
    if(!raf) raf=requestAnimationFrame(()=>{raf=0;update()});
  },{passive:true});
  addEventListener('resize',layout);
  addEventListener('pageshow',layout);
  translate(true);
  document.fonts.ready.then(layout);
})();
