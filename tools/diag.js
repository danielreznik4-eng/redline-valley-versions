// Redline Valley diagnosis: where the graphics time goes, by surface. Result in window.__res.
(async () => {
  const R = __rv, S = R.S, r = R.renderer, gl = r.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), H = R.QUAL.high;
  const W = ms => new Promise(f => setTimeout(f, ms)), sum = a => a.reduce((x, y) => x + y, 0), out = { rows: [], micro: {}, mats: {}, err: [] };
  window.__res = ''; window.__nodyn = 1; const raf = window.requestAnimationFrame.bind(window);
  let on = 0, last = 0, fr = [], cur = null, Q = [], hold = 0, held = [];
  const poll = () => { while (Q.length && gl.getQueryParameter(Q[0].q, gl.QUERY_RESULT_AVAILABLE)) { const z = Q.shift(); if (!gl.getParameter(X.GPU_DISJOINT_EXT)) { z.c.gpu += gl.getQueryParameter(z.q, gl.QUERY_RESULT) / 1e6; z.c.q++; } gl.deleteQuery(z.q); } };
  const cb = f => t => { if (hold) { held.push(f); return; } if (t !== last) { if (on && last) { cur = { dt: t - last, js: 0, gpu: 0, q: 0 }; fr.push(cur); } else cur = null; last = t; poll(); }
    let q = null; if (cur && Q.length < 60) { q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); } const c = cur, a = performance.now(); f(t); if (c) c.js += performance.now() - a; if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); Q.push({ q, c }); } };
  window.requestAnimationFrame = f => raf(cb(f));
  const pause = () => { hold = 1; }, go = () => { hold = 0; const h = held; held = []; for (const f of h) raf(cb(f)); };
  const meas = async (spot, name, sec = 2.5, wait = 1200) => { await W(wait); fr = []; on = 1; await W(sec * 1000); on = 0; await W(150); const g = fr.filter(c => c.q).map(c => c.gpu), n = Math.max(1, fr.length); out.rows.push([spot, name, +(1000 / (sum(fr.map(c => c.dt)) / n)).toFixed(1), +(sum(fr.map(c => c.js)) / n).toFixed(1), g.length ? +(sum(g) / g.length).toFixed(1) : 0, r.domElement.width + 'x' + r.domElement.height]); window.__part = JSON.stringify(out); };
  out.cols = 'spot,name,fps,js ms,gpu ms,size';
  // one timed block on the paused game; n = how often it is repeated
  const time = async (name, f, n = 1, G = gl, XX = X, store = out.micro) => { const q = G.createQuery(); G.beginQuery(XX.TIME_ELAPSED_EXT, q); try { for (let i = 0; i < n; i++) f(i); } catch (e) { out.err.push(name + ' ' + e.message); } G.endQuery(XX.TIME_ELAPSED_EXT); G.flush(); for (let i = 0; i < 500; i++) { await W(4); if (G.getQueryParameter(q, G.QUERY_RESULT_AVAILABLE)) { store[name] = +(G.getQueryParameter(q, G.QUERY_RESULT) / 1e6 / n).toFixed(3); break; } } window.__part = JSON.stringify(out); };
  const chip = q => { const b = document.querySelector('#quality [data-q=' + q + ']'); if (b) b.onclick(); };
  out.win = [innerWidth, innerHeight, devicePixelRatio];
  R.startSandbox(); await W(13000); chip('high'); R.liteSet(); R.dynSet(1, 2, 0); await W(6000);
  const PL = R.player, spots = { city: [-4100, 400], eastreach: [32500, 1500], start: [PL.pos.x, PL.pos.y] }, TP = R.TELEPORTS.find(t => t.name === 'San Francisco'), keep = setInterval(() => { S.wanted = 0; S.hp = 100; }, 200);
  if (TP) spots.sf = [TP.x, TP.z]; const at = async k => { const [x, z] = spots[k]; PL.pos.set(x, z); PL.y = R.groundAt(x, z); PL.vel.set(0, 0); S.camSnap = true; await W(8000); };
  const nm = (o, m) => { let c = o, p = []; while (c && c !== R.scene && p.length < 3) { p.push(c.name || (c.userData && Object.keys(c.userData)[0]) || c.type); c = c.parent; } let k = ''; try { k = m.customProgramCacheKey().slice(0, 40); } catch (e) {} return p.join('<') + '|' + (m.name || m.type.replace('Mesh', '').replace('Material', '')) + m.id + (m.map ? '+map' : '') + (m.normalMap ? '+nrm' : '') + (m.transparent ? '+tr' : '') + (m.alphaTest ? '+at' : '') + (m.defines && m.defines.RV_LITE ? '+lite' : '') + ' ' + k.replace(/\s+/g, ' '); };
  for (const k of ['city', 'start', 'sf']) { await at(k); PL.tum = null;
    R.dynSet(1, 4, 0); await meas(k, 'x1'); R.dynSet(.5, 4, 0); await meas(k, 'x.5'); R.dynSet(.5, 4, 2); await meas(k, 'x.5 no effects'); r.shadowMap.autoUpdate = false; const s2 = H.sh2; H.sh2 = false; r.shadowMap.autoUpdate = false; await meas(k, 'x.5 no effects no shadow pass'); r.shadowMap.autoUpdate = true; H.sh2 = s2; const rr = r.render; r.render = () => {}; await meas(k, 'game code only'); r.render = rr; R.dynSet(.5, 4, 0); await W(1500);
    pause(); await W(400);
    const C = R.comp(), T = C.passes[0].t, sc = T.sc; const full = () => { r.setRenderTarget(sc); r.render(R.scene, R.camera); };
    r.shadowMap.autoUpdate = false; R.OCC.on = true; await time(k + ' scene', full, 3);
   
    for (const [i, p] of C.passes.entries()) if (p.enabled) await time(k + ' pass ' + i + ' ' + p.constructor.name, () => p.enabled && p.render(r, C.writeBuffer, C.readBuffer, 0.016, false), 6);
    // geometry on its own: every surface plain white
    const om = R.compMat.constructor; const plain = new om({ vertexShader: '#include <common>\nvoid main(){\n#ifdef USE_INSTANCING\n gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0);\n#else\n gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);\n#endif\n}', fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }' });
    R.scene.overrideMaterial = plain; await time(k + ' scene plain white', full, 3); R.scene.overrideMaterial = null;
    // every surface timed: one query for each run of draws with one material
    for (let rep = 0; rep < 2; rep++) { const L = [], o0 = r.renderBufferDirect; let lm = null, seg = null; const end = () => { if (seg) { gl.endQuery(X.TIME_ELAPSED_EXT); L.push(seg); seg = null; } };
      r.setRenderTarget(sc); r.renderBufferDirect = function (cam, s, g, m, o, gr) { const n = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0; let t = Math.min(n, g.drawRange.count) / 3; if (gr) t = gr.count / 3; if (o.isInstancedMesh) t *= o.count; else if (g.isInstancedBufferGeometry && g.instanceCount !== Infinity) t *= g.instanceCount; if (m !== lm) { end(); const q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); seg = { q, k: nm(o, m), d: 0, t: 0 }; lm = m; } seg.d++; seg.t += t; return o0.apply(this, arguments); };
      try { r.render(R.scene, R.camera); } catch (e) { out.err.push('mats ' + e.message); } end(); r.renderBufferDirect = o0; gl.flush(); await W(900); const M = new Map(); for (const s of L) { let i = 0; while (!gl.getQueryParameter(s.q, gl.QUERY_RESULT_AVAILABLE) && i++ < 100) await W(5); const ms = gl.getQueryParameter(s.q, gl.QUERY_RESULT) / 1e6, e = M.get(s.k) || [0, 0, 0]; e[0] += ms; e[1] += s.d; e[2] += s.t; M.set(s.k, e); gl.deleteQuery(s.q); }
      if (rep) { out.mats[k] = [...M].sort((a, b) => b[1][0] - a[1][0]).slice(0, 40).map(e => e[1][0].toFixed(2) + 'ms d' + e[1][1] + ' t' + Math.round(e[1][2] / 1000) + 'k ' + e[0]); out.mats[k].unshift('total ' + [...M].reduce((a, e) => a + e[1][0], 0).toFixed(1) + ' in ' + M.size + ' materials, ' + L.length + ' runs'); } }
    R.OCC.on = false; r.shadowMap.autoUpdate = true; r.setRenderTarget(null); go(); await W(1000); }
  clearInterval(keep); window.requestAnimationFrame = raf; out.info = JSON.stringify(r.info.memory); window.__res = JSON.stringify(out);
})();
