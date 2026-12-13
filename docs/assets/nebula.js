// A deterministic point cloud, neural graph and streams of light in one 3D scene.
(() => {
  const host = document.querySelector('.nebula');
  const hero = document.querySelector('.hero, .sidebar');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const { cos, sin } = Math;
  let seed = 82149;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const noise = () => rand() + rand() + rand() - 1.5;
  const network = navigator.connection;
  let playing = !(network?.saveData || ['slow-2g','2g'].includes(network?.effectiveType));
  let visible = false, scheduled = false, failed = false, layer, raf, lastFrame = 0, time = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  // Four static buffers and an orthographic camera are all this scene needs.
  // The larger project scenes still load Three.js on their own pages.
  function createScene(canvas, gl) {
    const lite = host.clientWidth < 760;
    const program = gl.createProgram();
    function shader(type, code) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(program, s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER, `#version 300 es
      layout(location=0) in vec3 position;
      layout(location=1) in vec3 tint;
      layout(location=2) in vec3 params;
      uniform mat3 rotation;
      uniform float scale, clock;
      out vec3 light;
      out float kind;
      void main(){
        vec3 p = rotation * position;
        float depth = clamp(.72 + .26*p.z,.26,1.18);
        float pulse = .90+.1*sin(clock*1.35 + position.x*7. + position.z*10.);
        kind=params.z;
        light=tint*params.x*depth*pulse;
        gl_Position=vec4(p.xy*.5,0.,1.);
        gl_PointSize=max(1.,scale*params.y*(.82+.25*depth));
      }`);
    shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      uniform bool points;
      in vec3 light;
      in float kind;
      out vec4 color;
      void main(){
        float a=1.;
        if(points){
          vec2 uv=abs(2.*gl_PointCoord-1.);
          float r=length(uv);
          a=1.-smoothstep(.25,1.,r);
          if(kind>.5) a=exp(-5.*r*r)*(1.-smoothstep(.7,1.,r));
          if(kind>1.5) {
            a=.75*exp(-5.*r*r) + .76*exp(-abs(uv.x*uv.y)*380.-3.*r);
          }
        }
        color=vec4(light*a,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const uniform = name => gl.getUniformLocation(program,name);
    const scale = uniform('scale'), clock = uniform('clock'), rotation = uniform('rotation'), pointMode = uniform('points');
    const violet = [.45,.19,1], iris = [.25,.32,1], orchid = [.86,.28,1], ice = [.64,.72,1];
    const mix = (a,b,v) => a.map((c,i) => c+(b[i]-c)*v);
    const dist = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
    const jitter = (p,r) => p.map(c => c + noise()*r);
    const scatter = r => {
      const t = rand()*tau, h = rand()*2-1, d = Math.sqrt(1-h*h);
      return [r*cos(t)*d, r*h, r*sin(t)*d];
    };

    // Batch each layer into a single draw call. Sizes are in a 1000 px reference view.
    function batch(isPoint) {
      let data = [];
      const vao = gl.createVertexArray();
      let count;
      function vertex(p, color, energy, size=0, type=0) {
        data.push(...p, ...color, energy, size, type);
      }
      function build() {
        count = data.length/9;
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        data = null;
        for (let i=0;i<3;i++) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
        }
      }
      function draw() {
        gl.bindVertexArray(vao);
        gl.uniform1i(pointMode, isPoint);
        gl.drawArrays(isPoint ? gl.POINTS : gl.LINES,0,count);
      }
      return {vertex, build, draw};
    }
    const points=batch(true), edges=batch(false);
    const dust=batch(true), ribbons=batch(false);
    function beacon(layer,p,c,s) {
      layer.vertex(p,c,.18,68*s,1);
      layer.vertex(p,c,.7,20*s,1);
      layer.vertex(p,mix(c,[1,1,1],.55),1.8,5*s);
      if(s>1.28) layer.vertex(p,c,1.2,42*s,2);
    }

    // Connect local clusters and bridge their hubs, keeping gaps between them.
    const hubs = Array.from({length:33}, () => scatter(.52+rand()*.54));
    const nodes = [];
    for(const [i,p] of hubs.entries()) {
      const color = i%3===0 ? orchid : i%3===1 ? iris : violet;
      beacon(points,p,color,1+rand()*1.16);
      points.vertex(p,color,.15,260,1);
      for (let j=0;j<13;j++) {
        const q=jitter(p,.32);
        nodes.push(q);
        if (j<5) beacon(points,q,color,.45+rand()*.65);
        else points.vertex(q,ice,.85,1.7+rand()*2);
        edges.vertex(p,color,.5);
        edges.vertex(q,color,.12);
      }
      for (let j=0;j<i;j++) {
        if(dist(p,hubs[j])<.95) {
          edges.vertex(p,ice,.38);
          edges.vertex(hubs[j],color,.13);
        }
      }
    }
    for (let i=0;i<nodes.length;i++) {
      const p=nodes[i];
      for (let j=0;j<i;j++) {
        if (dist(p,nodes[j])<.34 && rand()<.52) {
          edges.vertex(p,ice,.16);
          edges.vertex(nodes[j],violet,.32);
        }
      }
    }
    for (let i=0;i<(lite?5200:10500);i++) {
      const center = hubs[i%hubs.length];
      const p = i%2===0 ? jitter(center, .33) : scatter(rand()**.38 * 1.32);
      const c = i%4===0 ? ice : i%3===0 ? orchid : violet;
      points.vertex(p,c,.12+rand()*.85, .65+rand()**3*2.3);
    }

    // Tilted streams trace a rippled surface. Motion reveals the volume between strands.
    function stream(t,k,band) {
      const a = t + .32*sin(t*2+band);
      const r = .97+.07*cos(3*t+band+.6*k)+.052*sin(5*t+band*2)+k*.13;
      const lat = band*.45+.28*cos(3*t+band*.62)+.24*sin(2*t+band*1.35)+k*.27;
      const u = r*cos(lat)*cos(a), v=r*sin(lat), w=r*cos(lat)*sin(a);
      const b = .39 + band*.13;
      return [u*cos(b)-v*sin(b)+.065*cos(t*4+k), u*sin(b)+v*cos(b), w];
    }
    function palette(t, band) {
      return mix(iris, orchid, .5+.48*cos(t*2+band*.9));
    }
    for(let b=-2;b<=2;b++) {
      const strands=lite?24:44, steps=lite?150:240;
      for (let i=0;i<strands;i++) {
        let prev, lastPower;
        const k = noise()*1.3;
        for(let j=0;j<=steps;j++) {
          const t = j/steps*tau;
          const p=stream(t,k,b);
          const energy=(.018+.052*(.5+.5*sin(t*5+b+k))**2)*(44/strands);
          if(prev) {
            const color = palette(t,b);
            ribbons.vertex(prev,color,lastPower);
            ribbons.vertex(p,color,energy);
          }
          prev = p;
          lastPower = energy;
        }
      }
      for(let j=0;j<(lite?3600:8700);j++) {
        const t=rand()*tau;
        const p=jitter(stream(t,noise()*1.4,b), .008+rand()**4*.27);
        const c=palette(t,b);
        if(j%288===0) beacon(dust,p,c,.54+rand()*.95);
        else if(j%39===0) dust.vertex(p,c,.032,62,1);
        else dust.vertex(p,c,.22+rand()*.9,.85+rand()**3*2.25);
      }
    }
    // Thin orbits and dispersed particles extend beyond the main cloud.
    for(let i=0;i<6;i++) {
      const angle = [.42,.37,-.45,1.08, .53, -.26][i];
      const radius = [1.81,1.72,1.43,1.3,1.58,1.55][i];
      let prev;
      for(let j=0;j<=440;j++) {
        const t = j/440*tau;
        const u = radius*cos(t), v=(.35+i*.062)*sin(t);
        const p = [u*cos(angle)-v*sin(angle),u*sin(angle)+v*cos(angle),sin(t)*1.1];
        const c = i%2===0 ? violet:ice;
        const e = (.09+.32*(.5+.5*cos(t*3+i))**4)*(i<2?1:.53);
        if(prev) {
          ribbons.vertex(prev,c,e);
          ribbons.vertex(p,c,e);
        }
        if(j%147===i*19) beacon(dust,p,c,1.1+rand()*.65);
        if(i<2) for(let n=0;n<4;n++) {
          dust.vertex(jitter(p,.1*rand()),c,.1+rand()*.68,.55+rand()*1.4);
        }
        prev = p;
      }
    }
    for(let i=0;i<3800;i++) {
      const p=scatter(1+rand()*.94);
      dust.vertex(p,rand()<.5 ? ice:violet,.08+rand()*.72,.65+rand()**4*2.5);
    }
    for (const b of [points,edges,dust,ribbons]) b.build();
    // Column-major XYZ Euler rotation, shared by the points and lines of each layer.
    const matrix = new Float32Array(9);
    function rotate(rx,ry,rz) {
      const a=cos(rx), b=sin(rx), c=cos(ry), d=sin(ry), e=cos(rz), f=sin(rz);
      matrix.set([c*e, a*f+b*d*e, b*f-a*d*e,
                  -c*f, a*e-b*d*f, b*e+a*d*f,
                  d, -b*c, a*c]);
      gl.uniformMatrix3fv(rotation,false,matrix);
    }
    function draw() {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(clock,time);
      rotate(y*.35 + .12*sin(time*.1),x*.52+time*.057, .13*sin(time*.07));
      points.draw(); edges.draw();
      rotate(y*.19+.13*sin(time*.14),x*.25+.25*sin(time*.105),.08*sin(time*.19));
      dust.draw(); ribbons.draw();
    }
    function resize() {
      const density = Math.min(2, Math.max(lite ? 1.7 : 1, devicePixelRatio));
      const size = Math.min(lite ? 880 : 1550, Math.round(host.clientWidth*density));
      if (!size || canvas.width===size && canvas.height===size) return;
      canvas.width=canvas.height=size;
      gl.viewport(0,0,size,size);
      gl.uniform1f(scale,size/1000);
      draw();
    }
    const observer=new ResizeObserver(resize);
    observer.observe(host);
    canvas.addEventListener('webglcontextlost',()=>observer.disconnect());
    resize();
    return draw;
  }

  const frame = now => {
    if (!playing || !visible || !layer || reduced.matches || document.hidden) return;
    raf = requestAnimationFrame(frame);
    const dt = now - lastFrame;
    if (dt < (innerWidth<760 ? 40 : 30)) return;
    lastFrame=now;
    time+=Math.min(dt,65)/1000;
    x+=(targetX-x)*.06;
    y+=(targetY-y)*.06;
    layer();
  };
  function resume() {
    cancelAnimationFrame(raf);
    updateControl();
    if(!playing || !visible || reduced.matches || document.hidden || failed) return;
    if(layer) {
      lastFrame=performance.now();
      raf=requestAnimationFrame(frame);
    } else if(!scheduled && document.readyState==='complete') {
      // Let the browser paint the text and covers before building the particle buffers.
      scheduled=true;
      requestAnimationFrame(()=>{
        if ('requestIdleCallback' in window) requestIdleCallback(init,{timeout:1200});
        else setTimeout(init,0);
      });
    }
  }
  function updateControl() {
    const button = document.querySelector('.motion');
    if (!button) return;
    button.hidden = failed || reduced.matches || (!layer && playing);
    button.dataset.playing=String(playing);
    button.setAttribute('aria-label',button.dataset[playing?'pause':'play']);
    button.title=button.getAttribute('aria-label');
  }
  function init() {
    scheduled=false;
    if(reduced.matches || !playing || !visible || document.hidden) return;
    const canvas = document.createElement('canvas');
    try {
      const gl = canvas.getContext('webgl2',{antialias:true,alpha:false,depth:false,powerPreference:'low-power'});
      if(!gl) { failed=true; updateControl(); return; }
      layer=createScene(canvas,gl);
      host.append(canvas);
      canvas.addEventListener('webglcontextlost',()=>{
        failed=true;
        layer=null;
        canvas.remove();
        updateControl();
      });
    } catch (err) {
      failed=true;
      console.warn('Static nebula',err);
    }
    resume();
  }
  document.addEventListener('site:render',updateControl);
  document.addEventListener('click',e=>{
    if(!e.target.closest('.motion')) return;
    playing=!playing;
    resume();
  });
  hero.addEventListener('pointermove',e=>{
    targetX = e.clientX/innerWidth-.5;
    targetY = e.clientY/innerHeight-.5;
  });
  hero.addEventListener('pointerleave',()=>{targetX=targetY=0;});
  if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; resume();}).observe(host);
  window.addEventListener('load',resume,{once:true});
  reduced.addEventListener('change',resume);
  document.addEventListener('visibilitychange',resume);
  updateControl();
})();
