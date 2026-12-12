(() => {
  const $ = selector => document.querySelector(selector);
  const gallery = document.body.dataset.page === 'works';
  const email = 'pxu204303@gmail.com';
  const orcid = '0000-0002-3137-4801';
  const github = 'https://github.com/ZnsNgk';
  const sections = ['home','about','education','research','engineering','works','contact'];
  const icons = {
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    external: '<path d="M5 19 19 5M6 5h13v13"/>',
    left: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4.1" ry="9.25"/><path d="M3 12h18"/>',
    orcid: '<circle cx="12" cy="12" r="10.5"/><circle cx="7.3" cy="7.1" r="1.15" fill="currentColor" stroke="none"/><path d="M7.3 10v7M11 7.5h2.4a4.75 4.75 0 0 1 0 9.5H11z"/>',
    github: '<path stroke="none" fill="currentColor" d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.1.79-.25.79-.56v-2.15c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.69-1.29-1.69-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.03 1.78 2.72 1.27 3.38.97.1-.75.4-1.26.74-1.55-2.58-.3-5.29-1.3-5.29-5.76 0-1.27.45-2.31 1.19-3.12-.12-.29-.51-1.47.11-3.08 0 0 .98-.31 3.19 1.19a11.17 11.17 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.63 1.61.23 2.79.11 3.08.74.81 1.19 1.85 1.19 3.12 0 4.47-2.72 5.46-5.31 5.75.42.36.79 1.07.79 2.16v3.15c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
    mail: '<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
    cap: '<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v6q6 4 12 0v-6M22 9v7"/>',
    layers: '<path d="m2 7 10-5 10 5-10 5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    network: '<circle cx="5" cy="12" r="2.5"/><circle cx="17" cy="5" r="2.5"/><circle cx="17" cy="19" r="2.5"/><path d="m7 10.8 8-4.6M7 13.2l8 4.6M17 7.5v9"/>',
    pulse: '<path d="M2 12h4l3.6-9 4.8 18 3.6-9h4"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><path d="M7 6.5h.5m-.5 11h.5"/>',
    terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h5"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
    star: '<path d="M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z" fill="currentColor"/>',
    paper: '<path d="M5 2h9l5 5v15H5zm9 0v6h5M9 12h6m-6 4h5"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    menu: '<path d="M3 8h18M3 16h18"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" class="icon i-${name}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
  const link = (url, content, cls='text-link') => `<a href="${url}" class="${cls}" target="_blank" rel="noopener noreferrer">${content}</a>`;
  const title = (number,label) => `<h2><span aria-hidden="true">${number}</span>${label}</h2>`;
  const tags = list => `<ul class="tags">${list.map(tag=>`<li>${tag}</li>`).join('')}</ul>`;
  const logo = `<svg class="mark" aria-hidden="true" viewBox="0 0 72 36" fill="currentColor">
    <path d="M11 3h18c14 0 11 20-3 20H13l-3 10H2l5.2-16H26c4.7 0 6.1-7 1.8-7H8.7z"/>
    <path d="M36 3h9l5 9 9-9h10L53.5 18 62 33H52l-5-10-10 10H26l17-16z"/>
    <circle cx="68" cy="30" r="3.3" fill="#a47aff"/></svg>`;
  let lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh':'en';
  try {
    const saved = localStorage.getItem('px.language');
    if (saved === 'en' || saved === 'zh') lang=saved;
  } catch {}
  let copy, toastTimer, observer;
  const home = id => (gallery ? './index.html' : '')+'#'+id;

  function renderHeader() {
    $('header').innerHTML = `<a href="#main" class="skip">${copy.skip}</a><div class="wrap bar">
      <a class="logo" href="${home('home')}" aria-label="PX · ${copy.nav[0]}">${logo}</a>
      <nav id="nav" aria-label="${copy.navigation}">${sections.map((id,i)=>
        `<a data-target="${id}" href="${id==='works'?'works.html':home(id)}">${copy.nav[i]}</a>`
      ).join('')}</nav>
      <div class="tools">
        <div class="locale" role="group" aria-label="${copy.language}">${icon('globe')}
          <button type="button" data-lang="zh" lang="zh-CN" aria-label="中文" aria-pressed="${lang==='zh'}">中</button><span>/</span>
          <button type="button" data-lang="en" lang="en" aria-label="English" aria-pressed="${lang==='en'}">EN</button>
        </div>
        <button class="menu-toggle" aria-label="${copy.menu}" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
      </div></div>`;
  }
  function renderGallery() {
    // Keep the initial links usable if the project list is slow or unavailable.
    if (!Array.isArray(window.works)) return;
    const list = $('#gallery');
    while (list.children.length > window.works.length) list.lastElementChild.remove();
    window.works.forEach((item, i) => {
      // Reuse the cover across the first render and language changes.
      let card = list.children[i];
      if (!card) {
        card = document.createElement('a');
        card.className = 'feature';
        card.innerHTML = '<div class="feature-cover"><img alt=""></div><div class="feature-body"></div>';
        list.append(card);
      }
      card.href = `works/${item.slug}/index.html`;
      const img = card.querySelector('img');
      img.loading = i < 3 ? 'eager' : 'lazy';
      if (img.getAttribute('src') !== item.cover) img.src = item.cover;
      card.querySelector('.feature-body').innerHTML = `<h2>${item[lang].title}</h2><p>${item[lang].description}</p>
        <span class="text-link">${copy.open}${icon('arrow')}</span>`;
    });
  }
  function renderHero() {
    const motion = `<button hidden class="motion round" data-pause="${copy.pause}" data-play="${copy.play}">${icon('pause')}${icon('play')}</button>`;
    $(gallery ? '.hero-base' : '.motion-slot').innerHTML = motion;
    if (gallery) {
      renderGallery();
      const empty=!$('#gallery').childElementCount;
      $('.gallery-hero').classList.toggle('has-work',!empty);
      $('.hero-inner').innerHTML = `<div class="intro">
        <a class="back" href="${home('home')}">${icon('left')}${copy.back}</a>
        <h1 class="gradient">${copy.works}</h1>
        ${empty ? `<h2>${copy.empty}</h2><p class="lead">${copy.emptyText}</p>
          <a href="${home('research')}" class="btn primary">${copy.overview}${icon('arrow')}</a>` : ''}
      </div>`;
      return;
    }
    const names = lang==='zh' ? ['许鹏程','Pengcheng Xu'] : ['Pengcheng Xu','许鹏程'];
    $('#identity').innerHTML = `
      <img class="portrait" src="assets/avatar.jpg" width="144" height="144" alt="">
      <div class="identity-text">
        <h1>${names[0]} <span lang="${lang==='zh'?'en':'zh-CN'}">${names[1]}</span></h1>
        <p class="affiliation">${window.profile[lang].education[0].school}</p>
        <p class="position">${copy.degree} · ${copy.role}</p>
      </div>
      <div class="quick-links">
        <a href="mailto:${email}">${icon('mail')}${email}</a>
        ${link('https://orcid.org/'+orcid,icon('orcid')+`<span title="${orcid}">ORCID</span>`+icon('external'))}
        ${link(github,icon('github')+'GitHub'+icon('external'))}
        <a href="works.html">${icon('layers')}${copy.works}${icon('arrow')}</a>
      </div>`;
  }
  function renderPaper(d) {
    const links = [
      d.project && `<a class="text-link" href="${d.project}">${icon('layers')}${copy.open}${icon('arrow')}</a>`,
      d.doi && link('https://doi.org/'+d.doi, icon('paper')+copy.paper+icon('external')),
      d.code && link(d.code, icon('github')+copy.code+icon('external'))
    ].filter(Boolean);
    return `<article class="paper panel${d.featured ? ' featured-paper' : ''}"${d.id ? ` id="${d.id}"` : ''}>
      <h4 lang="${d.citationLang}">${d.title}</h4>
      <div class="venue">
        <time datetime="${d.year}">${d.year}</time>
        <span lang="${d.citationLang}">${d.venue}</span>
      </div>
      <div class="authors">
        <span lang="${d.citationLang}">${d.authors.replace(/P Xu|许鹏程/, '<b>$&</b>')}</span>
        ${d.featured ? `<span class="featured-label">${icon('star')}${copy.featured}</span>` : ''}
        <span class="role">${d.role}</span>
        ${d.casZone ? `<span class="ranking">${copy.casZone(d.casZone)}</span>` : ''}
        ${d.ranking ? `<span class="ranking">${d.ranking}</span>` : ''}
      </div>
      <p>${d.description}</p>
      ${links.length ? `<div class="paper-links">${links.join('')}</div>` : ''}
    </article>`;
  }
  function renderPatent(d) {
    const names = d.inventors.map((name, i) => i+1 === d.rank ? `<b>${name}</b>` : `<span>${name}</span>`);
    return `<article class="patent panel">
      <h4>${d.title}</h4>
      <div class="patent-info">
        ${link(d.url, d.number+icon('external'))}
        <time datetime="${d.granted}">${copy.patentDate(d.date)}</time>
        <span>${copy.patentHolder(d.holder)}</span>
      </div>
      <div class="authors">
        <span class="inventors">${names.join(lang === 'zh' ? '、' : ', ')}</span>
        <span class="role">${copy.inventorRank(d.rank, names.length)}</span>
      </div>
      <p>${d.description}</p>
      ${d.citedPaper ? `<a class="text-link cited-paper" href="#${d.citedPaper}">${icon('paper')}${copy.citedPaper}${icon('up')}</a>` : ''}
    </article>`;
  }
  function renderGrant(d) {
    return `<article class="grant panel">
      <h4>${d.title}</h4>
      <div class="meta"><span class="role">${d.role}</span><span>${d.period}</span></div>
      <p class="grant-funding"><span>${d.program}</span><span class="grant-number">${copy.grantNumber} ${d.number}</span></p>
      ${d.description ? `<p>${d.description}</p>` : ''}
    </article>`;
  }
  function renderResearch(p) {
    const groups = [
      { id: 'papers', items: p.publications, renderItem: renderPaper },
      { id: 'patents', items: p.patents, renderItem: renderPatent },
      { id: 'grants', items: p.grants, renderItem: renderGrant }
    ];
    return `<div class="research-heading">
      ${title('02',copy.research)}
      <ul class="research-links">${groups.map(({id, items},i)=>`<li>
        <a href="#${id}">${copy.researchLinks[i]} <span>${items.length}</span></a>
      </li>`).join('')}</ul>
    </div>
    ${groups.map(({id, items, renderItem})=>`<section aria-labelledby="${id}">
      <h3 class="subhead" id="${id}">${copy[id]}</h3>
      <div class="research-list ${id}">${items.map(renderItem).join('')}</div>
    </section>`).join('')}`;
  }
  function renderHome(p) {
    $('#sections').innerHTML = `
    <section id="about" class="block">
      ${title('01',copy.about)}
      <div class="profile-grid">
        <div class="profile-text">${p.bio.map(s=>`<p>${s}</p>`).join('')}</div>
        <section id="education">
          <h3 class="edu-title">${icon('cap')}${copy.education}</h3>
          <ol class="timeline">${p.education.map(d=>`<li><span class="period">${d.period}</span>
            <strong>${d.school}</strong><span class="degree">${d.degree}</span></li>`).join('')}</ol>
        </section>
      </div>
      <h3>${copy.interests}</h3>
      <div class="interests">${p.directions.map((d,i)=>`<article class="panel">
        ${icon(['layers','network','pulse'][i])}<h4>${d.title}</h4><p>${d.description}</p>
      </article>`).join('')}</div>
    </section>
    <section class="block" id="research">
      ${renderResearch(p)}
    </section>
    <section class="block" id="engineering">
      ${title('03',copy.engineering)}
      <div class="projects">${p.engineering.map((d,i)=>`<article class="panel project">
        <div class="meta">${icon(['server','terminal','cpu'][i])}${d.role}</div>
        <h3>${d.title}</h3><p>${d.description}</p>${tags(d.tags)}
        ${d.work || d.url ? `<div class="project-links">
          ${d.work ? `<a class="btn primary" href="works/${d.work}/index.html">${copy.open}${icon('arrow')}</a>` : ''}
          ${d.url ? link(d.url,icon('github')+'GitHub'+icon('external'),'btn secondary') : ''}
        </div>` : ''}
      </article>`).join('')}</div>
      <h3 class="subhead">${copy.skills}</h3>
      <dl class="skills">${p.skills.map(d=>`<div><dt>${d.title}</dt><dd>${tags(d.items)}</dd></div>`).join('')}</dl>
      <h3 class="subhead" id="honors">${copy.honors}</h3>
      <div class="honors">${p.honors.map(d=>`<article>
        ${icon('star')}<div>
          <h4>${d.title}<span class="period">${d.year}</span></h4>
          <p>${d.detail}</p>
        </div>
      </article>`).join('')}</div>
    </section>
    <section class="block" id="contact">
      ${title('04',copy.contact)}
      <p>${copy.invitation}</p>
      <div class="actions">
        <div class="email"><a href="mailto:${email}">${icon('mail')}${email}</a>
          <button id="copy-email" title="${copy.copy}" aria-label="${copy.copy}">${icon('copy')}</button></div>
        ${link(github,icon('github')+'GitHub'+icon('external'),'btn secondary')}
      </div>
    </section>`;
  }

  function highlight() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight-3;
    let current = 'home';
    if (gallery) current='works';
    else if (atEnd) current='contact';
    else if (scrollY > 2) {
      const edge = $('header').offsetHeight + 52;
      for(const el of document.querySelectorAll('.block, #education')) {
        const rect = el.getBoundingClientRect();
        if(rect.top <= edge && (el.id !== 'education' || rect.bottom > edge)) current=el.id;
      }
    }
    if ($('nav [aria-current]')?.dataset.target===current) return;
    $('nav [aria-current]')?.removeAttribute('aria-current');
    $('nav [data-target="'+current+'"]').setAttribute('aria-current',gallery?'page':'location');
  }
  function render() {
    copy = window.copy[lang];
    document.documentElement.lang=lang==='zh'?'zh-CN':'en';
    document.title=gallery ? copy.works+' | Pengcheng Xu' : copy.title;
    $('meta[name="description"]').content=gallery?copy.worksDescription:copy.description;
    renderHeader();
    renderHero();
    if(!gallery) renderHome(window.profile[lang]);
    $('footer').innerHTML=`<div class="wrap"><span>© ${new Date().getFullYear()} Pengcheng Xu</span>
      <a class="text-link" href="${gallery?'#main':'#home'}">${copy.top}${icon('up')}</a></div>`;
    observer?.disconnect();
    if('IntersectionObserver' in window) {
      observer=new IntersectionObserver(entries=>{
        for(const e of entries) if(e.isIntersecting) {
          e.target.classList.remove('reveal');
          observer.unobserve(e.target);
        }
      }, {rootMargin:'0px 0px 30px'});
      document.querySelectorAll('.block h2, article, .subhead').forEach(el=>{
        if(el.getBoundingClientRect().top > innerHeight) {
          el.classList.add('reveal');
          observer.observe(el);
        }
      });
    }
    highlight();
    document.dispatchEvent(new Event('site:render'));
  }
  function setMenu(open) {
    $('header').classList.toggle('expanded',open);
    $('.menu-toggle').setAttribute('aria-expanded',String(open));
    if (open) $('nav a').focus({preventScroll:true});
  }
  function changeLanguage(next) {
    if(next===lang) return;
    const edge = $('header').offsetHeight + 28;
    const anchors = '.hero, .block, #education, #research .subhead, .research-list article, #honors, .feature';
    const items = [...document.querySelectorAll(anchors)].reverse();
    const index = items.findIndex(el=>{
      const rect = el.getBoundingClientRect();
      return rect.top<=edge && (el.id!=='education' || rect.bottom>edge);
    });
    const selected = items[index];
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight-3;
    const fraction = selected ? (edge-selected.getBoundingClientRect().top)/selected.offsetHeight : 0;
    lang=next;
    try { localStorage.setItem('px.language',lang); } catch {}
    render();
    const el = [...document.querySelectorAll(anchors)].reverse()[index];
    if(atEnd) window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});
    else if(selected && scrollY>0) window.scrollBy({top:el.getBoundingClientRect().top+fraction*el.offsetHeight-edge,behavior:'instant'});
    if($('#notice')) $('#notice').textContent='';
    $('[data-lang="'+lang+'"]').focus({preventScroll:true});
  }
  async function copyEmail() {
    const notice=$('#notice');
    try {
      await navigator.clipboard.writeText(email);
      notice.textContent=copy.copied;
    } catch {
      const range=document.createRange();
      range.selectNodeContents($('.email a'));
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent=copy.manual;
    }
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{notice.textContent='';},2600);
  }
  document.addEventListener('click',event=>{
    const target=event.target;
    const toggle=target.closest('.menu-toggle');
    setMenu(Boolean(toggle) && !$('header').classList.contains('expanded'));
    const language=target.closest('[data-lang]');
    if(language) changeLanguage(language.dataset.lang);
    if(target.closest('#copy-email')) copyEmail();
  });
  document.addEventListener('focusin',e=>{
    if ($('header').classList.contains('expanded') && !e.target.closest('header')) setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && $('header').classList.contains('expanded')) {
      setMenu(false);
      $('.menu-toggle').focus();
    }
  });
  window.addEventListener('scroll',highlight,{passive:true});
  window.addEventListener('resize',highlight);
  render();
})();
