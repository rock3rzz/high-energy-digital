import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import LOGO from './dots.json';
import { Sound } from './sound.js';
import { makeLogoGrid } from './logofield.js';
import { mountDotArt } from './dotart.js';
import { initFoot, initInline } from './foot.js';
import { startPlain } from './plain.js';
import { WEB3FORMS_KEY } from './formkey.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (p, a, b) => clamp((p - a) / (b - a));
const sm = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

const mobile = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowCore = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const N = mobile ? (lowCore ? 7000 : 10000) : (lowCore ? 16000 : 24000);

const GATE = 0.42;
const RING_Z = -50;
const CAM_GATE = RING_Z + 8.2;
const LOGO_STOP = 0.2;

const DARK = [
  [0.0, 0.1, 'The best firms are rarely the loudest. We make sure the right people still find you.'],
  [0.12, 0.3, 'Your buyers are on all of these. So is our work.', 'cap']
];
const LIGHT = [
  [0.565, 0.662, 'Selected work for security firms, technology teams and creators', 'top']
];
const QUOTES = [
  { q: 'Results started off slow, but once they started coming through, we couldn’t stop the traffic to our site and socials! Highly recommended. Get in touch and start winning!', n: 'David Lee', c: 'The Safer Internet Project' },
  { q: 'High Energy Digital took my social media profiles from zero to hero with a really solid plan of attack. Highly recommended!', n: 'Rosa Maria Aguado', c: 'Beal and Harlow' },
  { q: 'These guys are really great to work with. Extremely professional and helpful when I asked them questions. Don’t look anywhere else for your digital marketing needs!', n: 'Aaron Loeb', c: 'NoBlueberry Label' }
];

const canvas = $('#gl');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) {}
if (renderer) start(); else startPlain();

async function start() {
  let DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x0a0308, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 260);
  const R = Math.random;
  const LOGO_N = LOGO.length;

  const amb = new Float32Array(N * 4), wall = new Float32Array(N * 4), burst = new Float32Array(N * 4);
  const ring = new Float32Array(N * 4), tun = new Float32Array(N * 4), meta = new Float32Array(N * 4), hs = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const o = i * 4;
    amb[o] = (R() - 0.5) * 16; amb[o + 1] = (R() - 0.5) * 10; amb[o + 2] = 8 - R() * 64; amb[o + 3] = 0.012 + R() * 0.02;
    const th = R() * Math.PI * 2, ph = Math.acos(2 * R() - 1);
    burst[o] = Math.sin(ph) * Math.cos(th); burst[o + 1] = Math.sin(ph) * Math.sin(th); burst[o + 2] = Math.cos(ph); burst[o + 3] = 0.5 + R() * 2;
    meta[o + 1] = R();
  }

  const pts = []; for (let i = 0; i < 400; i++) pts.push(0, 0, -200, 0);
  const WN = 0;

  const RAD = [0.45, 0.56, 0.67, 0.78, 0.88, 1.0];
  const ringIdx = (x, y) => { const r = Math.hypot(x, y); let b = 0, d = 9; RAD.forEach((v, i) => { const dd = Math.abs(v - r); if (dd < d) { d = dd; b = i; } }); return b; };
  const hx = (x) => (x - 61.45) / 35, hy = (y) => -(y - 37.45) / 35;
  const HR = [[56.124, 31.398, 57.594, 40.617], [65.344, 31.398, 66.812, 40.617], [57.594, 35.273, 65.344, 36.742]];
  const hPts = [];
  HR.forEach(([x0, y0, x1, y1]) => { for (let y = y0; y <= y1; y += 0.19) for (let x = x0; x <= x1; x += 0.19) hPts.push(hx(x + (R() - .5) * .06), hy(y + (R() - .5) * .06)); });
  const HN = hPts.length / 2;

  for (let i = 0; i < N; i++) {
    const o = i * 4;
    for (let c = 0; c < 4; c++) wall[o + c] = amb[o + c];
    if (i < LOGO_N) {
      const [x, y, r] = LOGO[i]; const b = ringIdx(x, y);
      ring[o] = x; ring[o + 1] = y; ring[o + 2] = 0; ring[o + 3] = Math.max(r * 2, 0.006);
      meta[o] = 0; meta[o + 2] = b; meta[o + 3] = clamp((Math.hypot(x, y) - 0.4) / 0.62);
    } else if (i < LOGO_N + HN) {
      const k = (i - LOGO_N) * 2; ring[o] = hPts[k]; ring[o + 1] = hPts[k + 1]; ring[o + 2] = 0.02; ring[o + 3] = 0.0075;
      meta[o] = 1; meta[o + 2] = -1;
      const a = R() * Math.PI * 2, rr = 0.25 + R() * 0.9;
      hs[o] = Math.cos(a) * rr; hs[o + 1] = Math.sin(a) * rr; hs[o + 2] = (R() - .5) * 1.2;
    } else {
      const a = R() * Math.PI * 2, rr = 1.06 + Math.pow(R(), 1.8) * 2.6;
      ring[o] = Math.cos(a) * rr; ring[o + 1] = Math.sin(a) * rr; ring[o + 2] = (R() - .5) * 0.6 * rr; ring[o + 3] = 0.004 + R() * 0.006;
      meta[o] = 2; meta[o + 2] = rr; meta[o + 3] = a;
    }
    const r6 = Math.floor(R() * 6), ang = R() * Math.PI * 2, tr = 1.2 + RAD[r6] * 1.6 + (R() - .5) * 0.05;
    tun[o] = Math.cos(ang) * tr; tun[o + 1] = Math.sin(ang) * tr; tun[o + 2] = RING_Z - 2 - Math.floor(R() * 26) * 2.2; tun[o + 3] = 0.01 + RAD[r6] * 0.03;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  [['aAmb', amb], ['aWall', wall], ['aBurst', burst], ['aRing', ring], ['aTun', tun], ['aMeta', meta], ['aHs', hs]].forEach(([n, a]) => geo.setAttribute(n, new THREE.BufferAttribute(a, 4)));

  const U = {
    uTime: { value: 0 }, uWall: { value: 0 }, uBurst: { value: 0 }, uRing: { value: 0 }, uTun: { value: 0 },
    uHeat: { value: 0 }, uDial: { value: 0 }, uSpin: { value: 0 }, uOpen: { value: 0 }, uScale: { value: 1.7 }, uPix: { value: 600 },
    uRingZ: { value: RING_Z }, uFlash: { value: 0 }, uWallA: { value: 1 }, uDim: { value: 1 }, uHDim: { value: 1 }, uFree: { value: 0 }, uCamY: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec4 aAmb,aWall,aBurst,aRing,aTun,aMeta,aHs;
      uniform float uTime,uWall,uBurst,uRing,uTun,uHeat,uDial,uSpin,uOpen,uScale,uPix,uRingZ,uFlash,uWallA,uDim,uHDim,uFree,uCamY;
      varying vec3 vCol; varying float vA; varying float vSoft;
      float st(float u,float r,float s){ return smoothstep(0.,1.,clamp(u*(1.+s)-r*s,0.,1.)); }
      vec3 rotA(vec3 v,vec3 k,float a){ return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a)); }
      vec3 hash3(float n){ return fract(sin(vec3(n,n+1.7,n+3.1))*vec3(43758.5453,22578.1459,19642.3490)); }
      void main(){
        float kind=aMeta.x, rnd=aMeta.y;
        vec3 drift=(hash3(rnd*91.)-.5)*.35*vec3(sin(uTime*.21+rnd*20.),cos(uTime*.17+rnd*13.),sin(uTime*.13+rnd*7.));
        vec3 p=aAmb.xyz+drift; p.y=uCamY+mod(p.y-uCamY+5.,10.)-5.; float s=aAmb.w; float a=.3; vec3 col=vec3(.55,.28,.5);

        float ew=st(uWall,rnd,.6), eb=st(uBurst,fract(rnd*3.7),.7);
        vec3 pw=aWall.xyz+aBurst.xyz*aBurst.w*eb*eb+vec3(0.,0.,-eb*3.);
        p=mix(p,pw,ew); s=mix(s,mix(aWall.w,aWall.w*.45,eb),ew);
        a=mix(a,mix(.68*uWallA,.14,eb),ew);
        col=mix(col,mix(vec3(.95,.78,.9),vec3(.85,.35,.75),eb),ew);

        float er=st(uRing,kind<.5?rnd*.5:(kind<1.5?.3+rnd*.5:rnd),.8);
        if(kind>1.5) er*=1.-smoothstep(0.,1.,clamp(uFree*1.4-rnd*.4,0.,1.));
        vec3 pr=aRing.xyz; float sr=aRing.w; vec3 cr;
        if(kind<.5){
          float idx=aMeta.z; float dir=mod(idx,2.)<.5?1.:-1.;
          float u=1.-uDial; float uu=u*u*(3.-2.*u);
          vec2 home=pr.xy;
          float ang=uu*(.35+idx*.16)*6.2832*dir+uSpin*dir*(.3+idx*.1)*uDial+sin(uTime*.4+idx)*.015;
          float c=cos(ang),sn=sin(ang); pr.xy=mat2(c,-sn,sn,c)*pr.xy;
          float oa=idx*2.27+.6;
          pr.xy=pr.xy*(1.+(idx-2.5)*.035*uu)+vec2(cos(oa),sin(oa))*(.05+idx*.03)*uu;
          pr.z=(idx-2.5)*(.03+uHeat*.08);
          float f=fract(.25-atan(home.y,home.x)/6.2832);
          float sweep=uDial*1.12-idx*.02;
          float lit=1.-smoothstep(sweep-.05,sweep,f);
          lit=max(lit,step(.999,uDial));
          cr=mix(vec3(.93,.78,.9),vec3(.86,.24,.75),aMeta.w);
          cr=mix(cr*.55,mix(cr,vec3(1.,.9,.97),.25),lit);
          sr*=(1.+uHeat*.2)*mix(.85,1.08,lit);
          a=mix(a,uDim*mix(.42,1.,lit),er);
        } else if(kind<1.5){
          cr=vec3(1.); a=mix(a,(.4+.55*uDial)*uHDim,er);
          pr=mix(pr+aHs.xyz,pr,smoothstep(0.,1.,uDial));
          vec2 d=normalize(pr.xy+vec2(1e-4)); pr.xy+=d*uOpen*(1.2+rnd*1.6); pr.z+=uOpen*(1.5+rnd*2.);
        } else {
          float rr=aMeta.z, an=aMeta.w-uTime*.03/rr-uSpin*.4/rr;
          float pull=uHeat*uHeat*fract(rnd*7.+uTime*(.25+rnd*.5));
          pr.xy=vec2(cos(an),sin(an))*mix(rr,1.02,pull); pr.z*=1.-pull;
          cr=mix(vec3(.75,.3,.68),vec3(1.,.85,.97),pull);
          sr*=1.+pull*1.5; a=mix(a,.55+pull*.45,er);
        }
        pr*=uScale; pr.z+=uRingZ;
        p=mix(p,pr,er); s=mix(s,sr*uScale,er); col=mix(col,cr,er);

        float et=st(uTun,rnd,.5)*step(1.5,kind);
        p=mix(p,aTun.xyz*vec3(uScale/1.7,uScale/1.7,1.),et); s=mix(s,aTun.w,et); col=mix(col,vec3(.9,.45,.82),et); a=mix(a,.8,et);

        col=mix(col,vec3(1.,.93,.98),uHeat*.5*er*(kind<1.5?1.:.3));
        col+=uFlash*.6;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float dist=-mv.z;
        gl_PointSize=clamp(s*uPix/max(dist,.05),1.,64.);
        vA=a*smoothstep(.5,2.2,dist)*(gl_PointSize<1.5?gl_PointSize/1.5:1.)*mix(1.,1.-.85*smoothstep(5.,8.5,dist),ew*(1.-er));
        vSoft=clamp(1.6/gl_PointSize,.02,.5);
        vCol=col;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA; varying float vSoft;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        float m=1.-smoothstep(1.-vSoft*2.,1.,d);
        if(m<.01) discard;
        gl_FragColor=vec4(vCol*m*vA,1.);
      }`
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.55, 0.12);
  composer.addPass(bloom);
  const FIN = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uHalf: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uFlash: { value: 0 }, uCell: { value: 16 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime,uHalf,uFlash,uCell; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        vec2 uv=vUv; vec2 c=uv-.5;
        float ca=.0016*(1.+uFlash*4.);
        vec3 col=vec3(texture2D(tDiffuse,uv+c*ca).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-c*ca).b);
        col+=vec3(.045,.012,.035)*(1.-length(c)*1.2);
        col*=mix(.45,1.,smoothstep(.95,.25,length(c*vec2(uRes.x/uRes.y,1.)*.85)));
        col+=uFlash*vec3(1.,.85,.97)*.9;
        vec2 px=uv*uRes; vec2 cell=floor(px/uCell); vec2 f=fract(px/uCell)-.5;
        float order=length((cell*uCell+uCell*.5)/uRes-.5)*.9+n2(cell*.35)*.45;
        float r=clamp(uHalf*2.1-order,0.,1.);
        float dotm=uHalf>=1.?1.:smoothstep(r*.72,r*.72-.06,length(f));
        vec3 paper=vec3(.965,.925,.945)-length(c)*.08;
        col=mix(col,paper,dotm);
        col+=(h(px+fract(uTime)*91.)-.5)*.05*(1.-dotm*.6);
        gl_FragColor=vec4(col,1.);
      }`
  });
  composer.addPass(FIN);

  let W = 1, H = 1, finalD = 9, finalY = 0.9;
  const LF = await makeLogoGrid();
  scene.add(LF.pts);
  let lastVW = 0;
  function resize() {
    W = innerWidth; H = innerHeight;
    if (!document.body.classList.contains('free') || W !== lastVW) document.documentElement.style.setProperty('--vh', (H / 100) + 'px');
    lastVW = W;
    renderer.setSize(W, H, false); composer.setSize(W, H);
    bloom.resolution.set(W * DPR * 0.5, H * DPR * 0.5);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(20)) * 5.5, halfW = halfH * camera.aspect;
    U.uScale.value = Math.min(1.7, halfW * 0.86, halfH * 0.86);
    U.uPix.value = (H * DPR) / (2 * Math.tan(THREE.MathUtils.degToRad(20)));
    LF.U.uPix.value = U.uPix.value;
    {
      const hw = halfW * (5 / 5.5), hh = halfH * (5 / 5.5);
      const portrait = W < 760 || W / H < 0.9;
      const cols = portrait ? 2 : 5, rows = portrait ? 5 : 2;
      const cell = Math.min((hw * 1.84) / cols, (hh * (portrait ? 1.08 : 1.05)) / rows);
      LF.U.uCols.value = cols; LF.U.uRows.value = rows; LF.U.uCell.value = cell; LF.U.uSize.value = cell * 0.72;
    }
    FIN.uniforms.uRes.value.set(W * DPR, H * DPR);
    FIN.uniforms.uCell.value = Math.round((mobile ? 13 : 17) * DPR);
    {
      const t20 = Math.tan(THREE.MathUtils.degToRad(20));
      const want = Math.min(0.2 * H, 0.3 * W);
      finalD = (U.uScale.value * (H / 2)) / (t20 * want);
      finalY = 0.13 * H * (2 * t20 * finalD) / H;
    }
  }

  const story = $('#story');
  const mkLine = ([a, b, text, pos], cls) => {
    const el = document.createElement('p'); el.className = `line ${cls}${pos ? ' ' + pos : ''}`;
    el.innerHTML = text.split(' ').map((w) => `<span class="wd">${w}</span>`).join(' ');
    story.appendChild(el);
    return { el, a, b, words: [...el.children] };
  };
  const lines = [...DARK.map((l) => mkLine(l, 'dk')), ...LIGHT.map((l) => mkLine(l, 'lt'))];

  const devWrap = $('#devices');
  const TSIP = ['tsip-first-client', 'tsip-hackathon-call', 'tsip-voice-clone', 'tsip-30-days', 'tsip-red-flags', 'tsip-esc', 'tsip-ai-consulting', 'tsip-ctf-arclight', 'tsip-support-fatigue', 'tsip-merch-1', 'tsip-curveballs', 'tsip-job-titles', 'tsip-ebook', 'tsip-pill', 'tsip-get-hired', 'tsip-new-changes', 'tsip-take-control', 'tsip-month-one', 'tsip-ship-it', 'tsip-37-million', 'tsip-freelance', 'tsip-merch-2', 'tsip-outreach-message', 'tsip-training-paths', 'tsip-jobs', 'tsip-hackathon-winners', 'tsip-red-flags-2', 'tsip-support-3-things', 'tsip-interview', 'tsip-inbox'];
  const OTHER = ['ta-tuxedo', 'st-123456', 'video-phone', 'securitribe-saas', 'ta-knight', 'st-compliance-debt', 'video-password', 'st-password123', 'techarmour-cover', 'st-leadership', 'video-fake-dive', 'securitribe-supplier', 'video-horse', 'st-audit-ready'];
  const ALL = [];
  TSIP.forEach((n, i) => { ALL.push(n); OTHER.forEach((m, k) => { if (Math.floor((k + 0.5) * TSIP.length / OTHER.length) === i) ALL.push(m); }); });
  const BASE = ALL.slice(); const REP = mobile ? 2 : 3;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let r = 1; r < REP; r++) {
    const pool = BASE.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const recent = ALL.slice(-12);
    pool.sort((a, b) => (recent.includes(a) ? 1 : 0) - (recent.includes(b) ? 1 : 0));
    ALL.push(...pool);
  }
  const altFor = (n) => (n.startsWith('tsip') ? 'Social post for The Safer Internet Project' : n.startsWith('ta-') || n.startsWith('techarmour') ? 'Video and content for TechArmour' : n.startsWith('st-') || n.startsWith('securitribe') ? 'Campaign post for Securitribe' : 'Short-form video still');
  let wallLoaded = false;
  const loadWall = () => { if (wallLoaded) return; wallLoaded = true; devWrap.querySelectorAll('img[data-src]').forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); }); };
  devWrap.innerHTML = `<div class="wall">${ALL.map((n, i) => `<figure class="tile" style="--i:${i}"><img data-src="./work/${n}.webp" alt="${altFor(n)}" decoding="async" width="520" height="650"></figure>`).join('')}</div>`;
  const wallEl = devWrap.firstElementChild, tiles = [...wallEl.children];
  let ws = 1;
  const fitWall = () => { ws = 1; };
  wallEl.querySelectorAll('img').forEach((im) => im.addEventListener('load', fitWall));
  const qWrap = $('#quotes');
  const STARS = `<div class="stars" role="img" aria-label="Rated 5 out of 5">${'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.5l6.1-.7z"/></svg>'.repeat(5)}</div>`;
  qWrap.innerHTML = QUOTES.map((c) => `<figure class="quote">${STARS}<blockquote>${c.q}</blockquote><figcaption>${c.n}<span>${c.c}</span></figcaption></figure>`).join('');
  const pullEl = document.createElement('figure'); pullEl.className = 'pull'; pullEl.setAttribute('aria-hidden', 'true');
  pullEl.innerHTML = `<p class="pq">“…once they started coming through, we couldn’t stop the <span class="nw">traffic <span class="im im-graph"><canvas></canvas></span></span> to our site and <span class="nw">socials <span class="im im-fan"><img src="./work/tsip-30-days.webp" alt=""><img src="./work/tsip-hackathon-call.webp" alt=""><img src="./work/tsip-red-flags.webp" alt=""></span>”</span></p><figcaption>${STARS}<span>David Lee, The Safer Internet Project</span></figcaption>`;
  document.body.appendChild(pullEl);
  const pullIms = [...pullEl.querySelectorAll('.im')], graphCv = pullEl.querySelector('.im-graph canvas');
  function drawGraph(tm) {
    const r = graphCv.getBoundingClientRect(); if (r.width < 2) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (graphCv.width !== w || graphCv.height !== h) { graphCv.width = w; graphCv.height = h; }
    const g = graphCv.getContext('2d'); g.clearRect(0, 0, w, h);
    const cols = 11, rows = 6, sx = w / cols, sy = h / rows, rad = Math.min(sx, sy) * 0.3;
    const cyc = (tm % 6) / 6;
    for (let c = 0; c < cols; c++) {
      const grow = cyc > 0.86 ? 1 - (cyc - 0.86) / 0.14 * 0.85 : Math.min(1, Math.max(0, cyc * 2.6 - c / cols * 0.9));
      const hgt = Math.round((0.12 + Math.pow((c + 1) / cols, 2.1) * 0.88) * rows * grow);
      for (let k = 0; k < rows; k++) {
        const on = k < hgt, top = k === hgt - 1;
        g.fillStyle = on ? (top ? '#ff4fcf' : 'rgba(215,61,191,.85)') : 'rgba(42,15,37,.07)';
        g.beginPath(); g.arc((c + 0.5) * sx, h - (k + 0.5) * sy, on && top ? rad * 1.25 : rad, 0, 7); g.fill();
      }
    }
  }

  const quoteEls = [...qWrap.children];
  resize(); addEventListener('resize', () => { resize(); fitWall(); });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (Math.abs(innerHeight - H) > 1 || innerWidth !== W) { resize(); fitWall(); } });

  let clock = 0;
  function drawLine(L, p) {
    const n = L.words.length; let mx = 0;
    L.words.forEach((w, i) => {
      const k = n > 1 ? i / (n - 1) : 0;
      const intro = L.a === 0 ? sm(clamp((clock - 0.4 - k * 0.7) / 0.8)) : 1;
      const inn = L.a === 0 ? 1 : sm(lin(p, L.a + k * 0.012, L.a + k * 0.012 + 0.03));
      const out = sm(lin(p, L.b - 0.025, L.b));
      const v = inn * intro * (1 - out);
      if (v > mx) mx = v;
      w.style.opacity = v.toFixed(3);
      w.style.transform = `translate3d(0,${((1 - inn * intro) * 14).toFixed(1)}px,0)`;
      w.style.filter = v > 0.99 ? 'none' : `blur(${((1 - v) * 6).toFixed(1)}px)`;
    });
    return mx;
  }

  let wallDrift = 0, lastRaw = 0;
  const isFF = /firefox/i.test(navigator.userAgent);
  if (isFF) document.body.classList.add('ff');
  function drawDevices(p) {
    const ein = sm(lin(p, 0.565, 0.615)), mid = sm(lin(p, 0.615, 0.675)), eout = sm(lin(p, 0.68, 0.725));
    const vis = Math.min(1, ein * 1.4) * (1 - sm(lin(p, 0.695, 0.725)));
    devWrap.style.visibility = vis > 0.001 ? 'visible' : 'hidden';
    if (vis <= 0.001) wallDrift = 0;
    devWrap.style.pointerEvents = ein > 0.98 && eout < 0.02 ? 'auto' : 'none';
    devWrap.style.setProperty('--mt', (21 - mid * 11).toFixed(2) + '%');
    if (vis <= 0.001) return;
    if (vis > 0.001) wallDrift = Math.min(wallDrift + lastRaw * (mobile ? 16 : 22), H * 2.2); 
    const pan = mix(H * 0.42, 0, ein) - mid * H * 0.55 - eout * H * 0.7 - wallDrift;
    const px = mouseS.x * -W * 0.025, py = mouseS.y * H * 0.02;
    wallEl.style.transform = `translate(-50%,-50%) translate3d(${px.toFixed(1)}px,${(pan + py).toFixed(1)}px,0) rotateX(${isFF ? 0 : (mix(30, 14, ein) - mid * 4).toFixed(2)}deg) rotateZ(${mix(-4, -2, ein).toFixed(2)}deg) ${isFF ? `scale(${mix(0.82, 1, ein).toFixed(3)})` : `translate3d(0,0,${mix(-420, 0, ein).toFixed(1)}px)`}`;
    wallEl.style.opacity = vis.toFixed(3);
    const n = tiles.length;
    tiles.forEach((el, i) => {
      const k = ((i * 7) % n) / n;
      const e = sm(clamp((ein - k * 0.4) / 0.6));
      el.style.opacity = e.toFixed(3);
      el.style.transform = isFF ? `translateY(${((1 - e) * 60).toFixed(1)}px)` : `translate3d(0,${((1 - e) * 60).toFixed(1)}px,${((1 - e) * -260).toFixed(1)}px)`;
    });
  }
  function drawQuotes(p) {
    const t = lin(p, 0.705, 0.86);
    qWrap.style.visibility = t > 0 && t < 1 ? 'visible' : 'hidden';
    const leave = sm(lin(t, 0.52, 0.95));
    pullEl.style.visibility = t > 0 && t < 1 ? 'visible' : 'hidden';
    if (t > 0 && t < 1) {
      const pe = sm(lin(t, 0.0, 0.14)), po = 1 - sm(lin(t, 0.55, 0.85));
      pullEl.style.opacity = (pe * po).toFixed(3);
      pullEl.style.transform = `translate3d(-50%,${((1 - pe) * 40 - leave * H * 0.38).toFixed(1)}px,0)`;
      pullEl.style.filter = pe > 0.99 ? 'none' : `blur(${((1 - pe) * 10).toFixed(1)}px)`;
      pullIms.forEach((el, i) => { const o = sm(lin(t, 0.08 + i * 0.05, 0.2 + i * 0.05)); el.style.setProperty('--o', o.toFixed(3)); });
      drawGraph(clock);
    }
    quoteEls.forEach((el, i) => {
      const enter = sm(lin(t, 0.03 + i * 0.06, 0.22 + i * 0.06));
      el.style.opacity = (enter * (1 - sm(lin(t, 0.62 + i * 0.04, 0.9 + i * 0.03)))).toFixed(3);
      el.style.transform = `translate3d(0,${((1 - enter) * 70 - leave * H * (0.42 + i * 0.05)).toFixed(1)}px,0)`;
      el.style.filter = enter > 0.99 ? 'none' : `blur(${((1 - enter) * 8).toFixed(1)}px)`;
    });
  }
  let target = 0, prog = 0, locked = false, dial = 0, holding = false, autoTo = null, lockAt = 0, throwing = false, free = false;
  const atGate = () => !locked && prog > GATE - 0.03;
  const STOPS = [0.05, LOGO_STOP, GATE, 0.615, 0.675, 0.765, 0.975];
  const END = 0.975;
  let lastStep = 0, lastDir = 0, lastWheel = 0, lastMag = 0, lastSign = 0, acc = 0, needGap = false, holdUntil = 0;
  function step(dir) {
    const now = performance.now();
    if (autoTo !== null) {
      if (dir < 0) { autoTo = null; throwing = false; }
      else { if (!throwing && now - lockAt < 1800) lockAt = now - 1800; return false; }
    }
    if (dir === lastDir && now - lastStep < 650) return false;
    const lim = locked ? 1 : GATE;
    const next = dir > 0 ? STOPS.find((v) => v > target + 1e-4 && v <= lim) : [...STOPS].reverse().find((v) => v < target - 1e-4);
    if (next === undefined) return false;
    target = next; lastStep = now; lastDir = dir; kick();
    try { snd.swish(); } catch (e) {}
    return true;
  }
  const atEnd = () => prog > 0.955 && target >= END && autoTo === null;
  const sy = { cur: 0, to: 0, moving: false, mine: false };
  addEventListener('scroll', () => { if (!sy.mine) { sy.cur = sy.to = scrollY; sy.moving = false; } sy.mine = false; }, { passive: true });
  function setFree(v) {
    if (free === v) return;
    free = v; document.body.classList.toggle('free', v);
    loadWall();
    if (!v) { scrollTo(0, 0); sy.cur = sy.to = 0; sy.moving = false; needGap = true; acc = 0; holdUntil = performance.now() + 900; }
  }
  const coarse = matchMedia('(pointer: coarse)').matches;
  function glideTo(y) {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const to = clamp(y, 0, max);
    if (coarse) { sy.moving = false; sy.cur = sy.to = to; sy.mine = false; scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' }); return; }
    sy.cur = scrollY; sy.to = to; sy.moving = true; sy.stall = 0;
  }
  function intent(delta, now) {
    const gap = now - lastWheel; lastWheel = now;
    const mag = Math.abs(delta);
    const sg = Math.sign(delta);
    const fresh = gap > 170 || (mag > lastMag * 1.8 && mag > 24) || sg !== lastSign;
    lastMag = mag; lastSign = sg;
    if (now < holdUntil) { acc = 0; return 0; }
    if (needGap) { if (gap > 170) needGap = false; else return 0; }
    if (fresh) acc = 0;
    acc += delta;
    if (Math.abs(acc) < 36) return 0;
    const dir = Math.sign(acc);
    if (!fresh && dir === lastDir && now - lastStep < 1300) return 0;
    acc = 0;
    return dir;
  }
  addEventListener('wheel', (e) => {
    const now = performance.now();
    const d = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? H : 1);
    if (free) {
      if (e.target.closest && e.target.closest('textarea') && e.target.closest('textarea').scrollHeight > e.target.closest('textarea').clientHeight) return;
      e.preventDefault();
      const gap = now - lastWheel; lastWheel = now;
      if (sy.cur <= 1 && sy.to <= 1 && d < 0) { if (gap > 170 || !sy.moving) setFree(false); return; }
      sy.to = clamp(sy.to + d, 0, Math.max(0, document.documentElement.scrollHeight - innerHeight));
      sy.moving = true;
      return;
    }
    e.preventDefault();
    const dir = intent(d, now);
    if (!dir) return;
    if (dir > 0 && atEnd()) { setFree(true); glideTo(H * 0.85); return; }
    step(dir);
  }, { passive: false });

  let tStartY = null, tLastY = null, tMoved = false;
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (free) { sy.moving = false; sy.cur = sy.to = scrollY; }
    if (e.target.closest && e.target.closest('a,button,input,textarea,label,select,.menu-panel')) { tStartY = null; return; }
    tStartY = tLastY = t.clientY; tMoved = false;
    if (!free && !e.target.closest('.dock,.hud,.below,.menu-panel') && !locked && target >= GATE - 1e-4) holding = true;
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (tStartY === null) return;
    const y = e.touches[0].clientY;
    if (free) {
      if (scrollY <= 1 && y - tStartY > 70) { setFree(false); tStartY = null; }
      return;
    }
    if (e.cancelable) e.preventDefault();
    if (holding && Math.abs(y - tStartY) > 18) holding = false;
    if (holding) return;
    const dy = tLastY - y;
    if (!tMoved && Math.abs(dy) > 44) {
      tMoved = true; tLastY = y;
      const dir = Math.sign(dy);
      if (dir > 0 && atEnd()) { setFree(true); glideTo(H * 0.85); } else step(dir);
    }
  }, { passive: false });
  const tEnd = () => { tStartY = null; holding = false; };
  addEventListener('touchend', tEnd); addEventListener('touchcancel', tEnd);

  const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
  let pStartY = null, pLastY = null;
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' && !free && !(e.target.closest && e.target.closest('a,button,input,textarea,label,select,.menu-panel,.dock,.hud'))) { pStartY = pLastY = e.clientY; if (tStartY === null) tMoved = false; if (!locked && target >= GATE - 1e-4) holding = true; }
  });
  addEventListener('pointermove', (e) => {
    if (pStartY === null || e.pointerType === 'mouse' || free) return;
    if (holding && Math.abs(e.clientY - pStartY) > 18) holding = false;
    if (holding || tMoved) return;
    const dy = pLastY - e.clientY;
    if (Math.abs(dy) > 44) { tMoved = true; const dir = Math.sign(dy); if (dir > 0 && atEnd()) { setFree(true); glideTo(H * 0.85); } else step(dir); }
  });
  const pEnd = (e) => { if (e.pointerType !== 'mouse') { pStartY = null; holding = false; } };
  addEventListener('pointerup', pEnd); addEventListener('pointercancel', pEnd);
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || free) return; if (e.target.closest('.dock,.hud,.below,.menu-panel')) return; if (!locked && target >= GATE - 1e-4) holding = true; });
  addEventListener('pointermove', (e) => { mouse.set(e.clientX / W * 2 - 1, -(e.clientY / H * 2 - 1)); });
  const up = (e) => { if (e.pointerType !== 'touch') holding = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea,select,button,a')) { if (e.key !== 'Escape') return; }
    if (e.key === 'Escape') { closeMenu(); return; }
    if (free) {
      if (['ArrowUp', 'PageUp', 'Home'].includes(e.key) && scrollY <= 1) { e.preventDefault(); setFree(false); }
      return;
    }
    if (['ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); if (atEnd()) setFree(true); else { lastStep = 0; step(1); } }
    if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); lastStep = 0; step(-1); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!locked && target >= GATE - 1e-4) holding = true; else { lastStep = 0; step(1); } }
  });
  addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') holding = false; });
  const skipEl = $('#skip');
  function toEnd() { if (free) return; locked = true; try { snd.power(); } catch (e) {} dial = 1; lockAt = performance.now() - 5000; throwing = true; autoTo = END; target = Math.max(target, prog); kick(); }
  function jumpEnd() { locked = true; try { snd.power(); } catch (e) {} dial = 1; lockAt = performance.now() - 5000; autoTo = null; throwing = false; target = prog = END; }
  skipEl.addEventListener('click', () => (document.body.classList.contains('at-end') ? replay() : toEnd()));
  let seenReset = -1e9; let seen = false; try { seen = localStorage.getItem('hed-film-seen') === '1'; } catch (e) {}
  function replay() { try { localStorage.removeItem('hed-film-seen'); } catch (e) {} seenReset = performance.now(); setFree(false); locked = false; dial = 0; target = prog = 0; autoTo = null; throwing = false; needGap = false; }

  const menuBtn = $('#menubtn'), menuEl = $('#menu');
  function openMenu() { menuEl.hidden = false; requestAnimationFrame(() => document.body.classList.add('menu-open')); menuBtn.setAttribute('aria-expanded', 'true'); }
  function closeMenu() { document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!document.body.classList.contains('menu-open')) menuEl.hidden = true; }, 350); }
  menuBtn.addEventListener('click', () => { const open = document.body.classList.contains('menu-open'); try { snd.play('menu', 0.3, open ? 0.85 : 1); } catch (e) {} open ? closeMenu() : openMenu(); });
  function goSection(id) {
    closeMenu();
    if (id === 'top') { setFree(false); jumpEnd(); return; }
    if (id === 'replay') { replay(); return; }
    if (!free) { jumpEnd(); setFree(true); }
    const el = document.getElementById(id);
    if (el) requestAnimationFrame(() => glideTo(el.getBoundingClientRect().top + scrollY - 60));
  }
  document.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goSection(a.dataset.go); }));
  document.querySelectorAll('canvas.art').forEach(mountDotArt);
  initFoot(() => glideTo(0)); initInline();
  const form = $('#enquiry'), fstatus = $('#fstatus');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('botcheck')) return;
    const name = (fd.get('name') || '').trim(), email = (fd.get('email') || '').trim(), msg = (fd.get('message') || '').trim();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const bad = [];
    if (!name) bad.push(form.elements.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push(form.elements.email);
    if (!msg) bad.push(form.elements.message);
    if (bad.length) { bad.forEach((el) => el.setAttribute('aria-invalid', 'true')); bad[0].focus(); fstatus.textContent = 'Add your name, a valid email and a short message so we can reply.'; return; }
    const needs = fd.getAll('need').join(', ') || 'Not specified';
    const company = (fd.get('company') || '').trim();
    const body = `Name: ${name}\nEmail: ${email}\nCompany: ${company || '-'}\nNeeds: ${needs}\n\n${msg}`;
    if (!WEB3FORMS_KEY) {
      location.href = `mailto:clientservices@highenergydigital.com?subject=${encodeURIComponent('New enquiry from ' + name)}&body=${encodeURIComponent(body)}`;
      fstatus.textContent = 'Your email app should open with the enquiry filled in. Hit send there and we’ll reply the same day.';
      return;
    }
    const btn = form.querySelector('.send'); btn.disabled = true; fstatus.textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'New enquiry from ' + name, from_name: 'highenergydigital.com', name, email, company, needs, engagement: fd.get('engagement') || 'Not specified', message: msg }) });
      const j = await r.json();
      if (!j.success) throw new Error();
      form.reset(); snd.play('sent', 0.45); fstatus.textContent = 'Sent. We’ll reply the same day.';
    } catch (err) { fstatus.textContent = 'That didn’t go through. Email clientservices@highenergydigital.com and we’ll reply the same day.'; }
    btn.disabled = false;
  });
  const hintEl = $('#hint'); let hintV = 0; function kick() {}
  const fineP = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const UI = 'a, button, summary, label, .svc article, .tile';
  let hovEl = null, hovAt = 0;
  if (fineP) document.addEventListener('pointerover', (e) => { const el = e.target.closest(UI); if (!el || el === hovEl) return; hovEl = el; const t = performance.now(); if (t - hovAt < 70) return; hovAt = t; snd.play('hover', 0.12, 0.95 + Math.random() * 0.1); });
  document.addEventListener('pointerdown', (e) => { const el = e.target.closest('a, button, summary, label'); if (!el || el.closest('#menubtn, #beginSnd, #beginQuiet, #snd, #hint')) return; snd.play('click', 0.25); });
  const beginEl = $('#begin'); let begun = false, beginV = 0;
  const begin = (withSound) => {
    if (begun) return; begun = true;
    if (withSound && !snd.on) { const on = snd.toggle(locked || free); if (on) snd.play('activate', 0.5); $('#sndlabel').textContent = on ? 'Sound on' : 'Sound off'; $('#snd').setAttribute('aria-pressed', on); }
    if (target < 0.05) target = 0.05;
    lastStep = 0; step(1);
  };
  $('#beginSnd').addEventListener('click', () => begin(true));
  const bwave = $('#beginwave'); let bHover = false;
  try { if (localStorage.getItem('hed-film-seen')) $('#beginNote').remove(); } catch (e) {}
  $('#beginSnd').addEventListener('pointerenter', () => { bHover = true; });
  $('#beginSnd').addEventListener('pointerleave', () => { bHover = false; });
  $('#beginSnd').addEventListener('focus', () => { bHover = true; });
  $('#beginSnd').addEventListener('blur', () => { bHover = false; });
  $('#beginQuiet').addEventListener('click', () => begin(false));
  if (mobile) $('#hintt').textContent = 'Swipe up';
  hintEl.addEventListener('click', () => { lastStep = 0; if (atEnd()) { setFree(true); glideTo(H * 0.85); } else if (!(atGate() && !locked)) step(1); });

  const snd = new Sound();
  const wave = $('#sndwave');
  $('#snd').addEventListener('click', () => { const on = snd.toggle(locked || free); if (on) snd.play('activate', 0.5); $('#sndlabel').textContent = on ? 'Sound on' : 'Sound off'; $('#snd').setAttribute('aria-pressed', on); });

  const hEl = $('#hmark'), gate = $('#gate'), finalEl = $('#final'), titleEl = $('#ftitle'), subEl = $('#fsub'), dimEl = $('#dim');
  $('#glabel').textContent = 'Hold to power it up';
  $('#gsub').textContent = mobile ? 'Press and hold the screen' : 'Press and hold anywhere';

  let last = performance.now(), flash = 0, lastTick = 0, prevP = 0;
  let ftAvg = 16, slowFor = 0, qLevel = 0, skip = 0;
  function govern(raw) {
    ftAvg += (raw * 1000 - ftAvg) * 0.05;
    if (clock < 2.5) return;
    slowFor = ftAvg > 24 ? slowFor + raw : Math.max(0, slowFor - raw * 0.5);
    if (slowFor > 1.6 && qLevel < 2) {
      qLevel++; slowFor = 0;
      if (qLevel === 1) DPR = Math.max(1, DPR * 0.8);
      if (qLevel === 2) DPR = 1;
      if (qLevel === 3) bloom.enabled = false;
      renderer.setPixelRatio(DPR); resize();
    }
  }
  function frame(now) {
    const raw = Math.min((now - last) / 1000, 0.25), dt = Math.min(raw, 0.05); last = now; clock += dt; lastRaw = dt;
    if (locked && autoTo !== null && (throwing || now - lockAt > 1800)) { target = Math.min(autoTo, target + raw * (throwing ? 0.42 : 0.075)); if (target >= autoTo) { autoTo = null; throwing = false; } }
    const endLeg = !throwing && Math.min(prog, target) > 0.755 && Math.max(prog, target) > 0.8;
    if (endLeg) {
      const d = (target - prog) * (1 - Math.exp(-raw * 0.9)), cap = (prog > 0.79 && prog < 0.87 ? 0.028 : 0.045) * raw;
      prog += Math.max(-cap, Math.min(cap, d));
    } else {
      let d = (target - prog) * (1 - Math.exp(-raw * (throwing ? 3.2 : 1.15)));
      if (!throwing && prog > 0.485 && prog < 0.59) { const cap = 0.04 * raw; d = Math.max(-cap, Math.min(cap, d)); }
      prog += d;
    }
    const p = prog;
    mouseS.lerp(mouse, 1 - Math.exp(-raw * 3));

    if (!locked) {
      dial = holding && atGate() ? Math.min(1, dial + raw / 1.6) : (window.__hedFreeze ? dial : Math.max(0, dial - raw * 0.8));
      const tk = Math.floor(dial * 24);
      if (tk !== lastTick) { if (tk > lastTick) snd.tick(1 + dial * 0.6); lastTick = tk; }
      if (dial >= 1) { locked = true; holding = false; flash = 1; snd.hit(); autoTo = 0.615; lockAt = now; target = Math.max(target, GATE + 0.0005); }
    }
    flash = Math.max(0, flash - raw * 1.2);
    snd.heat(snd.on && holding ? dial * 0.7 : 0);

    const held = locked ? clamp((now - lockAt) / 1800) : 0;
    const back = sm(lin(p, 0.825, 0.83));
    const fin = sm(lin(p, 0.85, 0.9));
    const cyc = (clock % 1.7) / 1.7;
    const hb = Math.exp(-Math.pow((cyc - 0.08) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((cyc - 0.27) / 0.06, 2));
    const heat = locked
      ? (p < 0.44 ? 0.3 + 0.25 * hb * (1 - held * 0.3) : 0.35 * (1 - sm(lin(p, 0.44, 0.5)))) + back * (0.05 + 0.18 * hb)
      : dial * 0.6;

    U.uTime.value = clock;
    U.uWall.value = 0; U.uBurst.value = 0; U.uWallA.value = 1;
    U.uRing.value = lin(p, 0.33, 0.405);
    U.uDial.value = locked ? 1 : dial;
    U.uHeat.value = heat;
    U.uSpin.value += dt * (0.05 + heat * 0.6);
    U.uOpen.value = back > 0 ? 0 : sm(lin(p, 0.445, 0.49));
    U.uTun.value = back > 0 ? 1 - back : lin(p, 0.425, 0.48);
    U.uFlash.value = flash * 0.4;
    U.uDim.value = 1 - fin * 0.15;
    const crisp = U.uRing.value >= 1 && p < 0.44 ? sm(clamp(((locked ? 1 : dial) - 0.82) / 0.18)) : (p > 0.83 ? sm(lin(p, 0.86, 0.93)) : 0);
    U.uHDim.value = 1 - crisp;
    FIN.uniforms.uFlash.value = flash * flash * 0.45;
    FIN.uniforms.uTime.value = clock;
    const half = p < 0.79 ? sm(lin(p, 0.495, 0.58)) : 1 - sm(lin(p, 0.80, 0.865));
    FIN.uniforms.uHalf.value = half;
    bloom.strength = (0.5 + heat * 0.55 + flash * 0.6) * (1 - fin * 0.45) + back * hb * 0.22;
    document.body.classList.toggle('light', half > 0.55);

    let z;
    if (p <= GATE + 0.001) z = mix(9, CAM_GATE, sm(lin(p, 0.05, 0.41)));
    else if (p < 0.827) z = mix(CAM_GATE, -110, Math.pow(lin(p, 0.44, 0.54), 1.8));
    else z = RING_Z + mix(13, finalD, sm(lin(p, 0.83, 1)));
    const par = reduce ? 0 : (p < 0.44 || p > 0.827 ? 0.22 : 0.1);
    const shake = flash * 0.04;
    const yo = p > 0.827 ? -finalY * sm(lin(p, 0.83, 0.95)) : -0.5 * sm(lin(p, 0.28, 0.41)) * (1 - sm(lin(p, 0.44, 0.5)));
    const fy = free ? Math.max(0, scrollY) : 0;
    const wpp = 2 * Math.tan(THREE.MathUtils.degToRad(20)) * Math.max(1, z - RING_Z) / H;
    const cy = yo - fy * wpp;
    camera.position.set(mouseS.x * par + (R() - .5) * shake, cy + mouseS.y * par * 0.7 + (R() - .5) * shake, z);
    camera.lookAt(mouseS.x * par * 0.3, cy + mouseS.y * par * 0.2, z - 10);
    U.uCamY.value = cy;
    U.uFree.value = sm(clamp(fy / (H * 0.9)));
    finalEl.style.transform = fy > 0 ? `translate3d(0,${(-fy).toFixed(1)}px,0)` : '';
    camera.rotation.z = Math.sin(clock * 0.3) * 0.01 + (p > 0.44 && p < 0.54 ? Math.sin(lin(p, 0.44, 0.54) * Math.PI) * 0.22 : 0);
    if (p > prevP) {
      const cross = (v) => prevP < v && p >= v;
      if (!throwing) {
        if (cross(0.13)) snd.play('sparkle', 0.3);
        if (cross(0.445)) snd.play('tunnel', 0.5);
        if (cross(0.56)) snd.play('wall', 0.35);
        if (cross(0.71)) snd.play('reviews', 0.35);
      }
      if (cross(0.86)) snd.play('end', 0.6);
    }
    prevP = p;

    if (crisp > 0.001) {
      camera.updateMatrixWorld();
      const sc = U.uScale.value, zz = RING_Z + 0.02 * sc;
      const v0 = new THREE.Vector3(hx(56.124) * sc, hy(31.398) * sc, zz).project(camera);
      const v1 = new THREE.Vector3(hx(66.812) * sc, hy(40.617) * sc, zz).project(camera);
      const x0 = (v0.x + 1) / 2 * W, y0 = (1 - v0.y) / 2 * H, x1 = (v1.x + 1) / 2 * W, y1 = (1 - v1.y) / 2 * H;
      hEl.style.display = 'block';
      hEl.style.transform = `translate3d(${x0.toFixed(2)}px,${y0.toFixed(2)}px,0)`;
      hEl.style.width = `${(x1 - x0).toFixed(2)}px`; hEl.style.height = `${(y1 - y0).toFixed(2)}px`;
      hEl.style.opacity = crisp.toFixed(3);
    } else hEl.style.display = 'none';
    LF.U.uForm.value = lin(p, 0.07, 0.2);
    LF.U.uOut.value = lin(p, 0.215, 0.34);
    LF.U.uTime.value = clock;
    LF.pts.visible = p > 0.06 && p < 0.36;
    LF.pts.position.copy(camera.position); LF.pts.quaternion.copy(camera.quaternion);
    LF.pts.translateZ(-5); LF.pts.translateY(mobile ? 0.42 : 0.18);
    let dim = 0;
    lines.forEach((L) => { const v = drawLine(L, p); if (L.el.classList.contains('dk') && !L.el.classList.contains('cap')) dim = Math.max(dim, v); });
    dimEl.style.opacity = (dim * 0.3).toFixed(3);
    drawDevices(p);
    drawQuotes(p);
    const gv = locked ? 0 : sm(lin(p, GATE - 0.025, GATE - 0.003));
    gate.style.opacity = gv.toFixed(3);
    gate.style.setProperty('--d', dial.toFixed(3));
    finalEl.style.opacity = fin > 0.001 ? 1 : 0;
    {
      if (!begun && (free || prog > 0.1 || target > 0.1 || locked)) begun = true;
      const bvis = !begun && prog < 0.07 && target < 0.07;
      beginV += ((bvis ? 1 : 0) - beginV) * (1 - Math.exp(-raw * (bvis ? 2.5 : 9)));
      if (beginV > 0.01) { const r = lines[0].el.getBoundingClientRect(); beginEl.style.top = Math.round(r.bottom + (mobile ? 28 : 34)) + 'px'; }
      beginEl.style.opacity = beginV.toFixed(3);
      beginEl.style.visibility = beginV > 0.01 ? 'visible' : 'hidden';
      beginEl.style.pointerEvents = beginV > 0.4 ? 'auto' : 'none';
      const settled = begun && !free && autoTo === null && Math.abs(target - prog) < 0.004 && now - lastStep > 1300 && !(atGate() && !locked);
      hintV += ((settled ? 1 : 0) - hintV) * (1 - Math.exp(-raw * (settled ? 2 : 8)));
      if (prog > 0.9 && hintV > 0.01) { const fs = document.querySelector('.final .fsub'); if (fs && fs.getBoundingClientRect().bottom > hintEl.getBoundingClientRect().top - 10) hintV = 0; }
      hintEl.style.opacity = (hintV * 0.85).toFixed(3);
      hintEl.style.pointerEvents = hintV > 0.3 ? 'auto' : 'none';
    }
    titleEl.style.opacity = fin.toFixed(3);
    titleEl.style.transform = `translateY(${((1 - fin) * H * 0.22).toFixed(1)}px)`;
    const g = hb * fin;
    titleEl.style.filter = `blur(${((1 - fin) * 14).toFixed(1)}px) drop-shadow(0 0 ${(6 + g * 10).toFixed(1)}px rgba(255,220,244,${(0.4 + g * 0.3).toFixed(2)})) drop-shadow(0 0 ${(24 + g * 24).toFixed(1)}px rgba(215,61,191,${(0.35 + g * 0.3).toFixed(2)}))`;
    subEl.style.opacity = sm(lin(p, 0.92, 0.97)).toFixed(3);
    const endNow = p > 0.9 && autoTo === null;
    if (endNow !== document.body.classList.contains('at-end')) document.body.classList.toggle('at-end', endNow);
    skipEl.style.opacity = p > 0.84 && !endNow ? '0' : '';
    skipEl.style.pointerEvents = p > 0.84 && !endNow ? 'none' : '';
    if (p > 0.95 && now - seenReset > 4000) { try { localStorage.setItem('hed-film-seen', '1'); } catch (e) {} }
    const amp = snd.on ? 2.2 + dial * 4 : 0.6;
    let d = 'M0 8'; for (let x = 0; x <= 40; x += 2) d += ` L${x} ${(8 + Math.sin(x * 0.5 + clock * 3) * amp).toFixed(2)}`;
    wave.setAttribute('d', d);
    if (beginV > 0.01) { const ba = bHover ? 3 : 1.4; let d2 = 'M0 8'; for (let x = 0; x <= 40; x += 2) d2 += ` L${x} ${(8 + Math.sin(x * 0.5 + clock * 3) * ba).toFixed(2)}`; bwave.setAttribute('d', d2); }

    if (free && sy.moving) {
      if (Math.abs(scrollY - sy.cur) > 3) { if (++sy.stall > 4) { sy.cur = sy.to = scrollY; sy.moving = false; } } else sy.stall = 0;
    }
    if (free && sy.moving) {
      sy.cur += (sy.to - sy.cur) * (1 - Math.exp(-raw * (reduce ? 30 : 9)));
      if (Math.abs(sy.to - sy.cur) < 0.5) { sy.cur = sy.to; sy.moving = false; }
      sy.mine = true; scrollTo(0, sy.cur);
    }
    if (p > 0.25) loadWall();
    { const nf = free && scrollY > document.documentElement.scrollHeight - H * 1.7; if (nf !== document.body.classList.contains('near-foot')) document.body.classList.toggle('near-foot', nf); }
    govern(raw);
    const deepFree = free && scrollY > H * 1.4;
    if (!window.__hedNoRender && (!deepFree || (skip++ & 1) === 0)) composer.render();
    requestAnimationFrame(frame);
  }
  if (location.hash === '#t') window.__hed = { go(v) { if (v > GATE) { locked = true; dial = 1; lockAt = performance.now() - 5000; } target = prog = v; }, hold(v) { holding = v; }, dial(v) { dial = v; }, get s() { return { prog, target, free, locked, autoTo, scrollY }; } };
  const deep = location.hash && location.hash !== '#t' ? document.getElementById(location.hash.slice(1)) : null;
  if (deep && deep.closest('#below')) { jumpEnd(); setFree(true); setTimeout(() => { scrollTo(0, deep.getBoundingClientRect().top + scrollY - 60); sy.cur = sy.to = scrollY; }, 60); }
  else if (seen && location.hash !== '#t') toEnd();
  requestAnimationFrame(frame);
}
