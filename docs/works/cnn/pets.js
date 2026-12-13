(() => {
  const $=s=>document.querySelector(s);
  let photos;
  let lang,index=0,stage=0,overlay=0,alpha=10,selected=0;
  const t=(zh,en)=>lang==='zh'?zh:en;
  const current=()=>photos[index];
  const petName=p=>p.label==='cat'?t('猫','Cat'):t('狗','Dog');
  const pct=x=>(x*100).toFixed(2)+'%';
  const titles=['Conv 2','Conv 3','Conv 4','Conv 5'];
  const blocks=[3,4,6,3];
  const points=Array.from({length:11},(_,i)=>i);
  const rgb=(r,g,b)=>'rgb('+[r,g,b]+')';

  function paint(canvas,values,n,peak=1) {
    canvas.width=canvas.height=n;
    const ctx=canvas.getContext('2d');
    values.forEach((v,i)=>{
      const a=Math.sqrt(Math.abs(v)/peak);
      ctx.fillStyle=v<0 ? rgb(16+230*a,12+112*a,38+52*a) : rgb(12+a*126,10+a*a*237,35+a*218);
      ctx.fillRect(i%n,Math.floor(i/n),1,1);
    });
  }
  function drawCam() {
    const canvas=$('#cam'),ctx=canvas.getContext('2d');
    current().cam.forEach((v,i)=>{
      ctx.fillStyle='hsla('+(247-v*213)+',99%,58%,'+(.49+.5*v)+')';
      ctx.fillRect(i%7,Math.floor(i/7),1,1);
    });
    canvas.style.opacity=overlay/100;
  }
  function stageView(){
    const info=current().stages[stage],n=info.size;
    $('#stage-shape').textContent=[info.channels,n,n].join(' × ');
    Array.from($('#stage-tabs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===stage));
    info.maps.forEach(({channel,values},i)=>{
      const c=$('#pet-map-'+i);
      paint(c,values,n);
      c.nextElementSibling.textContent='CH '+channel;
      c.setAttribute('aria-label',t('特征通道 ','Feature channel ')+channel);
    });
    const details=[
      t('照片里的哪些边缘还很清晰？试着找出同一只耳朵在不同通道的位置。','Look for the same ear in different channels. Which edges can you still trace?'),
      t('特征图的边长减半，通道数翻倍。不同的滤波器开始组合前一组的局部特征。','The maps halve in width and height. Twice as many channels combine the local features from the first stage.'),
      t('每个位置能接收到更大范围的图像信息。','Each position receives information from a larger part of the image.'),
      t('每张特征图只剩 7 × 7 个位置。对每个通道取平均，就得到用于分类的 512 个数。','Just 7 × 7 positions remain. Averaging each channel gives the classifier 512 numbers.')
    ];
    $('#stage-copy').textContent=t('这一组有 '+blocks[stage]+' 个残差块。','This stage has '+blocks[stage]+' residual blocks. ')+details[stage];
  }
  function scores(el,p) {
    el.innerHTML='<div class="row pair"><span>'+t('猫','Cat')+' <b>'+pct(p.cat)+'</b></span><span>'+t('狗','Dog')+' <b>'+pct(p.dog)+'</b></span></div><div class="split"><div style="width:'+(100*p.cat)+'%"></div></div>';
  }
  function photoView(){
    const p=current();
    $('#original').src=p.image;
    $('#original').alt=petName(p)+' · '+p.credit;
    $('#credit').href=p.source;
    $('#credit').textContent=p.credit+' ↗';
    $('#breed').textContent=p.breed;
    Array.from($('#photo-strip').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    scores($('#pet-scores'),p);
    drawCam();
    stageView();
    $('#small-photo').src=p.image;
    selected=p.block.x.indexOf(Math.max(...p.block.x));
    residualView();
  }
  function render() {
    const p=t('猫狗相对分数','Relative scores');
    $('#pet-lab').innerHTML=
      '<div class="photo-col"><div class="row"><h3>'+t('选择照片','Pick a photo')+'</h3><a target="_blank" rel="noopener noreferrer" class="caption" id="credit"></a></div>'+
      '<div class="portrait"><img id="original" alt=""><canvas width="7" height="7" id="cam" aria-hidden="true"></canvas></div>'+
      '<div id="photo-strip">'+photos.map((s,i)=>'<button aria-label="'+petName(s)+' '+(i+1)+'"><img src="'+s.image+'" alt=""></button>').join('')+'</div></div>'+
      '<div class="pet-features"><div class="row"><h3>'+t('特征图','Feature maps')+'</h3><div id="stage-shape" class="mini"></div></div>'+
      '<div id="stage-tabs" class="layer-tabs">'+titles.map(v=>'<button>'+v+'</button>').join('')+'</div>'+
      '<div id="pet-maps">'+[0,1,2,3].map(i=>'<div><canvas role="img" class="heatmap" id="pet-map-'+i+'"></canvas><span></span></div>').join('')+'</div>'+
      '<p id="stage-copy"></p></div>'+
      '<div class="pet-output"><h3>'+p+'</h3><div id="pet-scores" role="status"></div>'+
      '<div class="cam-info"><div class="kicker">CAM</div><h3>'+t('哪些区域支持这个判断？','Which regions support this prediction?')+'</h3>'+
      '<p>'+t('拖动滑块，把','Use the slider to overlay the activation map for ')+'<strong id="breed"></strong>'+t(' 的激活图叠到照片上。暖色表示对该类别的正向响应更强。','. Warmer colors show stronger positive responses for this class.')+'</p>'+
      '<label for="opacity" class="row">'+t('热力图强度','Heatmap opacity')+'<output id="opacity-value">'+overlay+'%</output></label>'+
      '<input type="range" id="opacity" min="0" max="100" step="1" value="'+overlay+'">'+
      '<button class="switch-cam"></button></div></div>';
    $('#pet-note').innerHTML=t('演示采用 ImageNet 预训练 ResNet-34 离线推理。它比教程少一次下采样，分数仅在猫狗类别内归一化。各特征图独立调亮。','Precomputed with ImageNet ResNet-34. It downsamples once less than the tutorial. Scores are relative to cat and dog classes only. Maps are scaled individually. ')+
      '<a class="method" href="pets/credits.txt" target="_blank" rel="noopener noreferrer">'+t('数据与图片来源','Details & photo credits')+' ↗</a>';
    function setOverlay(v){
      overlay=v;
      $('#opacity').value=v;
      $('#cam').style.opacity=v/100;
      $('#opacity-value').textContent=v+'%';
      $('.switch-cam').textContent=v?t('查看原图','Show original'):t('叠加热力图','Show heatmap');
    }
    setOverlay(overlay);
    $('.switch-cam').onclick=()=>setOverlay(overlay?0:68);
    $('#opacity').oninput=e=>setOverlay(+e.target.value);
    Array.from($('#photo-strip').children).forEach((b,i)=>b.onclick=()=>{index=i;photoView();});
    Array.from($('#stage-tabs').children).forEach((b,i)=>b.onclick=()=>{stage=i;stageView();});
    renderResidual();
    const cursor=selected;
    photoView();
    if(initialized) { selected=cursor; inspect(); }
  }

  function renderResidual() {
    $('#res-lab').innerHTML=
      '<div class="equation"><div class="row"><h3>'+t('第 2 组 · 第 2 个残差块','Stage 2 · Block 2')+'</h3><span id="channel" class="mini"></span></div>'+
      '<div class="terms">'+[
        ['α × x',t('捷径','Shortcut')],['F(x)',t('主路','Residual')],['ReLU',t('输出','Output')]
      ].map(([symbol,name],i)=>(i?'<span class="operator">'+(i===1?'+':'→')+'</span>':'')+
        '<div class="term"><div class="probe"><canvas class="heatmap" id="term-'+i+'" width="28" height="28"></canvas><span></span></div>'+
        '<b>'+symbol+'</b><small>'+name+'</small></div>').join('')+'</div>'+
      '<div class="arithmetic"><span id="coordinates"></span><b id="calculation"></b></div>'+
      '<p>'+t('点选任一张图的像素，或聚焦后用方向键移动。蓝色为正，橙色为负。两路相加后，ReLU 把负值归零。','Pick a pixel on any map or focus a map and use the arrow keys. Blue is positive, orange negative. ReLU clips the sum at zero.')+'</p></div>'+
      '<div class="coefficient"><div class="row"><img id="small-photo" alt=""><label for="strength">'+t('捷径系数','Shortcut weight')+' <b id="alpha"></b></label><button id="toggle-res" role="switch"></button></div>'+
      '<div id="res-scores" role="status"></div><div class="curve"><svg id="res-chart" viewBox="0 0 300 94" preserveAspectRatio="none" aria-hidden="true"></svg></div>'+
      '<input type="range" id="strength" min="0" max="10" step="1"><div class="row caption"><span>0 · '+t('关闭','Off')+'</span><span>1 · '+t('原模型','Original')+'</span></div>'+
      '<p id="try"></p></div>';
    $('#strength').oninput=e=>{alpha=+e.target.value;residualView();};
    $('#toggle-res').onclick=()=>{alpha=alpha?0:10;residualView();};
    const curve=$('#res-chart');
    curve.onclick=e=>{
      const bounds=curve.getBoundingClientRect();
      alpha=Math.max(0,Math.min(10,Math.round((e.clientX-bounds.left)*10/bounds.width)));
      residualView();
    };
    document.querySelectorAll('.probe canvas').forEach(canvas=>{
      canvas.tabIndex=0;
      canvas.setAttribute('role','slider');
      canvas.setAttribute('aria-label',canvas.parentNode.nextElementSibling.textContent);
      canvas.setAttribute('aria-valuemin','1');
      canvas.setAttribute('aria-valuemax','784');
      canvas.onkeydown=e=>{
        const step={ArrowRight:1,ArrowLeft:-1,ArrowUp:-28,ArrowDown:28}[e.key];
        if(!step)return;
        e.preventDefault();selected=Math.max(0,Math.min(783,selected+step));inspect();
      };
      canvas.onpointerdown=canvas.onpointermove=e=>{
        if(e.pointerType==='touch' && e.type==='pointermove')return;
        const r=canvas.getBoundingClientRect();
        const cell=v=>Math.max(0,Math.min(27,Math.floor(28*v)));
        selected=cell((e.clientX-r.left)/r.width)+28*cell((e.clientY-r.top)/r.height);
        inspect();
      };
    });
  }
  function inspect(){
    const block=current().block, a=block.x[selected]*alpha/10, b=block.f[selected];
    const col=selected%28,row=Math.floor(selected/28);
    $('#coordinates').textContent='X '+(col+1)+' · Y '+(row+1);
    $('#calculation').textContent='ReLU('+a.toFixed(3)+(b<0?' − ':' + ')+Math.abs(b).toFixed(3)+') ≈ '+Math.max(0,a+b).toFixed(3);
    document.querySelectorAll('.probe span').forEach(marker=>{
      marker.style.left=100*col/28+'%';marker.style.top=100*row/28+'%';
      marker.previousElementSibling.setAttribute('aria-valuenow',selected+1);
      marker.previousElementSibling.setAttribute('aria-valuetext',$('#coordinates').textContent+' · '+$('#calculation').textContent);
    });
  }
  function residualView(){
    const {block,scores:series}=current(), amount=alpha/10;
    const shortcut=block.x.map(x=>amount*x);
    const sum=block.f.map((f,i)=>Math.max(0,shortcut[i]+f));
    const peak=Math.max(...block.x,...block.f.map(Math.abs),...block.y)||1;
    [shortcut,block.f,sum].forEach((arr,i)=>paint($('#term-'+i),arr,28,peak));
    $('#channel').textContent='CH '+block.channel+' / 128';
    $('#alpha').textContent='α = '+amount.toFixed(1);
    $('#strength').value=alpha;
    $('#strength').setAttribute('aria-valuetext',amount.toFixed(1));
    $('#toggle-res').textContent=alpha?t('已开启','On'):t('已关闭','Off');
    $('#toggle-res').setAttribute('aria-checked',alpha>0);
    scores($('#res-scores'),series[alpha]);
    const paths=['cat','dog'].map((name,i)=>{
      const x=alpha*30, y=k=>5+84*(1-series[k][name]);
      return '<g stroke="'+(i?'#bd9aff':'#68e5ff')+'"><polyline fill="none" stroke-width="2.4" points="'+points.map(k=>[30*k,y(k)].join(',')).join(' ')+'"/><circle cx="'+x+'" cy="'+y(alpha)+'" r="4.3" stroke-width="2.3" fill="#141427"/></g>';
    });
    $('#res-chart').innerHTML='<path stroke="#fff3" stroke-dasharray="3 4" d="M0 47H300 M'+(alpha*30)+' 0V94"/>'+paths.join('');
    const flip=series.findIndex((p,i)=>i && (p.cat>=.5)!==(series[i-1].cat>=.5));
    $('#try').textContent=flip>0 ?
      t('试试从 '+((flip-1)/10).toFixed(1)+' 拖到 '+(flip/10).toFixed(1)+'。哪一类的分数反超了？每个点都重新计算了后续网络。','Move from '+((flip-1)/10).toFixed(1)+' to '+(flip/10).toFixed(1)+'. Which class takes the lead? Each point uses a fresh pass through the remaining layers.') :
      t('这张图里，改变捷径强度没有改变领先的类别。换成第一张白猫，再看两条曲线。','The same class leads at every setting for this photo. Try the first kitten to see the lines cross.');
    inspect();
  }
  // These two panels share the same offline features. Classic scripts also work on file://.
  let initialized=false, loading=false;
  const panels=[$('#pet-lab'),$('#res-lab')];
  function status() {
    for(const panel of panels) {
      const box=document.createElement('div');
      box.className='pet-load';
      box.setAttribute('role','status');
      if(loading) box.textContent=t('正在加载实验…','Loading experiment…');
      else {
        const retry=document.createElement('button');
        retry.textContent=t('加载失败，点击重试','Could not load. Retry');
        retry.onclick=load;
        box.append(retry);
      }
      panel.replaceChildren(box);
    }
  }
  function load() {
    if(initialized || loading) return;
    observer.disconnect();
    loading=true;
    status();
    const script=document.createElement('script');
    script.src='pets/data.js';
    script.onload=script.onerror=()=>{
      loading=false;
      photos=window.CNNPets;
      if(!photos) { status(); return; }
      // Keep a deep link in place if the first panel grows above it.
      const anchor=[$('#code'),$('#residual')].find(node=>node.getBoundingClientRect().top<=innerHeight*.42);
      const top=anchor?.getBoundingClientRect().top;
      render();
      initialized=true;
      if(anchor) scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
    };
    document.head.append(script);
  }
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)) load();
  },{rootMargin:'720px 0px'});
  window.CNNClassifier={
    mount(value) {
      lang=value;
      document.querySelectorAll('a[href="#pets"],a[href="#residual"]').forEach(a=>a.addEventListener('click',load));
      if(location.protocol==='file:' || ['#pets','#residual'].includes(location.hash)) load();
      else panels.forEach(panel=>observer.observe(panel));
    },
    setLanguage(value) { lang=value; if(initialized) render(); else if(panels[0].hasChildNodes()) status(); }
  };
})();
