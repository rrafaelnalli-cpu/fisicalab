{
  const {css, fmt, reduce, canvas, arrow} = FL;
  const $ = id => document.getElementById(id);
  const inM = $('m'), inK = $('k'), inA = $('A');
  let t = 0, last = performance.now(), running = !reduce, hist = [];
  const WIN = 5; // segundos no gráfico

  const st = canvas($('cv'), draw);
  function vals(){
    const m = +inM.value, k = +inK.value, A = +inA.value, w = Math.sqrt(k / m);
    return {m, k, A, w, T: 2 * Math.PI / w, f: w / (2 * Math.PI), vmax: A * w, E: k * A * A / 2};
  }

  function spring(ctx, x1, x2, y, color){
    const n = 14, h = 12, d = (x2 - x1 - 20) / n;
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x1 + 10, y);
    for(let i = 0; i < n; i++) ctx.lineTo(x1 + 10 + d * (i + .5), y + (i % 2 ? h : -h));
    ctx.lineTo(x2 - 10, y); ctx.lineTo(x2, y); ctx.stroke();
  }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const p = vals(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), paper = css('--paper');
    ctx.clearRect(0, 0, W, H);
    const x = p.A * Math.cos(p.w * t), v = -p.A * p.w * Math.sin(p.w * t);
    // ---- mola ----
    const top = H * .42, cx = W * .55, s = Math.min(W * .3, 300), wall = 24, by = top * .62;
    ctx.fillStyle = paper; ctx.fillRect(0, 0, wall, top);
    ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wall, 10); ctx.lineTo(wall, top - 6); ctx.lineTo(W - 10, top - 6); ctx.stroke();
    const bw = 30 + p.m * 10, bx = cx + x * s;
    spring(ctx, wall, bx - bw / 2, by, muted);
    ctx.fillStyle = blue; ctx.fillRect(bx - bw / 2, by - bw / 2, bw, bw);
    ctx.fillStyle = '#fff'; ctx.font = '600 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(fmt(p.m) + ' kg', bx, by + 4);
    // equilíbrio e amplitudes
    ctx.strokeStyle = muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    [[cx, 'x = 0'], [cx - p.A * s, '−A'], [cx + p.A * s, '+A']].forEach(([X, l]) => {
      ctx.beginPath(); ctx.moveTo(X, 14); ctx.lineTo(X, top - 6); ctx.stroke();
      ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.fillText(l, X, 12);
    });
    ctx.setLineDash([]);
    if(Math.abs(v) > .02) arrow(ctx, bx, by - bw / 2 - 12, bx + v / p.vmax * 60, by - bw / 2 - 12, red, 2.5);

    // ---- gráfico x(t) ----
    const g0 = top + 24, g1 = H - 20, gm = (g0 + g1) / 2, gx0 = 40, gx1 = W * .72, gh = (g1 - g0) / 2 - 6;
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx0, gm); ctx.lineTo(gx1, gm); ctx.moveTo(gx0, g0); ctx.lineTo(gx0, g1); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('posição x ao longo do tempo (últimos ' + WIN + ' s)', gx0 + 6, g0 + 2);
    ctx.textAlign = 'right'; ctx.fillText('+A', gx0 - 6, gm - gh + 4); ctx.fillText('−A', gx0 - 6, gm + gh + 4);
    ctx.strokeStyle = blue; ctx.lineWidth = 2.5; ctx.beginPath();
    hist.forEach((h, i) => {
      const X = gx1 - (t - h[0]) / WIN * (gx1 - gx0), Y = gm - h[1] / 1 * gh;
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    });
    ctx.stroke();

    // ---- energia ----
    const ec = p.m * v * v / 2, ep = p.k * x * x / 2, bx0 = W * .78, bwid = Math.min(46, W * .08), bh = g1 - g0 - 30;
    [[ec, W < 600 ? 'Ec' : 'cinética', red], [ep, W < 600 ? 'Ep' : 'potencial', blue]].forEach(([e, l, col], i) => {
      const X = bx0 + i * (bwid + 18), hh = p.E ? e / p.E * bh : 0;
      ctx.fillStyle = paper; ctx.fillRect(X, g0 + 10, bwid, bh);
      ctx.fillStyle = col; ctx.fillRect(X, g0 + 10 + bh - hh, bwid, hh);
      ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(l, X + bwid / 2, g1 + 12);
    });
  }

  function readouts(){
    const p = vals();
    [inM, inK, inA].forEach(el => $('o_' + el.id).textContent = fmt(+el.value, el.step < 1 ? 2 : 0) + el.dataset.unit);
    $('rT').textContent = fmt(p.T, 2) + ' s';
    $('rF').textContent = fmt(p.f, 2) + ' Hz';
    $('rV').textContent = fmt(p.vmax, 2) + ' m/s';
    $('rE').textContent = fmt(p.E, 2) + ' J';
    hist = [];
    draw();
  }
  [inM, inK, inA].forEach(el => el.addEventListener('input', readouts));
  $('play').addEventListener('click', () => {
    running = !running; $('play').textContent = running ? 'Pausar' : 'Continuar'; last = performance.now();
  });
  $('reset').addEventListener('click', () => { t = 0; hist = []; draw(); });
  if(reduce) $('play').textContent = 'Continuar';

  function loop(now){
    if(running){
      t += Math.min(.05, (now - last) / 1000);
      const p = vals();
      hist.push([t, Math.cos(p.w * t) * 1]);
      while(hist.length && t - hist[0][0] > WIN) hist.shift();
      draw();
    }
    last = now;
    requestAnimationFrame(loop);
  }
  readouts();
  requestAnimationFrame(loop);

  const QS = [
    {st: "Um bloco de 1 kg preso a uma mola de constante 100 N/m oscila em MHS. Qual é o período da oscilação? (Use π ≈ 3,14.)",
     o: ["0,1 s", "0,31 s", "0,63 s", "1,0 s", "6,28 s"], c: 2, sim: {m: 1, k: 100, A: .5},
     s: ["T = 2π √(m / k).", "√(1 / 100) = 0,1.", "T = 2 · 3,14 · 0,1 ≈ 0,63 s."]},
    {st: "Em um sistema massa-mola, a massa do bloco é multiplicada por 4, mantendo a mesma mola. O período de oscilação:",
     o: ["fica 4 vezes menor.", "fica 2 vezes menor.", "não muda.", "dobra.", "fica 4 vezes maior."], c: 3, sim: {m: 4, k: 100, A: .5},
     s: ["T = 2π √(m / k): o período é proporcional à raiz da massa.", "Se m vira 4m, a raiz fica √4 = 2 vezes maior.", "Logo o período dobra."]},
    {st: "Uma mola de constante 200 N/m oscila com amplitude de 0,1 m. Qual é a energia mecânica do sistema?",
     o: ["0,5 J", "1 J", "2 J", "10 J", "20 J"], c: 1, sim: {m: 1, k: 200, A: .1},
     s: ["No MHS, E = k · A² / 2.", "E = 200 · (0,1)² / 2 = 200 · 0,01 / 2.", "E = 1 J."]},
    {st: "Em qual ponto do movimento de um sistema massa-mola a velocidade do bloco é máxima?",
     o: ["Nos extremos (x = ±A).", "Na posição de equilíbrio (x = 0).", "Em x = A/2.", "A velocidade é constante.", "Depende da massa."], c: 1,
     s: ["Nos extremos, o bloco para e muda de sentido: velocidade zero.", "Na posição de equilíbrio, toda a energia é cinética.", "Por isso a velocidade é máxima em x = 0."]},
    {st: "Um pêndulo simples tem 2,5 m de comprimento. Considerando g = 10 m/s² e π ≈ 3,14, qual é o seu período para pequenas oscilações?",
     o: ["0,5 s", "1,57 s", "3,14 s", "6,28 s", "15,7 s"], c: 2,
     s: ["T = 2π √(L / g).", "√(2,5 / 10) = √0,25 = 0,5.", "T = 2 · 3,14 · 0,5 = 3,14 s."]},
    {st: "Dois pêndulos de mesmo comprimento, um com bola de 1 kg e outro com bola de 5 kg, oscilam no mesmo lugar. Comparando os períodos:",
     o: ["o de 5 kg tem período 5 vezes maior.", "o de 5 kg tem período 5 vezes menor.", "os períodos são iguais.", "o de 1 kg tem período maior.", "não é possível comparar."], c: 2,
     s: ["O período do pêndulo simples é T = 2π √(L / g).", "A massa não aparece na fórmula.", "Com mesmo L e mesmo g, os períodos são iguais."]}
  ];
  FL.quiz('fisicalab-mhs', QS, s => {
    inM.value = s.m; inK.value = s.k; inA.value = s.A; t = 0; readouts();
    if(!running){ running = true; $('play').textContent = 'Pausar'; }
  });
}
