/* EletroMaster v51 — 🧰 Bancada 3D: monte a instalação numa parede de verdade (Three.js).
 * Caixas, tomadas, interruptor, luminária, quadro com trilho DIN, disjuntores que encaixam e ligam/desligam,
 * eletroduto e fios com contador de metros, e "Conferir" com as regras da NBR 5410 (palavras próprias). */
(function () {
  'use strict';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';
  const PE = 2.8, LF = 2.5, LE = 4, YC = 2.62; // pé-direito, meia parede do fundo, parede esquerda, altura da descida
  const PECAS = {
    caixa: { n: '📦 Caixa 4x2', w: .055, h: .105 },
    tomada: { n: '🔌 Tomada', w: .08, h: .125 },
    inter: { n: '🔘 Interruptor', w: .08, h: .125 },
    par: { n: '🔀 Interruptor paralelo', w: .08, h: .125 },
    tom20: { n: '🔴 Tomada 20 A', w: .08, h: .125 },
    luz: { n: '💡 Luminária', w: .14, h: .14 },
    qdc: { n: '🗄️ Quadro 12 mód.', w: .3, h: .36 },
  };
  const DISJ = [
    ['c10', '1P C10', 1, 'Iluminação', 'C10', '1P'], ['c16', '1P C16', 1, 'Tomadas', 'C16', '1P'], ['c20', '1P C20', 1, 'Tomadas cozinha', 'C20', '1P'],
    ['c25', '2P C25', 2, 'TUE 220 V', 'C25', '2P'], ['c32', '2P C32', 2, 'Chuveiro', 'C32', '2P'], ['g63', '2P 63 A', 2, 'Geral', '63 A', 'GERAL'], ['c40', '2P C40', 2, 'Chuveiro 7500 W', 'C40', '2P'], ['t32', '3P C32', 3, 'Trifásico', 'C32', '3P'],
    ['dr', 'DR 2P 40 A 30 mA', 2, 'Proteção pessoas', 'DR', '30 mA'], ['dr25', 'DR 2P 25 A 30 mA', 2, 'Banheiro/cozinha', 'DR 25', '30 mA'], ['dr4', 'DR 4P 40 A 30 mA', 4, 'Trifásico', 'DR 4P', '30 mA'],
    ['idr', 'IDR 2P 40 A 30 mA', 2, 'DR + disjuntor', 'IDR', '30 mA'], ['dps', 'DPS 275 V', 1, 'Surtos', 'DPS', '275V']
  ];
  const FIOS = { F: ['Fase', 0x1b1b1b, 'preto'], N: ['Neutro', 0x2f7bff, 'azul-claro'], T: ['Terra', 0x2fb84a, 'verde-amarelo'], R: ['Retorno', 0xf2c31b, 'amarelo'] };
  const DRK = ['dr', 'dr25', 'dr4', 'idr'], CIRC = ['c10', 'c16', 'c20', 'c25', 'c32', 'c40', 't32', 'idr'];
  let THREE, cena, cam, rend, ray, cont, dados, alvo, ferr = 'mover', sub = 'c10', fioS = 2.5, fioF = 'F', primeiro = null, sujo = true, aberto = false;
  const orb = { th: 0.55, ph: 1.25, r: 3.4, alvo: [-0.6, 1.3, 0.8] };
  const grp = {};

  const carregarJS = src => new Promise((ok, erro) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => erro(new Error(src)); document.head.appendChild(s); });
  const id = () => Math.random().toString(36).slice(2, 9);
  const f2 = v => v.toFixed(2).replace('.', ',');
  const salvarB = () => { if (typeof proj !== 'undefined' && proj) gravar(); else salvar(); };

  // ---------- posição na parede ----------
  // parede 'f' (fundo): x = u, z = 0, normal +z · parede 'e' (esquerda): x = -LF, z = u, normal +x
  function mundo(w, u, y, off = 0) { return w === 'f' ? new THREE.Vector3(u, y, off) : new THREE.Vector3(-LF + off, y, u); }
  function rotParede(w) { return w === 'f' ? 0 : Math.PI / 2; }
  const peca = pid => dados.pecas.find(p => p.id === pid);
  function pontaDe(p) { const d = PECAS[p.t]; return { w: p.w, u: p.u, y: p.t === 'qdc' ? p.y + d.h / 2 : p.y }; }
  function rota(a, b) { // sobe até perto do teto, corre pela parede e desce (passa pelo canto se mudar de parede)
    const A = pontaDe(a), B = pontaDe(b), pts = [[A.w, A.u, A.y], [A.w, A.u, YC]];
    if (A.w !== B.w) { const ca = A.w === 'f' ? -LF : 0, cb = B.w === 'f' ? -LF : 0; pts.push([A.w, ca, YC], [B.w, cb, YC]); }
    pts.push([B.w, B.u, YC], [B.w, B.u, B.y]); return pts;
  }
  function compr(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += mundo(...pts[i - 1]).distanceTo(mundo(...pts[i])); return s; }

  // ---------- texturas ----------
  function texTijolo() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let k = -1; k < 3; k++) {
      const x = k * 128 + (r % 2 ? 64 : 0) + 3, y = r * 32 + 3, v = 190 + Math.random() * 30;
      g.fillStyle = `rgb(${v},${v * .42},${v * .26})`; g.fillRect(x, y, 122, 26);
      g.strokeStyle = 'rgba(90,30,10,.25)'; for (let l = 0; l < 6; l++) { g.beginPath(); g.moveTo(x, y + 4 + l * 4); g.lineTo(x + 122, y + 4 + l * 4); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function texRotulo(txt, sub2, bg = '#f4f4f0') {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 64, 128); g.fillStyle = '#222'; g.textAlign = 'center';
    g.font = 'bold 15px sans-serif'; g.fillText(txt, 32, 100); g.font = '9px sans-serif'; g.fillText(sub2 || '', 32, 116);
    return new THREE.CanvasTexture(c);
  }
  function texTomada(tipo) {
    const c = document.createElement('canvas'); c.width = 80; c.height = 125; const g = c.getContext('2d');
    g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 80, 125); g.strokeStyle = '#ddd'; g.strokeRect(2, 2, 76, 121);
    if (tipo === 'tomada' || tipo === 'tom20') { if (tipo === 'tom20') { g.fillStyle = '#c62828'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('20 A', 40, 112); } g.fillStyle = '#e9e9e4'; g.beginPath(); g.arc(40, 62, 24, 0, 7); g.fill(); g.fillStyle = '#333'; [[30, 58], [50, 58], [40, 74]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }); }
    else { if (tipo === 'par') { g.fillStyle = '#555'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText('PARALELO', 40, 115); } g.fillStyle = '#ececea'; g.fillRect(24, 28, 32, 68); g.strokeStyle = '#bbb'; g.strokeRect(24, 28, 32, 68); g.fillStyle = '#c33'; g.fillRect(36, 34, 8, 4); }
    return new THREE.CanvasTexture(c);
  }

  // ---------- cena ----------
  function montarCena() {
    cena = new THREE.Scene(); cena.background = new THREE.Color(0x0d1626);
    cena.add(new THREE.HemisphereLight(0xffffff, 0x554433, 0.75));
    const sol = new THREE.DirectionalLight(0xffffff, 0.7); sol.position.set(2, 4, 4); cena.add(sol);
    const tij = texTijolo();
    const parede = (w, larg) => { const t = tij.clone(); t.needsUpdate = true; t.repeat.set(larg / 0.5, PE / 0.5); const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, PE), new THREE.MeshLambertMaterial({ map: t })); m.userData.parede = w; return m; };
    const pf = parede('f', LF * 2); pf.position.set(0, PE / 2, 0); cena.add(pf);
    const pe = parede('e', LE); pe.rotation.y = Math.PI / 2; pe.position.set(-LF, PE / 2, LE / 2); cena.add(pe);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(LF * 2, LE), new THREE.MeshLambertMaterial({ color: 0x6b6f75 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, LE / 2); cena.add(chao);
    grp.paredes = [pf, pe];
    // réguas de altura no canto (0,30 · 1,30 · 2,00 m)
    [[0.3, 'baixa 0,30'], [1.3, 'média 1,30'], [2.0, 'alta 2,00']].forEach(([y, t]) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 40; const g = c.getContext('2d'); g.fillStyle = 'rgba(11,20,36,.75)'; g.fillRect(0, 0, 256, 40); g.fillStyle = '#ffc531'; g.font = 'bold 24px sans-serif'; g.fillText('— ' + t + ' m', 8, 28);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.065), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); s.position.set(LF - 0.25, y, 0.005); cena.add(s);
    });
    grp.din = new THREE.Group(); cena.add(grp.din);
  }

  function malhaPeca(p) {
    const d = PECAS[p.t], g = new THREE.Group(); g.userData.pid = p.id;
    const sel = primeiro === p.id;
    if (p.t === 'caixa') { const m = new THREE.Mesh(new THREE.BoxGeometry(d.w, d.h, 0.012), new THREE.MeshLambertMaterial({ color: sel ? 0xffc531 : 0xd9601a })); m.position.z = 0.006; g.add(m); const fu = new THREE.Mesh(new THREE.BoxGeometry(d.w * .8, d.h * .85, 0.004), new THREE.MeshLambertMaterial({ color: 0x5a2a10 })); fu.position.z = 0.013; g.add(fu); }
    else if (['tomada', 'tom20', 'inter', 'par'].includes(p.t)) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(d.w, d.h, 0.012), [0, 0, 0, 0].map(() => new THREE.MeshLambertMaterial({ color: 0xe8e8e2 })).concat([new THREE.MeshLambertMaterial({ map: texTomada(p.t), emissive: sel ? 0x664400 : 0 }), new THREE.MeshLambertMaterial({ color: 0xe8e8e2 })]));
      m.position.z = 0.014; g.add(m);
      if (p.t === 'inter' || p.t === 'par') { const tc = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.05, 0.008), new THREE.MeshLambertMaterial({ color: 0xffffff })); tc.position.set(0, 0, 0.024); tc.rotation.x = p.on ? -0.25 : 0.25; g.add(tc); }
    }
    else if (p.t === 'luz') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), new THREE.MeshLambertMaterial({ color: sel ? 0xffc531 : 0xd9c9b0 })); base.rotation.x = Math.PI / 2; base.position.z = 0.01; g.add(base);
      const soq = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.06, 16), new THREE.MeshLambertMaterial({ color: 0xcfc0a8 })); soq.rotation.x = Math.PI / 2; soq.position.z = 0.05; g.add(soq);
      const lig = energizada(p);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 20, 16), new THREE.MeshLambertMaterial({ color: 0xfff6d8, emissive: lig ? 0xffe9a0 : 0x000000, emissiveIntensity: lig ? 1 : 0 })); lamp.scale.set(1, 1, 1.25); lamp.position.z = 0.11; g.add(lamp);
      if (lig) { const pl = new THREE.PointLight(0xffe3a0, 1.1, 3); pl.position.z = 0.2; g.add(pl); }
    }
    else if (p.t === 'qdc') {
      const cor = new THREE.MeshLambertMaterial({ color: sel ? 0xffc531 : 0xe86a1c }), fundo = new THREE.MeshLambertMaterial({ color: 0xc85512 });
      const tr = new THREE.Mesh(new THREE.BoxGeometry(d.w, d.h, 0.004), fundo); tr.position.z = 0.002; g.add(tr);
      [[0, d.h / 2, d.w, 0.012], [0, -d.h / 2, d.w, 0.012], [d.w / 2, 0, 0.012, d.h], [-d.w / 2, 0, 0.012, d.h]].forEach(([x, y, w, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), cor); b.position.set(x, y, 0.045); g.add(b); });
      const din = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.035, 0.008), new THREE.MeshLambertMaterial({ color: 0xd8dde3 })); din.position.set(0, 0, 0.012); g.add(din);
      [[-0.07, 0x2f7bff, 'N'], [0.07, 0x2fb84a, 'T']].forEach(([x, c]) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.012), new THREE.MeshLambertMaterial({ color: 0xc9a227 })); bar.position.set(x, -0.13, 0.015); g.add(bar); const base = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.006), new THREE.MeshLambertMaterial({ color: c })); base.position.set(x, -0.13, 0.006); g.add(base); for (let k = 0; k < 6; k++) { const pa = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.008, 8), new THREE.MeshLambertMaterial({ color: 0x888888 })); pa.rotation.x = Math.PI / 2; pa.position.set(x - 0.035 + k * 0.014, -0.13, 0.023); g.add(pa); } });
      const et = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.04), new THREE.MeshBasicMaterial({ map: texRotulo('QDC', '12 mód.', '#fff') })); et.position.set(-0.09, 0.13, 0.006); g.add(et);
      dados.pecas.filter(b => b.t === 'disj' && b.q === p.id).forEach(b => g.add(malhaDisj(b)));
    }
    if (p.t !== 'disj') { g.position.copy(mundo(p.w, p.u, p.y)); g.rotation.y = rotParede(p.w); }
    return g;
  }
  function malhaDisj(b) {
    const k = DISJ.find(x => x[0] === b.k) || DISJ[0], mods = k[2], w = 0.0178 * mods, g = new THREE.Group(); g.userData.pid = b.id;
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, 0.085, 0.065), [0, 0, 0, 0].map(() => new THREE.MeshLambertMaterial({ color: 0xf1f1ec })).concat([new THREE.MeshLambertMaterial({ map: texRotulo(k[4], k[5], '#f4f4f0') }), new THREE.MeshLambertMaterial({ color: 0xf1f1ec })]));
    g.add(corpo);
    const alav = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.016, 0.02), new THREE.MeshLambertMaterial({ color: b.on ? 0xd33b2f : 0x2faa4a }));
    alav.position.set(0, b.on ? 0.012 : -0.004, 0.04); g.add(alav);
    g.position.set(-0.107 + b.slot * 0.0178 + w / 2, 0, 0.045);
    return g;
  }
  // luz acende: geral (63 A) ligado + um disjuntor 1P ligado + fio fase do quadro até um interruptor ligado + retorno até a luminária (ou fase direto)
  function energizada(l) {
    const q = dados.pecas.find(p => p.t === 'qdc'); if (!q) return false;
    const db = dados.pecas.filter(b => b.t === 'disj' && b.q === q.id);
    const geral = db.find(b => b.k === 'g63'); if (!geral || !geral.on) return false;
    if (db.some(b => DRK.includes(b.k) && b.k !== 'idr' && !b.on)) return false; // DR desarmado corta tudo depois dele
    if (!db.some(b => b.on && ['c10', 'c16', 'c20', 'idr'].includes(b.k))) return false;
    const liga = (a, b, f) => dados.fios.some(x => x.f === f && ((x.a === a && x.b === b) || (x.a === b && x.b === a)));
    const temN = dados.fios.some(x => x.f === 'N' && (x.a === l.id || x.b === l.id));
    if (!temN) return false;
    if (liga(q.id, l.id, 'F')) return true;
    if (dados.pecas.some(i => i.t === 'inter' && i.on && liga(q.id, i.id, 'F') && liga(i.id, l.id, 'R'))) return true;
    // paralelo (three-way): F no 1º, travessas (R) entre os dois, retorno do 2º pra lâmpada; acende quando as teclas estão na mesma posição
    const ps = dados.pecas.filter(i => i.t === 'par');
    return ps.some(a => liga(q.id, a.id, 'F') && ps.some(b => b !== a && liga(a.id, b.id, 'R') && liga(b.id, l.id, 'R') && !!a.on === !!b.on));
  }

  function redesenhar() {
    cena.remove(grp.din); grp.din = new THREE.Group(); cena.add(grp.din); grp.pick = [];
    dados.pecas.filter(p => p.t !== 'disj').forEach(p => { const m = malhaPeca(p); grp.din.add(m); grp.pick.push(m); });
    // eletrodutos corrugados (cinza escuro) e fios coloridos por cima
    dados.dutos.forEach((d, i) => { const a = peca(d.a), b = peca(d.b); if (!a || !b) return; tubo(rota(a, b), 0.012, 0x2a2d31, 0.015, true); });
    dados.fios.forEach((x, i) => { const a = peca(x.a), b = peca(x.b); if (!a || !b) return; tubo(rota(a, b), 0.0035, FIOS[x.f][1], 0.03 + (i % 6) * 0.006, false); });
    atualizarBarra(); sujo = true;
  }
  function tubo(pts, r, cor, off, corrug) {
    const v = pts.map(p => mundo(p[0], p[1], p[2], off));
    for (let i = 1; i < v.length; i++) {
      const a = v[i - 1], b = v[i], L = a.distanceTo(b); if (L < 1e-4) continue;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, corrug ? 10 : 6, 1, false), new THREE.MeshLambertMaterial({ color: cor }));
      m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); grp.din.add(m);
      if (corrug) for (let s = 0.03; s < L; s += 0.03) { const an = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.22, 4, 10), new THREE.MeshLambertMaterial({ color: 0x18191b })); an.position.copy(a).lerp(b, s / L); an.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize()); grp.din.add(an); }
    }
  }
  function atualizarBarra() {
    const ed = dados.dutos.reduce((s, d) => { const a = peca(d.a), b = peca(d.b); return a && b ? s + compr(rota(a, b)) : s; }, 0);
    const porS = {}; dados.fios.forEach(x => { const a = peca(x.a), b = peca(x.b); if (a && b) porS[x.s] = (porS[x.s] || 0) + compr(rota(a, b)); });
    const t = [`Eletroduto <b>${f2(ed)} m</b>`].concat(Object.keys(porS).sort().map(s => `${String(s).replace('.', ',')} mm² <b>${f2(porS[s])} m</b>`));
    cont.querySelector('#bcCont').innerHTML = t.join(' · ');
  }

  // ---------- câmera (orbitar com 1 dedo, pinça pra zoom) ----------
  function posCam() {
    const [x, y, z] = orb.alvo; orb.ph = Math.max(0.35, Math.min(1.55, orb.ph)); orb.th = Math.max(-0.2, Math.min(1.45, orb.th)); orb.r = Math.max(0.45, Math.min(6, orb.r));
    cam.position.set(x + orb.r * Math.sin(orb.ph) * Math.sin(orb.th), y + orb.r * Math.cos(orb.ph), z + orb.r * Math.sin(orb.ph) * Math.cos(orb.th));
    cam.lookAt(x, y, z); sujo = true;
  }
  function loop() { if (!aberto) return; if (sujo) { rend.render(cena, cam); sujo = false; } requestAnimationFrame(loop); }
  function ajustar() { const c = cont.querySelector('canvas'), W = c.clientWidth, H = c.clientHeight; rend.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); sujo = true; }

  function acertar(x, y, alvos) {
    const r = rend.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1), cam);
    return ray.intersectObjects(alvos, true)[0];
  }
  function pidDe(obj) { while (obj && !obj.userData.pid) obj = obj.parent; return obj ? obj.userData.pid : null; }
  function naParede(x, y) {
    const h = acertar(x, y, grp.paredes); if (!h) return null;
    const w = h.object.userData.parede, u = w === 'f' ? h.point.x : h.point.z;
    const g = v => Math.round(v / 0.05) * 0.05;
    return { w, u: +g(u).toFixed(2), y: +g(h.point.y).toFixed(2) };
  }

  // ---------- ações ----------
  function tocar(x, y) {
    const hp = acertar(x, y, grp.pick), pid = hp && pidDe(hp.object), p = pid && peca(pid);
    if (ferr === 'mover') {
      if (p && (p.t === 'disj' || p.t === 'inter' || p.t === 'par')) { p.on = !p.on; som(); salvarB(); redesenhar(); dica(p.t === 'disj' ? `${nomeDisj(p)} ${p.on ? 'LIGADO' : 'DESLIGADO'}` : `Interruptor ${p.on ? 'ligado' : 'desligado'}`); }
      return;
    }
    if (ferr === 'testar') {
      if (!p || p.t !== 'disj') { dica('Toque num DR, IDR ou DPS no quadro.'); return; }
      if (DRK.includes(p.k)) { if (!p.on) { dica('Esse DR já está desligado. Ligue em ✋ Mexer e teste de novo.'); return; } p.on = false; som(); salvarB(); redesenhar(); dica('🧪 Botão T apertado: simulou fuga de 30 mA e o DR desarmou. Teste assim uma vez por mês.'); return; }
      if (p.k === 'dps') { dica('O DPS não tem teste: confira a janelinha. Verde = ok, vermelho = trocar.'); return; }
      dica('Disjuntor comum não tem botão de teste. Só o DR e o IDR.'); return;
    }
    if (ferr === 'remover') {
      if (!p) return; const ids = [p.id, ...dados.pecas.filter(b => b.q === p.id).map(b => b.id)];
      dados.pecas = dados.pecas.filter(q => !ids.includes(q.id)); dados.dutos = dados.dutos.filter(d => !ids.includes(d.a) && !ids.includes(d.b)); dados.fios = dados.fios.filter(d => !ids.includes(d.a) && !ids.includes(d.b));
      salvarB(); redesenhar(); return;
    }
    if (ferr === 'duto' || ferr === 'fio') {
      if (!p || p.t === 'disj') { dica('Toque numa caixa, tomada, interruptor, luminária ou no quadro.'); return; }
      if (!primeiro) { primeiro = p.id; redesenhar(); dica('Agora toque na outra ponta.'); return; }
      if (primeiro === p.id) { primeiro = null; redesenhar(); return; }
      const a = primeiro; primeiro = null;
      if (ferr === 'duto') { dados.dutos.push({ a, b: p.id }); dica(`Eletroduto passado: ${f2(compr(rota(peca(a), p)))} m`); }
      else { dados.fios.push({ a, b: p.id, s: fioS, f: fioF }); const temD = dados.dutos.some(d => (d.a === a && d.b === p.id) || (d.b === a && d.a === p.id)); dica(`Fio ${String(fioS).replace('.', ',')} mm² ${FIOS[fioF][0].toLowerCase()}: ${f2(compr(rota(peca(a), p)))} m${temD ? '' : ' · ⚠️ sem eletroduto nesse trecho'}`); }
      som(); salvarB(); redesenhar(); return;
    }
    if (ferr === 'disj') {
      const q = (p && p.t === 'qdc') ? p : (p && p.t === 'disj') ? peca(p.q) : dados.pecas.find(z => z.t === 'qdc');
      if (!q) { dica('Coloque o 🗄️ Quadro primeiro.'); return; }
      const k = DISJ.find(z => z[0] === sub), mods = k[2], ocup = new Set();
      dados.pecas.filter(b => b.t === 'disj' && b.q === q.id).forEach(b => { const m = DISJ.find(z => z[0] === b.k)[2]; for (let i = 0; i < m; i++) ocup.add(b.slot + i); });
      let slot = -1; for (let s = 0; s + mods <= 12; s++) { let ok = true; for (let i = 0; i < mods; i++) if (ocup.has(s + i)) ok = false; if (ok) { slot = s; break; } }
      if (slot < 0) { dica('O trilho está cheio (12 módulos).'); return; }
      dados.pecas.push({ id: id(), t: 'disj', k: sub, q: q.id, slot, on: false }); som(); salvarB(); redesenhar(); dica(`${k[1]} encaixado no trilho (${k[3]}). Toque nele em ✋ pra ligar.`); return;
    }
    const pos = naParede(x, y); if (!pos) return;
    if (ferr === 'qdc' && dados.pecas.some(z => z.t === 'qdc')) { dica('Já tem um quadro. Use ✋ pra arrastar.'); return; }
    if (['tomada', 'tom20', 'inter', 'par'].includes(ferr)) { const cx = dados.pecas.find(z => z.t === 'caixa' && z.w === pos.w && Math.abs(z.u - pos.u) < 0.12 && Math.abs(z.y - pos.y) < 0.12); if (cx) { pos.u = cx.u; pos.y = cx.y; } else dica('⚠️ Tomada e interruptor vão em cima de uma caixa 4x2.'); }
    dados.pecas.push({ id: id(), t: ferr, ...pos, on: false }); som(); salvarB(); redesenhar();
    if (['caixa', 'tomada', 'tom20', 'inter', 'par'].includes(ferr)) dica(`${PECAS[ferr].n} a ${f2(pos.y)} m do chão`);
  }
  const nomeDisj = b => (DISJ.find(z => z[0] === b.k) || [0, ''])[1];
  function som() { try { navigator.vibrate && navigator.vibrate(12); } catch (e) { } }
  let tDica = null;
  function dica(t) { const d = cont.querySelector('#bcDica'); d.textContent = t; d.style.opacity = 1; clearTimeout(tDica); tDica = setTimeout(() => d.style.opacity = 0, 3200); }

  // ---------- toque ----------
  const pts = new Map(); let gest = null;
  function ligarToque(cv) {
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; gest = { t: 'pinca', d0: Math.hypot(a[0] - b[0], a[1] - b[1]), r0: orb.r }; return; }
      gest = { t: 'orb', x: e.clientX, y: e.clientY, th0: orb.th, ph0: orb.ph, moveu: false };
      if (ferr === 'mover') { const h = acertar(e.clientX, e.clientY, grp.pick), pid = h && pidDe(h.object), p = pid && peca(pid); if (p && p.t !== 'disj') gest = { t: 'arrasta', p, x: e.clientX, y: e.clientY, moveu: false }; }
    });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (!gest) return;
      if (gest.t === 'pinca' && pts.size === 2) { const [a, b] = [...pts.values()]; orb.r = gest.r0 * gest.d0 / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])); posCam(); return; }
      const dx = e.clientX - gest.x, dy = e.clientY - gest.y; if (!gest.moveu && Math.hypot(dx, dy) < 8) return; gest.moveu = true;
      if (gest.t === 'orb') { orb.th = gest.th0 - dx * 0.006; orb.ph = gest.ph0 - dy * 0.006; posCam(); }
      else if (gest.t === 'arrasta') { const pos = naParede(e.clientX, e.clientY); if (pos) { const ant = { w: gest.p.w, u: gest.p.u, y: gest.p.y }; Object.assign(gest.p, pos); if (ant.w !== pos.w || ant.u !== pos.u || ant.y !== pos.y) redesenhar(); } }
    });
    const fim = e => {
      if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
      const g = gest; if (pts.size === 0) gest = null; else { gest = { t: 'nada', moveu: true }; return; }
      if (!g || g.t === 'pinca' || g.t === 'nada') return;
      if (g.t === 'arrasta' && g.moveu) { salvarB(); dica(`${PECAS[g.p.t].n} a ${f2(g.p.y)} m do chão`); return; }
      if (!g.moveu && e.type === 'pointerup') tocar(e.clientX, e.clientY);
    };
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
    cv.addEventListener('wheel', e => { e.preventDefault(); orb.r *= Math.exp(e.deltaY * 0.001); posCam(); }, { passive: false });
  }

  // ---------- conferir (NBR 5410, com palavras próprias) ----------
  function conferir() {
    const q = dados.pecas.find(p => p.t === 'qdc'), db = q ? dados.pecas.filter(b => b.t === 'disj' && b.q === q.id) : [];
    const pontos = dados.pecas.filter(p => ['tomada', 'tom20', 'inter', 'par', 'luz'].includes(p.t));
    const fiosDe = p => dados.fios.filter(x => x.a === p.id || x.b === p.id);
    const temDuto = p => dados.dutos.some(d => d.a === p.id || d.b === p.id);
    const r = [];
    const it = (ok, t, norma, achei) => r.push(`<div class="bc-it"><b>${ok ? '✅' : '❌'} ${t}</b><div class="exp-norma"><b>📘 O que a norma diz:</b> ${norma}</div><div class="exp-aplic"><b>🧮 O que eu achei:</b> ${achei}</div></div>`);
    it(!!q, 'Quadro de distribuição', 'Os circuitos saem de um quadro de distribuição, em local de fácil acesso, com os dispositivos de proteção de cada circuito.', q ? 'Tem quadro na parede.' : 'Não tem quadro.');
    const g = db.find(b => b.k === 'g63');
    it(!!g, 'Disjuntor geral', 'A entrada do quadro precisa de um dispositivo que desligue a instalação toda (seccionamento geral).', g ? 'Tem o 2P 63 A como geral.' : 'Falta um geral (2P) no quadro.');
    const dr = db.some(b => DRK.includes(b.k));
    it(dr, 'DR de 30 mA', 'DR de alta sensibilidade (até 30 mA) é obrigatório nos circuitos de banheiro, cozinha, área de serviço, áreas externas e tomadas que podem alimentar aparelhos fora de casa.', dr ? 'Tem DR/IDR 30 mA no quadro. Use 🧪 Testar pra ver ele desarmar.' : 'Sem DR: a pessoa não fica protegida contra choque.');
    const dps = db.some(b => b.k === 'dps');
    it(dps, 'DPS', 'Instalação alimentada por rede aérea pede DPS no quadro pra proteger contra surtos (raios, manobras da rede).', dps ? 'Tem DPS.' : 'Sem DPS (recomendado em Salvador, rede aérea da Coelba).');
    const nCirc = db.filter(b => CIRC.includes(b.k)).length;
    it(nCirc >= 2, 'Luz e tomadas separadas', 'Iluminação e tomadas ficam em circuitos diferentes, cada um com seu disjuntor.', `${nCirc} disjuntor(es) de circuito.`);
    const semDuto = pontos.filter(p => !temDuto(p));
    it(pontos.length && !semDuto.length, 'Fios dentro de eletroduto', 'Fio com só a isolação (cabo comum de 750 V) precisa ir dentro de eletroduto ou outro conduto fechado, nunca solto na parede.', pontos.length ? (semDuto.length ? `${semDuto.length} ponto(s) sem eletroduto.` : 'Todos os pontos têm eletroduto.') : 'Nenhum ponto colocado.');
    const tom = dados.pecas.filter(p => p.t === 'tomada' || p.t === 'tom20'), tomRuim = tom.filter(p => { const f = fiosDe(p).map(x => x.f); return !(f.includes('F') && f.includes('N') && f.includes('T')); });
    it(tom.length && !tomRuim.length, 'Tomada com fase, neutro e terra', 'Toda tomada precisa do condutor de proteção (terra) ligado ao pino central, além de fase e neutro.', tom.length ? (tomRuim.length ? `${tomRuim.length} tomada(s) sem F, N e T.` : 'Todas as tomadas com F, N e T.') : 'Nenhuma tomada.');
    const fino = dados.fios.filter(x => { const a = peca(x.a), b = peca(x.b); const ehTom = [a, b].some(z => z && (z.t === 'tomada' || z.t === 'tom20')); return x.s < (ehTom ? 2.5 : 1.5); });
    it(dados.fios.length && !fino.length, 'Bitola mínima', 'Seção mínima de cobre: 1,5 mm² pra iluminação e 2,5 mm² pra tomadas.', dados.fios.length ? (fino.length ? `${fino.length} trecho(s) com fio fino demais.` : 'Bitolas certas.') : 'Nenhum fio passado.');
    const inter = dados.pecas.filter(p => p.t === 'inter' || p.t === 'par'), interOk = inter.every(p => { const f = fiosDe(p).map(x => x.f); return f.includes('F') && f.includes('R') && !f.includes('N'); });
    it(inter.length && interOk, 'Interruptor corta a fase', 'O interruptor interrompe a fase (vai fase e volta retorno pra lâmpada); o neutro vai direto pra lâmpada.', inter.length ? (interOk ? 'Interruptor com fase e retorno.' : 'Confira: interruptor precisa de F e R, sem neutro.') : 'Nenhum interruptor.');
    const t20 = dados.pecas.filter(p => p.t === 'tom20'), t20f = t20.filter(p => dados.fios.some(x => (x.a === p.id || x.b === p.id) && x.s < 2.5));
    if (t20.length) it(!t20f.length, 'Tomada de 20 A', 'Tomada de 20 A é pra aparelho de maior potência (micro-ondas, air fryer): fio de no mínimo 2,5 mm² e disjuntor compatível com o fio.', t20f.length ? `${t20f.length} tomada(s) 20 A com fio fino.` : 'Tomadas de 20 A com fio certo.');
    const nT = dados.fios.filter(x => x.f === 'T').length;
    it(!tom.length || nT > 0, 'Barramento de terra', 'Todo terra das tomadas volta pro barramento de terra (PE) do quadro, ligado ao aterramento da casa.', nT ? `${nT} fio(s) terra passados.` : 'Nenhum fio terra ainda.');
    it(true, 'Cores dos fios', 'Neutro em azul-claro e terra em verde-amarelo (ou verde). Fase e retorno em outras cores.', 'No simulador as cores já seguem isso: fase preto, neutro azul-claro, terra verde, retorno amarelo.');
    const luzOn = dados.pecas.some(p => p.t === 'luz' && energizada(p));
    const ok = r.filter(x => x.includes('✅')).length;
    abrirModal(`<h2>✅ Conferir montagem · ${ok}/${r.length}</h2><div style="font-size:13px;opacity:.8;margin-bottom:8px">${luzOn ? '💡 A lâmpada acendeu: o circuito fechou!' : 'Dica: ligue o geral e o disjuntor e acione o interruptor pra acender a lâmpada.'} Ferramenta de apoio; a obra real precisa de profissional habilitado.</div>${r.join('')}<div class="botoes"><button class="btn primario" id="mCanc">Voltar à bancada</button></div>`);
    $('#mCanc').onclick = fecharModal;
  }

  // ---------- interface ----------
  function barraFerr() {
    const fs = [['mover', '✋', 'Mexer'], ['caixa', '📦', 'Caixa'], ['tomada', '🔌', 'Tomada'], ['inter', '🔘', 'Interrup.'], ['par', '🔀', 'Paralelo'], ['tom20', '🔴', 'Tom. 20 A'], ['luz', '💡', 'Luminária'], ['qdc', '🗄️', 'Quadro'], ['disj', '⚡', 'Disjuntor'], ['duto', '〰️', 'Eletroduto'], ['fio', '🧵', 'Fio'], ['testar', '🧪', 'Testar DR'], ['remover', '🗑️', 'Remover']];
    const b = cont.querySelector('#bcFerr');
    b.innerHTML = fs.map(([k, i, n]) => `<button data-f="${k}" class="${ferr === k ? 'on' : ''}"><span>${i}</span>${n}</button>`).join('');
    b.querySelectorAll('button').forEach(x => x.onclick = () => { ferr = x.dataset.f; primeiro = null; barraFerr(); redesenhar(); dicaFerr(); });
    const s = cont.querySelector('#bcSub');
    if (ferr === 'disj') s.innerHTML = DISJ.map(([k, n]) => `<button data-s="${k}" class="${sub === k ? 'on' : ''}">${n}</button>`).join('');
    else if (ferr === 'fio') s.innerHTML = [1.5, 2.5, 4, 6].map(v => `<button data-b="${v}" class="${fioS === v ? 'on' : ''}">${String(v).replace('.', ',')} mm²</button>`).join('') + Object.entries(FIOS).map(([k, [n, c]]) => `<button data-c="${k}" class="${fioF === k ? 'on' : ''}"><i style="background:#${c.toString(16).padStart(6, '0')}"></i>${n}</button>`).join('');
    else s.innerHTML = '';
    s.hidden = !s.innerHTML;
    s.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { sub = x.dataset.s; barraFerr(); });
    s.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { fioS = +x.dataset.b; barraFerr(); });
    s.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { fioF = x.dataset.c; barraFerr(); });
  }
  function dicaFerr() {
    dica({ mover: 'Arraste peças pela parede. Toque num disjuntor ou interruptor pra ligar/desligar. Arraste o vazio pra girar, pinça pro zoom.', caixa: 'Toque na parede pra embutir a caixa 4x2.', tomada: 'Toque numa caixa pra pôr a tomada.', inter: 'Toque numa caixa pra pôr o interruptor.', luz: 'Toque na parede (no alto) pra pôr a luminária.', qdc: 'Toque na parede pra embutir o quadro.', disj: 'Escolha o disjuntor e toque no quadro: ele encaixa no trilho.', duto: 'Toque numa ponta e depois na outra pra passar o eletroduto.', fio: 'Escolha bitola e função, toque numa ponta e depois na outra.', remover: 'Toque na peça pra tirar.', par: 'Toque numa caixa. Use 2 paralelos pra acender a mesma luz de dois lugares (escada, corredor).', tom20: 'Toque numa caixa pra pôr a tomada de 20 A.', testar: 'Toque num DR ou IDR pra apertar o botão de teste.' }[ferr]);
  }
  window.abrirBancada = function () {
    alvo = (typeof proj !== 'undefined' && proj) ? proj : banco;
    dados = alvo.bancada = alvo.bancada || { pecas: [], dutos: [], fios: [] };
    cont = document.createElement('div'); cont.id = 'bancada';
    cont.innerHTML = `<div class="bc-topo"><button class="btn peq" id="bcFechar">‹ Sair</button><div class="bc-tit">🧰 Bancada 3D${alvo === banco ? '' : ' · ' + esc(alvo.nome)}</div><button class="btn peq primario" id="bcConf">✅ Conferir</button></div>
      <div id="bcCont" class="bc-cont"></div><div class="bc-cv"><canvas></canvas><div id="bcDica" class="bc-dica"></div><div id="bcCarr" class="bc-carr">Carregando 3D…</div></div>
      <div id="bcSub" class="bc-sub" hidden></div><div id="bcFerr" class="bc-ferr"></div>`;
    document.body.appendChild(cont); aberto = true;
    cont.querySelector('#bcFechar').onclick = () => { aberto = false; window.removeEventListener('resize', ajustar); try { rend && rend.dispose(); } catch (e) { } cont.remove(); };
    cont.querySelector('#bcConf').onclick = conferir;
    carregarJS(THREE_URL).then(() => {
      THREE = window.THREE; const cv = cont.querySelector('canvas');
      try { rend = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { cont.querySelector('#bcCarr').textContent = 'Este aparelho não abriu o 3D (WebGL).'; return; }
      rend.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      cam = new THREE.PerspectiveCamera(55, 1, 0.02, 50); ray = new THREE.Raycaster();
      montarCena(); ajustar(); posCam(); ligarToque(cv); window.addEventListener('resize', ajustar);
      cont.querySelector('#bcCarr').remove(); barraFerr(); redesenhar(); loop();
      if (!dados.pecas.length) dica('Comece pelo 🗄️ Quadro e pelas 📦 Caixas. Arraste o vazio pra girar a parede.');
    }).catch(() => { cont.querySelector('#bcCarr').textContent = 'Sem internet pra carregar o 3D agora.'; });
  };
})();
