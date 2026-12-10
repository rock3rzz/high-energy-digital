import * as THREE from 'three';

export const LOGOS = ['website', 'shopify', 'google', 'maps', 'gbp', 'gmail', 'linkedin', 'instagram', 'x', 'youtube'];
const GRID = 44;

function sample(img) {
  const c = document.createElement('canvas'); c.width = c.height = GRID;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, GRID, GRID);
  const d = x.getImageData(0, 0, GRID, GRID).data, out = [];
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const o = (j * GRID + i) * 4, a = d[o + 3] / 255;
    if (a < 0.25) continue;
    let r = d[o] / 255, g = d[o + 1] / 255, b = d[o + 2] / 255;
    const lum = 0.3 * r + 0.59 * g + 0.11 * b, sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (lum > 0.86 && sat < 0.12) continue;
    if (lum < 0.16) { r = 0.93; g = 0.86; b = 0.91; }
    const mx = Math.max(r, g, b, 1e-3), mn = Math.min(r, g, b);
    if (mx - mn > 0.08) { const k = 1.25; const avg = (r + g + b) / 3; r = Math.min(1, avg + (r - avg) * k); g = Math.min(1, avg + (g - avg) * k); b = Math.min(1, avg + (b - avg) * k); }
    out.push([(i - GRID / 2 + 0.5) / GRID, -(j - GRID / 2 + 0.5) / GRID, a, r, g, b]);
  }
  return out;
}

export async function makeLogoGrid() {
  const imgs = await Promise.all(LOGOS.map((f) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `./logos/${f}.png`; })));
  const sets = imgs.map((im) => (im ? sample(im) : []));
  const total = sets.reduce((s, a) => s + a.length, 0);
  const pos = new Float32Array(total * 4), col = new Float32Array(total * 3), sc = new Float32Array(total * 4), slot = new Float32Array(total);
  let n = 0;
  sets.forEach((S, k) => S.forEach((s) => {
    pos[n * 4] = s[0]; pos[n * 4 + 1] = s[1]; pos[n * 4 + 2] = 0; pos[n * 4 + 3] = s[2];
    col[n * 3] = s[3]; col[n * 3 + 1] = s[4]; col[n * 3 + 2] = s[5];
    const th = Math.random() * Math.PI * 2, r = 2 + Math.random() * 5;
    sc[n * 4] = Math.cos(th) * r; sc[n * 4 + 1] = Math.sin(th) * r * 0.6; sc[n * 4 + 2] = -3 - Math.random() * 8; sc[n * 4 + 3] = Math.random();
    slot[n] = k; n++;
  }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
  geo.setAttribute('aPos', new THREE.BufferAttribute(pos, 4));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSc', new THREE.BufferAttribute(sc, 4));
  geo.setAttribute('aSlot', new THREE.BufferAttribute(slot, 1));
  const U = {
    uForm: { value: 0 }, uOut: { value: 0 }, uTime: { value: 0 }, uPix: { value: 600 },
    uCell: { value: 1 }, uSize: { value: 0.8 }, uCols: { value: 5 }, uRows: { value: 2 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec4 aPos,aSc; attribute vec3 aCol; attribute float aSlot;
      uniform float uForm,uOut,uTime,uPix,uCell,uSize,uCols,uRows;
      varying vec3 vC; varying float vA; varying float vSoft; varying float vW;
      void main(){
        float col=mod(aSlot,uCols), row=floor(aSlot/uCols);
        float lastRow=floor(9./uCols); float inRow=row<lastRow?uCols:(10.-lastRow*uCols);
        vec2 c=vec2((col-(inRow-1.)*.5)*uCell,((uRows-1.)*.5-row)*uCell);
        float stg=aSlot/10.*.3+aSc.w*.3;
        float f=smoothstep(0.,1.,clamp((uForm-stg)/.4,0.,1.)); f=f*f*(3.-2.*f);
        float o=smoothstep(0.,1.,clamp((uOut-stg*.5)/.7,0.,1.));
        vec3 tgt=vec3(c+aPos.xy*uSize,0.);
        vec3 p=mix(aSc.xyz,tgt,f);
        p=mix(p,vec3(aSc.xy*.35,aSc.z*1.5-4.),o);
        p.z+=sin(uTime*1.1+aSc.w*30.)*.01;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_PointSize=max(uSize/44.*.92*(.5+.5*aPos.w)*uPix/-mv.z*2.8,1.);
        float wave=.5+.5*sin(uTime*1.6-(c.x+aPos.x*uSize)*2.2+aPos.y*3.);
        vW=wave;
        vA=f*(1.-o);
        vC=aCol;
        vSoft=clamp(1.4*2.8/gl_PointSize,.02,.5);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vA; varying float vSoft; varying float vW;
      void main(){
        float d=length(gl_PointCoord-.5)*2.*2.8;
        float core=1.-smoothstep(1.-vSoft*2.,1.,d);
        float halo=exp(-d*d*.9)*(.035+.025*vW);
        float a=core*(.82+.18*vW)+halo;
        if(a<.004) discard;
        vec3 c=vC*a+vec3(1.)*core*.04*vW;
        gl_FragColor=vec4(c*vA,1.);
      }`
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { pts, U };
}
