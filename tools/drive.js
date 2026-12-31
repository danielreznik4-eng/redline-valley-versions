// Redline Valley: frames per second while driving along real roads, automatic sharpness on, as in play. window.__Q = list of qualities. Result: window.__res
(async () => {
  const R = __rv, S = R.S, r = R.renderer, gl = r.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), W = ms => new Promise(f => setTimeout(f, ms)), K = window.__K || 1, out = { cols: 'quality,route,fps,p50ms,p95ms,p99ms,js ms,gpu ms,size,sharpness,fx,steps', rows: [], err: [] };
  window.__res = ''; { const d = gl.getExtension('WEBGL_debug_renderer_info'); out.gpu = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; out.win = [innerWidth, innerHeight, devicePixelRatio]; out.lean = !!R.QUAL.high.lean; }
  const raf = window.requestAnimationFrame.bind(window); let on = 0, last = 0, F = [], G = [], Q = [], each = null, busy = 0;
  window.requestAnimationFrame = f => raf(t => { while (Q.length && gl.getQueryParameter(Q[0], gl.QUERY_RESULT_AVAILABLE)) { const q = Q.shift(); if (!gl.getParameter(X.GPU_DISJOINT_EXT)) G.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    const main = t !== last, dt = t - last; if (main) { last = t; if (each) try { each(t); } catch (e) { out.err.push(String(e)); each = null; } }
    let q = null; if (on && X && Q.length < 200 && !busy) { q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); busy = 1; } const a = performance.now(); f(t); if (on && F.length + main) { if (main) F.push([dt, 0]); F[F.length - 1][1] += performance.now() - a; } if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); Q.push(q); busy = 0; } });
  const pct = (a, p) => { a = a.slice().sort((x, y) => x - y); return +(a[Math.min(a.length - 1, Math.floor(a.length * p))] || 0).toFixed(1); }, avg = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : 0;
  const chip = q => { const b = document.querySelector('#quality [data-q=' + q + ']'); if (!b) out.err.push('no chip ' + q); else b.onclick(); };
  R.startSandbox(); await W(12000 * K); const P = R.player, hold = setInterval(() => { S.wanted = 0; S.hp = 100; }, 200), tp = n => (R.TELEPORTS || []).find(t => t.name === n), sf = tp('San Francisco') || tp('Downtown San Jose');
  const routes = window.__R || { start: [P.pos.x, P.pos.y, 2851, 3370], city: [-4100, 400, -2500, 3500], eastreach: [32500, 1500, 36000, -2500] }; if (sf && !window.__R) routes.sanfrancisco = [sf.x, sf.z, sf.x + 2500, sf.z + 3000];
  for (const q of window.__Q || ['high', 'ultra']) { chip(q); await W(2000); R.dynSet(1, 4, 0);
    for (const k in routes) { const [x, z, x2, z2] = routes[k]; P.placeAt ? P.placeAt(x, z, 0) : P.pos.set(x, z); P.vel.set(0, 0); S.camSnap = true; await W(9000 * K);
      R.navSet(x2, z2, 'test'); const N = R.NAV, ids = (N.ids || []).slice(); if (ids.length < 3) { out.err.push(k + ': no road route'); continue; }
      const L = [[P.pos.x, P.pos.y, P.y]]; for (const i of ids) L.push([N.G.X[i], N.G.Z[i], N.G.Y[i]]); const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const T = D[D.length - 1]; let s = 0, dir = 1, lt = 0, i = 0, hh = null;
      each = t => { const dt = lt ? Math.min(0.1, (t - lt) / 1000) : 0; lt = t; s += dt * 27 * dir; if (s > T - 5) { dir = -1; s = T - 5; } if (s < 0) { dir = 1; s = 0; } while (i < D.length - 2 && D[i + 1] < s) i++; while (i > 0 && D[i] > s) i--;
        const u = (s - D[i]) / Math.max(0.01, D[i + 1] - D[i]), a = L[i], b = L[i + 1], h = Math.atan2((b[0] - a[0]) * dir, (b[1] - a[1]) * dir), px = a[0] + (b[0] - a[0]) * u, pz = a[1] + (b[1] - a[1]) * u; if (hh === null) hh = h; let e = h - hh; e = Math.atan2(Math.sin(e), Math.cos(e)); hh += e * Math.min(1, dt * 5);
        P.tum = P.trk = null; P.vy = P.av = P.pitch = P.pv = P.groll = 0; P.onGround = true; P.pos.set(px, pz); P.h = hh; P.vel.set(Math.sin(hh) * 27, Math.cos(hh) * 27); P.y = R.groundAt(px, pz) + 0.02; };
      await W(25000 * K); F = []; G = []; on = 1; await W(20000 * K); on = 0; await W(200); each = null; const I = R.dynInfo(); R.navOff();
      out.rows.push([q, k, +(1000 * F.length / F.reduce((c, e) => c + e[0], 0)).toFixed(1), pct(F.map(e => e[0]), .5), pct(F.map(e => e[0]), .95), pct(F.map(e => e[0]), .99), avg(F.map(e => e[1])), +(G.reduce((x, y) => x + y, 0) / F.length).toFixed(1), r.domElement.width + 'x' + r.domElement.height, I.pr, I.fx, I.log, Math.round(T) + ' m']); window.__part = JSON.stringify(out); } }
  clearInterval(hold); window.requestAnimationFrame = raf; window.__res = JSON.stringify(out); console.log('DRIVE ' + window.__res);
})();
