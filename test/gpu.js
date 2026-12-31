// Redline Valley: frame time and graphics time at three spots, on High at full sharpness. Paste into the console of a page opened with ?noacct&nopre. Result: window.__res
(async () => {
  const R = __rv, S = R.S, r = R.renderer, gl = r.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), W = ms => new Promise(f => setTimeout(f, ms)), out = { rows: [], ua: 0 };
  window.__res = ''; window.__nodyn = 1; { const d = gl.getExtension('WEBGL_debug_renderer_info'); out.gpu = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; out.win = [innerWidth, innerHeight, devicePixelRatio]; }
  const raf = window.requestAnimationFrame.bind(window); let on = 0, last = 0, F = [], G = [], Q = [], seg = 0;
  window.requestAnimationFrame = f => raf(t => { while (Q.length && gl.getQueryParameter(Q[0], gl.QUERY_RESULT_AVAILABLE)) { const q = Q.shift(); if (!gl.getParameter(X.GPU_DISJOINT_EXT)) G.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    let q = null; if (on && X && Q.length < 60 && !seg) { q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); seg = 1; } const a = performance.now(); f(t); if (on) { F.push([t - last, performance.now() - a]); } last = t; if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); Q.push(q); seg = 0; } });
  const med = a => { a = a.slice().sort((x, y) => x - y); return +(a[a.length >> 1] || 0).toFixed(2); }, p95 = a => { a = a.slice().sort((x, y) => x - y); return +(a[Math.floor(a.length * 0.95)] || 0).toFixed(2); };
  const chip = q => { const b = document.querySelector('#quality [data-q=' + q + ']'); if (b) b.onclick(); };
  R.startSandbox(); await W(12000); const P = R.player, hold = setInterval(() => { S.wanted = 0; S.hp = 100; }, 200), spots = { start: [P.pos.x, P.pos.y], city: [-4100, 400], valley: [2851, 3370] };
  for (const q of ['high', 'light']) { chip(q); await W(3000); R.dynSet(1, 4, 0); for (const k in spots) { const [x, z] = spots[k]; P.pos.set(x, z); P.y = R.groundAt(x, z); P.vel.set(0, 0); S.camSnap = true; await W(6000); F = []; G = []; on = 1; await W(4000); on = 0; await W(200); out.rows.push([q, k, 'frame ' + med(F.map(e => e[0])) + ' / p95 ' + p95(F.map(e => e[0])), 'js ' + med(F.map(e => e[1])), 'gpu ' + med(G) + ' / p95 ' + p95(G), r.domElement.width + 'x' + r.domElement.height]); } }
  clearInterval(hold); window.__res = JSON.stringify(out); console.log('GPUTEST ' + window.__res);
})();
