{
  const {css, fmt, reduce, canvas} = FL;
  const $ = id => document.getElementById(id);
  const S0 = $('s0'), V0 = $('v0'), A = $('a');
  const TMAX = 10;
  let t = 0, running = false, last = 0;
  const st = canvas($('cv'), draw);
  const p = () => ({s0: +S0.value, v0: +V0.value, a: +A.value});
  const s = (q, t) => q.s0 + q.v0 * t + q.a * t * t / 2;
  const v = (q, t) => q.v0 + q.a * t;

  function range(f){
    let lo = Infinity, hi = -Infinity;
    for(let k = 0; k <= 100; k++){ const y = f(TMAX * k / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if(hi - lo < 1){ hi += 1; lo -= 1; }
    return [lo, hi];
  }

  function graph(ctx, x0, y0, w, h, f, tt, col, label, unit){
    const [lo0, hi0] = range(f), lo = Math.min(lo0, 0), hi = Math.max(hi0, 0);
    const X = k => x0 + k / TMAX * w, Y = y => y0 + h - (y - lo) / (hi - lo) * h;
    const grid = css('--grid'), muted = css('--muted'), ink = css('--ink');
    ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, w, h);
    ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x0 + w, Y(0)); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(label, x0 + 6, y0 + 14);
    ctx.textAlign = 'right'; ctx.fillText(fmt(hi, 0) + unit, x0 - 4, y0 + 10); ctx.fillText(fmt(lo, 0) + unit, x0 - 4, y0 + h);
    ctx.textAlign = 'center'; ctx.fillText('0', x0, y0 + h + 14); ctx.fillText('10 s', x0 + w, y0 + h + 14);
    // curva até agora (cheia) e o resto (fraca)
    ctx.lineWidth = 3;
    [[0, TMAX, .25], [0, tt, 1]].forEach(([a, b, al]) => {
      ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.beginPath();
      for(let k = 0; k <= 80; k++){ const ti = a + (b - a) * k / 80; k ? ctx.lineTo(X(ti), Y(f(ti))) : ctx.moveTo(X(ti), Y(f(ti))); }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(tt), Y(f(tt)), 5, 0, 7); ctx.fill();
  }

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const q = p(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), paper = css('--paper');
    ctx.clearRect(0, 0, W, H);
    // pista
    const [lo, hi] = range(tt => s(q, tt)), pad = 40, ty = H * .2;
    const PX = x => pad + (x - lo) / (hi - lo) * (W - 2 * pad);
    ctx.fillStyle = paper; ctx.fillRect(0, ty - 4, W, 30);
    ctx.strokeStyle = muted; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(0, ty + 11); ctx.lineTo(W, ty + 11); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
    const stp = Math.max(1, Math.round((hi - lo) / 6 / 5) * 5) || 1;
    for(let x = Math.ceil(lo / stp) * stp; x <= hi; x += stp) ctx.fillText(fmt(x, 0) + ' m', PX(x), ty + 44);
    // carro
    const cx = PX(s(q, t)), dir = v(q, t) >= 0 ? 1 : -1;
    ctx.fillStyle = red; ctx.beginPath(); ctx.roundRect(cx - 22, ty - 20, 44, 18, 5); ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx - 12 + dir * 2, ty - 30, 22, 12, 4); ctx.fill();
    ctx.fillStyle = ink; [-12, 12].forEach(o => { ctx.beginPath(); ctx.arc(cx + o, ty - 1, 5, 0, 7); ctx.fill(); });
    ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('t = ' + fmt(t, 1) + ' s', 12, 22);
    // gráficos
    const gy = H * .38, gh = H * .5, gap = 64, gw = (W - 3 * gap) / 2;
    graph(ctx, gap, gy, gw, gh, tt => s(q, tt), t, blue, 'posição s × t', ' m');
    graph(ctx, 2 * gap + gw, gy, gw, gh, tt => v(q, tt), t, red, 'velocidade v × t', '');
  }

  function readouts(){
    const q = p();
    [S0, V0, A].forEach(el => $('o_' + el.id).textContent = fmt(+el.value, el.step < 1 ? 1 : 0) + el.dataset.unit);
    $('rS').textContent = fmt(s(q, t), 1) + ' m';
    $('rV').textContent = fmt(v(q, t), 1) + ' m/s';
    $('rT').textContent = fmt(t, 1) + ' s';
    $('rM').textContent = q.a === 0 ? (q.v0 === 0 ? 'repouso' : 'MRU') : 'MRUV ' + (q.v0 * q.a >= 0 || q.v0 === 0 ? 'acelerado' : 'retardado');
    $('tip').textContent = q.a === 0
      ? 'Com a = 0 o movimento é uniforme (MRU): o gráfico s × t é uma reta e o v × t é uma linha horizontal.'
      : 'Com aceleração, o gráfico s × t vira uma parábola e o v × t é uma reta inclinada. Em 10 s: v = ' + fmt(v(q, 10), 1) + ' m/s e Δs = ' + fmt(s(q, 10) - q.s0, 1) + ' m.';
    draw();
  }
  function loop(now){
    if(!running) return;
    t = Math.min(TMAX, t + (now - last) / 1000); last = now;
    readouts();
    if(t >= TMAX){ running = false; return; }
    requestAnimationFrame(loop);
  }
  $('go').addEventListener('click', () => {
    if(t >= TMAX) t = 0;
    if(reduce){ t = TMAX; readouts(); return; }
    running = true; last = performance.now(); requestAnimationFrame(loop);
  });
  $('reset').addEventListener('click', () => { running = false; t = 0; readouts(); });
  [S0, V0, A].forEach(el => el.addEventListener('input', () => { running = false; t = 0; readouts(); }));
  readouts();

  FL.quiz('fisicalab-cinematica', [
    {st: "Um ônibus percorre 180 km em 3 horas. Qual foi a sua velocidade média?", o: ["30 km/h", "54 km/h", "60 km/h", "90 km/h", "540 km/h"], c: 2,
     s: ["v_média = Δs / Δt.", "v = 180 / 3 = 60 km/h."]},
    {st: "Um carro anda a 72 km/h. Quanto é essa velocidade em m/s?", o: ["7,2 m/s", "10 m/s", "20 m/s", "36 m/s", "259,2 m/s"], c: 2,
     s: ["Para passar de km/h para m/s, divida por 3,6.", "72 / 3,6 = 20 m/s."]},
    {st: "Um carro parte do repouso com aceleração constante de 2 m/s². Qual é a sua velocidade após 5 s?", o: ["2 m/s", "5 m/s", "7 m/s", "10 m/s", "25 m/s"], c: 3, sim: [0, 0, 2],
     s: ["v = v₀ + a · t.", "v = 0 + 2 · 5 = 10 m/s."]},
    {st: "Partindo do repouso com aceleração de 4 m/s², quanto um corpo anda em 3 s?", o: ["6 m", "12 m", "18 m", "24 m", "36 m"], c: 2, sim: [0, 0, 4],
     s: ["s = s₀ + v₀ t + a t² / 2.", "Δs = 0 + 4 · 3² / 2 = 4 · 9 / 2 = 18 m."]},
    {st: "Um carro a 20 m/s freia com desaceleração constante de 5 m/s². Que distância ele percorre até parar?", o: ["4 m", "20 m", "40 m", "80 m", "100 m"], c: 2, sim: [0, 20, -5],
     s: ["Sem tempo na questão, use Torricelli: v² = v₀² + 2aΔs.", "0 = 20² + 2 · (−5) · Δs → 0 = 400 − 10Δs.", "Δs = 40 m."]},
    {st: "No gráfico velocidade × tempo de um movimento, a área entre a linha e o eixo do tempo representa:", o: ["a aceleração.", "o deslocamento.", "a velocidade média.", "a força.", "o tempo total."], c: 1,
     s: ["Área no gráfico v × t é velocidade vezes tempo.", "Velocidade × tempo = distância: a área é o deslocamento.", "Já a inclinação da linha é a aceleração."]}
  ], q => { S0.value = q[0]; V0.value = q[1]; A.value = q[2]; t = 0; running = false; readouts(); });
}
