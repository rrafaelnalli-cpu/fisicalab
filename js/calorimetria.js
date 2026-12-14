{
  const {css, fmt, reduce, canvas} = FL;
  const $ = id => document.getElementById(id);
  const M = $('m'), POT = $('pot');
  const C_GELO = .5, C_AGUA = 1, C_VAP = .5, LF = 80, LV = 540, T0 = -20, T1 = 120;
  let q = 0, running = false, last = 0;
  const st = canvas($('cv'), draw);

  // trechos da curva: [calor acumulado no fim, temperatura no fim, fase]
  function segs(m){
    const out = []; let Q = 0;
    const add = (dq, tEnd, fase) => { Q += dq; out.push({Q, T: tEnd, fase}); };
    add(m * C_GELO * (0 - T0), 0, 'gelo esquentando');
    add(m * LF, 0, 'fusão (gelo + água)');
    add(m * C_AGUA * 100, 100, 'água esquentando');
    add(m * LV, 100, 'ebulição (água + vapor)');
    add(m * C_VAP * (T1 - 100), T1, 'vapor esquentando');
    return out;
  }
  function state(m, Q){
    const S = segs(m); let Qa = 0, Ta = T0;
    for(const sg of S){
      if(Q <= sg.Q){ const f = sg.Q === Qa ? 1 : (Q - Qa) / (sg.Q - Qa); return {T: Ta + (sg.T - Ta) * f, fase: sg.fase, S}; }
      Qa = sg.Q; Ta = sg.T;
    }
    return {T: T1, fase: 'vapor esquentando', S};
  }

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const m = +M.value, s = state(m, q), Qtot = s.S[s.S.length - 1].Q;
    const ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), paper = css('--paper');
    ctx.clearRect(0, 0, W, H);
    const tw = Math.min(90, W * .14), pl = tw + 70, pr = 20, pt = 30, pb = 44;
    const X = Q => pl + Q / Qtot * (W - pl - pr), Y = T => pt + (T1 - T) / (T1 - T0) * (H - pt - pb);
    // grade
    ctx.font = '12px Inter, sans-serif';
    [-20, 0, 20, 40, 60, 80, 100, 120].forEach(T => {
      ctx.strokeStyle = T === 0 || T === 100 ? muted : grid; ctx.lineWidth = 1; ctx.setLineDash(T === 0 || T === 100 ? [5, 5] : []);
      ctx.beginPath(); ctx.moveTo(pl, Y(T)); ctx.lineTo(W - pr, Y(T)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.fillText(T + ' °C', pl - 6, Y(T) + 4);
    });
    ctx.textAlign = 'center'; ctx.fillText('calor recebido (cal) →', (pl + W - pr) / 2, H - 10);
    // curva completa fraca + parte já percorrida
    const pts = [[0, T0], ...s.S.map(x => [x.Q, x.T])];
    const path = (upTo) => { ctx.beginPath(); ctx.moveTo(X(0), Y(T0)); for(const [Q, T] of pts.slice(1)){ if(Q <= upTo) ctx.lineTo(X(Q), Y(T)); else break; } ctx.lineTo(X(Math.min(upTo, Qtot)), Y(s.T)); ctx.stroke(); };
    ctx.lineWidth = 3; ctx.strokeStyle = muted; ctx.globalAlpha = .3;
    ctx.beginPath(); pts.forEach(([Q, T], i) => i ? ctx.lineTo(X(Q), Y(T)) : ctx.moveTo(X(Q), Y(T))); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.strokeStyle = red; ctx.lineWidth = 4; path(q);
    ctx.fillStyle = red; ctx.beginPath(); ctx.arc(X(q), Y(s.T), 6, 0, 7); ctx.fill();
    // nomes dos patamares
    ctx.fillStyle = muted; ctx.font = '600 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('fusão', (X(s.S[0].Q) + X(s.S[1].Q)) / 2, Y(0) - 8);
    ctx.fillText('ebulição', (X(s.S[2].Q) + X(s.S[3].Q)) / 2, Y(100) - 8);
    // termômetro
    const tx = 30, tTop = Y(T1), tBot = Y(T0);
    ctx.fillStyle = paper; ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(tx - 9, tTop - 6, 18, tBot - tTop + 12, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = red; ctx.fillRect(tx - 4, Y(s.T), 8, tBot - Y(s.T) + 4);
    ctx.beginPath(); ctx.arc(tx, tBot + 14, 13, 0, 7); ctx.fill(); ctx.stroke();
    // recipiente com o estado
    const bx = tx + 26, bw = tw - 6, by = H * .45, bh = H * .3;
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
    const f = s.fase;
    if(f.startsWith('gelo') || f.startsWith('fusão')){
      const frac = f.startsWith('fusão') ? 1 - (q - s.S[0].Q) / (s.S[1].Q - s.S[0].Q) : 1;
      ctx.fillStyle = blue; ctx.globalAlpha = .25; ctx.fillRect(bx + 2, by + bh * .45, bw - 4, bh * .55 - 2); ctx.globalAlpha = 1;
      ctx.fillStyle = '#cfe8ff'; ctx.strokeStyle = blue; ctx.lineWidth = 1.5;
      const n = Math.max(0, Math.round(4 * frac)), sz = bw / 3.2;
      for(let i = 0; i < n; i++){ const ix = bx + 6 + (i % 2) * (sz + 6), iy = by + bh - sz - 4 - Math.floor(i / 2) * (sz + 4); ctx.fillRect(ix, iy, sz, sz); ctx.strokeRect(ix, iy, sz, sz); }
    } else if(f.startsWith('água') || f.startsWith('ebulição')){
      const frac = f.startsWith('ebulição') ? 1 - (q - s.S[2].Q) / (s.S[3].Q - s.S[2].Q) : 1;
      ctx.fillStyle = blue; ctx.globalAlpha = .45; ctx.fillRect(bx + 2, by + bh * (1 - .55 * frac), bw - 4, bh * .55 * frac - 2); ctx.globalAlpha = 1;
      if(f.startsWith('ebulição')){ ctx.fillStyle = '#fff'; for(let i = 0; i < 5; i++){ ctx.beginPath(); ctx.arc(bx + 10 + i * (bw - 20) / 4, by + bh - 8 - (i * 7 + q / 50) % (bh * .5 * frac), 3, 0, 7); ctx.fill(); } }
    }
    if(f.startsWith('ebulição') || f.startsWith('vapor')){
      ctx.strokeStyle = muted; ctx.lineWidth = 2;
      for(let i = 0; i < 3; i++){ const x = bx + 12 + i * (bw - 24) / 2; ctx.beginPath(); ctx.moveTo(x, by - 6); ctx.bezierCurveTo(x - 8, by - 18, x + 8, by - 26, x, by - 40); ctx.stroke(); }
    }
    ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(fmt(s.T, 1) + ' °C · ' + f, pl, 18);
  }
  function readouts(){
    const m = +M.value, s = state(m, q), Qtot = s.S[s.S.length - 1].Q;
    $('o_m').textContent = m + ' g'; $('o_pot').textContent = (+POT.value).toLocaleString('pt-BR') + ' cal/s';
    $('rT').textContent = fmt(s.T, 1) + ' °C';
    $('rQ').textContent = Math.round(q).toLocaleString('pt-BR') + ' cal';
    $('rF').textContent = s.fase;
    $('rTot').textContent = Math.round(Qtot).toLocaleString('pt-BR') + ' cal';
    draw();
  }
  function loop(now){
    if(!running) return;
    const m = +M.value, Qtot = segs(m).slice(-1)[0].Q;
    q = Math.min(Qtot, q + (now - last) / 1000 * +POT.value * (m / 100) * 6); last = now;
    readouts();
    if(q >= Qtot){ running = false; $('tip').textContent = 'Fim: tudo virou vapor a 120 °C. Repare que a ebulição foi o trecho mais longo: vaporizar exige 540 cal por grama.'; return; }
    requestAnimationFrame(loop);
  }
  $('go').addEventListener('click', () => {
    const Qtot = segs(+M.value).slice(-1)[0].Q;
    if(q >= Qtot) q = 0;
    if(reduce){ q = Qtot; readouts(); return; }
    running = true; last = performance.now(); requestAnimationFrame(loop);
  });
  $('reset').addEventListener('click', () => { running = false; q = 0; readouts(); });
  [M, POT].forEach(el => el.addEventListener('input', () => { running = false; q = 0; readouts(); }));
  readouts();

  FL.quiz('fisicalab-calorimetria', [
    {st: "Quanto calor é preciso para aquecer 200 g de água de 20 °C até 70 °C? (c = 1 cal/g·°C)", o: ["1 000 cal", "4 000 cal", "10 000 cal", "14 000 cal", "18 000 cal"], c: 2,
     s: ["Calor sensível: Q = m · c · ΔT.", "Q = 200 · 1 · (70 − 20) = 200 · 50.", "Q = 10 000 cal."]},
    {st: "Qual é o calor necessário para derreter completamente 50 g de gelo a 0 °C? (L = 80 cal/g)", o: ["80 cal", "130 cal", "400 cal", "4 000 cal", "8 000 cal"], c: 3, sim: 50,
     s: ["Mudança de fase: Q = m · L.", "Q = 50 · 80 = 4 000 cal."]},
    {st: "Durante a fusão do gelo, ao nível do mar, a temperatura da mistura de gelo e água:", o: ["sobe sem parar.", "fica constante em 0 °C.", "cai abaixo de 0 °C.", "sobe até 100 °C.", "oscila entre 0 °C e 10 °C."], c: 1,
     s: ["Na mudança de fase, todo o calor recebido é usado para quebrar a estrutura do gelo (calor latente).", "Por isso a temperatura fica parada em 0 °C até todo o gelo derreter."]},
    {st: "Num dia quente, a areia da praia esquenta muito mais que a água do mar, mesmo recebendo o mesmo sol. Isso acontece porque a água tem:", o: ["menor massa.", "maior calor específico.", "menor calor específico.", "maior temperatura de fusão.", "menor densidade."], c: 1,
     s: ["Com Q = m · c · ΔT, para o mesmo calor, quem tem c maior varia menos de temperatura.", "A água tem calor específico alto (1 cal/g·°C), bem maior que o da areia.", "Por isso a água esquenta (e esfria) mais devagar."]},
    {st: "Misturam-se 100 g de água a 80 °C com 100 g de água a 20 °C, num recipiente isolado. Qual é a temperatura final?", o: ["20 °C", "40 °C", "50 °C", "60 °C", "100 °C"], c: 2,
     s: ["Calor perdido pela água quente = calor ganho pela fria.", "100 · 1 · (80 − T) = 100 · 1 · (T − 20).", "80 − T = T − 20 → 2T = 100 → T = 50 °C."]},
    {st: "Um aquecedor fornece 500 cal/s. Quanto tempo leva para aquecer 1 kg de água em 10 °C?", o: ["2 s", "10 s", "20 s", "50 s", "200 s"], c: 2,
     s: ["Q = m · c · ΔT = 1000 · 1 · 10 = 10 000 cal.", "Tempo = Q / Potência = 10 000 / 500.", "t = 20 s."]}
  ], m => { M.value = m; running = false; q = 0; readouts(); });
}
