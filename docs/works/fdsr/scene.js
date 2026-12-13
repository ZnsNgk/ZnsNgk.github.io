// A stack of image planes and orbiting light. The layers here are an illustration,
// separate from the measured network outputs in the interactive viewer.
(() => {
  const stage=document.querySelector('#intro');
  const host=stage.querySelector('.fd-art');
  const glass=host.querySelector('.fd-glass');
  const frames=[...document.querySelectorAll('[data-frame]')];
  let shown=true, frame=0, last=0, time=0, mx=0, my=0, tx=0, ty=0, active=0, progress=0;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const still=()=>document.body.classList.contains('fd-paused');
  const travel=()=>Math.max(0,stage.offsetHeight-stage.firstElementChild.offsetHeight);

  function fallback(p) {
    const split=Math.sin(Math.PI*p), merge=smooth((p-.55)/.45);
    glass.style.transform='perspective(1400px) rotateX('+(12-12*merge)+'deg) rotateY('+(-40-20*split+40*merge)+'deg) rotateZ('+(-5+5*merge)+'deg)';
    glass.style.left=(15+5*merge)+'%';
    const depth=Math.min(64,host.clientWidth*.064);
    glass.querySelectorAll('i').forEach((el,i)=>{
      el.style.transform='translateZ(-'+(depth*(1+.58*split)*(1-merge)*(i+1))+'px)';
    });
  }
  let draw=fallback;
  function update(p) {
    progress=clamp(p);
    const n=Math.round(progress*2);
    if(active!==n) {
      active=n;
      frames.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===n));
    }
    if(shown&&(still()||!frame)) draw(progress);
  }
  frames.forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(!travel()||still()) { update(i/2); return; }
    window.scrollTo({top:stage.offsetTop+travel()*i/2,behavior:'smooth'});
  }));
  function onScroll() {
    if(!still()&&travel()&&shown) {
      const p=clamp(-stage.getBoundingClientRect().top/travel());
      if(p!==progress) update(p);
    }
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{onScroll();if(draw===fallback) fallback(progress)});
  fallback(0);
  onScroll();

  function scene(T,canvas,context,source) {
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'});
    const world=new T.Scene(), camera=new T.PerspectiveCamera(33,1.13,.1,8);
    camera.position.z=1.5;
    const clock={value:0}, quality={value:1};
    const tex=new T.Texture(source);
    tex.needsUpdate=true;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const planes=[];
    const geometry=new T.PlaneGeometry(1.17,1.17);
    for(let i=0;i<6;i++) {
      const material=new T.ShaderMaterial({
        transparent:true, depthWrite:false,
        uniforms:{photo:{value:tex},depth:{value:i/5},clock,spread:{value:0},fuse:{value:0},zoom:{value:0}},
        vertexShader:`
          varying vec2 point;
          void main(){
            point=(uv-.5)*1.17+.5;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader:`
          uniform sampler2D photo;
          uniform float depth,clock,spread,fuse,zoom;
          varying vec2 point;
          void main(){
            vec2 p=point;
            vec2 d=(.5-abs(p-.5))*vec2(1.5,1.);
            float dist=min(d.x,d.y);
            vec3 tint=mix(vec3(.27,.75,1.),vec3(.68,.25,1.),smoothstep(0.,.91,depth));
            float edge=abs(dist);
            float rim=exp(-edge*83.);
            float fine=1.-smoothstep(.0003,.0035,edge);
            float sweep=.5+.5*cos(p.x*4.+p.y*5.-clock*.9+depth*4.);
            vec3 light=tint*rim*(.72+sweep*.77)+fine*vec3(.76,.88,1.);
            float weight=depth==0.?1.:1.-fuse;
            if(dist<0.){
              gl_FragColor=vec4(light+tint*.39,weight*(fine+rim*.54));
              return;
            }
            // The end of the scroll approaches the railing in the comparison below.
            vec2 rail=vec2(.5994,.0777);
            vec2 uv=rail+(p-rail)*mix(1.,.22,zoom);
            uv+=zoom*vec2(.022,-.052);
            vec3 pic=texture2D(photo,uv).rgb;
            float detail=smoothstep(.0,.2,depth);
            if(detail>0.||spread>.0) {
              float s=1.+depth*6.;
              vec2 t=vec2(.000975,.00147)*s;
              vec3 avg=.25*(texture2D(photo,p+t).rgb+texture2D(photo,p-t).rgb+
                       texture2D(photo,p+vec2(t.x,-t.y)).rgb+texture2D(photo,p+vec2(-t.x,t.y)).rgb);
              float v=length(pic-avg);
              float grid=step(.96,fract(p.y*135.))*.05;
              vec3 detailColor=tint*(.10+v*2.5+grid+pic.b*.18)+vec3(.017,.007,.062);
              pic=mix(pic,detailColor,min(1.,detail+spread*.97));
            }
            // Glass-edge refraction, with a travelling highlight on the near plane.
            float streak=exp(-pow(abs(p.x*.78-p.y*.22-.23-.55*sin(clock*.45))*6.,2.));
            pic=mix(pic,pic*vec3(.86,.89,1.)+vec3(.042,.015,.055),1.-fuse);
            pic+=tint*streak*.075*(1.-fuse)+light;
            gl_FragColor=vec4(pic,weight*mix(1.-spread*.30,.6+fine*.4,detail));
          }`
      });
      const m=new T.Mesh(geometry,material);
      m.renderOrder=10-i;
      world.add(m);
      planes.push(m);
    }
    // Generate elliptical streams plus a hazier volume of scattered dust.
    let seed=81271;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const v=[], a=[], c=[];
    function dot(x,y,z,size,flux,hue) {
      v.push(x,y,z); a.push(size,rand()*6.28,flux);
      c.push(.36+hue*.4,.25+(1-hue)*.39,.97);
    }
    const isSmall=innerWidth<760;
    const count=isSmall?2500:5700;
    for(let i=0;i<count;i++){
      const u=rand()*Math.PI*2, noisy=i<count*.4;
      const r=.36+rand()*.105+(noisy?(rand()-.5)*.12:0);
      const x=r*Math.cos(u);
      const y=(rand()+rand()+rand()-1.5)*(noisy?.44:.037)+.104*Math.sin(u)+.34*x;
      const z=.17*Math.sin(u)-.15;
      const bright=rand()**6;
      dot(x,y,z,.5+rand()*1.7+bright*6, (.12+bright*.62)*(noisy?.82:.75),rand());
    }
    for(let i=0;i<320;i++){
      dot((rand()-.5)*.77,(rand()-.5)*.60,.39,1.25+rand()*4,.24*rand(),rand());
    }
    const points=new T.BufferGeometry();
    for(const [key,group] of [['position',v],['energy',a],['colorIn',c]]) points.setAttribute(key,new T.Float32BufferAttribute(group,3));
    const dust=new T.Points(points,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{clock,quality},
      vertexShader:`
        uniform float clock,quality;
        attribute vec3 energy,colorIn;
        varying vec4 light;
        void main(){
          float flicker=.72+.28*sin(energy.y*12.+clock*(.6+energy.z*1.8));
          light=vec4(colorIn,flicker*energy.z);
          vec3 p=position;
          p.xy+=.009*vec2(sin(clock*.32+energy.y),cos(clock*.36+energy.y));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=max(1.,quality*energy.x*flicker);
        }`,
      fragmentShader:`
        varying vec4 light;
        void main(){
          float d=length(gl_PointCoord-.5);
          float glow=exp(-d*7.)+.65*(1.-smoothstep(.03,.19,d));
          gl_FragColor=vec4(light.rgb,glow*light.a);
        }`
    }));
    world.add(dust);
    // Shallow luminous orbits, tilted around the photographic planes.
    const arcs=new T.Group();
    for(let i=0;i<4;i++){
      const coords=[];
      for(let j=0;j<=210;j++) {
        const u=j*Math.PI/105;
        const x=(.42-.014*i)*Math.cos(u);
        coords.push(new T.Vector3(x,x*(.29+.04*i)+Math.sin(u)*(.09+.008*i),.24*Math.sin(u)-.175));
      }
      arcs.add(new T.Line(new T.BufferGeometry().setFromPoints(coords),
        new T.LineBasicMaterial({transparent:true,color:i%2?0x8acaff:0xac85ff,opacity:.2-i*.025,depthWrite:false})));
    }
    world.add(arcs);
    function resize() {
      const w=host.clientWidth,h=host.clientHeight;
      renderer.setPixelRatio(Math.min(isSmall?1.65:1.5,devicePixelRatio));
      renderer.setSize(w,h,false);
      quality.value=canvas.width/620;
      camera.aspect=w/h; camera.updateProjectionMatrix();
    }
    resize();
    new ResizeObserver(()=>{resize();draw(progress)}).observe(host);
    return p=>{
      const split=smooth(p*2)-smooth((p-.5)/.34);
      const fuse=smooth((p-.5)/.34);
      const sway=Math.sin(time*.58)*.009;
      clock.value=time;
      dust.rotation.z=arcs.rotation.z=mx*.067+.04*Math.sin(time*.25);
      dust.position.y=arcs.position.y=sway-my*.02;
      planes.forEach((m,i)=>{
        const k=i/5;
        const w=.60-.07*split+.06*fuse;
        m.scale.set(w,w*.664,1);
        m.rotation.order='ZXY';
        m.rotation.set((.04+.045*my)*(1-fuse),(-.71-.42*split+.055*mx+.018*Math.sin(time*.4))*(1-fuse),(.192+.013*split)*(1-fuse));
        m.position.set((.067-.303*k+split*(.088-.18*k))*(1-fuse)+.018*mx,
          (.010-.06*k)*(-1+fuse)+sway+.016*my, (.11-.24*k)*(1-fuse)+.06*fuse);
        m.material.uniforms.spread.value=split;
        m.material.uniforms.fuse.value=fuse;
        m.material.uniforms.zoom.value=smooth((p-.835)/.165);
        m.visible=i===0||fuse<.998;
      });
      renderer.render(world,camera);
    };
  }
  function loop(now) {
    frame=0;
    if(!shown||document.hidden||still()) return;
    const dt=Math.min(65,now-last);
    if(dt>=(innerWidth<760?30:14)) {
      last=now; time+=dt*.001;
      mx+=(tx-mx)*.065; my+=(ty-my)*.065;
      draw(progress);
    }
    frame=requestAnimationFrame(loop);
  }
  function toggle() {
    if(!shown||document.hidden||still()) {
      cancelAnimationFrame(frame); frame=0;
    } else if(!frame&&draw!==fallback) {
      last=performance.now(); frame=requestAnimationFrame(loop);
    }
  }
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting; if(shown) onScroll(); toggle()}).observe(host);
  addEventListener('fd-motion',toggle);
  document.addEventListener('visibilitychange',toggle);
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse') return;
    tx=e.clientX/innerWidth-.5; ty=.5-e.clientY/innerHeight;
  });
  stage.onpointerleave=()=>{tx=ty=0};
  // A short coda. Match bright façade samples to individual stars in the site's
  // nebula texture. Both endpoints use the local artwork, with no video asset.
  function coda() {
    const end=document.querySelector('.fd-end-art');
    const stars=new Image();
    const layer=document.createElement('canvas');
    const ctx=layer.getContext('2d');
    if(!ctx) return;
    layer.width=layer.height=980;
    const paths=[];
    let inside=false, start=0, tick=0, done=false;
    function points(img,w,h,nebula) {
      const sample=document.createElement('canvas');
      sample.width=w; sample.height=h;
      const g=sample.getContext('2d');
      g.drawImage(img,0,0,w,h);
      const rgba=g.getImageData(0,0,w,h).data;
      const result=[];
      for(let y=1;y<h;y++) for(let x=1;x<w;x++) {
        const j=(y*w+x)*4, v=rgba[j+1];
        const weight=nebula?rgba[j+2]:Math.abs(v-rgba[j-3])+Math.abs(v-rgba[j+1-w*4]);
        if(weight<(nebula?69:37)) continue;
        result.push([(x/w-.5)*(nebula?960:580)+490,(y/h-.5)*(nebula?960:384)+490, Math.min(1,weight/160)]);
      }
      return result;
    }
    function animate(now) {
      tick=0;
      if(!inside||document.hidden||still()||done) return;
      if(!start) start=now;
      const t=clamp((now-start)/2900);
      end.style.setProperty('--appear',.12+.88*smooth((t-.26)/.69));
      ctx.clearRect(0,0,980,980);
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<paths.length;i++) {
        const [a,b,phase]=paths[i];
        const u=smooth((t*1.5-phase*.31-.08)/.98);
        const arc=Math.sin(u*Math.PI)*75;
        const x=a[0]+(b[0]-a[0])*u+arc*Math.sin(phase*6.283);
        const y=a[1]+(b[1]-a[1])*u+arc*Math.cos(phase*6.283);
        ctx.globalAlpha=(1-smooth((t-.68)/.32))*(.38+.5*a[2]);
        ctx.fillStyle=i%3===0?'#bfefff':i%3===1?'#a974ff':'#e695ff';
        const size=1+1.7*a[2]+arc*.011;
        ctx.fillRect(x,y,size,size);
      }
      if(t>=1) {done=true;layer.remove();end.style.removeProperty('--appear');return;}
      tick=requestAnimationFrame(animate);
    }
    function run() {
      if(done||!paths.length) return;
      if(!inside||document.hidden||still()) {
        cancelAnimationFrame(tick);tick=0;
        end.style.removeProperty('--appear');
        layer.hidden=true;
      } else if(!tick) {
        layer.hidden=false;
        tick=requestAnimationFrame(animate);
      }
    }
    const loader=new IntersectionObserver(async ([e])=>{
      if(!e.isIntersecting) return;
      loader.disconnect();
      stars.src='../../assets/nebula.webp';
      await stars.decode();
      const startPoints=points(glass.querySelector('img'),210,140,false);
      const endPoints=points(stars,270,270,true);
      if(!endPoints.length) return;
      startPoints.forEach((p,i)=>paths.push([p,endPoints[(i*5297)%endPoints.length],(i*.61803399)%1]));
      end.appendChild(layer);
      run();
    },{rootMargin:'500px'});
    loader.observe(end);
    new IntersectionObserver(([e])=>{inside=e.isIntersecting;run()},{threshold:.17}).observe(end);
    addEventListener('fd-motion',run);
    document.addEventListener('visibilitychange',run);
  }
  if(location.protocol==='file:') return;
  coda();
  async function setup() {
    // Let the static hero finish first. Deep links can skip WebGL until the hero is visible.
    const source=new Image();
    source.src=glass.querySelector('img').src;
    await source.decode();
    await new Promise(resolve=>{
      const loader=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting) return;
        loader.disconnect();
        resolve();
      });
      loader.observe(host);
    });
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!context) return;
    const T=await import('../../assets/vendor/three.module.min.js');
    draw=scene(T,canvas,context,source);
    draw(progress);
    host.appendChild(canvas);
    glass.hidden=true;
    canvas.addEventListener('webglcontextlost',()=>{
      draw=fallback; toggle(); glass.hidden=false; canvas.hidden=true;
      cancelAnimationFrame(frame); frame=0;
    });
    toggle();
  }
  setup().catch(()=>{draw=fallback;glass.hidden=false;});
})();
