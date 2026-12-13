// The hardware is a stylised illustration built from geometry and procedural
// textures. It has no relationship to the nodes in a particular installation.
(() => {
  const host = document.getElementById('ng-scene');
  if (!host) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, visible = false, progress = 0, frame = 0, last = 0, time = 0;
  let view, loading = false;
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const clamp = n => Math.max(0, Math.min(1, n));

  // Draw at texture resolution once. The circuit board and the die both
  // appear on the main assembly and on the four more distant compute nodes.
  function artwork(T, die) {
    const canvas = document.createElement('canvas');
    canvas.width = die ? 512 : 1024;
    canvas.height = die ? 512 : 864;
    const c = canvas.getContext('2d');
    const w = canvas.width / 2, h = canvas.height / 2;
    c.translate(w, h);
    const gradient = c.createLinearGradient(-w, h, w, -h);
    gradient.addColorStop(0, die ? '#4c31ce' : '#4921a4');
    gradient.addColorStop(.35, die ? '#101259' : '#181046');
    gradient.addColorStop(.68, die ? '#2136a1' : '#223181');
    gradient.addColorStop(1, die ? '#48c9ff' : '#2370c0');
    c.fillStyle = gradient;
    c.fillRect(-w,-h,w*2,h*2);
    const box = (x,y,a,b,r,color,width) => {
      c.beginPath(); c.roundRect(x,y,a,b,r);
      if (width) {
        c.lineWidth = width; c.strokeStyle = color; c.stroke();
      } else { c.fillStyle = color; c.fill(); }
    };
    for (let x = -w; x < w; x += 16) {
      c.fillStyle = '#adc6ff12'; c.fillRect(x, -h, 1, h*2);
    }
    for (let y = -h; y < h; y += 16) c.fillRect(-w,y,w*2,1);
    for (let i = 0; i < 4; i++) {
      const dx = i%2 ? h : w, dy = i%2 ? w : h;
      if (die) {
        for (let j = -7; j <= 7; j++) {
          c.fillStyle = j % 3 ? '#9dabff88' : '#d1edff';
          c.fillRect(j*26-6, 208, 12, 6);
        }
        c.strokeStyle = '#d8fcff';
        c.lineWidth = 6;
        c.beginPath(); c.moveTo(146,224); c.lineTo(224,224); c.lineTo(224,146); c.stroke();
      } else {
        // Copper traces bend at 45° between the central die and the edge.
        for (let j = -15; j <= 15; j++) {
          const x = j * 12, shift = j * (i%2 ? 6 : 10);
          const turn = 232 + (15-Math.abs(j))*4 + (Math.abs(j)%3)*6;
          const end = dy - 56 - ((j+15)%4)*13;
          const live = (j+i)%5 === 0;
          const color = live ? '#cbfaff' : j%3 ? '#91a2ff8c' : '#c0cfffba';
          c.strokeStyle = c.fillStyle = color;
          c.lineWidth = live ? 3.5 : 2;
          c.shadowColor = i%2 ? '#42c7ff' : '#a774ff';
          c.shadowBlur = live ? 14 : 0;
          c.beginPath(); c.moveTo(x,184); c.lineTo(x,turn);
          c.lineTo(x+shift, turn+Math.abs(shift)*.72); c.lineTo(x+shift,end); c.stroke();
          c.beginPath(); c.arc(x+shift, end, live ? 5 : 3, 0, Math.PI*2); c.fill();
          c.shadowBlur = 0;
          c.fillStyle = j%2 ? '#e9e6ff' : '#95b9ff'; c.fillRect(x-3,180,6,30);
        }
        for (let j = -39; j <= 39; j++) {
          const x = (dx-78)*j/39;
          c.fillStyle = j%5 ? '#bbd4ff92' : '#eaf7ff';
          c.fillRect(x, dy-36, 3, j%5 ? 7 : 14);
        }
        const a=dx-52, b=dy-52;
        c.beginPath(); c.arc(a,b,12,0,Math.PI*2); c.strokeStyle='#d7e4ff'; c.lineWidth=3; c.stroke();
        c.fillStyle = '#eafcff'; c.fillRect(a-5,b-5,10,10);
        // Banks of memory and their short contacts.
        for (let j=0; j<3; j++) {
          const x = 240+j*42, y = 165;
          box(x,y,33,80,4,'#100f38');
          box(x+1,y+1,32,79,4,'#969bea',2);
          c.fillStyle = '#a6ccff'; c.fillRect(x+5,y-7,3,7);
          for(let k=0;k<7;k++) {
            c.fillRect(x-5,y+9+k*10,5,4);
            c.fillRect(x+33,y+9+k*10,5,4);
          }
          c.fillRect(x+6,y+7,8,5);
        }
      }
      c.rotate(Math.PI/2);
    }
    box(-w+14,-h+14,2*w-28,2*h-28,die?19:30,'#c0eaff',3);
    if (die) {
      // A four-point starlight inlay, matching the illustration in the coda.
      c.shadowBlur=38; c.shadowColor='#94f4ff'; c.fillStyle='#ffffff';
      c.beginPath(); c.moveTo(0,-168);
      for (let i=0;i<4;i++) {
        c.bezierCurveTo(24,-46,46,-24,168,0); c.rotate(Math.PI/2);
      }
      c.fill(); c.fill();
    }
    const texture = new T.CanvasTexture(canvas);
    texture.flipY = false;
    texture.anisotropy = 4;
    return texture;
  }

  // A machined chassis with a bevelled glass rim. Keep the top and side
  // normals separate to give a crisp highlight on each edge.
  function chassis(T, w, h, d, r) {
    const positions=[], normals=[], indices=[], uvs=[];
    const count=28;
    const v=(x,y,z,nx,ny,nz,u,v)=>{
      positions.push(x,y,z); normals.push(nx,ny,nz); uvs.push(u,v);
    };
    const rim = [[.026,0,-1],[0,.12,0],[0,.86,0],[.022,1,1]];
    rim.forEach(([inset,t,ny],level)=>{
      for(let i=0;i<count;i++){
        const corner=Math.floor(i/7);
        const angle=(corner+(i%7)/6)*Math.PI/2;
        const nx=Math.cos(angle), nz=Math.sin(angle);
        const x=(corner===0||corner===3?1:-1)*(w/2-r)+nx*(r-inset);
        const z=(corner<2?1:-1)*(d/2-r)+nz*(r-inset);
        v(x,h*(t-.5),z,nx,ny,nz,0,t);
        if(level>0){
          const j=(level-1)*count+i, next=(level-1)*count+(i+1)%count;
          indices.push(j,j+count,next+count,j,next+count,next);
        }
      }
    });
    for(const top of [true,false]){
      const start=positions.length/3, sign=top?1:-1;
      v(0,sign*h/2,0,0,sign,0,.5,.5);
      for(let i=0;i<count;i++){
        const idx=(i+(top?3*count:0))*3;
        const x=positions[idx], z=positions[idx+2];
        v(x,sign*h/2,z,0,sign,0,x/w+.5,z/d+.5);
        const a=start+i+1, b=start+(i+1)%count+1;
        indices.push(start,top?b:a,top?a:b);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal', new T.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs,2));
    return geometry;
  }

  function circuitMaterial(T, clock, texture, isDie) {
    return new T.ShaderMaterial({
      uniforms:{ board:{value:texture}, clock, die:{value:isDie?1:0} },
      vertexShader:`
        varying vec3 pos, norm;
        varying vec2 coord;
        void main(){
          pos=position; norm=normal; coord=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 pos, norm;
        varying vec2 coord;
        uniform sampler2D board;
        uniform float clock, die;
        float band(float x, float center, float size) {
          float aa = max(.002, fwidth(x)*.5);
          return 1.-smoothstep(size-aa,size+aa,abs(x-center));
        }
        void main(){
          float side=step(abs(norm.z),abs(norm.x));
          vec3 tint=mix(vec3(.55,.29,1.),vec3(.10,.74,1.),smoothstep(-.4,2.4,pos.x-pos.z*.6+.8));
          float stripe=pos.x+pos.z*.36+pos.y*.83;
          float sweep=sin(clock*.48)*1.9;
          float gloss=exp(-abs(stripe-sweep)*5.)+.42*exp(-abs(stripe-sweep-.35)*14.);
          if(length(norm.xz)<.001) {
            vec3 base=texture2D(board,coord).rgb;
            vec2 edge=.5-abs(coord-.5);
            float rim=min(edge.x,edge.y);
            vec3 color=base+gloss*vec3(.22,.22,.27);
            color+=tint*(.47*exp(-rim*23.)+.75*exp(-rim*140.));
            color+=vec3(.6,.7,1.)*band(rim,.009,.002);
            gl_FragColor=vec4(color,1.); return;
          }
          float u=mix(pos.x,pos.z,side);
          float y=coord.y;
          float edge=abs(norm.y);
          float radius=abs(norm.x*norm.z);
          float pulse=.5+.5*sin(clock*1.2+u*3.-pos.z);
          vec3 color=vec3(.024,.018,.115)+tint*(.15+.28*gloss+.65*radius);
          // Cooling fins, indicator windows and the luminous fibre below them.
          float fins=step(-1.43,u)*step(u,-.05)*band(fract(u*16.+y*.23),.5,.24);
          color+=band(y,.56,.2)*fins*vec3(.19,.19,.32);
          float lights=band(u,.73,.44)*band(fract(u*5.),.5,.25)*band(y,.54,.08);
          color+=lights*(tint+vec3(.35,.25,.25))*(.68+.8*pulse);
          color+=tint*(.72*exp(-abs(y-.90)*7.)+.36*exp(-abs(y-.14)*10.));
          color+=band(y,.83,.043)*vec3(.79,.95,1.);
          color+=band(y,.13,.025)*tint*1.28;
          color+=edge*(.46+.36*gloss)*vec3(.83,.91,1.);
          color+=radius*gloss+die*tint*.17;
          gl_FragColor=vec4(color,1.);
        }`
    });
  }

  function createScene(T,canvas,context) {
    const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    const world = new T.Scene(), camera = new T.PerspectiveCamera(16,1,.1,50);
    camera.position.z=22;
    const rig = new T.Group();
    world.add(rig);
    const clock={value:0}, pixels={value:1};
    const board = chassis(T,3.38,.235,2.84,.15), die = chassis(T,1.25,.16,1.25,.094);
    const trayMaterial=circuitMaterial(T,clock,artwork(T,false),false);
    const dieMaterial=circuitMaterial(T,clock,artwork(T,true),true);

    // Emitters range from fine stars to soft pools of light behind the
    // circuit assemblies. Batch them by parent so layers can move apart.
    const ice=[.22,.74,1], violet=[.55,.25,1], white=[.86,.98,1];
    const lightMaterial = new T.ShaderMaterial({
      transparent:true, blending:T.AdditiveBlending, depthWrite:false,
      uniforms:{clock,pixels},
      vertexShader:`
        uniform float clock,pixels;
        attribute vec3 hue,params;
        varying vec4 light;
        varying float star;
        void main(){
          vec4 point=modelViewMatrix*vec4(position,1.);
          float pulse=.85+.15*sin(params.z+clock*1.4);
          star=step(0.,params.z);
          light=vec4(hue,pulse*params.y);
          gl_PointSize=max(1.,params.x*pixels*(-22./point.z));
          gl_Position=projectionMatrix*point;
        }`,
      fragmentShader:`
        varying vec4 light;
        varying float star;
        void main(){
          vec2 xy=2.*abs(gl_PointCoord-.5);
          float r=length(xy);
          float core=exp(-r*r*6.);
          float glint=(1.-smoothstep(0.,.082,min(xy.x,xy.y)))*exp(-3.*r);
          float brightness=mix(core,1.8*exp(-r*10.)+glint,star);
          gl_FragColor=vec4(light.rgb,light.a*brightness);
        }`
    });
    function lights(parent, items) {
      const geo=new T.BufferGeometry();
      const data=[],colors=[],options=[];
      for (const [x,y,z,color,r,strength,phase=-1] of items) {
        data.push(x,y,z); colors.push(...color); options.push(r,strength,phase);
      }
      for(const [key,values] of [['position',data],['hue',colors],['params',options]]){
        geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
      }
      const mesh=new T.Points(geo,lightMaterial);
      parent.add(mesh);
    }

    function assembly(x,y,z,scale,levels) {
      const mount=new T.Group(), layers=[];
      mount.position.set(x,y,z); mount.scale.setScalar(scale); rig.add(mount);
      for(let i=0;i<levels;i++){
        const layer=new T.Mesh(board,trayMaterial);
        mount.add(layer);
        const isTop=i===levels-1;
        if(isTop){
          const chip=new T.Mesh(die,dieMaterial);
          chip.position.y=.204;
          layer.add(chip);
        }
        const lamps=[];
        for(let j=0;j<5;j++){
          const t=j/4, color=t>.65?ice:violet;
          lamps.push([(t-.5)*3.08,.134,1.42,color,1.12*scale,.42],
            [1.69,.134,(.5-t)*2.53,ice,.94*scale,.32]);
        }
        lamps.push([1.635,.12,1.385,white,.54*scale,1.2,i*1.8],
          [-1.59,.12,1.415,violet,.5*scale,1.4,i*1.3],
          [1.665,.12,-1.32,ice,.53*scale,1.1,i*1.7]);
        if(isTop) lamps.push([0,.31,0,ice,1.46*scale,.62],[0,.31,0,white,.76*scale,.6,1]);
        lights(layer,lamps); layers.push(layer);
      }
      return {mount,layers};
    }
    const core=assembly(0,0,0,1,4);
    const outposts=[
      assembly(-3.54,.94,0,.26,2), assembly(0,.27,-4.18,.29,2),
      assembly(3.04,-.93,0,.23,2), assembly(0,-.14,3.58,.26,2)
    ];

    // Packets travel along a fan of curved filaments from each satellite
    // to its corresponding side of the core. All strands share one draw.
    const positions=[], attributes=[], directions=[], indices=[];
    outposts.forEach(({mount},i)=>{
      const alongX=!!mount.position.x;
      const end = new T.Vector3(Math.sign(mount.position.x)*1.69,-.28,Math.sign(mount.position.z)*1.42);
      for(let line=-3;line<=3;line++){
        const t=line/3, offset=new T.Vector3(alongX?0:1,0,alongX?1:0);
        const start=mount.position.clone().addScaledVector(offset,.22*t);
        const target=end.clone().addScaledVector(offset,.61*t);
        const control=start.clone().lerp(target,.44).addScaledVector(offset,t*.46);
        control.y+=i<2?.63:-.44;
        const curve=new T.QuadraticBezierCurve3(start,control,target);
        for(let k=0;k<=36;k++){
          const u=k/36, j=positions.length/3;
          for(const side of [-1,1]){
            positions.push(...curve.getPoint(u).toArray());
            attributes.push(u,.65*line+i*.71,i===0||i===3?0:1);
            directions.push(...curve.getTangent(u).toArray(),side);
          }
          if(k) indices.push(j-2,j-1,j,j-1,j+1,j);
        }
      }
    });
    const paths=new T.BufferGeometry();
    paths.setIndex(indices);
    paths.setAttribute('position', new T.Float32BufferAttribute(positions,3));
    paths.setAttribute('flow', new T.Float32BufferAttribute(attributes,3));
    paths.setAttribute('direction', new T.Float32BufferAttribute(directions,4));
    rig.add(new T.Mesh(paths,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
      uniforms:{clock},
      vertexShader:`
        attribute vec3 flow;
        attribute vec4 direction;
        varying vec4 vFlow;
        void main(){
          vFlow=vec4(flow,direction.w);
          vec4 point=modelViewMatrix*vec4(position,1.);
          vec2 tangent=normalize((modelViewMatrix*vec4(direction.xyz,0.)).xy);
          point.xy+=vec2(-tangent.y,tangent.x)*direction.w*.036;
          gl_Position=projectionMatrix*point;
        }`,
      fragmentShader:`
        uniform float clock;
        varying vec4 vFlow;
        void main(){
          float f=fract(vFlow.x*.84-clock*.34+vFlow.y);
          float packet=exp(-abs(f-.5)*20.);
          float falloff=exp(-abs(vFlow.w)*5.);
          vec3 hue=mix(vec3(.61,.4,1.),vec3(.15,.76,1.),vFlow.z);
          gl_FragColor=vec4(hue+packet*.7,(.7+packet*1.2)*falloff);
        }`
    })));

    let seed=572;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const stars=[];
    for(let i=0;i<1550;i++){
      const a=random()*Math.PI*2, r=1.4+random()*2.34;
      const x=Math.cos(a)*r, y=Math.sin(a)*r*.66;
      const bright=random()**8;
      stars.push([x,y+x*.3+(random()-.5)*.47,random()*3-2.1,random()>.5?violet:ice,
        .012+bright*.083,.22+bright*.78,random()*6.28]);
    }
    stars.push([-1.4,.7,-3.6,violet,4,.69],[1.74,.27,-3.6,ice,3,.5],[0,-1.42,-3.6,violet,3,.58]);
    lights(world,stars);

    function resize(){
      const w=host.clientWidth, h=host.clientHeight;
      if(!w||!h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio,w<540?2:1.65,1650/w));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      const height=Math.max(6.22,7.98/camera.aspect);
      camera.fov=2*Math.atan(height/44)*180/Math.PI;
      camera.updateProjectionMatrix();
      pixels.value=canvas.height/height;
    }
    function render(p){
      clock.value=time;
      const tilt=Math.sin(time*.33)*.038+mouse.x*.094;
      rig.rotation.set(.55 + mouse.y*.046 + p*.84,-.69+tilt+p*.72,.062*(1-p),'ZXY');
      rig.position.y=Math.sin(time*.72)*.056-.03-.36*p;
      rig.scale.setScalar(1+p*.52);
      for(const {layers} of [core,...outposts]){
        layers.forEach((plate,i)=>{
          plate.position.y=(i-(layers.length-1)*.5)*(.63+.75*p);
        });
      }
      renderer.render(world,camera);
    }
    // Feather the viewport boundary while the satellite nodes leave the
    // frame. The stationary illustration and fallback retain their full glow.
    function feather(p){
      const edge=Math.min(14,Math.round(p*56));
      const fade=axis=>'linear-gradient(to '+axis+', transparent, black '+edge+'%, black '+(100-edge)+'%, transparent)';
      canvas.style.maskImage=edge ? fade('right')+', '+fade('bottom') : '';
      canvas.style.maskComposite='intersect';
    }
    feather(progress);
    return {resize,render,feather};
  }

  function draw() {
    if(view && !document.hidden) view.render(progress);
  }
  function loop(now) {
    frame=0;
    const dt=Math.min(64,now-last);
    if(dt>=(host.clientWidth<540?30:14)){
      time+=dt/1000;
      last=now;
      mouse.x+=(mouse.targetX-mouse.x)*.07;
      mouse.y+=(mouse.targetY-mouse.y)*.07;
      draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function sync() {
    if(!visible || document.hidden || paused || reduced.matches || progress>=1 || !view){
      cancelAnimationFrame(frame); frame=0;
    } else if(!frame) {
      last=performance.now(); frame=requestAnimationFrame(loop);
    }
  }
  async function setup() {
    if(loading || view || paused || reduced.matches || location.protocol==='file:') return;
    loading=true;
    // Give the static cluster the available bandwidth before requesting Three.js.
    await host.querySelector('img').decode().catch(()=>{});
    if(!visible || paused || reduced.matches) { loading=false; return; }
    const canvas=document.createElement('canvas');
    try {
      const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
      if(!context) return;
      const T=await import('../../assets/vendor/three.module.min.js');
      view=createScene(T,canvas,context);
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      canvas.setAttribute('aria-hidden','true');
      view.resize(); draw();
      host.append(canvas);
      host.classList.add('is-ready');
      const observer = new ResizeObserver(()=>{view.resize(); draw()});
      observer.observe(host);
      canvas.addEventListener('webglcontextlost',()=>{
        observer.disconnect(); view=null; sync();
        host.classList.remove('is-ready'); canvas.remove();
      });
      sync();
    } catch {
      view=null; canvas.remove(); host.classList.remove('is-ready');
    }
  }
  window.NGScene = {
    setProgress(value) {
      const p=clamp(value);
      if(progress===p) return;
      progress=p; view?.feather(progress); sync();
      if(!frame && visible && p<1) draw();
    },
    setPaused(value) {
      paused=!!value; sync();
      if(!paused && visible) setup();
      if(paused) draw();
    }
  };
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!frame) return;
    mouse.targetX=e.clientX/innerWidth-.5;
    mouse.targetY=e.clientY/innerHeight-.5;
  },{passive:true});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) setup();
    sync();
  }).observe(host);
  reduced.addEventListener('change',()=>{if(visible) setup(); sync()});
  document.addEventListener('visibilitychange',sync);
})();
