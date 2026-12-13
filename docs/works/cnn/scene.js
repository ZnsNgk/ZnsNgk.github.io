// Orthographic view of feature planes. Cache their textures, then animate the camera and signal paths.
(() => {
  const canvas = document.querySelector('#network');
  const ctx = canvas.getContext('2d');
  const side = 640;
  const tones = ['#cf83ff','#a677ff','#956dff','#797dff','#45beff','#47deff','#6efff1'];
  const tau = Math.PI * 2;
  const { sin, cos, PI } = Math;
  let seed = 87;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function surface(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c.getContext('2d');
  }
  function halo(color) {
    const g = surface(128);
    const light = g.createRadialGradient(64,64,0,64,64,64);
    [ [0,'#fff'], [.05,'#ffffffcc'], [.13,color+'bc'], [.37,color+'44'], [1,color+'00'] ]
      .forEach(([p,c]) => light.addColorStop(p,c));
    g.fillStyle = light;
    g.fillRect(0,0,128,128);
    return g.canvas;
  }
  const lamps = tones.map(halo);
  const glint = (i,x,y,r) => ctx.drawImage(lamps[i],x-r,y-r,r*2,r*2);
  const dust = Array.from({length:440},()=>[rand()*tau,rand(),rand(),rand()]);
  const edges = Array.from({length:108},()=>[rand(),rand(),rand()]);
  const digit = surface(36);
  digit.strokeStyle = 'white';
  digit.lineWidth = 3.45;
  digit.lineCap = 'round';
  digit.stroke(new Path2D('M19 5 C10 5 9 13 17 17 C24 21 28 28 19 31 C9 34 4 26 13 19 C17 16 26 14 26 9 Q26 4 19 5'));
  const ink = digit.getImageData(0,0,36,36).data;

  function texture(i,photo) {
    const g = surface(side);
    const color = tones[i];
    const gradient = g.createLinearGradient(0,0,side,side);
    gradient.addColorStop(0,color+'9b');
    gradient.addColorStop(.23,'#161044e8');
    gradient.addColorStop(.68,'#130d38fa');
    gradient.addColorStop(1,tones[Math.min(6,i+2)]+'a8');
    g.fillStyle=gradient;
    g.fillRect(0,0,side,side);
    if (photo && !i) {
      g.drawImage(photo,0,0,side,side);
      g.fillStyle = '#5937d53a';
      g.fillRect(0,0,side,side);
    }
    const count = i < 4 ? 36 : 14;
    const dx = side/count;
    for(let y=0;y<count;y++) for(let x=0;x<count;x++) {
      const alpha = ink[(y*36+x)*4+3]/255;
      let v = i===0 ? alpha : i<4 && !photo ? alpha*(rand()*.75+.25) : rand()**3;
      if (photo && i===0) v=0;
      g.shadowColor=color;
      g.shadowBlur = v>.36 ? 21 : 0;
      g.fillStyle = v>.82 ? '#fff' : color;
      g.globalAlpha = Math.min(1,v+.025+rand()*.06);
      g.fillRect(x*dx+1.2,y*dx+1.2,dx-2.4,dx-2.4);
      if(v>.25){
        g.shadowBlur=0;
        g.globalAlpha=v*.85;
        g.fillStyle='#fff';
        g.fillRect(x*dx+2,y*dx+2,dx-4,dx-4);
      }
    }
    g.shadowBlur=0;
    g.globalAlpha=1;
    g.lineWidth=1;
    g.strokeStyle = '#ffffff33';
    g.beginPath();
    for(let p=0;p<side;p+=dx) {
      g.moveTo(p,0); g.lineTo(p,side); g.moveTo(0,p); g.lineTo(side,p);
    }
    g.stroke();
    // Bright inset rim and index marks are painted once.
    g.strokeStyle='#ffffff80';
    g.strokeRect(9,9,622,622);
    g.fillStyle='#f7f4ffcc';
    for(let j=0;j<60;j++){
      const length=j%5 ? 4 : 11;
      g.fillRect(16,20+j*10,length,1.6); g.fillRect(624-length,20+j*10,length,1.6);
    }
    return g.canvas;
  }

  const planes = [[-337,456],[-103,336],[-41,336],[21,336],[218,202],[268,202],[318,202]];
  const plates = planes.map((_,i)=>texture(i));
  const cat = new Image();
  let mode = 0, stopped = false, inView = false, frame = 0, elapsed = 0, last = 0;
  let mouseX = 0, mouseY = 0, yaw = 0, pitch = 0, progress = 0;
  function switchModel(value) {
    mode = value;
    const image = mode && cat.naturalWidth ? cat : null;
    if (mode && !image) {
      // The first example in the second lesson, even before its features load.
      if(!cat.src) cat.src = window.CNNPets?.find(p=>p.label==='cat')?.image || 'pets/cat3.jpg';
      return;
    }
    for (let i=0;i<4;i++) plates[i]=texture(i,image);
    draw();
  }
  cat.onload = () => { if(mode) switchModel(1); };
  document.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => {
    document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el===button));
    switchModel(+button.dataset.mode);
  });

  function draw() {
    const t = elapsed*.001;
    const scale = canvas.width/1000;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,1000,750);
    ctx.save();
    ctx.translate(432,398+sin(t*.95)*6);
    ctx.scale(.88,.88);
    // The depth axis points from the input lattice towards the classifier.
    const a = .83 + yaw*.12 + sin(t*.4)*.025 + progress*.43;
    const b = .32 + pitch*.12 + cos(t*.5)*.02;
    const roll = -.057 + pitch*.05;
    const project = (x,y,z) => {
      const u = cos(a)*x + sin(a)*z, v = cos(b)*y + sin(b)*(-sin(a)*x+cos(a)*z);
      return [u*cos(roll)-v*sin(roll),u*sin(roll)+v*cos(roll)];
    };
    const spread = 1 + .025*sin(t*.75) + progress*.42;
    const at = (z,x=0,y=0) => project(x,y,z*spread);
    const ux=project(1,0,0), uy=project(0,1,0);
    const link = (p,q,color,w) => {
      ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.strokeStyle=color; ctx.lineWidth=w; ctx.stroke();
    };
    ctx.globalCompositeOperation='lighter';
    for(const [angle,r,k,h] of dust){
      const theta=angle+t*(.025+.05*k);
      const x=cos(theta)*(145+308*r), y=sin(theta)*(100+194*r)-x*.14;
      ctx.globalAlpha=.38+.32*sin(t+h*27);
      glint(k>.6?5:1,x,y,1.7+7*k**4);
    }
    ctx.globalAlpha=1;
    // Sparse wires between successive layers and moving point lights.
    const stream = (p,q,phase,hue,alpha) => {
      link(p,q,tones[hue]+alpha,1);
      const f = (t*.41+phase)%1;
      const point=u=>[p[0]+u*(q[0]-p[0]),p[1]+u*(q[1]-p[1])];
      link(point(Math.max(0,f-.08)),point(f),tones[hue]+'98',1.6);
      glint(hue,...point(f),8);
    };
    const nodes = [[491,9,29],[603,5,36],[697,1,0]].map(([z,n,g])=>
      Array.from({length:n},(_,j)=>at(z,0,(j-(n-1)/2)*g)));
    nodes.forEach((list,i)=>{
      list.forEach((p,j)=>{
        if(i) nodes[i-1].forEach((q,k)=>stream(q,p,edges[j*9+k][1],i+4,'6b'));
        else for(let k=0;k<5;k++) stream(at(318,98,(k-2)*48),p,edges[j*5+k][0],4,'4f');
      });
    });
    nodes.forEach((list,i)=>list.forEach(([x,y],j)=>{
      glint(5,x,y,(i===2?54:27)+5*sin(t*3+i+j));
      ctx.beginPath();ctx.arc(x,y,i===2?11:5.4,0,tau);ctx.fillStyle='#ceffff';ctx.fill();
      ctx.beginPath();ctx.arc(x,y,i===2?24:9,0,tau);ctx.strokeStyle='#91ebffab';ctx.lineWidth=1.2;ctx.stroke();
    }));
    for (let i=planes.length-1;i>=0;i--) {
      const [z,s] = planes[i], center=at(z);
      if(i===0 || i===3){
        const [next,width]=planes[i+1];
        for(const [j,[u,v,w]] of edges.entries()){
          const dx=j%2===0 ? u-.5 : .5, dy=j%2===0 ? (j%4 ? .5 : -.5) : v-.5;
          stream(at(z,dx*s,dy*s),at(next,dx*width,dy*width),w,i+1,'35');
        }
      }
      ctx.save();
      ctx.transform(ux[0],ux[1],uy[0],uy[1],...center);
      const c=tones[i], start=-s/2;
      ctx.shadowColor=c; ctx.shadowBlur=16*scale;
      ctx.lineWidth=6;
      ctx.strokeStyle=c;
      ctx.strokeRect(start+7,start+3,s,s);
      ctx.shadowBlur=0;
      ctx.globalCompositeOperation='source-over';
      ctx.drawImage(plates[i],start,start,s,s);
      ctx.globalCompositeOperation='lighter';
      ctx.lineWidth=2;
      ctx.strokeStyle='#fffaff';
      ctx.strokeRect(start,start,s,s);
      ctx.strokeStyle=c+'bb';
      ctx.strokeRect(start+3,start+3,s-6,s-6);
      if(!i) {
        const line = ((t*.19+.73)%1)*s;
        const beam = ctx.createLinearGradient(0,start+line-55,0,start+line);
        beam.addColorStop(0,'#8962ff00'); beam.addColorStop(1,'#cf85ff66');
        ctx.fillStyle=beam; ctx.fillRect(start,start+Math.max(0,line-55),s,Math.min(55,line));
        ctx.fillStyle='#e4bcffa1'; ctx.fillRect(start,start+line,s,1.7);
      }
      ctx.restore();
      for(const x of [-.5,.5]) for(const y of [-.5,.5]){
        const [px,py] = at(z,x*s,y*s);
        glint(i,px,py,28+8*sin(i+t+px));
        if((x!==y && !i) || (i===4 && x===y)) {
          ctx.drawImage(lamps[i],px-53,py-4,106,8);
          ctx.drawImage(lamps[i],px-4,py-32,8,64);
        }
      }
    }
    ctx.restore();
  }
  function tick(now) {
    frame=0;
    if (document.hidden || stopped || !inView) return;
    if (now-last>27) {
      elapsed+=Math.min(60,now-last);
      last=now;
      yaw+=(mouseX-yaw)*.09; pitch+=(mouseY-pitch)*.09;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function wake() { if(!frame) frame=requestAnimationFrame(tick); }
  function resize() {
    const w=Math.round(Math.min(canvas.offsetWidth*Math.min(devicePixelRatio,2),1660)/4)*4;
    if(w) { canvas.width=w;canvas.height=w*.75;draw(); }
  }
  const intro=document.querySelector('#intro');
  intro.addEventListener('pointermove',e=>{
    if (e.pointerType==='touch') return;
    mouseX=2*e.clientX/innerWidth-1; mouseY=2*e.clientY/innerHeight-1;
  });
  intro.addEventListener('pointerleave',()=>{ mouseX=mouseY=0; });
  document.addEventListener('visibilitychange',wake);
  new IntersectionObserver(entries=>{ inView=entries[0].isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  window.CNNScene={
    pause(value) { stopped=value; if(stopped){progress=0;draw();} wake(); },
    scroll(value) { if(!stopped) progress=value; }
  };
})();
