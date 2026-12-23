// The Royal Gallery: scrolling walks the visitor through the doors and past each portrait.
{
const room = document.getElementById('gallery'), canvas = document.getElementById('scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const start = () => {
  const T = THREE, INK = 0x14050d;
  const gl = new T.WebGLRenderer({canvas, antialias: true});
  let sharp = Math.min(devicePixelRatio, 1.75); gl.setPixelRatio(sharp); gl.setClearColor(INK);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 120), world = new T.Group();
  scene.add(world); scene.fog = new T.Fog(INK, 12, 56);

  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
  const flat = (map, o = {}) => new T.MeshBasicMaterial({map, ...o});
  const add = (geo, mat, x, y, z, ry = 0, to = world) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; to.add(m); return m; };
  const gold = new T.MeshMatcapMaterial({matcap: paint(256, 256, (c, w) => {
    c.fillStyle = '#2b1206'; c.fillRect(0, 0, w, w);
    const g = c.createRadialGradient(95, 70, 4, 128, 128, 128); g.addColorStop(0, '#fff6d8'); g.addColorStop(.18, '#f3c978'); g.addColorStop(.5, '#a8702c'); g.addColorStop(.8, '#4a2410'); g.addColorStop(1, '#c08a44');
    c.fillStyle = g; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill();
  })});
  const glowMap = paint(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,205,130,.75)'); g.addColorStop(.4, 'rgba(220,120,80,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const glow = (w, h, x, y, z, ry, k = 1) => add(new T.PlaneGeometry(w, h), flat(glowMap, {transparent: true, opacity: k, blending: T.AdditiveBlending, depthWrite: false}), x, y, z, ry);

  // House front, painted on one large canvas with an arched opening
  const U = 100, X = u => (u + 15) * U, Y = v => (17 - v) * U;
  const arch = (c, r, top) => { c.beginPath(); c.moveTo(X(-r), Y(0)); c.lineTo(X(-r), Y(top)); c.arc(X(0), Y(top), r * U, Math.PI, 0); c.lineTo(X(r), Y(0)); c.closePath(); };
  const crown = (c, x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - s, y + s * .5); c.lineTo(x - s * 1.1, y - s * .5); c.lineTo(x - s * .5, y); c.lineTo(x, y - s * .8); c.lineTo(x + s * .5, y); c.lineTo(x + s * 1.1, y - s * .5); c.lineTo(x + s, y + s * .5); c.fill(); for (const [a, b] of [[-1.1, -.6], [0, -.9], [1.1, -.6]]) { c.beginPath(); c.arc(x + a * s, y + b * s, s * .14, 0, 7); c.fill(); } };
  const front = paint(3000, 1700, (c, w, h) => {
    c.fillStyle = '#a88972'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 30; r++) for (let i = -1; i < 26; i++) { const x = i * 124 + (r % 2) * 62, y = h - (r + 1) * 60, k = rnd(); c.fillStyle = k > .5 ? `rgba(255,226,190,${(k - .5) * .28})` : `rgba(60,25,25,${(.5 - k) * .34})`; c.fillRect(x, y, 122, 58); c.fillStyle = 'rgba(50,20,20,.28)'; c.fillRect(x, y + 57, 124, 3); c.fillRect(x + 121, y, 3, 58); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = rnd() > .5 ? 'rgba(255,235,205,.07)' : 'rgba(40,15,20,.09)'; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 9, 2 + rnd() * 4); }
    c.fillStyle = '#2c1a22'; c.fillRect(0, 0, w, Y(9.2)); for (let r = 0; r < 24; r++) for (let i = 0; i < 64; i++) { c.fillStyle = `rgba(${90 + rnd() * 50},${55 + rnd() * 30},${65 + rnd() * 30},.4)`; c.fillRect(i * 48 + (r % 2) * 24, r * 34, 45, 31); }
    for (const [v, t, col] of [[9.2, .5, '#c5a488'], [8.75, .16, '#7b5b4d'], [8.6, .28, '#b39079'], [.9, .16, '#c5a488']]) { c.fillStyle = col; c.fillRect(0, Y(v), w, t * U); c.fillStyle = 'rgba(40,15,20,.45)'; c.fillRect(0, Y(v) + t * U, w, 12); }
    for (const s of [-1, 1]) {
      const x = X(s * 6.1) - 110, y = Y(5.7); c.fillStyle = '#d0b094'; c.fillRect(x - 26, y - 34, 272, 420); c.fillStyle = '#2a1016'; c.fillRect(x, y, 220, 350);
      const g = c.createLinearGradient(0, y, 0, y + 350); g.addColorStop(0, '#7e3f22'); g.addColorStop(1, '#e09a4e'); c.fillStyle = g; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.fillRect(x + 8 + i * 70, y + 8 + j * 85, 62, 77);
      for (const q of [-1, 1]) { const sx = q < 0 ? x - 122 : x + 246; c.fillStyle = '#4d1329'; c.fillRect(sx, y - 6, 96, 362); for (let k = 0; k < 20; k++) { c.fillStyle = k % 2 ? 'rgba(0,0,0,.3)' : 'rgba(255,190,190,.09)'; c.fillRect(sx + 10, y + 8 + k * 17, 76, 9); } }
      c.fillStyle = '#c5a488'; c.fillRect(x - 40, y + 362, 300, 24);
    }
    const n = 13; for (let i = 0; i < n; i++) { const a = Math.PI + i / n * Math.PI, b = Math.PI + (i + 1) / n * Math.PI; c.fillStyle = i % 2 ? '#cbaa8e' : '#dabd9f'; c.beginPath(); c.arc(X(0), Y(4.3), 270, a, b); c.arc(X(0), Y(4.3), 180, b, a, true); c.fill(); c.strokeStyle = 'rgba(50,20,20,.5)'; c.lineWidth = 3; c.stroke(); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#cbaa8e' : '#dabd9f'; const ww = i % 2 ? 90 : 108; c.fillRect(s < 0 ? X(-1.8) - ww : X(1.8), Y(4.3) + i * 72, ww, 69); }
    c.fillStyle = '#e6cbab'; c.beginPath(); c.moveTo(X(-.42), Y(7.2)); c.lineTo(X(.42), Y(7.2)); c.lineTo(X(.3), Y(6)); c.lineTo(X(-.3), Y(6)); c.fill(); crown(c, X(0), Y(6.65), 24, '#8d5a1e');
    const v = c.createRadialGradient(X(0), Y(3.4), 200, X(0), Y(3.6), 1050); v.addColorStop(0, 'rgba(30,8,18,.08)'); v.addColorStop(.55, 'rgba(30,8,18,.55)'); v.addColorStop(1, 'rgba(18,5,12,.94)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (const [u, y, r, k] of [[s * 3.35, 4.6, 330, .62], [s * 6.1, 3.9, 330, .26]]) { const g = c.createRadialGradient(X(u), Y(y), 0, X(u), Y(y), r); g.addColorStop(0, `rgba(255,180,95,${k})`); g.addColorStop(1, 'rgba(255,140,70,0)'); c.fillStyle = g; c.fillRect(X(u) - r, Y(y) - r, r * 2, r * 2); } c.globalCompositeOperation = 'source-over';
    for (const s of [-1, 1]) { const x = X(s * 3.35), y = Y(4.6); c.fillStyle = '#24100f'; c.fillRect(x - 26, y - 62, 52, 10); c.fillRect(x - 5, y - 92, 10, 32); c.fillStyle = '#ffdf9d'; c.beginPath(); c.moveTo(x - 24, y - 52); c.lineTo(x + 24, y - 52); c.lineTo(x + 15, y + 26); c.lineTo(x - 15, y + 26); c.fill(); c.strokeStyle = '#24100f'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#24100f'; c.fillRect(x - 18, y + 26, 36, 9); }
    const leaf = (x, y) => { const k = rnd(); c.save(); c.translate(x, y); c.rotate(rnd() * 6.3); c.fillStyle = `rgb(${28 + k * 62},${42 + k * 58},${26 + k * 24})`; c.beginPath(); c.ellipse(0, 0, 15 + rnd() * 9, 6 + rnd() * 5, 0, 0, 7); c.fill(); c.restore(); };
    const rose = (x, y) => { const r = 16 + rnd() * 16, p = rnd() > .4 ? ['#7c1f3d', '#b44766', '#e58c9c'] : ['#9a6a58', '#dcb49b', '#f7e2cb']; p.forEach((q, j) => { c.fillStyle = q; for (let i = 0; i < 6 - j; i++) { const a = i / (6 - j) * 6.28 + j; c.beginPath(); c.arc(x + Math.cos(a) * r * (.62 - j * .22), y + Math.sin(a) * r * (.62 - j * .22), r * (.55 - j * .12), 0, 7); c.fill(); } }); };
    for (const s of [-1, 1]) for (let b = 0; b < 21; b++) { let u = s * (4.4 + b * .3 + rnd() * .5), y = 9.2; const len = .5 + Math.pow(b / 20, 1.6) * 8.4 + rnd() * 1.1; for (let i = 0; i < len * 24; i++) { y -= .042; u += (rnd() - .5) * .05; leaf(X(u + (rnd() - .5) * .42), Y(y + rnd() * .2)); if (rnd() < .05) rose(X(u + (rnd() - .5) * .3), Y(y)); } }
    c.globalCompositeOperation = 'destination-out'; arch(c, 1.8, 4.3); c.fill();
  });
  add(new T.PlaneGeometry(30, 17), flat(front, {transparent: true, alphaTest: .5, fog: false}), 0, 8.5, 0);
  const doorMap = paint(720, 1220, (c, w, h) => {
    c.beginPath(); c.moveTo(0, h); c.lineTo(0, 360); c.arc(360, 360, 360, Math.PI, 0); c.lineTo(w, h); c.clip();
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2d0818'); g.addColorStop(.6, '#5a1331'); g.addColorStop(1, '#2d0818'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '255,170,170' : '0,0,0'},.05)`; c.fillRect(rnd() * w, rnd() * h, 2, 60 + rnd() * 160); }
    c.lineWidth = 7; for (const x of [44, 404]) for (const [y, hh] of [[410, 330], [790, 370]]) { c.strokeStyle = '#1c0410'; c.strokeRect(x + 4, y + 5, 272, hh); c.strokeStyle = '#c4924a'; c.strokeRect(x, y, 272, hh); c.lineWidth = 2; c.strokeRect(x + 18, y + 18, 236, hh - 36); c.lineWidth = 7; crown(c, x + 136, y + hh / 2, 34, '#c4924a'); }
    c.strokeStyle = '#c4924a'; c.beginPath(); c.arc(360, 360, 312, Math.PI, 0); c.closePath(); c.stroke(); for (let i = 1; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI; c.lineWidth = 4; c.beginPath(); c.moveTo(360 + Math.cos(a) * 90, 360 + Math.sin(a) * 90); c.lineTo(360 + Math.cos(a) * 312, 360 + Math.sin(a) * 312); c.stroke(); } c.beginPath(); c.arc(360, 360, 90, Math.PI, 0); c.stroke();
    c.fillStyle = '#12030a'; c.fillRect(357, 0, 6, h);
  });
  const doors = [-1, 1].map(s => {
    const hinge = new T.Group(); hinge.position.set(s * 1.8, 0, -.12); world.add(hinge);
    const g = new T.PlaneGeometry(1.8, 6.1), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) / 2 + (s > 0 ? .5 : 0));
    add(g, flat(doorMap, {transparent: true, alphaTest: .5, side: T.DoubleSide}), -s * .9, 3.05, 0, 0, hinge);
    add(new T.SphereGeometry(.09, 20, 16), gold, -s * 1.62, 2.55, .1, 0, hinge); return [hinge, s];
  });

  // Hall
  const END = -62, bay = paint(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16050e'); g.addColorStop(.5, '#4a1029'); g.addColorStop(1, '#260815'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(226,150,130,.07)'; c.lineWidth = 3; for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) { const x = i * 128 + (j % 2) * 64, y = j * 76; c.beginPath(); c.ellipse(x, y, 25, 42, 0, 0, 7); c.moveTo(x, y - 60); c.quadraticCurveTo(x + 50, y, x, y + 60); c.quadraticCurveTo(x - 50, y, x, y - 60); c.stroke(); }
    c.fillStyle = '#1f0611'; c.fillRect(0, 800, w, 224); c.fillStyle = '#a8763a'; c.fillRect(0, 796, w, 7); c.fillRect(0, 1000, w, 6); c.fillRect(0, 60, w, 7); c.strokeStyle = 'rgba(190,136,70,.65)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) c.strokeRect(i * 256 + 28, 832, 200, 140);
  });
  bay.wrapS = T.RepeatWrapping; bay.repeat.set(8, 1);
  for (const s of [-1, 1]) { add(new T.PlaneGeometry(62, 8), flat(bay), s * 5, 4, END / 2, -s * Math.PI / 2); for (let i = 1; i < 8; i++) add(new T.BoxGeometry(.22, 8, .5), new T.MeshBasicMaterial({color: 0x34101f}), s * 4.92, 4, [-3, -10.7, -17, -24, -31, -39, -45, -54][i]); }
  add(new T.PlaneGeometry(10, 62), new T.MeshBasicMaterial({color: 0x100309, side: T.DoubleSide}), 0, 8, END / 2).rotation.x = Math.PI / 2;
  const endMap = bay.clone(); endMap.repeat.set(1.3, 1); endMap.needsUpdate = true; add(new T.PlaneGeometry(10, 8), flat(endMap, {fog: false}), 0, 4, END);

  // Portraits: photos rendered as oil paintings on the graphics card
  const oil = new T.ShaderMaterial({uniforms: {t: {value: null}, px: {value: new T.Vector2()}}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
    varying vec2 v;uniform sampler2D t;uniform vec2 px;
    void main(){vec3 best=vec3(0.);float low=1e9;
      for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),d=vec3(0.);
        for(int j=0;j<=5;j++)for(int i=0;i<=5;i++){vec3 c=texture2D(t,v+vec2(float(i),float(j))*s*px).rgb;m+=c;d+=c*c;}
        m/=36.;d=abs(d/36.-m*m);float k=d.r+d.g+d.b;if(k<low){low=k;best=m;}}
      best=mix(vec3(dot(best,vec3(.3,.59,.11))),best,1.12);best=(best-.5)*1.06+.5;best*=vec3(1.04,1.,.94);
      float weave=sin(v.x/px.x*1.5)*sin(v.y/px.y*1.5);gl_FragColor=vec4(best+weave*.012,1.);}`});
  const easel = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); easel.add(new T.Mesh(new T.PlaneGeometry(2, 2), oil));
  const loader = new T.TextureLoader();
  const canvasOf = name => { const m = new T.MeshBasicMaterial({color: 0x2a1018}); loader.load(`img/${name}.jpg`, t => { const w = t.image.width * 5, h = t.image.height * 5, rt = new T.WebGLRenderTarget(w, h, {generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter}); t.generateMipmaps = false; t.minFilter = T.LinearFilter; oil.uniforms.t.value = t; oil.uniforms.px.value.set(1.15 / w, 1.15 / h); gl.setRenderTarget(rt); gl.render(easel, eye); gl.setRenderTarget(null); rt.texture.anisotropy = 8; m.map = rt.texture; m.color.set(0xffffff); m.needsUpdate = true; dirty = true; }); return m; };
  let dirty = true;
  const hang = (name, s, z) => {
    const g = new T.Group(); g.position.set(s * 4.94, 3.45, z); g.rotation.y = -s * Math.PI / 2; world.add(g);
    glow(7.5, 8.5, s * 4.96, 3.7, z, -s * Math.PI / 2, .85);
    add(new T.PlaneGeometry(2.66, 4), canvasOf(name), 0, 0, .1, 0, g);
    for (const [w, h, x, y, d] of [[3.1, .24, 0, 2.1, .26], [3.1, .24, 0, -2.1, .26], [.24, 4.4, -1.43, 0, .26], [.24, 4.4, 1.43, 0, .26], [2.8, .07, 0, 1.95, .34], [2.8, .07, 0, -1.95, .34], [.07, 4, -1.29, 0, .34], [.07, 4, 1.29, 0, .34]]) add(new T.CylinderGeometry(.5, .5, 1, 24), gold, x, y, d / 3, 0, g).scale.set(w > h ? h : w, Math.max(w, h), d), w > h && (g.children[g.children.length - 1].rotation.z = Math.PI / 2);
    for (const x of [-1.43, 1.43]) for (const y of [-2.1, 2.1]) add(new T.SphereGeometry(.2, 24, 16), gold, x, y, .1, 0, g);
    const lamp = add(new T.CylinderGeometry(.07, .07, 1.7, 16), gold, 0, 2.62, .55, 0, g); lamp.rotation.z = Math.PI / 2; add(new T.BoxGeometry(1.5, .03, .06), new T.MeshBasicMaterial({color: 0xfff0c8, fog: false}), 0, 2.54, .56, 0, g); const arm = add(new T.CylinderGeometry(.025, .025, .6, 8), gold, 0, 2.6, .28, 0, g); arm.rotation.x = Math.PI / 2;
    add(new T.BoxGeometry(.9, .2, .04), gold, 0, -2.5, .04, 0, g);
  };
  [['kozoro', -1, -14], ['yamil', 1, -20], ['viola', -1, -36], ['loml', 1, -42], ['farica', -1, -48]].forEach(a => hang(...a));
  glow(15, 13, 0, 4.2, END + .05, 0, 1); add(new T.CircleGeometry(2.1, 72), canvasOf('kozoro-show'), 0, 4.1, END + .12);
  for (const [r, t] of [[2.2, .15], [2.5, .05]]) add(new T.TorusGeometry(r, t, 16, 90), gold, 0, 4.1, END + .16);
  const cup = new T.LatheGeometry([[0, 0], [.42, 0], [.42, .1], [.16, .2], [.09, .42], [.09, .58], [.28, .74], [.46, 1.02], [.52, 1.45], [.46, 1.45], [.38, 1.06], [0, .82]].map(a => new T.Vector2(...a)), 40);
  for (const s of [-1, 1]) { add(new T.BoxGeometry(1, 1.5, 1), new T.MeshBasicMaterial({color: 0x2a0b18}), s * 3.5, .75, END + 1.6); add(new T.BoxGeometry(1.16, .1, 1.16), gold, s * 3.5, 1.53, END + 1.6); add(cup, gold, s * 3.5, 1.58, END + 1.6); for (const q of [-1, 1]) add(new T.TorusGeometry(.22, .04, 10, 24), gold, s * 3.5 + q * .56, 2.75, END + 1.6); }

  // Lettering that stands in the hall
  const words = [['King', 'Kozoro and Yamil', -9.5], ['Queen', 'Viola, Loml and Farica', -31]].map(([a, b, z]) => {
    const m = flat(paint(1400, 620, () => {}), {transparent: true, fog: false, depthWrite: false}), o = add(new T.PlaneGeometry(7, 3.1), m, 0, 3, z);
    const draw = () => { const c = m.map.image.getContext('2d'); c.clearRect(0, 0, 1400, 620); c.textAlign = 'center'; c.fillStyle = '#fff3dc'; c.font = '390px Italiana, Georgia, serif'; c.fillText(a, 700, 380); c.fillStyle = '#f3c978'; c.font = '600 58px "Nunito Sans", sans-serif'; c.fillText(b, 700, 510); m.map.needsUpdate = true; dirty = true; };
    draw(); document.fonts?.load('390px Italiana').then(draw, () => {}); return o;
  });
  const N = 170, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dp[i * 3] = rnd() * 9 - 4.5; dp[i * 3 + 1] = rnd() * 7.5; dp[i * 3 + 2] = END + rnd() * 60; }
  const dust = new T.BufferGeometry(); dust.setAttribute('position', new T.BufferAttribute(dp, 3)); world.add(new T.Points(dust, new T.PointsMaterial({map: glowMap, color: 0xffe9b8, size: .09, transparent: true, blending: T.AdditiveBlending, depthWrite: false})));

  // Polished floor: the world is drawn upside down first, then sampled with a faint ripple
  const mirror = new T.WebGLRenderTarget(4, 4), water = new T.ShaderMaterial({uniforms: {t: {value: mirror.texture}, res: {value: new T.Vector2()}, time: {value: 0}}, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 e=viewMatrix*p;d=-e.z;gl_Position=projectionMatrix*e;}', fragmentShader: `
    varying vec3 w;varying float d;uniform sampler2D t;uniform vec2 res;uniform float time;
    void main(){vec2 u=gl_FragCoord.xy/res;float a=sin(w.x*4.+sin(w.z*2.+time*.7)*1.6+time)+sin(w.z*7.-time*1.3+w.x*2.);float k=min(1.,6./d);
      vec2 n=vec2(a*.0035,sin(w.z*9.+time*1.6+w.x)*.0025)*k;vec3 c=vec3(0.);for(int i=0;i<5;i++)c+=texture2D(t,u+n*(1.+float(i)*.35)+vec2(0.,(float(i)-2.)*.0022)).rgb;c/=5.;
      vec3 base=vec3(.055,.018,.035);vec2 g=abs(fract(w.xz/vec2(2.5))-.5);float line=smoothstep(.492,.498,max(g.x,g.y))*.05;
      float inlay=w.z<0.?smoothstep(.05,.03,abs(abs(w.x)-4.2)):0.;c=base+line*vec3(.9,.6,.35)+c*.58+inlay*vec3(.55,.36,.15)*k;
      gl_FragColor=vec4(mix(c,vec3(.078,.02,.05),smoothstep(26.,58.,d)*.7),1.);}`});
  const floor = new T.Mesh(new T.PlaneGeometry(40, 90), water); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -28); scene.add(floor);

  // The walk
  const side = (s, z) => ({p: [-s * 2.5, 2.9, z + 1.9], l: [s * 5, 3.35, z], s});
  const stops = [{p: [0, 2.7, 13], l: [0, 3.2, 0], s: 0}, {p: [0, 2.6, 2.2], l: [0, 2.9, -20], s: 0}, side(-1, -14), side(1, -20), {p: [0, 2.6, -21.5], l: [0, 2.9, -44], s: 0}, side(-1, -36), side(1, -42), side(-1, -48), {p: [0, 2.8, -51.5], l: [0, 3.5, END], s: 0, end: 1}];
  const last = stops.length - 1, notes = [...room.querySelectorAll('[data-stop]')], intro = room.querySelector('.intro-door');
  const V = (a, b, k) => new T.Vector3(...a).lerp(new T.Vector3(...b), k), ease = x => x * x * (3 - 2 * x);
  let W = 1, H = 1, now = 0, goal = 0, tall = false, time = 0;
  const read = () => { goal = Math.max(0, Math.min(1, (scrollY - room.offsetTop) / Math.max(1, room.offsetHeight - innerHeight))) * last; };
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; tall = W / H < .85; cam.fov = tall ? 70 : 45; cam.aspect = W / H; gl.setSize(W, H, false); const b = gl.getDrawingBufferSize(new T.Vector2()); water.uniforms.res.value.copy(b); mirror.setSize(Math.ceil(b.x / 2), Math.ceil(b.y / 2)); dirty = true; };
  const pose = () => {
    const i = Math.min(last - 1, Math.floor(now)), k = ease(Math.max(0, Math.min(1, (now - i - .16) / .68))), a = stops[i], b = stops[i + 1];
    cam.position.copy(V(a.p, b.p, k)); cam.lookAt(V(a.l, b.l, k));
    const s = a.s + (b.s - a.s) * k, still = Math.abs(a.s) + (Math.abs(b.s) - Math.abs(a.s)) * k, e = (a.end || 0) + ((b.end || 0) - (a.end || 0)) * k;
    cam.setViewOffset(W, H, tall ? 0 : -s * W * .19, tall ? H * .14 * Math.max(still, e) : H * .13 * e, W, H);
    const open = ease(Math.max(0, Math.min(1, (now - .12) / .62))); doors.forEach(([h, q]) => h.rotation.y = q * -open * 1.75);
    for (const o of words) { const d = cam.position.z - o.position.z; o.visible = d > .5 && d < 17; o.material.opacity = T.MathUtils.smoothstep(d, 2.5, 7) * (1 - T.MathUtils.smoothstep(d, 12.5, 16)); }
    intro.style.opacity = Math.max(0, 1 - now * 3.2); intro.style.visibility = now > .32 ? 'hidden' : 'visible';
    for (const n of notes) { const o = Math.max(0, Math.min(1, 2.4 - Math.abs(now - n.dataset.stop) * 6)); n.style.opacity = o; n.style.visibility = o ? 'visible' : 'hidden'; }
    room.classList.toggle('inside', now > .4);
  };
  const draw = () => { water.uniforms.time.value = time; floor.visible = false; world.scale.y = -1; world.updateMatrixWorld(); gl.setRenderTarget(mirror); gl.render(scene, cam); gl.setRenderTarget(null); world.scale.y = 1; floor.visible = true; gl.render(scene, cam); };
  let live = false, seen = true, then = 0, slow = 0;
  const frame = t => {
    if (!seen || document.hidden) { live = false; return; }
    const dt = Math.min(.25, (t - then) / 1000); then = t; read();
    // Weaker devices: soften the picture a step whenever frames keep arriving late
    slow = dt > .03 && dt < .2 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && sharp > .8) { slow = 0; sharp = Math.max(.8, sharp * .75); gl.setPixelRatio(sharp); size(); }
    const moved = Math.abs(goal - now) > .0005; now = calm.matches ? goal : now + (goal - now) * (1 - Math.exp(-dt * 5)); if (!calm.matches) time += dt;
    if (moved || dirty || !calm.matches) { dirty = false; pose(); draw(); } requestAnimationFrame(frame);
  };
  const run = () => { if (!live) { live = true; then = performance.now(); requestAnimationFrame(frame); } };
  const go = i => scrollTo({top: room.offsetTop + i / last * (room.offsetHeight - innerHeight), behavior: calm.matches ? 'auto' : 'smooth'});
  document.getElementById('enter').addEventListener('click', () => go(1));
  document.getElementById('next').addEventListener('click', () => { const i = Math.floor(goal + .55) + 1; i > last ? document.getElementById('titles').scrollIntoView() : go(i); });
  const fit = new ResizeObserver(size); fit.observe(canvas);
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); }); watch.observe(room);
  document.addEventListener('visibilitychange', run);
  room.classList.add('ready'); size(); read(); now = goal; pose(); draw(); run();
};
try { start(); } catch (e) { room.classList.remove('ready'); console.warn('3D gallery unavailable, showing the simple page instead', e); }
}
