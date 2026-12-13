(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const strings = {
    skip:['跳至正文','Skip to content'], works:['成果展示','Selected work'], top:['回到顶部','Back to top'],
    overview:['概览','Overview'], effects:['效果对比','Compare'], network:['网络原理','Network'], lab:['可解释性','Inside FDSR'],
    ablation:['消融实验','Ablations'], robustness:['鲁棒性','Robustness'], results:['实验结果','Results'], paper:['论文','Paper'], nav:['专题导航','Page navigation'], menu:['章节菜单','Chapters'],
    tag:['让清晰有迹可循。','Clarity, step by step.'],
    summary:['一张模糊的照片，怎样找回细密的纹理？FDSR 把图像拆成 32 个频段，让你看见神经网络每一步恢复了什么。','How does a neural network bring back fine detail? FDSR splits a single image into 32 frequency bands so you can see what each step recovers.'],
    name:['许鹏程','Pengcheng Xu'], role:['第一作者','First author'], see:['查看重建效果','See the results'], read:['阅读论文','Read paper'],
    scroll:['向下滚动，拆解图像','Scroll to reveal the layers'], image:['图像','Image'], split:['分频','Split'], join:['重组','Rebuild'],
    stage:['图层演示','Layer illustration'], play:['继续动效','Resume motion'], pause:['暂停动效','Pause motion'],
    why:['放大了，为什么还是看不清？','Bigger. But where did the detail go?'],
    whyText:['照片缩小时，细线可能混成一片。普通放大只能根据相邻像素填空。单幅图像超分辨率要从仅剩的一张小图里，推断出可能丢失的细节。','Thin lines can blur together when a photo shrinks. Ordinary enlargement fills the gaps using nearby pixels. Single-image super-resolution tries to infer the missing detail from just one small image.'],
    urban:['建筑','Architecture'], manga:['漫画','Manga'], cases:['对比样例','Examples'],
    compare:['拖动分界线，比较两种方法','Drag the divider to compare methods'], hint:['拖动分界线，查看同一处细节','Drag to compare the same detail'],
    full:['全图','Full image'], patch:['局部','Detail'],metrics:['看完整实验','Explore results'],
    urbanGain:['在整个 Urban100 测试集上，放大 3 倍时，FDSR 的平均 PSNR 比普通放大高 4.36 dB。这意味着重建结果的像素值更接近高清原图。','Across Urban100 at 3×, FDSR improved mean PSNR by 4.36 dB over bicubic enlargement. Its pixel values were closer to the originals.'],
    mangaGain:['在整个 Manga109 测试集上，放大 4 倍时，FDSR 的平均 PSNR 比普通放大高 6.35 dB。图中这段文字是其中一个例子。','Across Manga109 at 4×, FDSR improved mean PSNR by 6.35 dB over bicubic enlargement. These letters are one example.'],
    zoom:['放大镜','Loupe'], zoomOn:['关闭放大镜','Hide loupe'], left:['左侧','Left'], right:['右侧','Right'],
    ref:['对照高清原图','Compare with the reference'], restore:['恢复之前的对比','Restore previous comparison'],
    bicubic:['普通放大','Bicubic'], hr:['高清原图','Reference'],
    urbanLabel:['Urban100 · img_060 · 栏杆局部','Urban100 · img_060 · Railing detail'],
    urbanHead:['看栏杆下的斜线。','Look at the diagonal lines.'],
    urbanText:['普通放大把密集的线条糊在了一起。FDSR 让它们重新分开。切到高清原图，你还能看出哪些线条的位置和间距与实景有差别。','Bicubic enlargement blends the thin lines together. FDSR separates them again. Switch to the reference to see where their spacing and position still differ.'],
    mangaLabel:['Manga109 · GOOD_KISS_Ver2 · 文字局部','Manga109 · GOOD_KISS_Ver2 · Letter detail'],
    mangaHead:['看看字母的边缘。','Follow the outline of a letter.'],
    mangaText:['普通放大后，浅色笔画和背景几乎融为一体。FDSR 恢复了更清楚的轮廓，但仍可能推断错笔画。高清原图可以帮你判断。','The pale strokes nearly disappear into the background after ordinary enlargement. FDSR gives the letters sharper outlines, though a stroke can still be wrong. Check against the original.'],
    context:['白框标出正在对比的建筑局部','White box marking the building detail under comparison'],
    idea:['把一张照片，按变化的快慢拆开。','One photograph. Different scales of detail.'],
    ideaText:['两张图能告诉我们效果如何，却看不出网络在哪一步找回了细线。试着把照片分开看。墙面上的光影缓慢变化，栏杆的明暗反复交替。变化越快，空间频率就越高。','A before-and-after view doesn’t tell us which step recovered the lines. Look at the image in layers. Shading on the wall changes slowly, while the railing alternates rapidly between light and dark. Faster changes mean higher spatial frequencies.'],
    low:['低频 · 色彩与明暗','Low · Light and color'], lowText:['看大块的颜色和光影。即使看不清栏杆，仍能看出建筑的大致形状。','Broad fields of color and light preserve the building’s overall shape.'],
    mid:['中频 · 结构与轮廓','Mid · Structure and form'], midText:['玻璃板的分界、墙砖的形状逐渐显现。','The seams between glass panes and the shapes of bricks become visible.'],
    high:['高频 · 细线与纹理','High · Edges and texture'], highText:['细密的线条最容易在缩小时丢失，也是重建时的难点。','Fine lines are easy to lose when shrinking an image and hard to infer later.'],
    illustration:['分频示意 · 将同一张照片分成三组以便观察，中高频已增强对比度。正式模型使用 32 个频段。','Illustration using three bands of the same image. Mid and high frequencies are contrast-enhanced for visibility. The model uses 32 bands.'],
    ending:['探索清晰背后的科学。','Explore the research.']
  };
  let lang=navigator.language.toLowerCase().startsWith('zh')?'zh':'en';
  try { const saved=localStorage.getItem('px.language'); if (['zh','en'].includes(saved)) lang=saved; } catch {}
  const t = k => strings[k][lang==='zh'?0:1];
  const icons = {
    expand:'M3 9V3h6M15 3h6v6M9 21H3v-6m12 6h6v-6', left:'M20 12H4m6-6-6 6 6 6', down:'M12 4v16m-6-6 6 6 6-6', up:'M12 20V4m-6 6 6-6 6 6',
    pause:'M8 5v14m8-14v14', play:'M7 4l12 8-12 8Z', menu:'M3 8h18M3 16h18', close:'M5 5l14 14M5 19 19 5',
    external:'M5 19 19 5M6 5h13v13', slide:'M8 7l-5 5 5 5M16 7l5 5-5 5', magnify:'M16 16l5 5M7 10h6m-3-3v6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    eye:'M2 12Q12 -4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    globe:'M3 12h18M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 12a4 9 0 1 1-8 0 4 9 0 0 1 8 0',
    paper:'M5 2h9l5 5v15H5zm9 0v6h5M9 12h6m-6 4h5',
    github:'M9 22v-4c-5 1-5-2-6-2m12 6v-3.5c0-1.1-.3-1.8-.8-2.3 3.5-.4 6.8-1.8 6.8-6.9a5 5 0 0 0-1.6-3.8c.2-.7.6-2.3-.2-4.1 0 0-1.5-.4-4.4 1.6a14 14 0 0 0-6 0C6 .9 4.5 1.4 4.5 1.4c-.8 1.8-.4 3.4-.1 4.1A5 5 0 0 0 3 9.3c0 5.1 3.2 6.5 6.8 6.9-.5.5-.8 1.2-.8 2.3'
  };
  const icon = k => '<svg class="icon i-'+k+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
  $$('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));

  // The published comparison crops all share the same pixel coordinates.
  const compare=$('.fd-crop'), slider=$('.fd-slider'), lens=$('.fd-lens');
  const left=$('#fd-left'), right=$('#fd-right');
  const methods={bicubic:'',fdsr:'FDSR',hr:'',fsrcnn:'FSRCNN',carn:'CARN',msrn:'MSRN',defian:'DeFiAN-s',oisr:'OISR-RK2'};
  let sample='urban', savedPair, full=false, zoom=false, lensX=.48, lensY=.74;
  const src=k=>'assets/'+sample+'-'+k+(full?'.webp':'-patch.png');
  // Common, untranslated pixel grid after padding differences in the source files.
  // Offsets were measured against HR. Only translate and clip, never warp the pixels.
  function registration(k) {
    if(full) return [k==='hr'?1024:k==='bicubic'?1025:1026,k==='hr'?680:681,k==='bicubic'?0:1,0,1023,680];
    if(sample==='manga') return [128,128,0,k==='bicubic'||k==='fsrcnn'?0:1,127,127];
    return [96,96,k==='bicubic'?1:k==='fsrcnn'?0:2,k==='fsrcnn'?0:1,94,94];
  }
  function fit(img,method,front,scale=1,x=0,y=0) {
    const [iw,ih,dx,dy,w,h]=registration(method);
    const width=scale*compare.clientWidth, height=scale*compare.clientHeight;
    img.style.width=iw*width/w+'px'; img.style.height=ih*height/h+'px';
    img.style.left=x-dx*width/w+'px'; img.style.top=y-dy*height/h+'px';
    if(front) img.style.clipPath='inset(0 '+(100-100*(dx+w*slider.value/100)/iw)+'% 0 0)';
  }
  const label=k=>methods[k]||t(k);
  function positionLens() {
    const w=compare.clientWidth,h=compare.clientHeight;
    if (!zoom || !w) return;
    const size=Math.min(lens.clientWidth,w),scale=2.3;
    const x=Math.min(w-size/2,Math.max(size/2,lensX*w));
    const y=Math.min(h-size/2,Math.max(size/2,lensY*h));
    lens.style.left=x+'px'; lens.style.top=y+'px';
    const startX=size/2-x*scale, startY=size/2-y*scale;
    fit(lens.firstChild,right.value,false,scale,startX,startY);
    fit(lens.lastChild,left.value,true,scale,startX,startY);
  }
  function setCut() {
    fit($('.fd-before'),left.value,true);
    fit($('.fd-after'),right.value,false);
    compare.style.setProperty('--cut',slider.value+'%');
    $('.fd-l').style.opacity=slider.value<26?0:1;
    $('.fd-r').style.opacity=slider.value>74?0:1;
    slider.setAttribute('aria-valuetext',label(left.value)+' '+slider.value+'%, '+label(right.value)+' '+(100-slider.value)+'%');
    positionLens();
  }
  function showPair() {
    const a=$('.fd-before'), b=$('.fd-after');
    a.src=src(left.value); b.src=src(right.value);
    $('.fd-l').textContent=a.alt=label(left.value);
    $('.fd-r').textContent=b.alt=label(right.value);
    lens.replaceChildren(b.cloneNode(),a.cloneNode());
    lens.setAttribute('aria-hidden','true');
    $('#fd-ref').textContent=t(savedPair?'restore':'ref');
    $('.fd-zoom [data-t]').textContent=t(zoom?'zoomOn':'zoom');
    setCut();
  }
  function showCase() {
    $$('[data-case]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.case===sample));
    $('.fd-compare-grid').classList.toggle('fd-expanded',full);
    $('.fd-full').hidden=sample!=='urban';
    $('.fd-full').setAttribute('aria-pressed',full);
    $('.fd-full [data-t]').textContent=t(full?'patch':'full');
    for(const control of [left,right]) {
      for(const o of control.options) o.disabled=full&&!['hr','fdsr','bicubic'].includes(o.value);
    }
    $('.fd-where').textContent=sample==='urban'?'Urban100 ×3':'Manga109 ×4';
    $('.fd-gain').textContent=t(sample+'Gain');
    $('#fd-context').hidden=sample!=='urban';
    $('#fd-context img').alt=t('context');
    $('#fd-textures').hidden=sample==='urban';
    if(sample==='manga') $('#fd-textures').innerHTML=['bicubic','fdsr'].map(k=>'<div><img alt="" src="'+src(k)+'">'+label(k)+'</div>').join('');
    $('.fd-caption').textContent=full?'Urban100 · img_060':t(sample+'Label');
    $('.fd-observe').textContent=t(sample+'Head');
    $('.fd-interpret').textContent=t(sample+'Text');
    showPair();
  }
  for (const [control,other] of [[left,right],[right,left]]) {
    control.onchange=()=>{
      if(control.value===other.value) other.value=control.value==='fdsr'?'bicubic':'fdsr';
      savedPair=null;
      showPair();
    };
  }
  $('.fd-gt').onclick=()=>{
    if(savedPair) { [left.value,right.value]=savedPair; savedPair=null; }
    else { savedPair=[left.value,right.value]; left.value='hr'; right.value='fdsr'; }
    if(slider.value<26||slider.value>74) slider.value=50;
    showPair();
  };
  $('.fd-full').onclick=()=>{
    full=!full;
    lensY=full?.82:.74;
    savedPair=null;
    if(full&&[left.value,right.value].some(k=>!['hr','fdsr','bicubic'].includes(k))) {
      left.value='bicubic'; right.value='fdsr';
    }
    showCase();
  };
  $$('[data-case]').forEach(n=>n.onclick=()=>{sample=n.dataset.case; full=false; lensY=sample==='manga'?.46:.74; showCase()});
  new ResizeObserver(setCut).observe(compare);
  $('.fd-finding a').addEventListener('click',()=>{
    if(sample==='urban') window.FDSRResearch.showBenchmark('Urban100',3);
    else window.FDSRResearch.showBenchmark('Manga109',4);
  });
  slider.oninput=()=>{ lensX=slider.value/100; setCut() };
  slider.onpointermove=e=>{
    if(!zoom) return;
    const r=compare.getBoundingClientRect();
    lensX=(e.clientX-r.left)/r.width; lensY=(e.clientY-r.top)/r.height;
    positionLens();
  };
  $('.fd-zoom').onclick=e=>{
    zoom=!zoom; lens.hidden=!zoom; e.currentTarget.setAttribute('aria-pressed',zoom);
    e.currentTarget.querySelector('[data-t]').textContent=t(zoom?'zoomOn':'zoom');
    positionLens();
  };

  // A two-scale Gaussian decomposition, deliberately distinct from model activations.
  const bands=['low','mid','high'];
  $('.fd-bands').innerHTML=bands.map(k=>'<figure><canvas width="600" height="400" aria-hidden="true"></canvas><figcaption><h3 data-t="'+k+'"></h3><p data-t="'+k+'Text"></p></figcaption></figure>').join('');
  function drawBands(image) {
    const [a,b,c]=$$('.fd-bands canvas').map(n=>n.getContext('2d',{willReadFrequently:true}));
    if(!image || location.protocol==='file:' || !('filter' in a)) {
      // Browsers with opaque local origins cannot read pixels. Use the pre-rendered
      // copies of the same three illustrations in that case.
      [a,b,c].forEach((ctx,i)=>{
        const still = new Image();
        still.onload=()=>ctx.drawImage(still,0,0,600,400);
        still.src='assets/band-'+bands[i]+'.webp';
      });
      return;
    }
    function draw(ctx,blur) {
      ctx.filter='blur('+blur+'px)';
      ctx.drawImage(image,0,0,600,400);
      return ctx.getImageData(0,0,600,400);
    }
    const original=draw(c,0), fine=draw(b,1.6), base=draw(a,8);
    const mid=b.createImageData(600,400), high=c.createImageData(600,400);
    for (let i=0;i<original.data.length;i+=4) {
      let m=0,h=0;
      for (let j=i;j<i+3;j++) {
        m+=fine.data[j]-base.data[j]; h+=original.data[j]-fine.data[j];
      }
      m=Math.abs(m)*1.8; h=Math.abs(h)*2.6;
      mid.data.set([12+m*.91,9+m*.72,29+m*1.44,255],i);
      high.data.set([4+h*.60,13+h*1.07,28+h*1.45,255],i);
    }
    b.putImageData(mid,0,0); c.putImageData(high,0,0);
  }
  // The hero uses a lighter preview. Always derive frequency bands from the original.
  const original=$('#fd-context img');
  const bandLoader=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      bandLoader.unobserve(entry.target);
      if(original.dataset.original) {
        original.src=original.dataset.original;
        delete original.dataset.original;
      }
      if(entry.target.id==='frequency') original.decode().then(()=>drawBands(original),()=>drawBands());
    }
  },{rootMargin:'200px'});
  bandLoader.observe($('#fd-context'));
  bandLoader.observe($('#frequency'));

  const components=[[window.FDSRNetwork,'network'],[window.FDSRLab,'lab'],[window.FDSRResearch,'research']];
  const nav=$('#nav'), header=$('#fd-header'), toggle=$('.menu-toggle');
  const navItems=$$('#nav a');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=false;
  function motion() {
    const off=paused||media.matches;
    document.body.classList.toggle('fd-paused',off);
    $('#pause').innerHTML=icon(paused?'play':'pause');
    $('#pause').title=t(paused?'play':'pause');
    $('#pause').setAttribute('aria-label',$('#pause').title);
    components.forEach(([m])=>m?.setPaused?.(off));
    window.dispatchEvent(new Event('fd-motion'));
  }
  $('#pause').onclick=()=>{paused=!paused;motion()};
  media.addEventListener('change',motion);
  function menu(open) {
    header.classList.toggle('expanded',open);
    toggle.setAttribute('aria-expanded',open);
    if(open) navItems[0].focus();
  }
  toggle.onclick=()=>menu(!header.classList.contains('expanded'));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target)) menu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&header.classList.contains('expanded')) {menu(false);toggle.focus()}
  });
  header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget)) menu(false)});
  function translate(first=false) {
    document.documentElement.lang=lang==='zh'?'zh-CN':'en';
    document.title='FDSR · '+t('tag')+' | '+t('name');
    $('meta[name=description]').content=t('summary');
    $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
    $$('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
    for(const [element,key] of [[nav,'nav'],[toggle,'menu'],[slider,'compare'],[$('.fd-frames'),'stage'],[$('.fd-switch'),'cases']]) element.setAttribute('aria-label',t(key));
    for(const ctrl of [left,right]) {
      const value=ctrl.value||(ctrl===left?'bicubic':'fdsr');
      ctrl.replaceChildren(...Object.keys(methods).map(k=>new Option(label(k),k)));
      ctrl.value=value;
    }
    showCase();
    for(const [module,id] of components) {
      if(first) module?.mount($('#'+id),lang);
      else module?.setLanguage(lang);
    }
    motion();
  }
  const anchors=['intro','compare','frequency','network','modules','lab','research','analysis','robustness','paper'];
  $$('[data-lang]').forEach(n=>n.onclick=()=>{
    if(lang===n.dataset.lang) return;
    const marker=anchors.map(id=>document.getElementById(id)).filter(el=>el&&el.getBoundingClientRect().top<=innerHeight*.36).pop();
    const prior=marker?.getBoundingClientRect().top;
    const end=innerHeight+scrollY>=document.body.scrollHeight-2;
    lang=n.dataset.lang;
    try {localStorage.setItem('px.language',lang)} catch {}
    translate();
    const top=end?document.body.scrollHeight:scrollY+(marker?document.getElementById(marker.id).getBoundingClientRect().top-prior:0);
    scrollTo({top,behavior:'instant'});
  });
  translate(true);
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting) {
      entry.target.classList.add('fd-in');
      reveal.unobserve(entry.target);
    }
  },{threshold:.08});
  document.querySelectorAll('.fd-kicker, .fd-bands').forEach(n=>reveal.observe(n.classList.contains('fd-kicker')?n.parentElement:n));
  function scrollState() {
    const active=navItems.filter(a=>(a.offsetWidth||!a.classList.contains("fd-more"))&&$(a.hash).getBoundingClientRect().top<innerHeight*.35).pop()||navItems[0];
    for(const a of navItems) {
      if(a===active) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
    }
    $('.fd-progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight)))+')';
  }
  addEventListener('scroll',scrollState,{passive:true});
  addEventListener('resize',()=>{positionLens();scrollState();if(innerWidth>900) menu(false)});
  new ResizeObserver(scrollState).observe(document.body);
  scrollState();
})();
