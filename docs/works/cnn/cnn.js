(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const icons = {
    pen: '<path d="m15 5 4 4M4 15 16.5 2.5a3 3 0 0 1 4 4L8 19l-6 2Z"/>',
    undo: '<path d="M10 4 4 10l6 6M4 10h10q7 0 7 6t-7 5"/>',
    erase: '<path d="m3 16 12-13 7 7-10 11H8zM8 11l7 7m-3 3h10"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    external: '<path d="M5 19 19 5M6 5h13v13"/>',
    left: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4.1" ry="9.25"/><path d="M3 12h18"/>',
    github: '<path stroke="none" fill="currentColor" d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.1.79-.25.79-.56v-2.15c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.69-1.29-1.69-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.03 1.78 2.72 1.27 3.38.97.1-.75.4-1.26.74-1.55-2.58-.3-5.29-1.3-5.29-5.76 0-1.27.45-2.31 1.19-3.12-.12-.29-.51-1.47.11-3.08 0 0 .98-.31 3.19 1.19a11.17 11.17 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.63 1.61.23 2.79.11 3.08.74.81 1.19 1.85 1.19 3.12 0 4.47-2.72 5.46-5.31 5.75.42.36.79 1.07.79 2.16v3.15c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    menu: '<path d="M3 8h18M3 16h18"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>'
  };
  $$('[data-icon]').forEach(el=>{
    const name=el.dataset.icon;
    el.innerHTML='<svg class="icon i-'+name+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
  });

  let lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  try {
    const saved = localStorage.getItem('px.language');
    if(['zh','en'].includes(saved)) lang=saved;
  } catch {}
  const t = (zh,en) => lang==='zh' ? zh : en;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu=$('.menu-toggle'), ambient=$('#ambient'), pages=$$('nav a').map(el=>$(el.hash));
  const translated = $$('[data-en]').map(el=>[el,el.textContent]);
  let paused=false;
  function motion() {
    const still=paused||reduced.matches;
    document.body.classList.toggle('still',still);
    ambient.hidden = reduced.matches;
    ambient.setAttribute('aria-pressed',paused);
    ambient.setAttribute('aria-label',paused?t('恢复动效','Resume motion'):t('暂停动效','Pause motion'));
    window.CNNScene.pause(still);
    if(still) {
      window.CNNKernel.pause();
      $$('.lesson.arriving').forEach(node=>node.classList.remove('arriving'));
    }
  }
  function translate(first=false) {
    document.documentElement.lang=t('zh-CN','en');
    document.title=t('Inside CNN · 神经网络如何看世界？ | 许鹏程','Inside CNN · How does a network see? | Pengcheng Xu');
    $('meta[name=description]').content=t('从手写数字到猫狗分类，用 LeNet 和 ResNet-34 交互学习卷积、池化和残差连接。','Learn convolution, pooling and residual connections through handwritten digits and pet photos with LeNet and ResNet-34.');
    for(const [el,zh] of translated) el.textContent=t(zh,el.dataset.en);
    $$('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.lang===lang));
    menu.setAttribute('aria-label',t('导航菜单','Navigation menu'));
    $('#nav').setAttribute('aria-label',t('章节','Chapters'));
    if(first) {
      const input=window.CNNHandwriting.mount(lang);
      window.CNNKernel.mount($('#kernel-lab'),input,lang);
      window.CNNClassifier.mount(lang);
    } else {
      window.CNNHandwriting.setLanguage(lang);
      window.CNNKernel.setLanguage(lang);
      window.CNNClassifier.setLanguage(lang);
    }
    window.CNNPractice.translate(lang);
    motion();
  }
  function expand(open) {
    $('header').classList.toggle('expanded',open);
    menu.setAttribute('aria-expanded',open);
  }
  menu.onclick=e=>{
    const open=menu.getAttribute('aria-expanded')!=='true';
    expand(open);
    if (open&&!e.detail) $('nav a').focus();
  };
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) expand(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true') { expand(false);menu.focus(); }
  });
  $('header').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget)) expand(false);});
  function update() {
    const end=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    $('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/end))+')';
    const page=scrollY>=end-2 ? pages.at(-1) : pages.filter(p=>p.getBoundingClientRect().top<=innerHeight*.42).pop()||pages[0];
    $$('nav a').forEach(n=>{
      if(page.id===n.hash.slice(1))n.setAttribute('aria-current','location');
      else n.removeAttribute('aria-current');
    });
    window.CNNScene.scroll(Math.max(0,Math.min(1,scrollY/pages[0].offsetHeight)));
  }
  $$('[data-lang]').forEach(button=>button.onclick=()=>{
    try { localStorage.setItem('px.language',button.dataset.lang); } catch {}
    if(lang===button.dataset.lang)return;
    const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const anchor=pages.filter(n=>n.getBoundingClientRect().top<=innerHeight*.42).pop()||pages[0];
    const y=anchor.getBoundingClientRect().top;
    lang=button.dataset.lang;
    translate();
    scrollTo({top:bottom?document.documentElement.scrollHeight:scrollY+anchor.getBoundingClientRect().top-y,behavior:'instant'});
    update();
  });
  ambient.onclick=()=>{paused=!paused;motion();};
  reduced.addEventListener('change',motion);
  let raf=0;
  addEventListener('scroll',()=>{
    if(!raf) raf=requestAnimationFrame(()=>{raf=0;update();});
  },{passive:true});
  addEventListener('resize',update);
  addEventListener('pageshow',update);
  translate(true);
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      if(paused||reduced.matches||entry.boundingClientRect.top<innerHeight*.45) continue;
      entry.target.classList.add('arriving');
      entry.target.addEventListener('animationend',()=>entry.target.classList.remove('arriving'),{once:true});
    }
  });
  $$('.lesson').forEach(node=>observer.observe(node));
  document.fonts.ready.then(update);
})();
