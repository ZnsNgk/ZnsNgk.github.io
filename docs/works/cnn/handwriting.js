(() => {
  const $=s=>document.querySelector(s);
  const pad=$('#ink'), brush=pad.getContext('2d',{willReadFrequently:true});
  const tiny=document.createElement('canvas');
  tiny.width=tiny.height=28;
  const pixels=tiny.getContext('2d',{willReadFrequently:true});
  const layers=[
    ['c1',6,28,'卷积 C1','Conv C1','6 个 5 × 5 卷积核各找一种笔画特征。经 ReLU 后，负值变为零，越亮的地方响应越强。','Each of six 5 × 5 filters responds to a different stroke pattern. ReLU sets negative values to zero. Brighter pixels mean stronger responses.'],
    ['s2',6,14,'池化 S2','Pool S2','每个 2 × 2 窗口只留下最大值。宽和高各缩小一半，通道数不变。','Max pooling keeps the largest value in each 2 × 2 window. Width and height halve, while the number of channels stays the same.'],
    ['c3',16,10,'卷积 C3','Conv C3','每个新卷积核同时读取前面 6 张图。这里没有补边，14 × 14 的输入经过 5 × 5 卷积后，边长变成 10。','Each filter reads all six maps. Without padding, a 5 × 5 filter turns a 14 × 14 map into a 10 × 10 map.'],
    ['s4',16,5,'池化 S4','Pool S4','再次取每组 2 × 2 像素的最大值。现在每个通道只剩下 25 个数。','Another round of 2 × 2 max pooling leaves just 25 numbers in each channel.'],
    ['c5',120,1,'C5','C5','一个 5 × 5 卷积核覆盖所有 16 张特征图，得到一个值。这里把 120 个通道排成网格，每格代表一个通道。','Each 5 × 5 filter spans all 16 maps and produces a single value. The grid shows one cell per output channel.'],
    ['f6',84,1,'F6','F6','全连接层组合出 84 个特征，每格显示一个。最后一层用它们算出 10 个分数，Softmax 把分数转换为概率。','Each cell represents one of 84 features. A final linear layer turns them into ten scores. Softmax converts the scores to probabilities.']
  ];
  let lang, layer=0, example=8, strokes=[], previous=null, result=null, pending=0;
  const t=(zh,en)=>lang==='zh'?zh:en;
  function showInk() {
    brush.clearRect(0,0,pad.width,pad.height);
    if(example!==null) {
      const sample=CNNDigits.samples[example];
      brush.fillStyle='#eee5ff';
      for(let i=0;i<784;i++) {
        brush.globalAlpha=sample[i];
        brush.fillRect(i%28*12,Math.floor(i/28)*12,12,12);
      }
      brush.globalAlpha=1;
      return;
    }
    brush.strokeStyle='#f5eeff';
    brush.lineWidth=26;
    brush.lineCap=brush.lineJoin='round';
    for(const path of strokes) {
      brush.beginPath();
      brush.moveTo(...path[0]);
      path.forEach(p=>brush.lineTo(...p));
      brush.stroke();
    }
  }
  // Fit the drawn area in a 20-pixel box, then shift its center of mass to the image center.
  function normalize() {
    if(example!==null) return CNNDigits.samples[example];
    const out=new Float32Array(784);
    if(!strokes.length) return out;
    const points=strokes.flat(), xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    const x=Math.min(...xs)-14,y=Math.min(...ys)-14;
    const w=Math.max(...xs)-x+14,h=Math.max(...ys)-y+14;
    const scale=20/Math.max(w,h);
    pixels.clearRect(0,0,28,28);
    pixels.imageSmoothingQuality='high';
    const draw=(u,v)=>pixels.drawImage(pad,x,y,w,h,u,v,w*scale,h*scale);
    draw(0,0);
    let mass=0,mx=0,my=0;
    const data=pixels.getImageData(0,0,28,28).data;
    for(let i=0;i<784;i++) {
      const a=data[4*i+3];
      mx+=(i%28+.5)*a; my+=(Math.floor(i/28)+.5)*a; mass+=a;
    }
    if(!mass) return out;
    pixels.clearRect(0,0,28,28);
    draw(14-mx/mass,14-my/mass);
    const shifted=pixels.getImageData(0,0,28,28).data;
    for(let i=0;i<784;i++) out[i]=shifted[4*i+3]/255;
    return out;
  }
  function maps() {
    const [key,count,size,,,zh,en]=layers[layer];
    const vector=size===1, n=vector?1:count;
    const box=$('#maps');
    if(box.dataset.layer!==key) {
      box.replaceChildren();
      box.className=vector?'vector':count===16?'dense':'';
      box.dataset.layer=key;
      for(let i=0;i<n;i++) {
        const canvas=document.createElement('canvas');
        canvas.width=vector?12*24:size;
        canvas.height=vector?count/12*24:size;
        box.append(canvas);
      }
    }
    Array.from(box.children).forEach((canvas,k)=>{
      const length=vector?count:size*size;
      const values=result?.[key].subarray(k*length,(k+1)*length);
      const max=values?Math.max(...values):0;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#09091b';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      for(let i=0;i<length;i++) {
        const v=max?Math.sqrt(values[i]/max):0;
        ctx.fillStyle='rgb('+[13+v*115,12+v**2*222,37+v*216]+')';
        if(vector) ctx.fillRect(i%12*24+1,Math.floor(i/12)*24+1,22,22);
        else ctx.fillRect(i%size,Math.floor(i/size),1,1);
      }
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',key.toUpperCase()+' · '+(vector?count+t(' 个特征',' features'):t('通道 ','Channel ')+(k+1)));
    });
    $('#layer-desc').textContent=t(zh,en);
    $('#shape').textContent=vector?count+' × 1 × 1':[count,size,size].join(' × ');
    Array.from($('#digit-tabs').children).forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===layer);
      b.textContent=t(layers[i][3],layers[i][4]);
    });
  }
  function update() {
    pending=0;
    showInk();
    const input=normalize();
    result=input.some(v=>v>0)?CNNDigits.predict(input):null;
    const top=result?Math.max(...result.probs):0;
    const winner=result?result.probs.indexOf(top):-1;
    $('.placeholder').hidden=!!result;
    $('#prediction').textContent=result?winner:'–';
    $('#confidence').textContent=result?(top*100).toFixed(1)+'%':'—';
    $('#clear').disabled=!result;
    $('#undo').disabled=!strokes.length&&!previous;
    Array.from($('#samples').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===example));
    Array.from($('#ranks').children).forEach((row,i)=>{
      const p=result?.probs[i]||0;
      row.classList.toggle('winner',i===winner);
      row.querySelector('.track div').style.transform='scaleX('+p+')';
      row.querySelector('span').textContent=result?(p*100).toFixed(1)+'%':'—';
    });
    maps();
    if(mounted) window.CNNKernel.setInput(input);
    return input;
  }
  let pointer=null,mounted=false;
  function point(e) {
    const box=pad.getBoundingClientRect();
    const clip=x=>Math.min(336,Math.max(0,x));
    return [clip((e.clientX-box.left)/box.width*336),clip((e.clientY-box.top)/box.height*336)];
  }
  function remember() { previous={example,strokes};strokes=[]; }
  pad.onpointerdown=e=>{
    if(pointer!==null || e.button!==0) return;
    pointer=e.pointerId;
    pad.setPointerCapture(pointer);
    if(example!==null) { remember(); example=null; }
    strokes.push([point(e)]);
    update();
  };
  pad.onpointermove=e=>{
    if(e.pointerId!==pointer||!strokes.length) return;
    strokes.at(-1).push(point(e));
    if(!pending) pending=requestAnimationFrame(update);
  };
  pad.onlostpointercapture=()=>{pointer=null;};
  $('#clear').onclick=()=>{remember();example=null;update();};
  $('#undo').onclick=()=>{
    if(strokes.length) strokes.pop();
    else if(previous) { ({example,strokes}=previous); previous=null; }
    update();
  };
  function setLanguage(value) {
    lang=value;
    pad.setAttribute('aria-label',t('在此手写数字，或使用下方的样本按钮','Draw a digit or use the sample buttons below'));
    maps();
  }
  function mount(value) {
    lang=value;
    layers.forEach((_,i)=>{
      const button=document.createElement('button');
      button.onclick=()=>{layer=i; maps();};
      $('#digit-tabs').append(button);
    });
    for(let i=0;i<10;i++) {
      const b=document.createElement('button');
      b.textContent=i;
      b.onclick=()=>{remember();example=i;update();};
      $('#samples').append(b);
      const row=document.createElement('div');
      row.className='rank';
      row.innerHTML='<b>'+i+'</b><div class="track"><div></div></div><span></span>';
      $('#ranks').append(row);
    }
    const input=update();
    setLanguage(value);
    mounted=true;
    return input;
  }
  window.CNNHandwriting={mount,setLanguage};
})();
