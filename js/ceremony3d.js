import * as THREE from './three.module.min.js';

const UI = window.CeremonyUI;
let seed = 11;
const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
const pick = (arr) => arr[Math.floor(rnd(0, arr.length))];

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const glowTex = canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,240,200,.75)'); r.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});

async function loadLogo() {
  const img = new Image();
  img.src = 'brand/symbol.svg';
  await img.decode();
  return img;
}

export async function start(host) {
  await Promise.all([document.fonts.load('400 64px "EB Garamond"'), document.fonts.load('italic 400 40px "EB Garamond"'), document.fonts.load('900 40px Lato')]).catch(() => {});
  const logo = await loadLogo();
  const mobile = matchMedia('(max-width: 899px)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);

  // environment: a soft studio of cream, gold and forest for the metals and sauces to reflect
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envTex = canvasTex(512, 256, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#fff9ec'); l.addColorStop(.45, '#f2cf7a'); l.addColorStop(.6, '#18534b'); l.addColorStop(1, '#0a2b28');
    g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(60, 30, 120, 50); g.fillRect(330, 40, 90, 40);
  });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envScene.background = envTex;
  scene.environment = pmrem.fromScene(envScene, .02).texture;

  const G = -1.5;
  const spitX = mobile ? -1.85 : -2.35, pitaX = mobile ? 1.0 : 1.25;
  const world = new THREE.Group();
  scene.add(world);

  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x0d3633, .9));
  const key = new THREE.DirectionalLight(0xffe2a8, 2.4); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x13b8b3, 1.6); rim.position.set(4, 3, -5); scene.add(rim);
  const fire = new THREE.PointLight(0xff9a3c, 14, 7, 1.6); fire.position.set(spitX - .2, .4, -.8); world.add(fire);

  // ---------- the halo: the real LightBody logo, turning behind the kebab ----------
  const logoTex = canvasTex(1024, 1024, (g, w) => { g.filter = 'drop-shadow(0 0 18px rgba(242,207,122,.9))'; g.drawImage(logo, 40, 40, w - 80, w - 80); });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  halo.position.set(pitaX, .75, -2.2); world.add(halo);
  const halo2 = halo.clone(); halo2.material = halo.material.clone(); halo2.material.opacity = .12; halo2.scale.setScalar(1.7); halo2.position.z = -2.6; world.add(halo2);
  const backGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xf2cf7a, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  backGlow.scale.set(7, 5, 1); backGlow.position.set(pitaX, .2, -1.8); world.add(backGlow);

  // ---------- the plinth ----------
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.35, .16, 72), new THREE.MeshStandardMaterial({ color: 0x0f3f3b, roughness: .35, metalness: .2 }));
  plinth.position.set(pitaX, G - .08, 0); world.add(plinth);
  const plinthRim = new THREE.Mesh(new THREE.TorusGeometry(2.26, .025, 8, 96), new THREE.MeshStandardMaterial({ color: 0xd9a72e, metalness: 1, roughness: .25 }));
  plinthRim.rotation.x = Math.PI / 2; plinthRim.position.set(pitaX, G, 0); world.add(plinthRim);

  // ---------- the spit ----------
  const meatTex = canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#7a3a17'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += rnd(6, 16)) {
      g.fillStyle = pick(['#5e270b', '#8e4519', '#a95a26', '#c4743a', '#6b2f10', '#d08a4c']);
      g.globalAlpha = rnd(.2, .6); g.fillRect(0, y + rnd(-3, 3), w, rnd(3, 10));
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(30,10,2,${rnd(.15, .5)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 8), rnd(20, 90)); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,200,140,${rnd(.08, .3)})`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(1, 4), 0, 7); g.fill(); }
  });
  meatTex.wrapS = THREE.RepeatWrapping; meatTex.repeat.set(2, 1);
  const prof = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, y = G + .15 + t * 3.55;
    const r = i === 0 ? .05 : i === 24 ? .05 : (.5 + .45 * Math.pow(t, .8)) * (1 - Math.pow(Math.max(0, t - .92) / .08, 2) * .8) + rnd(-.025, .025);
    prof.push(new THREE.Vector2(Math.max(.05, r), y));
  }
  const spitGeo = new THREE.LatheGeometry(prof, 72);
  const pos = spitGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i), a = Math.atan2(z, x);
    const k = 1 + .035 * Math.sin(a * 7 + y * 5) + .02 * Math.sin(a * 17 - y * 11);
    pos.setX(i, x * k); pos.setZ(i, z * k);
  }
  spitGeo.computeVertexNormals();
  const spit = new THREE.Mesh(spitGeo, new THREE.MeshStandardMaterial({ map: meatTex, bumpMap: meatTex, bumpScale: 1.2, roughness: .5, emissive: 0x3a1200, emissiveIntensity: .35 }));
  spit.position.x = spitX; world.add(spit);
  const metal = new THREE.MeshStandardMaterial({ color: 0xe8e2d0, metalness: 1, roughness: .22 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a72e, metalness: 1, roughness: .28 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, 4.4, 16), metal); rod.position.set(spitX, G + 2.1, 0); world.add(rod);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.75, .85, .12, 48), gold); base.position.set(spitX, G + .06, 0); world.add(base);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), gold); cap.position.set(spitX, G + 4.3, 0); world.add(cap);

  const heatTex = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#2a1206'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const y = 30 + i * 80, l = g.createLinearGradient(0, y, 0, y + 50);
      l.addColorStop(0, '#ffcf6a'); l.addColorStop(.5, '#ff6a1f'); l.addColorStop(1, '#ffcf6a');
      g.fillStyle = l; g.fillRect(24, y, w - 48, 50);
    }
  });
  const heater = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.4), new THREE.MeshBasicMaterial({ map: heatTex, toneMapped: false }));
  heater.position.set(spitX, G + 2.0, -1.25); world.add(heater);
  const heatGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff8a2a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  heatGlow.scale.set(4.2, 5.4, 1); heatGlow.position.set(spitX, G + 2, -1.0); world.add(heatGlow);

  const knife = new THREE.Group();
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0); bladeShape.lineTo(1.25, .09); bladeShape.lineTo(1.25, -.09); bladeShape.quadraticCurveTo(.4, -.12, 0, 0);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: .015, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 }), metal);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .55, 6, 12), gold); handle.rotation.z = Math.PI / 2; handle.position.x = 1.55;
  knife.add(blade, handle); knife.rotation.y = -.5;
  world.add(knife);

  // ---------- the pita ----------
  const breadTex = canvasTex(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#f6d08e'); bg.addColorStop(1, '#d99a4c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rnd(0, w), y = rnd(0, h), r = rnd(10, 40), rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(140,72,20,${rnd(.25, .55)})`); rg.addColorStop(1, 'rgba(140,72,20,0)');
      g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,250,235,${rnd(.2, .6)})`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
  });
  const bread = new THREE.MeshStandardMaterial({ map: breadTex, bumpMap: breadTex, bumpScale: 1.5, roughness: .85, side: THREE.DoubleSide });
  const kebab = new THREE.Group();
  kebab.position.set(pitaX, G + .72, 0);
  world.add(kebab);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bread);
  bowl.scale.set(1.78, .72, 1);
  const backWall = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 24, Math.PI, Math.PI, 0, Math.PI / 2), bread);
  backWall.scale.set(1.78, 1.3, 1); backWall.rotation.x = -.12;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 14, 96, Math.PI), bread);
  lip.rotation.x = Math.PI / 2; lip.scale.set(1.78, 1, 1);
  kebab.add(bowl, backWall, lip);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: .45, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.71; kebab.add(shadow);

  const inPita = (yMin, yMax, sx = 1.35, sz = .62) => {
    const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1));
    return new THREE.Vector3(Math.cos(a) * r * sx, rnd(yMin, yMax), Math.sin(a) * r * sz);
  };
  const fill = new THREE.Group(); kebab.add(fill);
  const items = [];
  const add = (mesh, p, rot) => { mesh.position.copy(p); mesh.userData.rest = p.clone(); mesh.userData.rot = rot; mesh.rotation.set(rot.x, rot.y, rot.z); mesh.scale.setScalar(0); fill.add(mesh); items.push(mesh); return mesh; };

  const meatMats = ['#ffffff', '#f0d0b0', '#e0b48c', '#ffe4c8'].map((c) => new THREE.MeshStandardMaterial({ map: meatTex, color: c, roughness: .5, side: THREE.DoubleSide, emissive: 0x2a0c00, emissiveIntensity: .25 }));
  const shaveGeo = new THREE.PlaneGeometry(.42, .17, 12, 3);
  const sp = shaveGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), a = (x / .42) * 2.4, R = .16;
    sp.setXYZ(i, Math.sin(a) * R, y + .02 * Math.sin(x * 40), (1 - Math.cos(a)) * R + .015 * Math.sin(y * 50));
  }
  shaveGeo.computeVertexNormals();
  const shavings = [];
  for (let i = 0; i < (mobile ? 40 : 56); i++) shavings.push(add(new THREE.Mesh(shaveGeo, pick(meatMats)), inPita(-.35, .18), new THREE.Euler(rnd(-1.5, 1.5), rnd(0, 6), rnd(-1, 1))));

  const lettuceGeo = new THREE.PlaneGeometry(.75, .5, 12, 8);
  const lp = lettuceGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i); lp.setZ(i, .06 * Math.sin(x * 22) * (Math.abs(y) * 3 + .3) + .25 * x * x); }
  lettuceGeo.computeVertexNormals();
  const lettuceMats = ['#5fbf3a', '#8fd14f', '#4aa52e'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, side: THREE.DoubleSide }));
  const lettuce = [];
  for (let i = 0; i < 14; i++) {
    const p = inPita(.12, .4, 1.4, .55); p.z = Math.min(p.z, .05) - .1;
    lettuce.push(add(new THREE.Mesh(lettuceGeo, pick(lettuceMats)), p, new THREE.Euler(rnd(-1.2, -.5), rnd(-.6, .6), rnd(-.5, .5))));
  }

  const tomCap = canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#d8281f'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill();
    g.fillStyle = '#f2523e'; g.beginPath(); g.arc(w / 2, w / 2, w * .42, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + .4;
      g.fillStyle = '#ff8a6a'; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 52, w / 2 + Math.sin(a) * 52, 34, 22, a, 0, 7); g.fill();
      g.fillStyle = '#f7d77a';
      for (let s = 0; s < 5; s++) { g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * (40 + s * 6), w / 2 + Math.sin(a) * (40 + s * 6) + rnd(-8, 8), 5, 8, a, 0, 7); g.fill(); }
    }
    g.fillStyle = '#ffb19a'; g.beginPath(); g.arc(w / 2, w / 2, 16, 0, 7); g.fill();
  });
  const tomSide = new THREE.MeshStandardMaterial({ color: 0xc81f17, roughness: .3 });
  const tomFace = new THREE.MeshStandardMaterial({ map: tomCap, roughness: .25 });
  const tomGeo = new THREE.CylinderGeometry(.24, .24, .06, 32);
  const tomato = [];
  for (let i = 0; i < 7; i++) tomato.push(add(new THREE.Mesh(tomGeo, [tomSide, tomFace, tomFace]), inPita(.28, .4, 1.2, .45), new THREE.Euler(rnd(-.4, .4) + .35, rnd(0, 6), rnd(-.3, .3))));

  const cabMats = ['#8e2a7a', '#b0337f', '#6d2066'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: .45 }));
  const cabGeo = new THREE.CapsuleGeometry(.016, .3, 3, 6);
  const cabbage = [];
  for (let i = 0; i < 34; i++) cabbage.push(add(new THREE.Mesh(cabGeo, pick(cabMats)), inPita(.36, .48), new THREE.Euler(Math.PI / 2 + rnd(-.5, .5), rnd(0, 6), rnd(-.8, .8))));

  const onionMat = new THREE.MeshPhysicalMaterial({ color: 0xf6e2f2, roughness: .25, clearcoat: .6, transparent: true, opacity: .92 });
  const onionGeo = new THREE.TorusGeometry(.13, .026, 10, 32);
  const onion = [];
  for (let i = 0; i < 12; i++) onion.push(add(new THREE.Mesh(onionGeo, onionMat), inPita(.42, .52, 1.25, .5), new THREE.Euler(Math.PI / 2 + rnd(-.4, .4), 0, rnd(-.4, .4))));

  const sauce = (pts, r, mat) => {
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, r, 10, false);
    geo.setDrawRange(0, 0);
    const m = new THREE.Mesh(geo, mat); fill.add(m); return m;
  };
  const garlicPts = [], hotPts = [];
  for (let i = 0; i <= 12; i++) {
    const x = -1.3 + i * (2.6 / 12);
    garlicPts.push(new THREE.Vector3(x, .6 + rnd(-.02, .04), (i % 2 ? .38 : -.32) * (1 - Math.abs(x) / 2.2)));
  }
  for (let i = 0; i <= 40; i++) { const x = -1.25 + i * (2.5 / 40); hotPts.push(new THREE.Vector3(x, .66, Math.sin(i * .9) * .28 * (1 - Math.abs(x) / 2))); }
  const garlic = sauce(garlicPts, .058, new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: .2, clearcoat: 1, clearcoatRoughness: .1 }));
  const hot = sauce(hotPts, .034, new THREE.MeshPhysicalMaterial({ color: 0xc92a1c, roughness: .25, clearcoat: 1 }));

  const chiliMat = new THREE.MeshStandardMaterial({ color: 0xc4160f, roughness: .5, emissive: 0x400000 });
  const chiliGeo = new THREE.BoxGeometry(.045, .015, .03);
  const chili = [];
  for (let i = 0; i < 60; i++) chili.push(add(new THREE.Mesh(chiliGeo, chiliMat), inPita(.62, .72, 1.3, .5), new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6))));

  // ---------- the wrapper, in LightBody paper ----------
  const wrapTex = canvasTex(2048, 640, (g, w, h) => {
    g.fillStyle = '#fff9ec';
    g.beginPath(); g.moveTo(0, h);
    const teeth = 48;
    for (let i = 0; i <= teeth; i++) g.lineTo((i / teeth) * w, i % 2 ? 0 : 46);
    g.lineTo(w, h); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(199,180,140,${rnd(.04, .12)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(6, 18)); }
    g.fillStyle = '#d9a72e'; g.fillRect(0, h - 70, w, 6); g.fillRect(0, 96, w, 3);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(logo, w / 2 - 95, 150, 190, 190);
    g.fillStyle = '#123e3a'; g.textAlign = 'center';
    g.font = '400 112px "EB Garamond", Georgia, serif';
    g.letterSpacing = '18px';
    g.fillText('LIGHTBODY LOVE', w / 2, 470);
    g.letterSpacing = '0px';
    g.fillStyle = '#b8861a'; g.font = 'italic 400 66px "EB Garamond", Georgia, serif';
    g.fillText('the divine kebab', w / 2, 548);
  });
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.15, 96, 1, true, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({ map: wrapTex, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .9 }));
  wrap.scale.set(1.84, 1, 1.02); wrap.position.y = -.42;
  kebab.add(wrap);

  // ---------- stamp, steam, particles, flash ----------
  const stampTex = canvasTex(512, 512, (g, w) => {
    g.translate(w / 2, w / 2);
    g.fillStyle = 'rgba(13,54,51,.6)'; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.fill();
    g.strokeStyle = '#f2cf7a'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 228, 0, 7); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke();
    g.drawImage(logo, -60, -170, 120, 120);
    g.fillStyle = '#f2cf7a'; g.textAlign = 'center';
    g.font = '900 72px Lato, Arial, sans-serif'; g.fillText('KEBAB', 0, 30);
    g.font = '900 44px Lato, Arial, sans-serif'; g.fillText('ACTIVATED ✓', 0, 100);
  });
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: stampTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  stamp.position.set(pitaX + (mobile ? 1.1 : 1.7), 1.9, .9); world.add(stamp);

  const smokeTex = canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,249,236,.55)'); r.addColorStop(1, 'rgba(255,249,236,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const steam = { level: 0, puffs: [] };
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false }));
    s.userData = { x: rnd(-.8, .8), off: rnd(0, 1), sp: rnd(.25, .4) };
    kebab.add(s); steam.puffs.push(s);
  }

  const N = mobile ? 140 : 240;
  const pgeo = new THREE.BufferGeometry();
  const parr = new Float32Array(N * 3), pspeed = new Float32Array(N);
  for (let i = 0; i < N; i++) { parr[i * 3] = rnd(-5, 5); parr[i * 3 + 1] = rnd(-2, 4); parr[i * 3 + 2] = rnd(-3, 2.5); pspeed[i] = rnd(.08, .35); }
  pgeo.setAttribute('position', new THREE.BufferAttribute(parr, 3));
  const motes = new THREE.Points(pgeo, new THREE.PointsMaterial({ map: glowTex, color: 0xf2cf7a, size: .09, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
  world.add(motes);

  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff1c4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  flash.scale.set(9, 9, 1); flash.position.set(pitaX, .6, .6); world.add(flash);

  // ---------- camera rig ----------
  const rig = { x: 0, y: 2.1, d: 1, tx: -.3, ty: .35, tz: 0 };
  let D = 10;
  const shake = { x: 0 }, spin = { z: 0 };
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const W = mobile ? 7.2 : 8.4, H = 5.6;
    D = Math.max(H / 2 / t, W / 2 / (t * camera.aspect));
  };
  new ResizeObserver(fit).observe(host);
  fit();

  // touch / mouse: drag sideways to turn the kebab
  let yaw = 0, yawT = 0, dragX = null, idle = 0;
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', (e) => { dragX = e.clientX; idle = 0; });
  addEventListener('pointerup', () => (dragX = null));
  addEventListener('pointercancel', () => (dragX = null));
  cv.addEventListener('pointermove', (e) => {
    if (dragX !== null) { yawT = THREE.MathUtils.clamp(yawT + (e.clientX - dragX) * .006, -.7, .7); dragX = e.clientX; idle = 0; }
    else if (e.pointerType === 'mouse') { const r = cv.getBoundingClientRect(); yawT = ((e.clientX - r.left) / r.width - .5) * .3; }
  });

  // ---------- the ceremony ----------
  const tl = gsap.timeline({ paused: true });
  const S = UI.STEPS;
  UI.steps(tl);
  tl.fromTo(kebab.scale, { x: .001, y: .001, z: .001 }, { x: 1, y: 1, z: 1, duration: .8, ease: 'back.out(1.6)' }, 0)
    .fromTo(kebab.position, { y: G + 2.4 }, { y: G + .72, duration: .8, ease: 'power3.out' }, 0)
    .fromTo(rig, { x: 0, y: 2.1, d: 1, tx: -.3, ty: .35 }, { x: 0, y: 2.1, d: 1, duration: .01 }, 0)
    .to(rig, { x: (spitX + pitaX) / 2 - .4, y: 1.5, d: .78, tx: (spitX + pitaX) / 2 - .3, ty: .5, duration: 1.4, ease: 'power2.inOut' }, S.meat[0])
    .to(rig, { x: pitaX, y: 3.6, d: .64, tx: pitaX, ty: -.25, duration: 1.4, ease: 'power2.inOut' }, S.lettuce[0] - .3)
    .to(rig, { x: pitaX + .4, y: 3.9, d: .56, ty: -.15, duration: 1.4, ease: 'power2.inOut' }, S.garlic[0] - .2)
    .to(rig, { x: .2, y: 1.7, d: .9, tx: (spitX + pitaX) / 2 + .6, ty: .45, duration: 1.3, ease: 'power2.inOut' }, S.wrap[0]);

  // carving: the knife works the spit, shavings arc into the pita
  tl.fromTo(knife.position, { x: spitX + .78, y: G + 3.2, z: .55 }, { x: spitX + .78, y: G + .9, duration: .34, repeat: 6, yoyo: true, ease: 'sine.inOut' }, S.meat[0])
    .to(knife.position, { y: G + 3.2, duration: .3, ease: 'power3.out' }, S.meat[0] + 2.4);
  shavings.forEach((m, i) => {
    const at = S.meat[0] + .1 + i * (2.2 / shavings.length), r = m.userData.rest, from = new THREE.Vector3(spitX + .8 - pitaX, rnd(-.2, 2.6), .5);
    tl.fromTo(m.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: .15 }, at)
      .fromTo(m.position, { x: from.x, z: from.z }, { x: r.x, z: r.z, duration: .75, ease: 'power1.out' }, at)
      .fromTo(m.position, { y: from.y }, { y: r.y, duration: .75, ease: 'back.in(2.4)' }, at)
      .fromTo(m.rotation, { x: m.userData.rot.x + 6 }, { x: m.userData.rot.x, duration: .75, ease: 'power2.out' }, at);
  });

  const drop = (arr, at, spread = .5) => arr.forEach((m, i) => {
    const t = at + rnd(0, spread), r = m.userData.rest, rot = m.userData.rot;
    tl.fromTo(m.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: .2 }, t)
      .fromTo(m.position, { y: r.y + 3.2 }, { y: r.y, duration: .65, ease: 'back.out(1.3)' }, t)
      .fromTo(m.rotation, { x: rot.x + rnd(-3, 3), z: rot.z + rnd(-2, 2) }, { x: rot.x, z: rot.z, duration: .65, ease: 'power3.out' }, t);
  });
  drop(lettuce, S.lettuce[0]); drop(tomato, S.tomato[0]); drop(cabbage, S.cabbage[0]); drop(onion, S.onion[0]);
  tl.fromTo(garlic.geometry.drawRange, { count: 0 }, { count: garlic.geometry.index.count, duration: 1, ease: 'power2.inOut', snap: { count: 3 } }, S.garlic[0])
    .fromTo(hot.geometry.drawRange, { count: 0 }, { count: hot.geometry.index.count, duration: .9, ease: 'power2.inOut', snap: { count: 3 } }, S.hot[0]);
  chili.forEach((m) => {
    const t = S.chili[0] + rnd(0, .6), r = m.userData.rest;
    tl.fromTo(m.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: .1 }, t)
      .fromTo(m.position, { y: r.y + 2.8 }, { y: r.y, duration: .55, ease: 'power2.in' }, t);
  });
  tl.fromTo(wrap.position, { y: -3.4 }, { y: -.42, duration: .8, ease: 'expo.out' }, S.wrap[0])
    .fromTo(wrap.material, { opacity: 0 }, { opacity: 1, duration: .3 }, S.wrap[0])
    .fromTo(stamp.scale, { x: 3, y: 3, z: 3 }, { x: 1, y: 1, z: 1, duration: .3, ease: 'power4.in' }, 10)
    .fromTo(stamp.material, { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power4.in' }, 10)
    .fromTo(spin, { z: .7 }, { z: -.22, duration: .3, ease: 'power4.in' }, 10)
    .to(shake, { keyframes: { x: [.12, -.1, .07, -.04, 0] }, duration: .4, ease: 'none' }, 10.3)
    .fromTo(steam, { level: 0 }, { level: 1, duration: .6 }, 10.4);
  UI.finish(tl, 10.4);
  // materialization: the kebab ascends in a flash, then the ceremony begins again
  tl.to(kebab.position, { y: G + 3.6, duration: .7, ease: 'power3.in' }, 14)
    .to(kebab.scale, { x: .001, y: .001, z: .001, duration: .7, ease: 'power3.in' }, 14)
    .to(stamp.material, { opacity: 0, duration: .3 }, 14)
    .to(steam, { level: 0, duration: .3 }, 14)
    .fromTo(flash.material, { opacity: 0 }, { keyframes: { opacity: [1, 0] }, duration: .9, ease: 'power2.out' }, 14.5)
    .to({}, { duration: .5 }, 14.9);

  const hideAll = () => {
    items.forEach((m) => m.scale.setScalar(0));
    garlic.geometry.setDrawRange(0, 0); hot.geometry.setDrawRange(0, 0);
    stamp.material.opacity = 0; steam.level = 0;
  };
  UI.loop(tl, null, hideAll);

  // ---------- render loop ----------
  let visible = false, playing = false;
  const check = () => {
    const r = host.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    visible = r.bottom > -100 && r.top < innerHeight + 100;
    const go = seen > r.height * .35 && !document.hidden;
    if (go !== playing) { playing = go; go ? tl.play() : tl.pause(); }
  };
  const clock = new THREE.Clock();
  let T = 0;
  const target = new THREE.Vector3();
  gsap.ticker.add(() => {
    const dt = Math.min(clock.getDelta(), .05) * (window.__ts || 1);
    T += dt;
    check();
    if (!visible || document.hidden) return;
    const t = T;
    spit.rotation.y += dt * .9;
    fire.intensity = 12 + Math.sin(t * 9) * 1.5 + Math.sin(t * 23) * 1;
    heatGlow.material.opacity = .7 + Math.sin(t * 3) * .1;
    halo.rotation.z = t * .06; halo2.rotation.z = -t * .03;
    const pa = pgeo.attributes.position;
    for (let i = 0; i < N; i++) {
      let y = pa.getY(i) + pspeed[i] * dt;
      if (y > 4.2) y = -2;
      pa.setY(i, y); pa.setX(i, pa.getX(i) + Math.sin(t * .6 + i) * dt * .05);
    }
    pa.needsUpdate = true;
    steam.puffs.forEach((s) => {
      const k = (t * s.userData.sp + s.userData.off) % 1;
      s.position.set(s.userData.x, .7 + k * 1.8, .1);
      s.scale.setScalar(.5 + k * 1.2);
      s.material.opacity = steam.level * Math.sin(k * Math.PI) * .7;
    });
    idle += dt;
    if (dragX === null && idle > 2.5) yawT *= .96;
    yaw += (yawT - yaw) * .08;
    world.rotation.y = yaw;
    stamp.lookAt(camera.position);
    stamp.rotateZ(spin.z);
    const sway = Math.sin(t * .35) * .25;
    camera.position.set(rig.x + sway + shake.x, rig.y + Math.sin(t * .5) * .08, rig.d * D);
    target.set(rig.tx, rig.ty, rig.tz);
    camera.lookAt(target);
    renderer.render(scene, camera);
  });
  host.classList.add('ready');
}
